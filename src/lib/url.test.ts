import assert from "node:assert/strict";
import { test } from "node:test";

import { decodeUrl, encodeUrl } from "./url.ts";

void test("encodes for each part of a URL", () => {
  const url = "https://a.dev/é b?q=1+2&r=😀#x";
  assert.equal(encodeUrl(url, "component"), encodeURIComponent(url));
  assert.equal(encodeUrl(url, "url"), encodeURI(url));
  assert.equal(encodeUrl("a b+c&é", "form"), "a+b%2Bc%26%C3%A9");
  assert.equal(encodeUrl("", "form"), "");
});

void test("keeps the parts of a full URL that are already valid", () => {
  assert.equal(
    encodeUrl("http://[::1]:80/caf%C3%A9 b?q=A%26B&r=100%", "url"),
    "http://[::1]:80/caf%C3%A9%20b?q=A%26B&r=100%25",
  );
  assert.equal(encodeUrl("100%25", "url"), "100%25");
  assert.equal(encodeUrl("100%25", "component"), "100%2525");
});

void test("encodes half a surrogate pair as a replacement character", () => {
  assert.equal(encodeUrl("\ud83d", "component"), "%EF%BF%BD");
  assert.equal(encodeUrl("😀", "component"), "%F0%9F%98%80");
});

void test("decodes what the encoder encodes", () => {
  const text = "https://a.dev/é b?q=1+2&r=😀#x 100% ñ 漢字";
  const plain = { plusAsSpace: false };
  assert.equal(decodeUrl(encodeUrl(text, "component"), plain).text, text);
  const form = { plusAsSpace: true };
  assert.equal(decodeUrl(encodeUrl(text, "form"), form).text, text);
});

void test("keeps + unless asked to read it as a space", () => {
  assert.equal(decodeUrl("a+b%2B", { plusAsSpace: false }).text, "a+b+");
  assert.equal(decodeUrl("a+b%2B", { plusAsSpace: true }).text, "a b+");
});

void test("leaves invalid sequences as they are", () => {
  assert.deepEqual(
    decodeUrl("100% %zz %FF %C3 %20%C3%A9", { plusAsSpace: false }),
    {
      text: "100% %zz %FF %C3  é",
      invalidCount: 4,
    },
  );
  // An overlong encoding of "/", which is not valid UTF-8.
  assert.deepEqual(decodeUrl("%C0%AF", { plusAsSpace: false }), {
    text: "%C0%AF",
    invalidCount: 1,
  });
});
