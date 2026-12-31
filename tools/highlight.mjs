// A small syntax highlighter for the languages the course uses.
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const span = (c, s) => `<span class="${c}">${esc(s)}</span>`;
const KW = new Set('and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case self'.split(' '));
const PY = /(#[^\n]*)|([rbftRBFT]{0,2}(?:"""[\s\S]*?"""|\'\'\'[\s\S]*?\'\'\'|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(^[ \t]*@[\w.]+)|(\b0[xbo][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d+)?(?:e-?\d+)?\b)|([A-Za-z_]\w*)(?=(\s*\()?)|([\s\S])/gm;
export const python = src => src.replace(PY, function (m, com, str, dec, num, id, call, other) {
  if (com) return span('c', com);
  if (str) return str.split('\n').map(l => span('s', l)).join('\n');
  if (dec) return span('a', dec);
  if (num) return span('n', num);
  // soft keywords: words that are special only at the start of a line
  if (['type', 'match', 'case', 'lazy'].includes(id)) { const all = arguments[arguments.length - 1], at = arguments[arguments.length - 2]; const line = all.slice(all.lastIndexOf('\n', at) + 1).split('\n')[0], rest = all.slice(at + id.length).split('\n')[0]; return /^\s*$/.test(all.slice(all.lastIndexOf('\n', at) + 1, at)) && /^\s+[\w[({"'*_-]/.test(rest) && (id === 'type' ? /=/.test(line) : id === 'lazy' ? /import/.test(line) : /:\s*(#.*)?$/.test(line) || / if |: /.test(line)) ? span('k', id) : call ? span('f', id) : esc(id); }
  if (id) return KW.has(id) ? span('k', id) : /^[A-Z][a-z]/.test(id) ? span('t', id) : call ? span('f', id) : esc(id);
  return esc(other);
});
const lines = (src, f) => src.split('\n').map(f).join('\n');
const PLAIN = /^(\w+Error|\w+Exception|\w+Warning|KeyboardInterrupt|StopIteration|\w+(\.\w+)+(Error|Exception)?)(?=:|$)/;
const text = src => lines(src, l => { const m = PLAIN.exec(l); return m && /Error|Exception|Warning|Interrupt|Iteration/.test(m[0]) ? span('er', m[0]) + esc(l.slice(m[0].length)) : /^Traceback /.test(l) ? span('c', l) : esc(l); });
const toml = src => lines(src, l => /^\s*#/.test(l) ? span('c', l) : /^\s*\[/.test(l) ? span('k', l) : l.replace(/^(\s*[\w.-]+)(\s*=\s*)(.*)$|([\s\S]+)/, (m, a, b, c, d) => d !== undefined ? esc(d) : span('t', a) + esc(b) + span('s', c)));
const json = src => src.replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(\d+(?:\.\d+)?|true|false|null)\b|([\s\S])/g, (m, s, c, n, o) => s ? span(c ? 't' : 's', s) + (c ? esc(c) : '') : n ? span('n', n) : esc(o));
const sh = src => lines(src, l => l.startsWith('$ ') ? span('p', '$ ') + `<b>${esc(l.slice(2))}</b>` : l.startsWith('#') ? span('c', l) : esc(l));

export function highlight(src, lang, marks = new Set()) {
  const html = lang === 'python' ? python(src) : lang === 'sh' ? sh(src) : lang === 'toml' ? toml(src) : lang === 'json' ? json(src) : lang === 'text' ? text(src) : esc(src);
  return html.split('\n').map((l, i) => `<span class="ln${marks.has(i + 1) ? ' hl' : ''}">${l}\n</span>`).join('');
}
