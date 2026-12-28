"use client";

import {
  ArrowsIn,
  ArrowsOut,
  ChatText,
  Eye,
  FolderOpen,
  Image as ImageIcon,
  PencilSimple,
} from "@phosphor-icons/react";
import type { Root, RootContent } from "hast";
import {
  type DragEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/Button";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/Textarea";
import { useIsHydrated } from "@/lib/hooks";
import {
  type Anchor,
  anchorToLine,
  anchorToText,
  type Comment,
  describeLocation,
  formatComments,
  locate,
  type LocatedComment,
  locateComments,
  type MarkdownDocument,
  MarkdownError,
  renderMarkdown,
} from "@/lib/markdown";
import { cn } from "@/lib/utils";

import { CommentForm } from "./CommentForm";
import { CommentList } from "./CommentList";
import { EXAMPLE } from "./example";
import { MarkdownArticle } from "./MarkdownArticle";
import { type Draft, EMPTY_DRAFT, loadDraft, saveDraft } from "./storage";
import { selectedSpan, setHighlight, toRanges } from "./textRange";

export function MarkdownViewer() {
  // The prerendered HTML cannot know what this browser has stored, so start
  // over with that after hydrating. Until then, saving would overwrite it.
  const isHydrated = useIsHydrated();
  return isHydrated ? (
    <Viewer key="stored" initialDraft={loadDraft()} onChange={saveDraft} />
  ) : (
    <Viewer key="empty" initialDraft={EMPTY_DRAFT} />
  );
}

/** Something to comment on, and where to put the button or form for that. */
type Target = { anchor: Anchor; top: number; left: number };

const FORM_WIDTH = 352;

type ViewerProps = {
  initialDraft: Draft;
  /** Returns whether the draft could be saved. */
  onChange?: (draft: Draft) => boolean;
};

function Viewer({ initialDraft, onChange }: ViewerProps) {
  const [draft, setDraft] = useState(initialDraft);
  const [isEditing, setIsEditing] = useState(initialDraft.source === "");
  const [isFullPage, setIsFullPage] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [shownImages, setShownImages] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [selected, setSelected] = useState<Target>();
  const [target, setTarget] = useState<Target>();
  const [newBody, setNewBody] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File>(undefined);

  const { source, fileName, comments } = draft;
  // Parsing a long document on every key press would make typing slow. While
  // editing, only the list of comments needs it.
  const [settledSource, setSettledSource] = useState(source);
  const parsedSource = !isEditing
    ? source
    : comments.length > 0
      ? settledSource
      : "";
  const { document, error } = useMemo(
    () => tryRender(parsedSource),
    [parsedSource],
  );
  const images = useMemo(() => remoteImages(document.tree), [document]);
  const located = useMemo(
    () => locateComments(document, comments),
    [document, comments],
  );
  const commentedLines = useMemo(
    () =>
      new Set(
        located.flatMap(({ anchor, location }) =>
          anchor.kind === "line" && location ? [location.startLine] : [],
        ),
      ),
    [located],
  );
  const targetLocation = target && locate(document, target.anchor);

  const hasSidebar = !isFullPage || comments.length > 0;

  useEffect(() => {
    const timeout = setTimeout(() => setSettledSource(source), 300);
    return () => clearTimeout(timeout);
  }, [source]);

  useEffect(() => {
    // Saving what was just loaded could replace the draft of another tab.
    if (!onChange || draft === initialDraft) return;
    const timeout = setTimeout(() => setIsSaved(onChange(draft)));
    return () => clearTimeout(timeout);
  }, [draft, initialDraft, onChange]);

  const toggleFullPage = useCallback(() => {
    // Keep the line at the top of the screen where it is.
    const markers = articleRef.current?.querySelectorAll("[data-line]") ?? [];
    const topLine = [...markers].find(
      (marker) => marker.getBoundingClientRect().top >= 0,
    );
    const top = topLine?.getBoundingClientRect().top ?? 0;
    flushSync(() => setIsFullPage((current) => !current));
    if (topLine) window.scrollBy(0, topLine.getBoundingClientRect().top - top);
  }, []);

  // Highlight the text that has comments, and the text getting one.
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const commented = located.flatMap(({ anchor, location }) =>
      anchor.kind === "text" && location ? [location] : [],
    );
    const location = target && locate(document, target.anchor);
    setHighlight("comment", toRanges(article, commented));
    setHighlight(
      "comment-target",
      toRanges(article, location ? [location] : []),
    );
    return () => {
      setHighlight("comment", []);
      setHighlight("comment-target", []);
    };
  }, [document, located, target, isEditing]);

  // Offer to comment on the selection once it settles. This event also covers
  // selecting with the keyboard and with touch handles.
  useEffect(() => {
    if (isEditing) return;
    let timeout: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const article = articleRef.current;
        const container = containerRef.current;
        const span = article ? selectedSpan(article) : undefined;
        if (!span || !container) {
          setSelected(undefined);
          return;
        }
        const { start, end, range } = span;
        const rect = range.getBoundingClientRect();
        setSelected({
          anchor: anchorToText(document, start, end),
          ...positionBelow(rect, container),
        });
      }, 150);
    };
    window.document.addEventListener("selectionchange", update);
    return () => {
      clearTimeout(timeout);
      window.document.removeEventListener("selectionchange", update);
    };
  }, [document, isEditing]);

  // The text wraps differently at another width, so move the form along.
  useEffect(() => {
    const article = articleRef.current;
    const container = containerRef.current;
    if (!article || !container) return;
    const observer = new ResizeObserver(() => {
      setSelected(undefined);
      setTarget(
        (current) =>
          current && {
            ...current,
            ...positionOf(current.anchor, document, article, container),
          },
      );
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [document, isEditing]);

  // Escape first cancels a comment, if there is one, and then leaves the full
  // page view.
  useEffect(() => {
    if (!isFullPage) return;
    const exit = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) toggleFullPage();
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [isFullPage, toggleFullPage]);

  const selectLine = useCallback(
    (line: number) => {
      const anchor = anchorToLine(document, line);
      const article = articleRef.current;
      const container = containerRef.current;
      if (!anchor || !article || !container) return;
      setSelected(undefined);
      setTarget({
        anchor,
        ...positionOf(anchor, document, article, container),
      });
    },
    [document],
  );

  const cancelComment = () => {
    setTarget(undefined);
    setNewBody("");
  };

  const setComments = (update: (comments: Comment[]) => Comment[]) =>
    setDraft((current) => ({ ...current, comments: update(current.comments) }));

  const showDocument = (newDraft: Draft) => {
    const losses = [
      comments.length > 0 && "your comments",
      newBody.trim() !== "" && "the comment you are writing",
      draft.isEdited && "your changes to the text",
    ].filter((loss) => typeof loss === "string");
    if (
      losses.length > 0 &&
      !window.confirm(`This also deletes ${losses.join(" and ")}. Continue?`)
    ) {
      return;
    }
    setDraft(newDraft);
    setShownImages(new Set());
    cancelComment();
    setSelected(undefined);
    setIsEditing(newDraft.source === "");
  };

  const openFile = async (file: File | undefined) => {
    if (!file) return;
    lastFileRef.current = file;
    const source = await file.text();
    // Skip a large file that finishes loading after a newer, smaller one.
    if (lastFileRef.current !== file) return;
    showDocument({ source, fileName: file.name, comments: [] });
  };

  const showComment = ({ anchor }: LocatedComment) => {
    setIsEditing(false);
    // Waits for the article, in case the editor was open.
    requestAnimationFrame(() => {
      const article = articleRef.current;
      if (!article) return;
      const place = placeOf(anchor, document, article);
      const element =
        place instanceof Range ? place.startContainer.parentElement : place;
      element?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  };

  return (
    <div
      // The layout around the tool reacts to this. See `full-page` in globals.css.
      data-full-page={isFullPage || undefined}
      onDragOver={(event: DragEvent) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event: DragEvent) => {
        const file = event.dataTransfer.files[0];
        if (!file) return;
        event.preventDefault();
        void openFile(file);
      }}
    >
      <div className="full-page:py-3 full-page:lg:sticky top-0 z-30 flex flex-wrap items-center gap-3 bg-blue-950 dark:bg-blue-100">
        <CopyButton
          intent="primary"
          disabled={comments.length === 0}
          text={formatComments(located, fileName)}
          label={
            comments.length === 0
              ? "Copy comments"
              : `Copy comments (${comments.length})`
          }
        />
        <Button
          intent="neutral"
          disabled={source === ""}
          onClick={() => {
            setSelected(undefined);
            setIsEditing(!isEditing);
          }}
        >
          {isEditing ? <Eye /> : <PencilSimple />}
          {isEditing ? "View" : "Edit"}
        </Button>
        <Button intent="neutral" onClick={() => fileInputRef.current?.click()}>
          <FolderOpen />
          Open file
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown,.mdx,.txt,text/markdown,text/plain"
          hidden
          onChange={(event) => {
            void openFile(event.target.files?.[0]);
            // Lets the same file be opened again.
            event.target.value = "";
          }}
        />
        <Button
          intent="neutral"
          disabled={source === "" && comments.length === 0}
          onClick={() => showDocument({ ...EMPTY_DRAFT })}
        >
          Clear
        </Button>
        <Button intent="neutral" onClick={toggleFullPage}>
          {isFullPage ? <ArrowsIn /> : <ArrowsOut />}
          {isFullPage ? "Exit full page" : "Full page"}
        </Button>
        {!isEditing && images.some((image) => !shownImages.has(image)) && (
          <Button
            intent="neutral"
            onClick={() => setShownImages(new Set(images))}
          >
            <ImageIcon />
            Load images
          </Button>
        )}
        {fileName && (
          <span className="min-w-0 truncate text-blue-400 dark:text-blue-800">
            {fileName}
          </span>
        )}
      </div>

      {!isSaved && (
        <p role="alert" className="full-page:mt-0 full-page:mb-3 mt-3">
          This browser cannot save the document, because it is too large or
          storage is turned off. Copy your comments before you close or reload
          this page.
        </p>
      )}

      <div
        className={cn(
          "full-page:mt-0 full-page:gap-4 mt-4 grid grid-cols-1 items-start gap-6",
          hasSidebar && "lg:grid-cols-[minmax(0,1fr)_20rem]",
        )}
      >
        {isEditing ? (
          <div className="relative">
            <Textarea
              aria-label="Markdown source"
              placeholder="Paste Markdown here, or drop a file"
              className="full-page:h-[calc(100svh-5.25rem)] h-[34rem]"
              value={source}
              onChange={(event) => {
                const newSource = event.target.value;
                const { inputType } = event.nativeEvent as InputEvent;
                const isWholeDocument =
                  source === "" && inputType === "insertFromPaste";
                setDraft({
                  source: newSource,
                  fileName: newSource === "" ? undefined : fileName,
                  isEdited: newSource !== "" && !isWholeDocument,
                  comments,
                });
                // Pasting a whole document means wanting to read it.
                if (isWholeDocument) setIsEditing(false);
              }}
            />
            {source === "" && (
              <Button
                intent="ghost"
                className="absolute bottom-2 left-2"
                onClick={() => showDocument({ source: EXAMPLE, comments: [] })}
              >
                Try an example
              </Button>
            )}
          </div>
        ) : (
          <div ref={containerRef} className="relative">
            <div className="rounded-lg bg-white dark:bg-blue-200">
              {error && (
                <p role="alert" className="px-6 pt-6">
                  {error} You can still read and change it with
                  &quot;Edit&quot;.
                </p>
              )}
              <MarkdownArticle
                ref={articleRef}
                document={document}
                shownImages={shownImages}
                commentedLines={commentedLines}
                onSelect={selectLine}
              />
            </div>
            {selected && (
              <Button
                size="sm"
                className="absolute z-10 mt-1.5 shadow-lg"
                style={{ top: selected.top, left: selected.left }}
                // Keeps the text selected.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setTarget(selected);
                  setSelected(undefined);
                }}
              >
                <ChatText />
                Comment
              </Button>
            )}
            {target && (
              <div
                className="absolute z-20 mt-1.5 max-w-full rounded-lg border border-blue-800 bg-white p-4 shadow-xl dark:border-blue-500 dark:bg-blue-200"
                style={{
                  top: target.top,
                  left: target.left,
                  width: FORM_WIDTH,
                }}
              >
                {/* Not keyed by target, so that picking another line keeps what
                    was already typed. */}
                <CommentForm
                  title={describeLocation(targetLocation)}
                  body={newBody}
                  onBodyChange={setNewBody}
                  onSave={(body) => {
                    const { anchor } = target;
                    const id = crypto.randomUUID();
                    setComments((current) => [
                      ...current,
                      { id, body, anchor },
                    ]);
                    cancelComment();
                  }}
                  onCancel={cancelComment}
                />
              </div>
            )}
          </div>
        )}

        <section
          aria-label="Comments"
          hidden={!hasSidebar}
          className="full-page:lg:top-17 full-page:lg:max-h-[calc(100svh-5.25rem)] lg:sticky lg:top-6 lg:max-h-[calc(100svh-3rem)] lg:overflow-y-auto"
        >
          <h2 className="mb-3 text-xl font-semibold tracking-tight">
            Comments
          </h2>
          <CommentList
            comments={located}
            onShow={showComment}
            onEdit={(id, body) =>
              setComments((current) =>
                current.map((comment) =>
                  comment.id === id ? { ...comment, body } : comment,
                ),
              )
            }
            onDelete={(id) =>
              setComments((current) =>
                current.filter((comment) => comment.id !== id),
              )
            }
          />
        </section>
      </div>
    </div>
  );
}

const EMPTY_DOCUMENT = renderMarkdown("");

/** Falls back to an empty document, so that the source stays within reach. */
function tryRender(source: string): {
  document: MarkdownDocument;
  error?: string;
} {
  try {
    return { document: renderMarkdown(source) };
  } catch (error) {
    if (!(error instanceof MarkdownError)) throw error;
    return { document: EMPTY_DOCUMENT, error: error.message };
  }
}

/** Other image addresses are relative to a file that this page does not have. */
function remoteImages(node: Root | RootContent): string[] {
  if (node.type === "element" && node.tagName === "img") {
    const { src } = node.properties;
    return typeof src === "string" && /^https?:\/\//i.test(src) ? [src] : [];
  }
  return "children" in node ? node.children.flatMap(remoteImages) : [];
}

/** The text or, without any text, the element that `anchor` is about. */
function placeOf(
  anchor: Anchor,
  document: MarkdownDocument,
  article: HTMLElement,
): Range | Element {
  const location = locate(document, anchor);
  const [range] =
    location && location.end > location.start
      ? toRanges(article, [location])
      : [];
  const marker = article.querySelector(`[data-line="${location?.startLine}"]`);
  return range ?? marker?.parentElement ?? article;
}

function positionOf(
  anchor: Anchor,
  document: MarkdownDocument,
  article: HTMLElement,
  container: HTMLElement,
) {
  const place = placeOf(anchor, document, article);
  return positionBelow(place.getBoundingClientRect(), container);
}

/** Below `rect` and within the container, as far as the form fits. */
function positionBelow(rect: DOMRect, container: HTMLElement) {
  const bounds = container.getBoundingClientRect();
  const maxLeft = Math.max(0, bounds.width - FORM_WIDTH);
  return {
    top: rect.bottom - bounds.top,
    left: Math.min(Math.max(0, rect.left - bounds.left), maxLeft),
  };
}
