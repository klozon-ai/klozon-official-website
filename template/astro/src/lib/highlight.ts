/**
 * Tiny, dependency-free syntax highlighter for the site's code blocks.
 *
 * It runs at build time (Astro frontmatter) and returns escaped HTML made of
 * the `.tok-*` spans defined in styles/global.css + tokens.css. Every fragment
 * is HTML-escaped, so the result is safe to inject with `set:html` — and the
 * copy buttons keep working because `<pre>.textContent` still yields the
 * original plaintext.
 */

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

// Alternation order matters: the first group that matches at a position wins.
const TOKEN_SOURCE = [
  String.raw`(?<comment>#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
  String.raw`(?<key>"(?:\\.|[^"\\])*"(?=\s*:))`,
  String.raw`(?<str>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60)`,
  String.raw`(?<url>https?:\/\/[^\s"'|<>\x60]+)`,
  String.raw`(?<flag>(?<![\w-])--?[A-Za-z][\w-]*)`,
  String.raw`(?<num>\b\d+(?:\.\d+)*\b)`,
  String.raw`(?<cmd>\b(?:klz|curl|npx|cd|sh|pnpm|npm|chmod|irm|iex|node|git|source|echo|export)\b)`,
  String.raw`(?<fn>\b(?:createKlozonClient|list|map|describe)\b(?=\s*\())`,
  String.raw`(?<kw>\b(?:import|from|const|let|var|await|async|return|new|type|interface|extends|default|as|of|in|true|false|null|undefined|void)\b)`,
].join("|");

const TOKEN_RE = new RegExp(TOKEN_SOURCE, "g");

const CLASS_BY_GROUP: Record<string, string> = {
  comment: "tok-c",
  key: "tok-k",
  str: "tok-s",
  url: "tok-s",
  flag: "tok-flag",
  num: "tok-n",
  cmd: "tok-cmd",
  fn: "tok-cmd",
  kw: "tok-w",
};

const GROUP_NAMES = Object.keys(CLASS_BY_GROUP);

/** Highlight a code snippet into a safe HTML string. */
export function highlight(code: string): string {
  let html = "";
  let cursor = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(code)) !== null) {
    if (match.index > cursor) html += escapeHtml(code.slice(cursor, match.index));

    const groups = match.groups ?? {};
    const group = GROUP_NAMES.find((name) => groups[name] !== undefined);
    html += group
      ? `<span class="${CLASS_BY_GROUP[group]}">${escapeHtml(match[0])}</span>`
      : escapeHtml(match[0]);

    cursor = match.index + match[0].length;
  }

  if (cursor < code.length) html += escapeHtml(code.slice(cursor));
  return html;
}
