import { test } from "node:test";
import assert from "node:assert";
import { extractLinks } from "../src/extract.js";

test("finds inline links", () => {
  assert.deepEqual(extractLinks("see [docs](https://example.com) and [x](./a.md)"), ["https://example.com", "./a.md"]);
});

test("finds reference style links", () => {
  const md = "see [docs][ref] and [x][other]\n\n[ref]: https://example.com\n[other]: ./a.md";
  assert.deepEqual(extractLinks(md), ["https://example.com", "./a.md"]);
});

test("finds shortcut reference links", () => {
  const md = "see [docs]\n\n[docs]: https://example.com";
  assert.deepEqual(extractLinks(md), ["https://example.com"]);
});

test("reference labels are case-insensitive", () => {
  const md = "see [docs][REF]\n\n[ref]: https://example.com";
  assert.deepEqual(extractLinks(md), ["https://example.com"]);
});

test("empty ref in full reference link uses the text as label", () => {
  const md = "see [docs][]\n\n[docs]: https://example.com";
  assert.deepEqual(extractLinks(md), ["https://example.com"]);
});

test("skips reference links with no definition", () => {
  assert.deepEqual(extractLinks("see [docs][missing]"), []);
});

test("definition lines are not emitted as links", () => {
  const md = "see [docs][ref]\n\n[ref]: https://example.com";
  assert.deepEqual(extractLinks(md), ["https://example.com"]);
});

test("finds autolinks", () => {
  assert.deepEqual(extractLinks("see <https://example.com> and <http://example.org/path>"), ["https://example.com", "http://example.org/path"]);
});

test("finds email autolinks", () => {
  assert.deepEqual(extractLinks("mail <foo@example.com>"), ["foo@example.com"]);
});

test("ignores angle brackets that are not autolinks", () => {
  assert.deepEqual(extractLinks("a <b> c"), []);
});

test("finds mixed inline, reference, and autolink links in order", () => {
  const md = "see [docs](https://example.com), [x][ref], and <https://example.org>\n\n[ref]: ./a.md";
  assert.deepEqual(extractLinks(md), ["https://example.com", "./a.md", "https://example.org"]);
});
