// Turns a lesson file (Markdown plus a few ::: blocks) into HTML.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { marked } from './vendor/marked.esm.js';
import { highlight } from './highlight.mjs';
import { stage } from './stage.mjs';
import { layout, memory } from './mem.mjs';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plainText = s => String(s).replace(/<[^>]+>|[`*]/g, '');
export const slug = s => s.toLowerCase().replace(/<[^>]+>|&\w+;/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');

export function parseFence(info) {
  const [lang = '', ...rest] = info.trim().match(/"[^"]*"|\S+="[^"]*"|\S+/g) ?? [];
  const o = { lang };
  for (const r of rest) { const m = /^([\w]+)[=:]"?([^"]*)"?$/.exec(r); if (m) o[m[1]] = m[2]; else o[r] = true; }
  if (lang === 'python') o.mode = ['run', 'test', 'plain'].find(m => o[m]) ?? (o.error ? 'error' : null);
  if (lang === 'sh') o.mode = o.run ? 'run' : 'plain';
  return o;
}
export const exampleKey = (code, o) => createHash('sha256').update(JSON.stringify([o.lang, code, o.mode, o.error ?? '', o.args ?? '', o.stdin ?? '', o.use ?? '', o.py ?? '', o.trace ?? '', o.extra ?? {}])).digest('hex').slice(0, 16);

// ```rust src=capstone/src/main.rs region=parse   pulls real project code into a lesson, so the two cannot drift apart.
function include(o) {
  let t = readFileSync(new URL('../projects/' + o.src, import.meta.url), 'utf8').trimEnd().split('\n');
  if (o.region) {
    const a = t.findIndex(l => l.trim() === `# region: ${o.region}`), b = t.findIndex((l, i) => i > a && l.trim() === '# endregion');
    if (a < 0 || b < 0) throw new Error(`no region ${o.region} in ${o.src}`);
    t = t.slice(a + 1, b);
    const pad = Math.min(...t.filter(l => l.trim()).map(l => /^ */.exec(l)[0].length));
    t = t.map(l => l.slice(pad));
  }
  return t.filter(l => !/^\s*# (region:|endregion)/.test(l)).join('\n');
}

// Split a file into prose, fences and ::: blocks.
export function split(src) {
  const out = [], L = src.split('\n');
  let buf = [];
  const flush = () => { if (buf.join('').trim()) out.push({ kind: 'md', text: buf.join('\n') }); buf = []; };
  for (let i = 0; i < L.length; i++) {
    const f = /^```(.*)$/.exec(L[i]);
    if (f) {
      flush(); const code = []; while (++i < L.length && !/^```\s*$/.test(L[i])) code.push(L[i]);
      const info = parseFence(f[1]);
      if (info.src) info.file ??= info.src.replace(/^[^/]+\//, '');
      out.push({ kind: 'code', info, code: info.src ? include(info) : code.join('\n') }); continue;
    }
    const c = /^::: (\w+)\s*(.*)$/.exec(L[i]);
    if (c) {
      flush(); const body = []; let depth = 1, fence = false;
      while (++i < L.length) {
        if (/^```/.test(L[i])) fence = !fence;
        if (!fence && /^::: \w/.test(L[i])) depth++;
        if (!fence && /^:::\s*$/.test(L[i]) && --depth === 0) break;
        body.push(L[i]);
      }
      if (depth) throw new Error(`unclosed ::: ${c[1]} ${c[2]}`);
      out.push({ kind: 'block', type: c[1], title: c[2], body: body.join('\n') }); continue;
    }
    buf.push(L[i]);
  }
  flush();
  return out;
}
const halves = body => { // split on a top-level --- line
  const L = body.split('\n'); let fence = false, depth = 0;
  for (let i = 0; i < L.length; i++) {
    if (/^```/.test(L[i])) fence = !fence;
    if (!fence && /^::: \w/.test(L[i])) depth++; if (!fence && /^:::\s*$/.test(L[i])) depth--;
    if (!fence && !depth && L[i] === '---') return [L.slice(0, i).join('\n'), L.slice(i + 1).join('\n')];
  }
  return [body, ''];
};
// Every code block of a lesson. "with=shop.py" hands an earlier block of the same lesson to this one as a file.
export function allCode(src) {
  const r = [], files = {};
  const walk = t => { for (const s of split(t)) { if (s.kind === 'code') { link(s, files); r.push(s); } if (s.kind === 'block') { if (s.type === 'trace') { const c = split(s.body.split(/^@ /m)[0]).find(x => x.kind === 'code'); c.info.trace = 1; link(c, files); r.push(c); } else for (const h of halves(s.body)) walk(h); } } };
  walk(src); return r;
}
export function link(s, files) {
  if (s.info.with) s.info.extra = Object.fromEntries(s.info.with.split(',').map(f => { if (files[f] === undefined) throw new Error(`with=${f}: no earlier block has file=${f}`); return [f, files[f]]; }));
  if (s.info.file) files[s.info.file] = s.code;
}
// "@ 3" is the state after line 3 has run, "@ ?3" just before it, "@ start" and "@ end" the first and the last; "@ 3 x2" skips to the second time
export function steps(t, specs, warn) {
  const ev = t.events; let i = 0;
  return specs.map(sp => {
    const [w, x] = sp.split(/\s+x/), n = +w.replace('?', '');
    if (w === 'start') return { ...ev[0], at: 0 };
    if (w === 'end') return { ...ev.at(-1), at: 0 };
    let j = i - 1; for (let k = 0; k < +(x ?? 1); k++) { j = ev.findIndex((e, q) => q > j && e.line === n && e.ev === 'line'); if (j < 0) { warn(`trace: line ${sp} never runs after the step before it`); return { ...ev.at(-1), at: n }; } }
    if (w.startsWith('?')) { i = j; return { ...ev[j], at: n }; }
    i = j + 1; return { ...(ev[j + 1] ?? ev[j]), at: n };
  });
}

export function renderer({ id, results, warn }) {
  let n = 0; const quizzes = [], toc = [], problems = [], cases = [], tasks = [], scenes = [], files = {}; let opening = '', depth = 0;
  const inline = s => fixLinks(marked.parseInline(s));
  const fixLinks = h => h.replace(/href="@([\w-]+)(#[\w-]+)?"/g, (m, a, b) => `href="${a}.html${b ?? ''}"`)
    .replace(/\[\[(documented|reported|assessed|forecast)\]\]/g, (m, e) => `<span class="ev ev-${e}">${e[0].toUpperCase() + e.slice(1)}</span>`)
    .replace(/<a href="mailto:[^"]*">([^<]*)<\/a>/g, '$1')   // example addresses in the text are not links
    .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" rel="noopener"');
  const md = s => fixLinks(marked.parse(s))
    .replace(/<h([23])>(.*?)<\/h\1>/g, (m, l, t) => { const a = slug(t); if (l === '2') toc.push([a, t]); return `<h${l} id="${a}">${t}</h${l}>`; })
    .replace(/<th[^>]*><\/th>/g, '<td></td>').replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>');

  const result = (code, o) => {
    if (!o.mode || o.mode === 'plain') return null;
    const r = results[exampleKey(code, o)];
    if (!r) { problems.push(`${id}: unverified example: ${code.split('\n').slice(0, 2).join(' / ')}`); return null; }
    return r;
  };
  const scene = s => {
    const o = s.info, svg = stage(s.code, { w: +(o.w ?? 320), h: +(o.h ?? 230), name: `${id} scene ${++n}`, alt: o.alt ?? '' }, warn);
    if (!o.alt) warn(`${id}: scene ${n} has no alt text`);
    scenes.push({ svg, alt: o.alt ?? '' }); return svg;
  };
  const outBox = (r, o) => {
    if (!r) return '';
    const parts = [];
    if (o.lang === 'sh') return '';
    {
      if (r.stdin && r.stdout.trim()) parts.push(['Output, with these answers typed in: ' + esc(r.stdin.split('\\n').filter(Boolean).join(', ')), highlight(r.stdout.trimEnd(), 'text'), '']);
      else if (r.stdout.trim()) parts.push([o.vary ? 'Output (yours may differ)' : 'Output', highlight(r.stdout.trimEnd(), 'text'), '']);
      if (r.stderr.trim()) parts.push([o.mode === 'error' ? 'The program stops with' : 'Printed to stderr', highlight(r.stderr.trimEnd(), 'text'), o.mode === 'error' ? 'err' : '']);
    }
    return parts.map(([t, h, c]) => `<div class="out ${c}"><p>${t}</p><pre tabindex="0"><code>${h}</code></pre></div>`).join('');
  };
  const code = (s, { hide } = {}) => {
    const o = s.info;
    if (o.lang === 'scene') return { html: `<figure class="panel one"${o.w ? ` data-w="${o.w}"` : ''}>${scene(s)}${o.cap ? `<figcaption>${inline(o.cap)}</figcaption>` : ''}</figure>`, out: '' };
    link(s, files);
    const r = result(s.code, o);
    const marks = new Set((o.hl ?? '').split(',').flatMap(x => { const [a, b] = x.split('-').map(Number); return a ? Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i) : []; }));
    const label = o.file ?? (o.lang === 'python' ? 'Python' : o.lang === 'sh' ? 'Terminal' : ({ http: 'HTTP', toml: 'TOML', json: 'JSON', docker: 'Dockerfile', csv: 'CSV' }[o.lang] ?? ''));
    const badge = o.unsafe ? '<em class="bad">unsafe on purpose</em>' : o.mode === 'error' ? '<em class="bad">stops with an error</em>' : o.mode === 'plain' && (o.lang === 'python' || o.lang === 'sh') ? (o.src ? '<em>part of a tested project</em>' : '<em>not run here</em>') : o.py ? `<em>Python ${o.py}</em>` : '';
    const live = o.lang === 'python' && r?.web && !hide, shown = o.lang === 'sh' && r ? r.stdout.trimEnd() : s.code;
    const html = `<div class="code${o.type ? ' typeit' : ''}" data-lang="${o.lang}"${live ? ` data-live${o.stdin ? ` data-stdin="${esc(o.stdin)}"` : ''}` : ''}><div class="bar"><span>${esc(label)}</span>${hide ? '' : badge}<span class="acts"><button type="button" class="copy">Copy</button></span></div><pre tabindex="0"><code>${highlight(shown, o.lang, marks)}</code></pre></div>`;
    const out = o.quiet ? '' : outBox(r, o);
    return { html: html + (hide ? '' : out), out };
  };
  const seq = (src, opts) => {
    let html = '', outs = '';
    for (const s of split(src)) {
      if (s.kind === 'md') first = false;
      if (s.kind === 'md') html += md(s.text);
      else if (s.kind === 'code') { const c = code(s, opts); html += c.html; if (opts?.hide) outs += c.out; }
      else html += block(s);
    }
    return { html, outs };
  };
  const say = x => 'Memory: ' + x.frames.flatMap(f => f.vars.map(([n, r]) => { const o = x.objs[r]; return `${n} points to ${o.k === 'atom' ? o.v : 'a ' + o.t}`; })).join(', ') + '.';
  let first = true;
  const block = s => {
    const [a, b] = halves(s.body);
    switch (s.type) {
      case 'predict': case 'exercise': case 'hand': {
        const q = seq(a, { hide: true }), ans = seq(b);
        const ex = s.type !== 'predict';
        tasks.push([s.type, inline(s.title)]);
        return `<section class="try ${s.type}"><h3><span class="kind">${s.type === 'hand' ? 'By hand' : ex ? 'Exercise' : 'Predict'}<i>: </i></span>${inline(s.title)}</h3>${q.html}<details><summary>${ex ? 'Show a solution' : 'Show what happens'}</summary><div>${q.outs}${ans.html}</div></details></section>`;
      }
      case 'quiz': {
        const items = [], rest = [];
        for (const l of a.split('\n')) { const m = /^- \[( |x)\] (.*)$/.exec(l); m ? items.push([m[1] === 'x', m[2]]) : rest.push(l); }
        if (items.filter(i => i[0]).length !== 1) warn(`${id}: quiz "${s.title}" needs exactly one right answer`);
        const qid = `${id}-q${quizzes.length + 1}`, extra = seq(rest.join('\n'), { hide: true }).html, why = seq(b).html;
        const html = `<section class="quiz" id="${qid}"><h3>${inline(s.title)}</h3>${extra}<div class="opts">${items.map(([ok, t]) => `<button type="button"${ok ? ' data-ok' : ''}><span>${inline(t)}</span></button>`).join('')}</div><div class="why" hidden aria-live="polite">${why}</div><noscript>${why}</noscript></section>`;
        quizzes.push({ qid, html });
        return html;
      }
      case 'strip': {
        const panels = []; for (const x of split(s.body)) { if (x.kind === 'code' && x.info.lang === 'scene') panels.push([scene(x), '']); else if (x.kind === 'md' && panels.length) panels.at(-1)[1] += marked.parse(x.text); else throw new Error(`${id}: a strip holds only scenes and captions`); }
        const html = `<section class="strip n${panels.length}" aria-label="${esc(plainText(s.title || (opening ? `More pictures, from drawing ${scenes.length}` : 'In pictures')))}">${s.title ? `<h2 class="st">${inline(s.title)}</h2>` : ''}<div class="panels">${panels.map(([v, c]) => `<figure class="panel">${v}<figcaption>${fixLinks(c)}</figcaption></figure>`).join('')}</div></section>`;
        if (!opening && depth === 0 && first) { opening = html; return ''; } return html;
      }
      case 'trace': {
        // steps are written as:  @ <line> | caption   and drawn from what really happened
        const segs = s.body.split(/^@ /m), first = split(segs[0]).find(x => x.kind === 'code'); first.info.trace = 1; link(first, files);
        const r = result(first.code, first.info); if (!r) return '';
        const specs = segs.slice(1).map(t => { const [a, ...c] = t.trim().split('|'); return [a.trim(), c.join('|').trim()]; });
        const st = steps(r.trace, specs.map(x => x[0]), m => warn(`${id}: ${m}`)), o = { hide: (first.info.hide ?? '').split(',') };
        const L = st.map(x => layout(x, o)), prints = first.info.quiet ? false : st.some(x => x.out), w = Math.max(prints ? 330 : 300, ...L.map(x => x.w)), h = Math.max(120, ...L.map(x => x.h)) + (prints ? 92 : 0);
        if (w > 640) warn(`${id}: trace "${s.title}" is ${Math.round(w)} wide`);
        const figs = st.map((x, i) => { const all = x.out.trimEnd(), before = i ? st[i - 1].out.trimEnd() : '', now = all === before ? '' : all.slice(before.length).trim().split('\n').slice(-2).join('\n'); return memory(x, L[i], { w, h, name: `${id} trace step ${i + 1}`, alt: say(x), printed: prints ? now : undefined }, warn); });
        return `<section class="trace${w > 430 ? ' tw' : ''}" aria-label="${esc(plainText(s.title))}"><h3>${inline(s.title)}</h3><div class="tr-grid"><div class="code" data-lang="python"><pre tabindex="0"><code>${highlight(first.code, 'python')}</code></pre></div><div class="tr-steps">${specs.map(([, c], i) => `<div class="tr-step" data-line="${st[i].at}"${i ? '' : ' data-on'}><figure class="panel">${figs[i]}</figure><p><b>Step ${i + 1}.</b> ${inline(c)}</p></div>`).join('')}</div></div><div class="tr-nav"><button type="button" data-d="-1">Back</button><span aria-live="polite">Step 1 of ${specs.length}</span><button type="button" data-d="1">Next step</button></div></section>`;
      }
      case 'deep': return `<details class="deep"><summary>Going deeper: ${inline(s.title)}</summary><div>${seq(s.body).html}</div></details>`;
      case 'idea': return `<aside class="idea"><p class="tag">${inline(s.title || 'The rule')}</p>${seq(s.body).html}</aside>`;
      case 'trap': return `<aside class="trap"><p class="tag">${inline(s.title || 'Watch out')}</p>${seq(s.body).html}</aside>`;
      case 'note': return `<aside class="note"><p class="tag">${inline(s.title || 'Note')}</p>${seq(s.body).html}</aside>`;
      case 'case': cases.push(s.title); return `<aside class="case"><p class="tag">Real case: ${inline(s.title)}</p>${seq(s.body).html}</aside>`;
      case 'sources': return `<section class="sources"><h2 id="sources">Sources</h2>${seq(s.body).html}</section>`;
      case 'recap': return `<section class="recap"><h2 id="recap">${s.title || 'What you can now say'}</h2>${seq(s.body).html}</section>`;
      default: throw new Error(`${id}: unknown block ${s.type}`);
    }
  };
  return { render: src => seq(src).html, quizzes, toc, problems, cases, tasks, scenes, get opening() { return opening; } };
}

export function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text), o = {};
  if (m) for (const l of m[1].split('\n')) { const i = l.indexOf(':'); const v = l.slice(i + 1).trim(); o[l.slice(0, i).trim()] = /^".*"$/.test(v) ? JSON.parse(v) : v; }
  return { meta: o, body: m ? text.slice(m[0].length) : text };
}
