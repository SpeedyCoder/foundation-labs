"use client";

import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { createContext, memo, type RefObject, use } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";

import { LINE_MARKER, type MarkdownDocument } from "@/lib/markdown";

/**
 * Loading an image tells its host that someone reads the document, so that
 * needs to be asked for.
 */
const ImagesContext = createContext(false);

function Image({
  node: _,
  ...props
}: React.ComponentProps<"img"> & { node?: unknown }) {
  const areImagesShown = use(ImagesContext);
  if (areImagesShown && isRemoteImage(props.src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img {...props} alt={props.alt ?? ""} referrerPolicy="no-referrer" />
    );
  }
  const label = props.alt ? `Image: ${props.alt}` : "Image";
  // Drawn by CSS, for the same reason as the line numbers.
  return (
    <span
      role="img"
      aria-label={label}
      data-label={label}
      className="image-placeholder"
    />
  );
}

/** Other addresses are relative to a file that this page does not have. */
export function isRemoteImage(src: unknown) {
  return typeof src === "string" && /^https?:\/\//i.test(src);
}

type LineMarkers = {
  commentedLines: ReadonlySet<number>;
  onSelect: (line: number) => void;
};

const LineMarkersContext = createContext<LineMarkers>({
  commentedLines: new Set(),
  onSelect: () => undefined,
});

/** The line number in the margin, which starts a comment on that line. */
function LineMarker({ startLine }: { startLine: number }) {
  const { commentedLines, onSelect } = use(LineMarkersContext);
  return (
    <button
      type="button"
      className="line-marker"
      aria-label={`Comment on line ${startLine}`}
      // Drawn by CSS, because text in here would become part of the document's
      // text, which comments are located in.
      data-line={startLine}
      data-commented={commentedLines.has(startLine) || undefined}
      onClick={() => onSelect(startLine)}
    />
  );
}

function ExternalLink({
  node: _,
  ...props
}: React.ComponentProps<"a"> & { node?: unknown }) {
  const isExternal = !props.href?.startsWith("#");
  return (
    <a
      {...props}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
    />
  );
}

function Table({
  node: _,
  ...props
}: React.ComponentProps<"table"> & { node?: unknown }) {
  return (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  );
}

const components = {
  [LINE_MARKER]: LineMarker,
  a: ExternalLink,
  img: Image,
  // An alternative for an image, which would load without asking.
  source: () => null,
  table: Table,
};

const Content = memo(function Content({
  tree,
}: Pick<MarkdownDocument, "tree">) {
  // Its return type refers to the global JSX namespace, which React 19 removed.
  return toJsxRuntime(tree, {
    Fragment,
    jsx,
    jsxs,
    components,
    ignoreInvalidStyle: true,
  }) as React.ReactElement;
});

type MarkdownArticleProps = LineMarkers & {
  document: MarkdownDocument;
  areImagesShown: boolean;
  ref: RefObject<HTMLElement | null>;
};

export function MarkdownArticle({
  document,
  areImagesShown,
  commentedLines,
  onSelect,
  ref,
}: MarkdownArticleProps) {
  return (
    <article ref={ref} className="markdown">
      <LineMarkersContext value={{ commentedLines, onSelect }}>
        <ImagesContext value={areImagesShown}>
          <Content tree={document.tree} />
        </ImagesContext>
      </LineMarkersContext>
    </article>
  );
}
