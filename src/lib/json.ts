/**
 * A JSON parser that keeps every key, string and number exactly as written.
 *
 * `JSON.parse` would round large numbers, turn `1.0` into `1`, drop duplicate
 * keys and move integer-like keys to the front, none of which a formatter
 * should do.
 */
export type JsonNode =
  | { kind: "object"; id: number; entries: JsonEntry[] }
  | { kind: "array"; id: number; items: JsonNode[] }
  | { kind: "string" | "number" | "literal"; text: string };

/** `key` is the source text, including its quotes and escapes. */
type JsonEntry = { key: string; value: JsonNode };

export class JsonError extends Error {
  readonly line: number;
  readonly column: number;
  /** The source line the error is on. */
  readonly excerpt: string;

  constructor(message: string, source: string, offset: number) {
    super(message);
    const before = source.slice(0, offset);
    const lineStart = before.lastIndexOf("\n") + 1;
    const lineEnd = source.indexOf("\n", offset);
    this.line = before.split("\n").length;
    this.column = offset - lineStart + 1;
    this.excerpt = source.slice(
      lineStart,
      lineEnd === -1 ? undefined : lineEnd,
    );
  }
}

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const LITERAL = /true|false|null/y;
const ESCAPE = /\\(?:["\\/bfnrt]|u[\da-fA-F]{4})/y;

/** Keeps the recursion here and in the functions below within the stack. */
const MAX_DEPTH = 1000;

export function parseJson(source: string): JsonNode {
  let position = 0;
  let depth = 0;

  const fail = (message: string, offset = position): never => {
    throw new JsonError(message, source, offset);
  };

  const unexpected = (expected: string): never => {
    const char = String.fromCodePoint(source.codePointAt(position) ?? 0);
    return fail(
      position >= source.length
        ? `Expected ${expected}, but the text ended`
        : `Expected ${expected}, but found ${char}`,
    );
  };

  const skipWhitespace = () => {
    while (" \t\n\r".includes(source[position] ?? "x")) position++;
  };

  const match = (pattern: RegExp): string | undefined => {
    pattern.lastIndex = position;
    const text = pattern.exec(source)?.[0];
    position += text?.length ?? 0;
    return text;
  };

  const parseString = (): string => {
    const start = position++;
    while (source[position] !== '"') {
      if (position >= source.length) fail("This string is never closed", start);
      if (source[position] === "\\") {
        if (!match(ESCAPE)) fail("Invalid escape sequence");
      } else if (source.charCodeAt(position) < 0x20) {
        fail("Line breaks and control characters in strings must be escaped");
      } else {
        position++;
      }
    }
    position++;
    return source.slice(start, position);
  };

  /** Parses comma-separated members up to and including `close`. */
  const parseMembers = (close: "}" | "]", parseMember: () => void) => {
    if (++depth > MAX_DEPTH) {
      fail(`This JSON is nested more than ${MAX_DEPTH} levels deep`);
    }
    position++;
    skipWhitespace();
    if (source[position] === close) {
      position++;
      depth--;
      return;
    }
    for (;;) {
      parseMember();
      skipWhitespace();
      if (source[position] === close) {
        position++;
        depth--;
        return;
      }
      if (source[position] !== ",") unexpected(`, or ${close}`);
      const comma = position++;
      skipWhitespace();
      if (source[position] === close) {
        fail(`Remove the comma before ${close}`, comma);
      }
    }
  };

  const parseValue = (): JsonNode => {
    const id = position;
    switch (source[position]) {
      case "{": {
        const entries: JsonEntry[] = [];
        parseMembers("}", () => {
          if (source[position] !== '"') unexpected("a key in double quotes");
          const key = parseString();
          skipWhitespace();
          if (source[position] !== ":") unexpected(": after the key");
          position++;
          skipWhitespace();
          entries.push({ key, value: parseValue() });
        });
        return { kind: "object", id, entries };
      }
      case "[": {
        const items: JsonNode[] = [];
        parseMembers("]", () => items.push(parseValue()));
        return { kind: "array", id, items };
      }
      case '"':
        return { kind: "string", text: parseString() };
      case "'":
        return fail("Strings need double quotes");
    }
    const number = match(NUMBER);
    if (number) return { kind: "number", text: number };
    const literal = match(LITERAL);
    if (literal) return { kind: "literal", text: literal };
    return unexpected("a value");
  };

  if (source.startsWith("\uFEFF")) position++;
  skipWhitespace();
  const root = parseValue();
  skipWhitespace();
  if (position < source.length) unexpected("the end of the text");
  return root;
}

/** Sorts the keys of every object, at any depth. Arrays keep their order. */
export function sortKeys(node: JsonNode): JsonNode {
  if (node.kind === "array") {
    return { ...node, items: node.items.map(sortKeys) };
  }
  if (node.kind !== "object") return node;
  const entries = node.entries.map(({ key, value }) => ({
    name: JSON.parse(key) as string,
    entry: { key, value: sortKeys(value) },
  }));
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { ...node, entries: entries.map(({ entry }) => entry) };
}

export type JsonLine = {
  depth: number;
  /** The key, including its quotes. */
  key?: string;
  kind: "string" | "number" | "literal" | "bracket";
  text: string;
  hasComma: boolean;
  /** Set on lines that open an object or an array with something in it. */
  fold?: { id: number; isCollapsed: boolean; size: number; close: string };
};

/** Lays the JSON out as lines, leaving out what is inside collapsed nodes. */
export function toLines(
  root: JsonNode,
  collapsed: ReadonlySet<number> = new Set(),
): JsonLine[] {
  const lines: JsonLine[] = [];

  const visit = (
    node: JsonNode,
    depth: number,
    hasComma: boolean,
    key?: string,
  ) => {
    if (node.kind !== "object" && node.kind !== "array") {
      lines.push({ depth, key, kind: node.kind, text: node.text, hasComma });
      return;
    }
    const [open, close] = node.kind === "object" ? "{}" : "[]";
    const members: { key?: string; value: JsonNode }[] =
      node.kind === "object"
        ? node.entries
        : node.items.map((value) => ({ value }));
    if (members.length === 0) {
      const text = `${open}${close}`;
      lines.push({ depth, key, kind: "bracket", text, hasComma });
      return;
    }
    const isCollapsed = collapsed.has(node.id);
    lines.push({
      depth,
      key,
      kind: "bracket",
      text: open!,
      hasComma: isCollapsed && hasComma,
      fold: { id: node.id, isCollapsed, size: members.length, close: close! },
    });
    if (isCollapsed) return;
    members.forEach((member, index) =>
      visit(member.value, depth + 1, index < members.length - 1, member.key),
    );
    lines.push({ depth, kind: "bracket", text: close!, hasComma });
  };

  visit(root, 0, false);
  return lines;
}

/** Formats with the given indent, or on a single line without one. */
export function formatJson(root: JsonNode, indent?: string): string {
  return toLines(root)
    .map(({ depth, key, text, hasComma }) => {
      const space = indent === undefined ? "" : " ";
      const prefix = key === undefined ? "" : `${key}:${space}`;
      return `${indent?.repeat(depth) ?? ""}${prefix}${text}${hasComma ? "," : ""}`;
    })
    .join(indent === undefined ? "" : "\n");
}

/** The ids of every object and array inside the root that can collapse. */
export function nestedIds(root: JsonNode): number[] {
  return toLines(root)
    .slice(1)
    .flatMap(({ fold }) => (fold ? [fold.id] : []));
}
