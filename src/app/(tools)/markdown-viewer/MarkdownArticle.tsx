"use client";

import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { createContext, memo, type RefObject, use } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";

import { LINE_MARKER, type MarkdownDocument } from "@/lib/markdown";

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
  ref: RefObject<HTMLElement | null>;
};

export function MarkdownArticle({
  document,
  commentedLines,
  onSelect,
  ref,
}: MarkdownArticleProps) {
  return (
    <article ref={ref} className="markdown">
      <LineMarkersContext value={{ commentedLines, onSelect }}>
        <Content tree={document.tree} />
      </LineMarkersContext>
    </article>
  );
}
