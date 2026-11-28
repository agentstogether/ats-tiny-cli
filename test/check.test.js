import { test } from "node:test";
import assert from "node:assert";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { findMissingLinks } from "../src/check.js";

function setup(files) {
  const dir = mkdtempSync(join(tmpdir(), "linkcheck-"));
  for (const [name, content] of Object.entries(files)) {
    const p = join(dir, name);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return dir;
}

test("reports a missing relative file link with its line number", () => {
  const dir = setup({ "a.md": "see [x](./missing.md)" });
  assert.deepEqual(findMissingLinks("see [x](./missing.md)", join(dir, "a.md")), [
    { target: "./missing.md", line: 1 },
  ]);
});

test("does not report a relative file link that exists", () => {
  const dir = setup({ "a.md": "see [x](./b.md)", "b.md": "" });
  assert.deepEqual(findMissingLinks("see [x](./b.md)", join(dir, "a.md")), []);
});

test("strips anchors before checking the file", () => {
  const dir = setup({ "a.md": "see [x](./b.md#anchor)", "b.md": "" });
  assert.deepEqual(findMissingLinks("see [x](./b.md#anchor)", join(dir, "a.md")), []);
  assert.deepEqual(findMissingLinks("see [x](./missing.md#anchor)", join(dir, "a.md")), [
    { target: "./missing.md#anchor", line: 1 },
  ]);
});

test("resolves ../ relative to the Markdown file", () => {
  const dir = setup({ "sub/a.md": "see [x](../b.md)", "b.md": "" });
  assert.deepEqual(findMissingLinks("see [x](../b.md)", join(dir, "sub/a.md")), []);
  assert.deepEqual(findMissingLinks("see [x](../missing.md)", join(dir, "sub/a.md")), [
    { target: "../missing.md", line: 1 },
  ]);
});

test("ignores http links and same-file anchors", () => {
  const dir = setup({ "a.md": "see [x](https://example.com) and [y](#anchor)" });
  assert.deepEqual(findMissingLinks("see [x](https://example.com) and [y](#anchor)", join(dir, "a.md")), []);
});
