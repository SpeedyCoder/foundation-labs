import type { Element, ElementContent, Root, RootContent } from "hast";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/** The element that `renderMarkdown` puts at the start of every block. */
export const LINE_MARKER = "line-marker";

/**
 * A part of the document that takes one line comment: a heading, a paragraph,
 * a list item, a table row or a line of code.
 */
export type Block = {
  startLine: number;
  endLine: number;
  /** The Markdown source of those lines. */
  source: string;
  /** Where the block starts and ends in `MarkdownDocument.text`. */
  start: number;
  end: number;
};

export type MarkdownDocument = {
  tree: Root;
  blocks: Block[];
  /** The rendered text. Equal to `textContent` of the rendered element. */
  text: string;
};

/** The deepest nesting of elements that is safe to render recursively. */
const MAX_DEPTH = 200;

/** Longer documents would freeze the page for more than a few seconds. */
const MAX_LENGTH = 1_000_000;

/** A document that cannot be shown. The message is for the user. */
export class MarkdownError extends Error {}

const SANITIZE_SCHEMA: typeof defaultSchema = {
  ...defaultSchema,
  // Prefixing ids, the default, would break links to them within the document.
  clobberPrefix: "",
  attributes: {
    ...defaultSchema.attributes,
    // Without a prefix, <img name="body"> would replace `document.body`. That
    // takes a name, or an id on an image. Names on links are harmless.
    "*": (defaultSchema.attributes?.["*"] ?? []).filter(
      (name) => name !== "name" && name !== "id",
    ),
    ...Object.fromEntries(
      (defaultSchema.tagNames ?? [])
        .filter((tagName) => tagName !== "img")
        .map((tagName) => [
          tagName,
          [
            ...(defaultSchema.attributes?.[tagName] ?? []),
            "id",
            ...(tagName === "a" ? ["name"] : []),
          ],
        ]),
    ),
  },
};

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSanitize, SANITIZE_SCHEMA)
  .use(rehypeSlug);

const TEXT_BLOCKS = new Set([
  ..."h1 h2 h3 h4 h5 h6 p tr summary dt dd".split(" "),
]);
const TABLE_PARTS = new Set(["table", "thead", "tbody", "tfoot", "tr"]);
/** What can follow the text of a list item without being part of it. */
const LIST_ITEM_BLOCKS = new Set(
  "blockquote details div dl h1 h2 h3 h4 h5 h6 hr ol p pre section table ul".split(
    " ",
  ),
);

const tooDeep = () =>
  new MarkdownError("This document is nested too deeply to show.");

function parse(source: string): Root {
  try {
    return processor.runSync(processor.parse(source));
  } catch (error) {
    // The parsers recurse, and run out of stack.
    if (error instanceof RangeError) throw tooDeep();
    throw error;
  }
}

