import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { extractLinks } from "./extract.js";

// A link is a relative file link if it has no scheme (e.g. https:, mailto:)
// and is not a same-file anchor (#...).
function isRelativeFileLink(target) {
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) return false;
  if (target.startsWith("#")) return false;
  return true;
}

// Returns the relative file links that do not resolve to an existing file,
// each as { target, line }. Anchors are stripped before checking.
export function findMissingLinks(markdown, filePath) {
  const missing = [];
  for (const { target, line } of extractLinks(markdown)) {
    if (!isRelativeFileLink(target)) continue;
    const pathPart = target.split("#")[0];
    if (!pathPart) continue;
    const resolved = resolve(dirname(filePath), pathPart);
    if (!existsSync(resolved)) missing.push({ target, line });
  }
  return missing;
}
