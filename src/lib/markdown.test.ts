import assert from "node:assert/strict";
import { test } from "node:test";

import {
  anchorToLine,
  anchorToText,
  type Comment,
  formatComments,
  locate,
  LINE_MARKER,
  locateComments,
  MarkdownError,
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

void test("does not put markers inside links", () => {
  const { tree, text } = renderMarkdown(
    '<a href="https://a.dev">\n<p>One</p>\n</a>\n\n[Two](https://a.dev)',
  );
  assert.match(text, /One\s+Two/);
  assert.equal(JSON.stringify(tree).split(LINE_MARKER).length - 1, 1);
});

void test("removes unsafe HTML", () => {
  const { tree } = renderMarkdown(
    '<script>x()</script>\n\n<img src="x" onerror="x()">\n\n[a](javascript:x())',
  );
  assert.doesNotMatch(JSON.stringify(tree), /script|onerror/i);
});

const text = "same\n\nother words\n\nsame";

void test("removes names that would replace properties of the document", () => {
  const { tree } = renderMarkdown(
    '<img name="body" id="body" src="https://a.dev/a.png"> <a name="b" id="c">x</a>',
  );
  const json = JSON.stringify(tree);
  assert.doesNotMatch(json, /"body"/);
  assert.match(json, /"name":"b"/);
  assert.match(json, /"id":"c"/);
});

void test("refuses documents that are too large to show", () => {
  for (const source of [
    "<div>".repeat(300),
    "<div>".repeat(5000),
    "a\n".repeat(500_001),
  ]) {
    assert.throws(() => renderMarkdown(source), MarkdownError);
  }
  assert.doesNotThrow(() => renderMarkdown("<div>".repeat(150)));
});

void test("finds lines again after an edit", () => {
  const anchor = anchorToLine(renderMarkdown(text), 5)!;
  const line = (source: string) =>
    locate(renderMarkdown(source), anchor)?.startLine;
  assert.equal(line(text), 5);
  assert.equal(line("New\n\n" + text), 7);
  // Rather than moving to the other "same", or to a new one.
  assert.equal(line("same\n\n" + text), undefined);
  assert.equal(line("same\n\nother words\n\nsame!"), undefined);
});

void test("finds selected text again after an edit", () => {
  const document = renderMarkdown(text);
  const start = document.text.indexOf("words");
  const anchor = anchorToText(document, start, start + 5);
  const line = (source: string) =>
    locate(renderMarkdown(source), anchor)?.startLine;
  assert.equal(line(text), 3);
  assert.equal(line("Some words\n\n" + text), 5);
  assert.equal(line("same\n\n\nother **words**!"), 4);
  assert.equal(line("same"), undefined);

  const last = document.text.lastIndexOf("same");
  const repeated = anchorToText(document, last, last + 4);
  const edited = renderMarkdown("same\n\nother words\n\nchanged");
  assert.equal(locate(document, repeated)?.startLine, 5);
  assert.equal(locate(edited, repeated), undefined);
});

void test("formats comments in document order, with lost ones last", () => {
  const document = renderMarkdown("# One\n\nTwo\nthree");
  const start = document.text.indexOf("Two");
  const comments: Comment[] = [
    { id: "1", body: "C", anchor: anchorToLine(renderMarkdown("gone"), 1)! },
    { id: "2", body: "B", anchor: anchorToText(document, start, start + 6) },
    { id: "3", body: "A", anchor: anchorToLine(document, 1)! },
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

## Not found after an edit

> gone

C
`,
  );
});
