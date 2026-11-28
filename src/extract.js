// Extract link targets from Markdown text.
// Handles inline links [text](url). Reference links and autolinks are left for later tasks.
export function extractLinks(markdown) {
  const links = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(markdown))) {
    const line = markdown.slice(0, m.index).split("\n").length;
    links.push({ target: m[1], line });
  }
  return links;
}
