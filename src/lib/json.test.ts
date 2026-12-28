import assert from "node:assert/strict";
import { test } from "node:test";

import {
  formatJson,
  JsonError,
  nestedIds,
  parseJson,
  sortKeys,
  toLines,
} from "./json.ts";

const format = (source: string) => formatJson(parseJson(source), "  ");

void test("formats like JSON.stringify", () => {
  const value = {
    a: [1, -2.5e10, [], {}, [{}]],
    b: { c: null, d: [true, false] },
    'quo"te': "line\nbreak \u00e9 \\",
  };
  const source = JSON.stringify(value);
  assert.equal(format(source), JSON.stringify(value, null, 2));
  assert.equal(formatJson(parseJson(format(source))), source);
  assert.equal(
    formatJson(parseJson(source), "\t"),
    JSON.stringify(value, null, "\t"),
  );
});

void test("keeps numbers, escapes, duplicate keys and key order", () => {
  const source = String.raw`{"b":12345678901234567890,"2":1.0,"1":"\u00e9","b":1E5,"__proto__":0}`;
  assert.equal(formatJson(parseJson(source)), source);
});

void test("accepts exactly what JSON.parse accepts", () => {
  const sources = [
    ..."0|-0|1e5|01|1.|.5|-|+1|1e|NaN|tru|nullx|true false".split("|"),
    ...'""|"a|"\\x"|"\\u12"|"\\u12aF"|"\t"|\'a\''.split("|"),
    ..."[]|[|]|[1,]|[,1]|[1 2]|[1,,2]| [ 1 , 2 ] |[1]]".split("|"),
    ...'{}|{|{"a"}|{"a":}|{"a":1,}|{a:1}|{"a":1 "b":2}|{"a" : 1}'.split("|"),
    "",
    " \n ",
    "\u00a01",
  ];
  for (const source of sources) {
    let isValid = true;
    try {
      JSON.parse(source);
    } catch {
      isValid = false;
    }
    if (isValid) assert.doesNotThrow(() => parseJson(source), source);
    else assert.throws(() => parseJson(source), JsonError, source);
  }
});

void test("reports where an error is", () => {
  assert.throws(() => parseJson('{\n  "a": 1,\n}'), {
    message: "Remove the comma before }",
    line: 2,
    column: 9,
    excerpt: '  "a": 1,',
  });
  assert.throws(() => parseJson("[1"), {
    message: "Expected , or ], but the text ended",
  });
});

void test("reports JSON that is nested too deeply", () => {
  const nest = (depth: number) => "[".repeat(depth) + "]".repeat(depth);
  assert.equal(formatJson(sortKeys(parseJson(nest(1000)))), nest(1000));
  assert.throws(() => parseJson(nest(1001)), JsonError);
  assert.doesNotThrow(() => parseJson(`[${"[],".repeat(2000)}[]]`));
});

void test("sorts keys at every level, but not arrays", () => {
  const root = parseJson('{"b":[{"d":1,"c":2},0],"B":1,"a":{"2":1,"10":2}}');
  assert.equal(
    formatJson(sortKeys(root)),
    '{"B":1,"a":{"10":2,"2":1},"b":[{"c":2,"d":1},0]}',
  );
});

void test("leaves out the contents of collapsed nodes", () => {
  const root = parseJson('{"a":[1,2],"b":{"c":[3]}}');
  assert.equal(nestedIds(root).length, 3);
  const lines = toLines(root, new Set(nestedIds(root)));
  assert.deepEqual(
    lines.map(({ key, text, hasComma, fold }) => [
      key,
      text,
      hasComma,
      fold?.size,
    ]),
    [
      [undefined, "{", false, 2],
      ['"a"', "[", true, 2],
      ['"b"', "{", false, 1],
      [undefined, "}", false, undefined],
    ],
  );
});
