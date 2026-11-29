const KEYWORDS = new Set([
  "func", "let", "var", "if", "else", "return", "struct", "class", "enum",
  "import", "package", "fun", "val", "when", "object", "private", "public",
  "final", "override", "static", "const", "true", "false", "null", "nil",
  "switch", "case", "for", "while", "break", "continue", "try", "catch",
  "throw", "new", "this", "self", "super", "in", "as", "is", "typealias",
  "protocol", "extension", "guard", "defer", "internal", "open", "data",
  "companion", "override", "suspend", "interface", "void", "int", "bool",
]);

function esc(value: string) {
  return value
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">");
}

export function highlight(source: string) {
  let out = "";
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    if (source.startsWith("//", i) || (ch === "#" && (i === 0 || source[i - 1] === "\n"))) {
      const end = source.indexOf("\n", i);
      const slice = source.slice(i, end === -1 ? n : end);
      out += `<span class="tok-c">${esc(slice)}</span>`;
      i += slice.length;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      let j = i + 1;
      while (j < n && source[j] !== q && source[j] !== "\n") {
        if (source[j] === "\\") j += 1;
        j += 1;
      }
      if (j < n && source[j] === q) j += 1;
      out += `<span class="tok-s">${esc(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z_]/.test(source[i - 1] ?? ""))) {
      let j = i;
      while (j < n && /[0-9a-fA-FxX.]/.test(source[j] ?? "")) j += 1;
      out += `<span class="tok-n">${esc(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(source[j] ?? "")) j += 1;
      const word = source.slice(i, j);
      out += KEYWORDS.has(word) ? `<span class="tok-k">${esc(word)}</span>` : esc(word);
      i = j;
      continue;
    }
    out += esc(ch);
    i += 1;
  }
  return out;
}
