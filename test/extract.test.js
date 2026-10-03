import { test } from "node:test";
import assert from "node:assert";
import { extractLinks } from "../src/extract.js";

test("finds inline links", () => {
  assert.deepEqual(extractLinks("see [docs](https://example.com) and [x](./a.md)"), ["https://example.com", "./a.md"]);
});
