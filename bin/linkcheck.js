#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { findMissingLinks } from "../src/check.js";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: linkcheck <file.md> [more files]");
  process.exit(2);
}
for (const f of files) {
  const markdown = readFileSync(f, "utf8");
  for (const { target, line } of findMissingLinks(markdown, f)) {
    console.log(`${f}:${line}: missing ${target}`);
  }
}
