// Builds the whole site with plain Node, no packages to install.
//   node tools/build.mjs            the site, one page per lesson, into dist/
//   node tools/build.mjs --single   also one self-contained file, dist-single/index.html
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { site, parts, refs, lessonFiles } from './course.mjs';
import * as look from './look.mjs';
import { renderer, frontmatter, allCode } from './lesson.mjs';
import { highlight } from './highlight.mjs';

const root = new URL('..', import.meta.url).pathname, dist = join(root, 'dist');
const verified = { ...JSON.parse(readFileSync(join(root, 'verified/version.json'))), examples: {} };
for (const f of readdirSync(join(root, 'verified'))) if (/^r-.*\.json$/.test(f)) Object.assign(verified.examples, JSON.parse(readFileSync(join(root, 'verified', f))));
const warnings = [], problems = [], warn = m => warnings.push(m);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = h => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const fastapi = /^fastapi\S*==(\S+)/m.exec(readFileSync(join(root, 'requirements.txt'), 'utf8'))[1];
const total = Object.keys(verified.examples).length;
const fill = s => s.replaceAll('{{python}}', verified.version.split(' ')[1]).replaceAll('{{examples}}', String(total)).replaceAll('{{fastapi}}', fastapi);
const pages = [], quizzes = [];
const files = lessonFiles(), lessons = files.filter(f => f.part);
for (const f of files) {
  const { meta, body } = frontmatter(readFileSync(f.path, 'utf8'));
  const r = renderer({ id: f.id, results: verified.examples, warn });
  const html = r.render(fill(body));
  problems.push(...r.problems);
  if (!meta.title || !meta.lead) problems.push(`${f.id}: needs a title and a lead`);
  if (f.part?.n && !r.opening) problems.push(`${f.id}: does not open with a strip of scenes`);
  pages.push({ ...f, ...meta, html, toc: r.toc, cases: r.cases, tasks: r.tasks, scenes: r.scenes, opening: r.opening, docs: (meta.docs ?? '').split(';').filter(x => x.trim()).map(x => x.split('|').map(y => y.trim())), runs: allCode(body).filter(c => c.info.mode && c.info.mode !== 'plain').length });
  for (const q of r.quizzes) quizzes.push({ ...q, id: f.id, title: meta.title });
}
const title = Object.fromEntries(pages.map(p => [p.id, p.title]));
const nav = cur => parts.map(p => {
  const ls = p.lessons.filter(id => title[id]);
  return `<details${!cur || ls.includes(cur) ? ' open' : ''}><summary>${p.n ? `Part ${p.n}: ` : ''}${p.title}</summary><ol>${ls.map(id => `<li data-id="${id}"><a href="${id}.html"${id === cur ? ' aria-current="page"' : ''}>${title[id]}</a></li>`).join('')}</ol></details>`;
}).join('') + `<p class="ref">${refs.map(([id, t]) => `<a href="${id}.html"${cur === id ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</p>`;

// The roadmap and the source list are made from the lessons themselves, so they cannot drift apart from them.
const num = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const roadmap = parts.filter(p => p.n).map(p => `<section class="rm s${p.n}"><h2 id="part-${p.n}">Part ${p.n}: ${p.title}</h2><p>${p.blurb}</p>${p.groups.map(([g, ids]) => `<h3>${g}</h3><ol class="plan">${ids.map(id => pages.find(x => x.id === id)).filter(Boolean).map(x => `<li data-id="${x.id}"><a href="${x.id}.html">${x.title}</a><p>${x.lead}</p>${x.toc.length ? `<p class="how"><b>Covers:</b> ${x.toc.filter(t => !['recap', 'sources'].includes(t[0])).map(t => plain(t[1])).join('; ')}.</p>` : ''}<p class="how"><b>You do:</b> ${[x.runs ? num(x.runs, 'program') + ' to run' : '', ...x.tasks.filter(t => t[0] !== 'predict').map(t => `${t[0] === 'hand' ? 'by hand' : 'exercise'}, ${plain(t[1])}`), ...x.cases.map(c => `real case, ${plain(c)}`)].filter(Boolean).map(t => t.replace(/[?.!]+$/, '')).join('; ') || 'read and answer the questions'}.</p></li>`).join('')}</ol>`).join('')}</section>`).join('');
for (const p of pages) p.html = p.html.replace(/<p>{{roadmap}}<\/p>/, () => roadmap);
const src = pages.map(p => [p, [...new Map([...p.docs.map(([t, u]) => [u, t]), ...[...p.html.matchAll(/<a href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [m[1], plain(m[2])])])]]).filter(x => x[1].length);
const sourceCount = new Set(src.flatMap(x => x[1].map(l => l[0]))).size;
const sourcesPage = `<article><header class="lh"><p class="where">Reference</p><h1>Sources</h1><p class="lead">The official pages behind each lesson, in the order of the course: ${sourceCount} in all. When this course and the official documentation differ, trust the documentation.</p></header>${src.map(([p, l]) => `<h2 class="h3"><a href="${p.id}.html">${p.title}</a></h2><ul>${l.map(([u, t]) => `<li><a href="${u}" rel="noopener">${esc(t)}</a> <small>${esc(new URL(u.replace(/&amp;/g, '&')).hostname.replace(/^www\./, ''))}</small></li>`).join('')}</ul>`).join('')}</article>`;

const lessonBody = p => {
  const i = lessons.findIndex(l => l.id === p.id), prev = pages.find(x => x.id === lessons[i - 1]?.id), next = pages.find(x => x.id === lessons[i + 1]?.id);
  const where = p.part ? (p.part.n ? `<a href="part-${p.part.n}.html">Part ${p.part.n}, ${p.part.title}</a>: lesson ${p.n} of ${p.part.lessons.length}` : p.part.title) : 'Reference';
  return `<article data-id="${p.id}"${p.part ? '' : ' class="refp"'}><header class="lh"><p class="where">${where}</p><h1>${p.title}</h1><p class="lead">${p.lead}</p></header>${p.opening ?? ''}<div class="lb${p.part ? '' : ' full'}">${p.toc.length > 2 ? `<nav class="toc" aria-label="On this page">${p.toc.map(([a, t]) => `<a href="#${a}">${t}</a>`).join('')}</nav>` : ''}<div class="lt">${p.html}
${p.docs.length ? `<p class="docs">In the official documentation: ${p.docs.map(([t, u]) => `<a href="${u}" rel="noopener">${esc(t)}</a>`).join(', ')}</p>` : ''}${p.part ? `<footer class="lf"><button type="button" class="done" aria-pressed="false">Mark this lesson as done</button><div class="pn">${prev ? `<a rel="prev" href="${prev.id}.html"><small>Previous</small>${prev.title}</a>` : ''}${next ? `<a rel="next" href="${next.id}.html"><small>Next</small>${next.title}</a>` : ''}</div></footer>` : ''}</div></div></article>`;
};
const home = () => readFileSync(join(root, 'content/home.html'), 'utf8')
  .replace('{{trace}}', () => renderer({ id: 'home', results: verified.examples, warn }).render(readFileSync(join(root, 'content/home-trace.md'), 'utf8')).replace(/<h3>(.*?)<\/h3>/, '<h2 class="h3">$1</h2>'))
  .replace('{{sprints}}', () => look.homeParts(parts.filter(p => p.n), title)).replace(/\{\{look:(\w+)\}\}/g, (m, k) => look.home[k]({ verified, parts, pages, title, root }))
  .replaceAll('{{lessons}}', String(lessons.filter(l => l.part.n).length)).replaceAll('{{examples}}', String(total)).replaceAll('{{sources}}', String(sourceCount)).replaceAll('{{scenes}}', String(pages.reduce((a, p) => a + p.scenes.length, 0)));
const review = `<article class="review"><header class="lh"><p class="where">Practice</p><h1>Review questions</h1><p class="lead">Memory fades unless you use it. These are the questions from every lesson, brought back at growing gaps: a right answer comes back later, a wrong one comes back today.</p></header>
<div class="rv-tools"><label for="rv-scope">Ask me about</label><select id="rv-scope"><option value="done">lessons I have finished</option><option value="all">everything</option>${parts.filter(p => p.n).map(p => `<option value="${p.id}">Part ${p.n}: ${p.title}</option>`).join('')}</select><span id="rv-count" aria-live="polite"></span></div>
<div id="rv-card"></div><noscript><p>This page needs JavaScript. The same questions are at the end of each lesson.</p></noscript></article>`;

const chapters = parts.filter(p => p.n).map((p, i, all) => ({ id: `part-${p.n}`, t: `${p.title} | ${site.title}`, desc: p.blurb, body: look.chapter(p, all, pages) }));
const shell = ({ body, id, t, desc, head = '', tail = '', home: isHome }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(t)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
${head}
</head>
<body${isHome ? ' class="home"' : ''}>
<a class="skip" href="#main">Skip to the lesson</a>
<header class="top"><button type="button" id="menu" aria-expanded="false" aria-controls="side">Lessons</button><a class="brand" href="index.html" aria-label="${esc(site.title)}">Stick with Python</a><span class="grow"></span>${look.top.map(([h, t]) => `<a class="tl" href="${h}.html">${t}</a>`).join('')}<button type="button" id="find">Search <kbd>/</kbd></button><button type="button" id="theme">Light</button><span class="read" aria-hidden="true"></span></header>
<div class="frame"><nav id="side" aria-label="Course">${nav(id)}</nav><main id="main" tabindex="-1">${body}</main></div>
<footer class="foot"><p>Every example was run with ${verified.version} on Linux, and the output on the page is what it printed. The FastAPI lessons use FastAPI ${fastapi}. The <a href="sources.html">official pages behind each lesson</a> are listed in one place. Lessons, drawings and code are original to this site.</p></footer>
<dialog id="search" aria-label="Search the course"><form method="dialog"><input id="q" type="search" placeholder="Search lessons, errors, words" aria-label="Search" autocomplete="off"><button>Close</button></form><ul id="hits"></ul></dialog>
${tail}
</body>
</html>`;
const early = `<script>try{document.documentElement.dataset.look=localStorage.getItem('swp-look')||'dark'}catch(e){document.documentElement.dataset.look='dark'}</script>`;
const icon = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23ffd43b'/%3E%3Ccircle cx='16' cy='17' r='9.5' fill='%23fff' stroke='%2317181b' stroke-width='2'/%3E%3Cellipse cx='13' cy='16' rx='1.3' ry='2'/%3E%3Cellipse cx='19' cy='16' rx='1.3' ry='2'/%3E%3Cpath d='M12.500 20q3.500 3.200 7 0' fill='none' stroke='%2317181b' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E">`;
const desc = 'A Python course from the first line to mastery, then FastAPI, acted out by stick figures. Every example was really run.';
const playground = `<article class="pg"><header class="lh"><p class="where">Practice</p><h1>Playground</h1><p class="lead">A place to try things. The program runs inside this page, on your own machine. The first run loads Python, which takes a moment.</p></header><div class="code" data-lang="python" data-live data-open><div class="bar"><span>Python</span><span class="acts"><button type="button" class="copy">Copy</button></span></div><pre tabindex="0"><code>${highlight('friends = ["Asha", "Ravi", "Om"]\nfor place, name in enumerate(friends):\n    print(place, name)', 'python')}</code></pre></div><p>Some things only work on your own computer: installing packages, threads, processes, and a web server. <a href="setup.html">Set up Python</a> for those.</p></article>`;

const all = [
  { id: 'index', t: site.title, desc, body: home(), home: true },
  ...pages.map(p => ({ id: p.id, t: `${plain(p.title)} | ${site.title}`, desc: plain(p.lead), body: lessonBody(p) })),
  { id: 'pictures', t: `Python in pictures | ${site.title}`, desc: 'One picture for every lesson of the course.', body: look.pictures(pages) },
  { id: 'playground', t: `Playground | ${site.title}`, desc: 'Write and run Python in the page.', body: playground },
  { id: 'sources', t: `Sources | ${site.title}`, desc: 'Every outside source this course relies on.', body: sourcesPage },
  ...chapters,
  { id: 'review', t: `Review questions | ${site.title}`, desc: 'Spaced review of every question in the course.', body: review },
];
const ids = new Set(all.map(p => p.id));
for (const p of all) {
  const own = new Set([...p.body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  for (const [, a, b] of p.body.matchAll(/href="([\w-]+)\.html(?:#([\w-]+))?"/g)) {
    if (!ids.has(a)) problems.push(`${p.id}: broken link to ${a}`);
    else if (b && !all.find(x => x.id === a).body.includes(` id="${b}"`)) problems.push(`${p.id}: broken link to ${a}#${b}`);
  }
  for (const [, b] of p.body.matchAll(/href="#([\w-]+)"/g)) if (!own.has(b)) problems.push(`${p.id}: broken anchor #${b}`);
}
const index = pages.map(p => [p.id, plain(p.title), p.toc.map(t => plain(t[1])).join(' · '), plain(p.lead + ' ' + (p.opening ?? '') + ' ' + p.html.replace(/<div class="out[\s\S]*?<\/pre><\/div>/g, ' ')).slice(0, 6000)]);
const data = `window.COURSE=${JSON.stringify({ index, quiz: quizzes.map(q => ({ q: q.qid, id: q.id, t: plain(q.title), p: files.find(f => f.id === q.id).part?.id, h: q.html })) }).replace(/</g, '\\u003c')};`;

rmSync(dist, { recursive: true, force: true }); mkdirSync(join(dist, 'assets'), { recursive: true });
cpSync(join(root, 'assets'), join(dist, 'assets'), { recursive: true });
const css = look.css(root);
for (const f of ['base.css', 'scene.css', 'look.css']) rmSync(join(dist, 'assets', f));
writeFileSync(join(dist, 'assets/style.css'), css);
writeFileSync(join(dist, 'assets/course-data.js'), data);
writeFileSync(join(dist, '.nojekyll'), '');
// a version from the content, so a browser never shows an old style or script after an update
const v = createHash('sha256').update(css + readFileSync(join(root, 'assets/app.js')) + JSON.stringify(verified.version)).update(JSON.stringify(all.map(p => p.body))).digest('hex').slice(0, 8);
const head = `${early}\n${icon}\n<link rel="stylesheet" href="assets/style.css?v=${v}">`, tail = `<script src="assets/app.js?v=${v}" defer></script>`;
for (const p of all) writeFileSync(join(dist, `${p.id}.html`), shell({ ...p, head, tail }));
writeFileSync(join(dist, '404.html'), shell({ id: '404', t: `Page not found | ${site.title}`, desc, body: '<article><header class="lh"><h1>There is no page here</h1></header><p>The address may have changed. Use the lesson list, or go back to the <a href="index.html">start of the course</a>.</p></article>', head: head, tail }));

if (process.argv.includes('--single')) {
  const one = css.replace(/url\(fonts\/([^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${readFileSync(join(root, 'assets/fonts', f)).toString('base64')})`);
  const re = (h, id) => h.replace(/href="([\w-]+)\.html(?:#([\w-]+))?"/g, (m, a, b) => `href="#${a}${b ? '--' + b : ''}"`).replace(/href="#([\w-]+)"/g, (m, a) => ids.has(a.split('--')[0]) ? m : `href="#${id}--${a}"`);
  const search = `<meta name="claude:search" content="A Python course from the first line to mastery, then FastAPI, for reading, typing and running small programs. A cast of black line stick figures acts out every idea in comic panels: variables, lists, loops, functions, classes, generators, async and web APIs. Step-by-step memory drawings, quizzes, exercises, an error decoder, a playground and spaced review. Near-black page with bright yellow. Similar to an interactive textbook.">`;
  const html = shell({ id: '', t: site.title, desc, body: re(all[0].body, 'index'), home: true, head: `${search}\n${early}\n${icon}\n<style>${one}</style>`,
    tail: `${all.map(p => `<template data-page="${p.id}" data-t="${esc(p.t)}">${re(p.body, p.id)}</template>`).join('\n')}<script>${data}</script><script>${readFileSync(join(root, 'assets/app.js'), 'utf8').replace(/<\/script/g, '<\\/script')}</script>` })
    .replace(/(<header class="top">[\s\S]*?<\/nav>)/, m => re(m, 'index')).replace(/<footer class="foot">[\s\S]*?<\/footer>/, m => re(m, 'index')).replace('href="#index--main"', 'href="#main"');
  mkdirSync(join(root, 'dist-single'), { recursive: true }); writeFileSync(join(root, 'dist-single/index.html'), html);
  console.log(`single file: ${(html.length / 1e6).toFixed(1)} MB`);
}
warnings.push(...look.complaints);
if (warnings.length) console.log('warnings:\n  ' + warnings.join('\n  '));
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
console.log(`${all.length} pages, ${quizzes.length} quiz questions`);
