import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type Comment,
  formatComments,
  locate,
  locateComments,
  renderMarkdown,
} from "./markdown.ts";

/** Each block as its line numbers and its rendered text. */
const summarize = (source: string) => {
  const { blocks, text } = renderMarkdown(source);
  return blocks.map(({ startLine, endLine, start, end }) => [
    startLine,
    endLine,
    text.slice(start, end),
  ]);
};

void test("makes a block of each heading, paragraph, list item and row", () => {
  const source = [
    "# Title",
    "",
    "Two",
    "*lines*",
    "",
    "- one",
    "  - nested",
    "",
    "| a | b |",
    "| - | - |",
    "| 1 | 2 |",
  ].join("\n");
  assert.deepEqual(summarize(source), [
    [1, 1, "Title"],
    [3, 4, "Two\nlines"],
    [6, 6, "one"],
    [7, 7, "nested"],
    [9, 9, "ab"],
    [11, 11, "12"],
  ]);
});

void test("makes a block of each line of code that is not blank", () => {
  assert.deepEqual(summarize("```js\na\n\n  b\n```"), [
    [2, 2, "a"],
    [4, 4, "  b"],
  ]);
  assert.deepEqual(summarize("Text\n\n    a\n    b"), [
    [1, 1, "Text"],
    [3, 3, "a"],
    [4, 4, "b"],
  ]);
});

void test("removes unsafe HTML", () => {
  const { tree } = renderMarkdown(
    '<script>x()</script>\n\n<img src="x" onerror="x()">\n\n[a](javascript:x())',
  );
  assert.doesNotMatch(JSON.stringify(tree), /script|onerror/i);
});

void test("finds quotes again after an edit", () => {
  const document = renderMarkdown("New\n\nsame\n\nother\n\nsame");
  const line = (quote: string, line: number) =>
    locate(document, { kind: "line", quote, line })?.startLine;
  assert.equal(line("same", 1), 3);
  assert.equal(line("same", 6), 7);
  assert.equal(line("gone", 3), undefined);
  assert.equal(
    locate(document, { kind: "text", quote: "the", offset: 0 })?.startLine,
    5,
  );
  assert.equal(
    locate(document, { kind: "text", quote: "gone", offset: 0 }),
    undefined,
  );
});

void test("formats comments in document order, with lost ones last", () => {
  const document = renderMarkdown("# One\n\nTwo\nthree");
  const comments: Comment[] = [
    { id: "1", body: "C", anchor: { kind: "line", quote: "gone", line: 1 } },
    {
      id: "2",
      body: "B",
      anchor: { kind: "text", quote: "Two\nth", offset: 4 },
    },
    { id: "3", body: "A", anchor: { kind: "line", quote: "# One", line: 1 } },
  ];
  assert.equal(
    formatComments(locateComments(document, comments), "a.md"),
    `# Comments on a.md

## Line 1

> # One

A

## Lines 3-4

> Two
> th

B

## No longer in the text

> gone

C
`,
  );
});
