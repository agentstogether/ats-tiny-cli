// Extract link targets from Markdown text.
// Handles inline links [text](url), reference links [text][ref] (and shortcut
// reference links [text]) with [ref]: url definitions, and autolinks
// <https://example.com> / <foo@example.com>.
export function extractLinks(markdown) {
  // Collect reference definitions first, then strip them so the definition
  // line itself is not scanned as a link.
  const definitions = new Map();
  const defRe = /^\s{0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))/gm;
  let m;
  while ((m = defRe.exec(markdown))) {
    const label = m[1].trim().toLowerCase();
    const url = m[2] ?? m[3];
    if (!definitions.has(label)) definitions.set(label, url);
  }
  const text = markdown.replace(/^\s{0,3}\[[^\]]+\]:\s*(?:<[^>]+>|\S+).*$/gm, "");

  const links = [];
  const linkRe = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]*)\]\[([^\]]*)\]|\[([^\]]+)\]|<([^>]+)>/g;
  while ((m = linkRe.exec(text))) {
    if (m[1] !== undefined) {
      // Inline link.
      links.push(m[2]);
    } else if (m[3] !== undefined) {
      // Full reference link; empty ref means the text is the label.
      const label = (m[4].trim() || m[3]).trim().toLowerCase();
      const url = definitions.get(label);
      if (url) links.push(url);
    } else if (m[5] !== undefined) {
      // Shortcut reference link.
      const url = definitions.get(m[5].trim().toLowerCase());
      if (url) links.push(url);
    } else if (m[6] !== undefined) {
      // Autolink: scheme URL or email.
      const target = m[6].trim();
      if (/^[a-zA-Z][a-zA-Z0-9+.-]{1,31}:/.test(target) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
        links.push(target);
      }
    }
  }
  return links;
}
