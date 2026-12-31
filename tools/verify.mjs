// Runs every example in the lessons and records exactly what happened in verified/results.json.
// The site shows those recorded results.
//   node tools/verify.mjs [lesson ...]   only examples that changed (in these lessons)
//   node tools/verify.mjs --all          everything again, and report any difference
//   node tools/verify.mjs --show         also print what the new examples printed
//   node tools/verify.mjs --projects     also run the tests of the projects
// COURSE_PYTHON is a Python 3.14 that has the packages of requirements.txt; COURSE_PYTHON_NEXT a Python 3.15, for one lesson.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync, cpSync, renameSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir, cpus } from 'node:os';
import { join, dirname } from 'node:path';
import { parts, lessonFiles } from './course.mjs';
import { allCode, exampleKey, frontmatter } from './lesson.mjs';

const root = new URL('..', import.meta.url).pathname, all = process.argv.includes('--all'), only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const py = process.env.COURSE_PYTHON ?? 'python3', next = process.env.COURSE_PYTHON_NEXT ?? 'python3.15';
const store = join(root, 'verified'), partOf = id => parts.find(p => p.lessons.includes(id))?.id ?? 'other';
const version = execFileSync(py, ['--version']).toString().trim();
if (!/ 3\.14\./.test(version)) { console.log(`The course was checked with Python 3.14, and ${py} is ${version}. Set COURSE_PYTHON.`); process.exit(1); }
const work = join(tmpdir(), 'swp-verify-' + process.pid); mkdirSync(work, { recursive: true }); mkdirSync(store, { recursive: true });
const sh = (cmd, args, o = {}) => new Promise(res => {
  const p = spawn(cmd, args, { cwd: o.cwd, env: { PATH: (py.includes('/') ? dirname(py) + ':' : '') + process.env.PATH, LANG: 'C.UTF-8', HOME: o.cwd, PYTHONHASHSEED: '0', PYTHONDONTWRITEBYTECODE: '1', NO_COLOR: '1', TERM: 'dumb', COLUMNS: '90', PYTHON_COLORS: '0', TZ: 'UTC', PYTHONWARNINGS: 'error::SyntaxWarning', FASTAPI_OTEL_AUTO_CONFIGURE: 'false', ...(o.env ?? {}) } });
  let stdout = '', stderr = '', late = false;
  const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, o.limit ?? 30000);
  p.stdout.on('data', d => stdout += d); p.stderr.on('data', d => stderr += d);
  p.on('error', e => { clearTimeout(t); res({ code: -1, stdout, stderr: String(e) }); });
  p.on('close', (code, sig) => { clearTimeout(t); res({ code: late ? 'timeout' : code ?? sig, stdout, stderr }); });
  p.stdin.on('error', () => {}); p.stdin.end(o.stdin ?? '');
});
const tidy = (s, dir) => s.replaceAll(dir + '/', '').replaceAll(dir, '~/course').replace(/Ran (\d+ tests?) in [\d.]+s/g, 'Ran $1').replace(/( in )\d+\.\d+s( =+)?$/gm, (m, a, b) => '' + (b ?? '')).replace(/File "[^"]*\/lib\/python3\.\d+\/(site-packages\/)?/g, 'File ".../').replaceAll(root, '');

