#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { extractLinks } from "../src/extract.js";
import { checkUrl } from "../src/check.js";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: linkcheck <file.md> [more files]");
  process.exit(2);
}
for (const f of files) {
  for (const link of extractLinks(readFileSync(f, "utf8"))) {
    if (/^https?:\/\//i.test(link)) {
      const r = await checkUrl(link);
      if (!r.ok) {
        const reason = r.error ? r.error : `HTTP ${r.status}`;
        console.log(`${f}: ${link} (${reason})`);
      }
    } else {
      console.log(`${f}: ${link}`);
    }
  }
}
