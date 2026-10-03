#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { extractLinks } from "../src/extract.js";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: linkcheck <file.md> [more files]");
  process.exit(2);
}
for (const f of files) {
  for (const link of extractLinks(readFileSync(f, "utf8"))) console.log(`${f}: ${link}`);
}