const jobs = new Map(), problems = [];
for (const f of [...lessonFiles(), { id: 'home', path: join(root, 'content/home-trace.md') }]) {
  if (!existsSync(f.path) || (only.length && !only.includes(f.id) && !only.includes(partOf(f.id)))) continue;
  let code; try { code = allCode(frontmatter(readFileSync(f.path, 'utf8')).body); } catch (e) { problems.push(`${f.id}: ${e.message}`); continue; }
  for (const c of code) {
    if (!['python', 'sh'].includes(c.info.lang)) continue;
    if (!c.info.mode) { problems.push(`${f.id}: block without a mode (run, error=, test, plain): ${c.code.split('\n')[0]}`); continue; }
    if (c.info.mode !== 'plain') jobs.set(exampleKey(c.code, c.info), { ...c, id: f.id });
  }
}
// one file of results per lesson, so that lessons can be worked on at the same time
const old = {}; for (const f of readdirSync(store)) if (/^r-.*\.json$/.test(f)) try { Object.assign(old, JSON.parse(readFileSync(join(store, f)))); } catch { /* being written */ }
const results = {}, todo = [...jobs].filter(([k]) => all || !old[k]);
for (const [k] of jobs) if (old[k]) results[k] = old[k];
const one = async ([key, j]) => {
  const dir = join(work, key), o = j.info; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  if (o.use) cpSync(join(root, 'projects', o.use), dir, { recursive: true });
  const write = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t + '\n'); };
  for (const [f, t] of Object.entries(o.extra ?? {})) write(f, t);
  const exe = o.py === '3.15' ? next : py, stdin = (o.stdin ?? '').replaceAll('\\n', '\n') + (o.stdin ? '\n' : '');
  let r, trace;
  if (o.lang === 'python') {
    const f = o.file ?? 'main.py'; write(f, j.code);
    r = await sh(exe, o.mode === 'test' ? ['-m', 'pytest', '-q', '--no-header', '-p', 'no:cacheprovider', f] : [f, ...(o.args ?? '').split(' ').filter(Boolean)], { cwd: dir, stdin });
    if (o.trace) { const t = await sh(exe, [join(root, 'tools/tracer.py'), f, ...(o.stdin ? [o.stdin] : [])], { cwd: dir }); try { trace = JSON.parse(t.stdout); if (trace.out !== r.stdout) problems.push(`${j.id}: the traced run printed something else`); } catch { problems.push(`${j.id}: the tracer failed\n${t.stderr.slice(-800)}`); } }
  } else {
    // each line that starts with "$ " is a command; the transcript is what the page shows
    const cmds = j.code.split('\n').reduce((a, l) => { if (l.startsWith('$ ')) a.push(l.slice(2)); else if (a.length) a[a.length - 1] += '\n' + l; return a; }, []);
    writeFileSync(join(dir, '.run.sh'), `exec 2>&1\n` + cmds.map(c => `printf '%s\\n' '$ ${c.replaceAll("'", "'\\''")}'\n${c}`).join('\n') + '\n');
    r = await sh('bash', ['.run.sh'], { cwd: dir });
  }
  const at = `${j.id} [${o.lang} ${o.mode}] ${j.code.split('\n').find(l => /\S/.test(l))}`;
  const out = { stdout: tidy(r.stdout, dir), stderr: tidy(r.stderr, dir), ...(o.stdin ? { stdin: o.stdin } : {}), ...(trace ? { trace } : {}), id: j.id };
  let bad = '';
  if (o.mode === 'error') { if (r.code === 0) bad = 'should stop with an error, but did not'; else if (!new RegExp(`^(\\s*\\|?\\s*)([\\w.]+\\.)?${o.error}\\b`, 'm').test(r.stderr)) bad = `expected ${o.error}`; }
  else if (r.code !== +(o.exit ?? 0)) bad = `exit ${r.code}`;
  if (o.mode === 'run' && o.lang === 'python' && r.stderr && !o.stderr) bad ||= 'wrote to stderr';
  if (o.expect && !(r.stdout + r.stderr).includes(o.expect)) bad ||= `output lacks "${o.expect}"`;
  if (all && old[key]) { if (!o.vary && (old[key].stdout !== out.stdout || old[key].stderr !== out.stderr)) bad ||= 'differs from the recorded result'; if (old[key].web) out.web = 1; }
  if (bad) problems.push(`--- ${at}\n${bad}\n${r.stderr.slice(-1500)}${r.stdout.slice(-600)}`); else results[key] = out;
  rmSync(dir, { recursive: true, force: true });
};
const queue = [...todo]; await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, async () => { while (queue.length) await one(queue.shift()); }));
if (process.argv.includes('--projects') && existsSync(join(root, 'projects'))) for (const p of readdirSync(join(root, 'projects'), { withFileTypes: true })) {
  if (!p.isDirectory()) continue;
  const r = await sh(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider'], { cwd: join(root, 'projects', p.name) });
  console.log(`projects/${p.name}: tests ${r.code === 0 ? 'ok' : 'FAILED'} ${r.stdout.trim().split('\n').at(-1)}`);
  if (r.code !== 0) problems.push(`--- projects/${p.name}\n${r.stdout.slice(-1500)}${r.stderr}`);
}
const byPart = {}; for (const [k, j] of jobs) if (results[k]) (byPart[j.id] ??= {})[k] = results[k];
for (const [p, r] of Object.entries(byPart)) {
  const f = join(store, `r-${p}.json`);
  writeFileSync(f + '.tmp', JSON.stringify(Object.fromEntries(Object.entries(r).sort((a, b) => a[0] < b[0] ? -1 : 1)), null, 0)); renameSync(f + '.tmp', f);
}
writeFileSync(join(store, 'version.json'), JSON.stringify({ version }));
if (process.argv.includes('--show')) for (const [k, j] of todo) if (results[k]) console.log(`\n### ${j.id}: ${j.code.split('\n').find(l => /\S/.test(l))}\n${results[k].stdout.slice(0, +(process.env.SHOW ?? 900))}${results[k].stderr.slice(-500)}`);
rmSync(work, { recursive: true, force: true });
console.log(problems.join('\n'));
console.log(`${version}: ${jobs.size} examples, ${todo.length} run now, ${problems.length} problems`);
if (problems.length) process.exitCode = 1;