/** Throws a `MarkdownError` if the document is too large. */
export function renderMarkdown(markdown: string): MarkdownDocument {
  const source = markdown.replace(/\r\n?/g, "\n");
  if (source.length > MAX_LENGTH) {
    throw new MarkdownError(
      "This document is too long to show. The limit is 1 MB.",
    );
  }
  const sourceLines = source.split("\n");
  const tree = parse(source);
  const blocks: Block[] = [];
  let text = "";
  let depth = 0;
  let isInLink = false;

  /** Walks the children of `element` as one block. */
  const visitBlock = (
    element: Element,
    startLine: number | undefined,
    endLine: number | undefined,
  ) => {
    // A link cannot contain the button that a marker becomes.
    if (startLine === undefined || endLine === undefined || isInLink) {
      visitChildren(element);
      return;
    }
    const start = text.length;
    visitChildren(element);
    blocks.push({
      startLine,
      endLine,
      source: sourceLines.slice(startLine - 1, endLine).join("\n"),
      start,
      end: text.length,
    });
    // A row can only contain cells, so its marker goes into the first one.
    const firstChild = element.children[0];
    const parent =
      element.tagName === "tr" && firstChild?.type === "element"
        ? firstChild
        : element;
    parent.children.unshift({
      type: "element",
      tagName: LINE_MARKER,
      properties: { startLine },
      children: [],
    });
  };

  const visitCodeBlock = (pre: Element, code: Element) => {
    const position = pre.position ?? code.position;
    const content = code.children[0];
    if (!position || content?.type !== "text" || code.children.length > 1) {
      visitChildren(pre);
      return;
    }
    const isFenced = /`{3}|~{3}/.test(
      sourceLines[position.start.line - 1] ?? "",
    );
    const firstLine = position.start.line + (isFenced ? 1 : 0);
    const lines = content.value.replace(/\n$/, "").split("\n");
    code.children = [];
    lines.forEach((value, index) => {
      if (index > 0) {
        code.children.push({ type: "text", value: "\n" });
        text += "\n";
      }
      if (value.trim() === "") {
        code.children.push({ type: "text", value });
        text += value;
        return;
      }
      const line = createElement("span", [{ type: "text", value }]);
      code.children.push(line);
      visitBlock(line, firstLine + index, firstLine + index);
    });
  };

  const visitListItem = (item: Element) => {
    // The text of a tight list item is not in an element of its own.
    const firstBlock = item.children.findIndex(
      (child) =>
        child.type === "element" && LIST_ITEM_BLOCKS.has(child.tagName),
    );
    const inline = item.children.slice(
      0,
      firstBlock === -1 ? undefined : firstBlock,
    );
    if (inline.every((child) => child.type === "text" && !child.value.trim())) {
      visitChildren(item);
      return;
    }
    const lines = inline.flatMap(({ position }) =>
      position ? [position.start.line, position.end.line] : [],
    );
    // Raw HTML and trailing line breaks would otherwise count as extra lines.
    const last = inline.at(-1);
    if (last?.type === "text") last.value = last.value.replace(/\n+$/, "");
    const content = createElement("div", inline);
    item.children.splice(0, inline.length, content);
    const startLine = item.position?.start.line ?? lines[0];
    visitBlock(
      content,
      startLine,
      lines.length ? Math.max(...lines) : startLine,
    );
    for (const child of item.children.slice(1)) visit(child);
  };

  const visitChildren = (parent: Root | Element) => {
    if (parent.type === "element" && TABLE_PARTS.has(parent.tagName)) {
      // React rejects the line breaks between rows and cells.
      parent.children = parent.children.filter(({ type }) => type !== "text");
    }
    if (++depth > MAX_DEPTH) throw tooDeep();
    for (const child of [...parent.children]) visit(child);
    depth--;
  };

  const visit = (node: RootContent | ElementContent) => {
    if (node.type === "text") {
      text += node.value;
    } else if (node.type === "element") {
      const code = node.children[0];
      if (
        node.tagName === "pre" &&
        code?.type === "element" &&
        code.tagName === "code"
      ) {
        visitCodeBlock(node, code);
      } else if (node.tagName === "li") {
        visitListItem(node);
      } else if (node.tagName === "a") {
        isInLink = true;
        visitChildren(node);
        isInLink = false;
      } else if (TEXT_BLOCKS.has(node.tagName)) {
        const { position } = node;
        visitBlock(node, position?.start.line, position?.end.line);
      } else {
        visitChildren(node);
      }
    }
  };

  visitChildren(tree);
  return { tree, blocks, text };
}

function createElement(tagName: string, children: ElementContent[]): Element {
  return { type: "element", tagName, properties: {}, children };
}

/** Which one of several identical pieces of text is meant. */
type Occurrence = { index: number; count: number };

/** What a comment is about, with enough to find it again after an edit. */
export type Anchor =
  /** `quote` is the Markdown source of a block. */
  | { kind: "line"; quote: string; occurrence: Occurrence }
  /** `quote` is a part of the rendered text. */
  | {
      kind: "text";
      quote: string;
      occurrence: Occurrence;
      /** The block the quote starts in, and where in that block. */
      block?: { source: string; occurrence: Occurrence; offset: number };
    };

export type Comment = { id: string; body: string; anchor: Anchor };

export type Location = Pick<Block, "startLine" | "endLine" | "start" | "end">;

export function anchorToLine(
  document: MarkdownDocument,
  line: number,
): Anchor | undefined {
  const block = document.blocks.find(({ startLine }) => startLine === line);
  if (!block) return undefined;
  return {
    kind: "line",
    quote: block.source,
    occurrence: occurrenceOf(block, blocksWith(document, block.source)),
  };
}

/** Takes offsets in `document.text`. */
export function anchorToText(
  document: MarkdownDocument,
  start: number,
  end: number,
): Anchor {
  const quote = document.text.slice(start, end);
  const block = document.blocks.find(
    (block) => block.start <= start && block.end > start,
  );
  return {
    kind: "text",
    quote,
    occurrence: occurrenceOf(start, offsetsOf(document, quote)),
    block: block && {
      source: block.source,
      occurrence: occurrenceOf(block, blocksWith(document, block.source)),
      offset: start - block.start,
    },
  };
}

/** Finds what the anchor is about, unless an edit made that unclear. */
export function locate(
  document: MarkdownDocument,
  anchor: Anchor,
): Location | undefined {
  const { quote, occurrence } = anchor;
  if (anchor.kind === "line") {
    return pick(blocksWith(document, quote), occurrence);
  }

  const { blocks, text } = document;
  const block =
    anchor.block &&
    pick(blocksWith(document, anchor.block.source), anchor.block.occurrence);
  let start = block && block.start + anchor.block!.offset;
  if (start === undefined || !text.startsWith(quote, start)) {
    start = pick(offsetsOf(document, quote), occurrence);
  }
  if (start === undefined) return undefined;
  const end = start + quote.length;
  const covered = blocks.filter(
    (block) => block.start < end && block.end > start,
  );
  // Text outside of any block, such as in a raw <div>, has no known line. The
  // block before it is the best hint.
  const nearby =
    covered.length > 0
      ? covered
      : blocks.filter((block) => block.end <= start).slice(-1);
  const startLines = nearby.map(({ startLine }) => startLine);
  const endLines = nearby.map(({ endLine }) => endLine);
  return {
    startLine: startLines.length > 0 ? Math.min(...startLines) : 1,
    endLine: Math.max(1, ...endLines),
    start,
    end,
  };
}

function blocksWith({ blocks }: MarkdownDocument, source: string): Block[] {
  return blocks.filter((block) => block.source === source);
}

function offsetsOf({ text }: MarkdownDocument, quote: string): number[] {
  const offsets: number[] = [];
  let offset = text.indexOf(quote);
  while (offset !== -1) {
    offsets.push(offset);
    offset = text.indexOf(quote, offset + 1);
  }
  return offsets;
}

function occurrenceOf<T>(match: T, matches: T[]): Occurrence {
  return { index: matches.indexOf(match), count: matches.length };
}

/**
 * Picks the same occurrence as before. If an edit added or removed one of
 * several, there is no telling which one is meant, and guessing could move a
 * comment to text it is not about.
 */
function pick<T>(matches: T[], { index, count }: Occurrence): T | undefined {
  return matches.length === count ? matches[index] : undefined;
}

export type LocatedComment = Comment & { location?: Location };

/** In document order, with the comments that have no location at the end. */
export function locateComments(
  document: MarkdownDocument,
  comments: Comment[],
): LocatedComment[] {
  return comments
    .map((comment) => ({
      ...comment,
      location: locate(document, comment.anchor),
    }))
    .sort(
      (a, b) =>
        (a.location?.start ?? Infinity) - (b.location?.start ?? Infinity) || 0,
    );
}

export function describeLocation(location: Location | undefined): string {
  if (!location) return "Not found after an edit";
  const { startLine, endLine } = location;
  return startLine === endLine
    ? `Line ${startLine}`
    : `Lines ${startLine}-${endLine}`;
}

/** Formats comments as Markdown, for pasting into a chat or a review. */
export function formatComments(
  comments: LocatedComment[],
  fileName?: string,
): string {
  const title = fileName ? `# Comments on ${fileName}` : "# Comments";
  const sections = comments.map(({ anchor, body, location }) => {
    const quote = anchor.quote.replace(/^/gm, "> ");
    return `## ${describeLocation(location)}\n\n${quote}\n\n${body}`;
  });
  return [title, ...sections].join("\n\n") + "\n";
}
