// Extract link targets from Markdown text.
// Handles inline links [text](url). Reference links and autolinks are left for later tasks.
export function extractLinks(markdown) {
  const links = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(markdown))) links.push(m[1]);
  return links;
}
