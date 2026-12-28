"use client";

import { CaretDown, CaretRight } from "@phosphor-icons/react";
import { useCallback, useDeferredValue, useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { CopyButton } from "@/components/CopyButton";
import { Checkbox, OptionGroup } from "@/components/Options";
import { Textarea } from "@/components/Textarea";
import {
  formatJson,
  JsonError,
  type JsonLine,
  type JsonNode,
  nestedIds,
  parseJson,
  sortKeys,
  toLines,
} from "@/lib/json";
import { cn } from "@/lib/utils";

const EXAMPLE = `{"name":"brick","id":12345678901234567890,"inStock":true,"size":{"studs":[4,2],"height":9.60},"colors":[{"name":"blue","hex":"#1c448e"},{"name":"white","hex":"#fefefd"}],"discontinued":null}`;

const INDENTS = { "2": "  ", "4": "    ", tab: "\t" };
type Indent = keyof typeof INDENTS;

const PANE_HEIGHT = "h-80 lg:h-[34rem]";

type ParseResult = { root?: JsonNode; error?: JsonError };

function parse(text: string): ParseResult {
  if (text.trim() === "") return {};
  try {
    return { root: parseJson(text) };
  } catch (error) {
    if (error instanceof JsonError) return { error };
    throw error;
  }
}

export function JsonFormatter() {
  const [text, setText] = useState("");
  const [isSorted, setIsSorted] = useState(false);
  const [indent, setIndent] = useState<Indent>("2");
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set());

  // Keeps typing responsive while a large document re-renders.
  const deferredText = useDeferredValue(text);
  const { root: parsed, error } = useMemo(
    () => parse(deferredText),
    [deferredText],
  );
  const root = useMemo(
    () => (parsed && isSorted ? sortKeys(parsed) : parsed),
    [parsed, isSorted],
  );
  const lines = useMemo(
    () => (root ? toLines(root, collapsed) : []),
    [root, collapsed],
  );
  // Only made when copying, because they can be large.
  const getFormatted = useCallback(
    () => (root ? formatJson(root, INDENTS[indent]) : ""),
    [root, indent],
  );
  const getMinified = useCallback(() => (root ? formatJson(root) : ""), [root]);

  const updateText = (newText: string) => {
    setText(newText);
    // Collapsed nodes are identified by their position in the old text.
    setCollapsed(new Set());
  };

  const toggle = (id: number) => {
    const newCollapsed = new Set(collapsed);
    if (!newCollapsed.delete(id)) newCollapsed.add(id);
    setCollapsed(newCollapsed);
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Checkbox label="Sort keys" checked={isSorted} onChange={setIsSorted} />
        <OptionGroup
          label="Indent"
          options={[
            { value: "2", label: "2 spaces" },
            { value: "4", label: "4 spaces" },
            { value: "tab", label: "Tab" },
          ]}
          value={indent}
          onChange={setIndent}
        />
        <Button
          intent="neutral"
          disabled={!root}
          onClick={() => root && setCollapsed(new Set(nestedIds(root)))}
        >
          Collapse all
        </Button>
        <Button
          intent="neutral"
          disabled={collapsed.size === 0}
          onClick={() => setCollapsed(new Set())}
        >
          Expand all
        </Button>
        <CopyButton
          intent="primary"
          disabled={!root}
          text={getFormatted}
          label="Copy"
        />
        <CopyButton disabled={!root} text={getMinified} label="Copy minified" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[2fr_3fr]">
        <Textarea
          aria-label="JSON input"
          placeholder="Paste JSON here"
          className={PANE_HEIGHT}
          value={text}
          onChange={(event) => updateText(event.target.value)}
        />
        <section
          aria-label="Formatted JSON"
          className={cn(
            "min-w-0 overflow-hidden rounded-lg bg-white dark:bg-blue-200",
            PANE_HEIGHT,
          )}
        >
          {error ? (
            <ErrorMessage error={error} />
          ) : root ? (
            <JsonLines
              lines={lines}
              indent={INDENTS[indent]}
              onToggle={toggle}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Button intent="ghost" onClick={() => updateText(EXAMPLE)}>
                Try an example
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function ErrorMessage({ error }: { error: JsonError }) {
  // Shows the part of the line around the error, which can be very long.
  const start = Math.max(0, error.column - 21);
  const excerpt = error.excerpt.slice(start, start + 48).replaceAll("\t", " ");
  return (
    <div role="alert" className="p-4">
      <p className="font-medium">
        Line {error.line}, column {error.column}
      </p>
      <p className="mt-1 break-words">{error.message}</p>
      <pre className="mt-4 overflow-x-auto font-mono text-sm">
        {excerpt}
        {"\n"}
        <span className="text-orange-400 dark:text-orange-500">
          {" ".repeat(error.column - 1 - start)}^
        </span>
      </pre>
    </div>
  );
}

/** Longer documents only render the lines around the visible ones. */
const MAX_RENDERED_LINES = 1000;
const LINES_PER_WINDOW = 150;
const LINES_ABOVE_VIEW = 50;
/** Browsers limit the height of an element, Firefox to about this much. */
const MAX_HEIGHT = 15_000_000;

type JsonLinesProps = {
  lines: JsonLine[];
  indent: string;
  onToggle: (id: number) => void;
};

function JsonLines({ lines: allLines, indent, onToggle }: JsonLinesProps) {
  const [scrollTop, setScrollTop] = useState(0);
  // The h-6 of a line, in pixels. It depends on the browser's font size.
  const [lineHeight] = useState(
    () => 1.5 * parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  const maxLines = Math.floor(MAX_HEIGHT / lineHeight);
  const isCut = allLines.length > maxLines;
  const lines = useMemo(
    () => (isCut ? allLines.slice(0, maxLines) : allLines),
    [allLines, isCut, maxLines],
  );
  const isWindowed = lines.length > MAX_RENDERED_LINES;
  // Moves in steps, so that scrolling does not re-render on every line.
  const firstVisible = Math.floor(scrollTop / lineHeight / 25) * 25;
  const first = isWindowed
    ? Math.max(0, Math.min(firstVisible, lines.length - 1) - LINES_ABOVE_VIEW)
    : 0;
  const rendered = isWindowed
    ? lines.slice(first, first + LINES_PER_WINDOW)
    : lines;

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Formatted JSON lines"
      className="h-full overflow-auto rounded-lg py-3 font-mono text-sm focus-visible:-outline-offset-2"
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <div
        className="w-max min-w-full"
        style={{
          height: lines.length * lineHeight,
          paddingTop: first * lineHeight,
        }}
      >
        {rendered.map((line, index) => (
          <Line
            key={first + index}
            line={line}
            indent={indent}
            onToggle={onToggle}
          />
        ))}
      </div>
      {isCut && (
        <p className="px-4 pt-3 font-sans text-base">
          Only the first {maxLines.toLocaleString("en")} lines fit here.
          Collapse some sections to see more. Copying includes everything.
        </p>
      )}
    </div>
  );
}

const VALUE_COLORS = {
  string: "text-moonstone-300 dark:text-moonstone-700",
  number: "text-orange-300 dark:text-orange-700",
  literal: "text-orange-300 dark:text-orange-700",
  bracket: "",
};

type LineProps = {
  line: JsonLine;
  indent: string;
  onToggle: (id: number) => void;
};

function Line({ line, indent, onToggle }: LineProps) {
  const { depth, key, kind, text, hasComma, fold } = line;
  return (
    <div className="flex h-6 items-center pr-4 whitespace-pre hover:bg-blue-950 dark:hover:bg-blue-300/60">
      <span className="flex w-9 shrink-0 justify-center">
        {fold && (
          <button
            type="button"
            className="flex size-6 items-center justify-center rounded-sm text-blue-600 hover:bg-blue-900 dark:text-blue-800 dark:hover:bg-blue-400"
            aria-expanded={!fold.isCollapsed}
            aria-label={`${key ?? "Item"} contents`}
            onClick={() => onToggle(fold.id)}
          >
            {fold.isCollapsed ? <CaretRight /> : <CaretDown />}
          </button>
        )}
      </span>
      <span style={{ tabSize: 4 }}>
        {indent.repeat(depth)}
        {key !== undefined && (
          <>
            <span className="text-blue-600 dark:text-blue-800">{key}</span>
            {": "}
          </>
        )}
        <span className={VALUE_COLORS[kind]}>{text}</span>
        {fold?.isCollapsed && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              className="mx-1 rounded-sm bg-blue-950 px-1.5 text-xs leading-5 text-blue-400 hover:bg-blue-900 dark:bg-blue-300 dark:text-blue-800 dark:hover:bg-blue-400"
              onClick={() => onToggle(fold.id)}
            >
              {fold.size} {kindOfMembers(text, fold.size)}
            </button>
            {fold.close}
          </>
        )}
        {hasComma && ","}
      </span>
    </div>
  );
}

function kindOfMembers(open: string, size: number) {
  if (open === "{") return size === 1 ? "key" : "keys";
  return size === 1 ? "item" : "items";
}
