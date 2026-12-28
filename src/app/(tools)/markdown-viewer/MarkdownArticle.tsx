"use client";

import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { createContext, memo, type RefObject, use, useEffect } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";

import { LINE_MARKER, type MarkdownDocument } from "@/lib/markdown";
import { decodeUrl } from "@/lib/url";

/**
 * Loading an image tells its host that someone reads the document, so that
 * needs to be asked for.
 */
const ImagesContext = createContext<ReadonlySet<string>>(new Set());

function Image({
  node: _,
  ...props
}: React.ComponentProps<"img"> & { node?: unknown }) {
  const shownImages = use(ImagesContext);
  if (typeof props.src === "string" && shownImages.has(props.src)) {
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
  /** The addresses of the images that may load. */
  shownImages: ReadonlySet<string>;
  ref: RefObject<HTMLElement | null>;
};

export function MarkdownArticle({
  document,
  shownImages,
  commentedLines,
  onSelect,
  ref,
}: MarkdownArticleProps) {
  // Google Analytics reports the links that people click, but the links in a
  // document are none of its business. This runs before its listeners do.
  useEffect(() => {
    const hideLinkClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || !ref.current?.contains(link)) return;
      event.stopImmediatePropagation();
      const href = link.getAttribute("href")!;
      if (event.type !== "click" || !href.startsWith("#")) return;
      // Following it would put a part of the document in the page address.
      event.preventDefault();
      const name = decodeUrl(href.slice(1), { plusAsSpace: false }).text;
      const targets = ref.current.querySelectorAll("[id], a[name]");
      const target = [...targets].find(
        (element) =>
          element.id === name || element.getAttribute("name") === name,
      );
      if (target) target.scrollIntoView();
      else if (name === "" || name === "top") ref.current.scrollIntoView();
    };
    const types = ["click", "auxclick"] as const;
    types.forEach((type) =>
      window.addEventListener(type, hideLinkClick, { capture: true }),
    );
    return () =>
      types.forEach((type) =>
        window.removeEventListener(type, hideLinkClick, { capture: true }),
      );
  }, [ref]);

  return (
    <article ref={ref} className="markdown">
      <LineMarkersContext value={{ commentedLines, onSelect }}>
        <ImagesContext value={shownImages}>
          <Content tree={document.tree} />
        </ImagesContext>
      </LineMarkersContext>
    </article>
  );
}
