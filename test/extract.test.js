import { test } from "node:test";
import assert from "node:assert";
import { extractLinks } from "../src/extract.js";

test("finds inline links", () => {
  assert.deepEqual(extractLinks("see [docs](https://example.com) and [x](./a.md)"), [
    { target: "https://example.com", line: 1 },
    { target: "./a.md", line: 1 },
  ]);
});

test("reports the line number of each link", () => {
  assert.deepEqual(extractLinks("line one\nline two [x](./a.md)\nline three [y](./b.md)"), [
    { target: "./a.md", line: 2 },
    { target: "./b.md", line: 3 },
  ]);
});
