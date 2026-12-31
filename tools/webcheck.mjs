// Runs the examples again in Pyodide, the Python that runs inside a web page, and allows the Run button only
// where it prints the same as on the computer.   PYODIDE=/path/to/node_modules/pyodide node tools/webcheck.mjs [part ...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { parts, lessonFiles } from './course.mjs';
import { allCode, exampleKey, frontmatter } from './lesson.mjs';
const root = new URL('..', import.meta.url).pathname, dir = process.env.PYODIDE;
if (!isMainThread) {
  const { loadPyodide } = await import(join(workerData.dir, 'pyodide.mjs')), py = await loadPyodide({ indexURL: workerData.dir }); py.runPython(workerData.runner); let out = '', err = '';
  const pipe = f => { const d = new TextDecoder(); return { write: b => { f(d.decode(b, { stream: true })); return b.length; } }; };
  py.setStdout(pipe(t => out += t)); py.setStderr(pipe(t => err += t)); parentPort.postMessage({ ready: 1 });
  parentPort.on('message', ({ code, stdin }) => { out = ''; err = ''; const lines = stdin ? stdin.split('\n') : []; py.setStdin({ stdin: () => lines.length ? lines.shift() : null, isatty: false }); const f = py.globals.get('__run'); f(code); f.destroy(); parentPort.postMessage({ out, err }); });
} else {
  const app = readFileSync(join(root, 'assets/app.js'), 'utf8'), runner = /const RUNNER = `([\s\S]*?)`;/.exec(app)[1], only = process.argv.slice(2);
  const start = () => new Promise(res => { const w = new Worker(new URL(import.meta.url), { workerData: { dir, runner }, stdout: false }); w.once('message', () => res(w)); });
  const never = /\b(asyncio\.run|threading|multiprocessing|subprocess|concurrent\.futures|socket|sqlite3|fastapi|numpy|pydantic|time\.sleep|perf_counter|sys\.argv|breakpoint|psutil|os\.fork|getpass)\b/;
  let yes = 0, no = [];
  const todo = lessonFiles().filter(f => existsSync(join(root, `verified/r-${f.id}.json`)) && (!only.length || only.includes(f.id) || only.includes(f.part?.id)));
  await Promise.all([0, 1, 2, 3].map(async n => {
    let w = await start();
   for (const f of todo.filter((x, i) => i % 4 === n)) {
    const file = join(root, `verified/r-${f.id}.json`), res = JSON.parse(readFileSync(file)), jobs = [];
    for (const c of allCode(frontmatter(readFileSync(f.path, 'utf8')).body)) { const o = c.info; if (o.lang === 'python' && ['run', 'error'].includes(o.mode) && !o.with && !o.py && !o.local && !o.args && !o.use && !o.trace) { const k = exampleKey(c.code, o); if (res[k]) jobs.push([k, c, f.id]); } }
    for (const [k, c, id] of jobs) {
      const want = res[k]; if (want.web !== undefined) { want.web ? yes++ : 0; continue; } if (never.test(c.code)) { want.web = 0; continue; }
      const got = await new Promise(r => { const t = setTimeout(() => { w.terminate(); w = null; r(null); }, 15000); w.once('message', m => { clearTimeout(t); r(m); }); w.postMessage({ code: c.code, stdin: want.stdin ? want.stdin.replaceAll('\\n', '\n') : '' }); });
      w ??= await start();
      const last = s => s.trim().split('\n').at(-1); want.web = got && got.out === want.stdout && last(got.err) === last(want.stderr) ? 1 : 0;
      if (want.web) yes++; else no.push(`${id}: ${c.code.split('\n').find(l => l.trim())} | ${got ? JSON.stringify(got.out.slice(0, 60)) + last(got.err).slice(0, 90) : 'timeout'}`);
    }
    writeFileSync(file, JSON.stringify(res));
   }
    w.terminate();
  }));
  console.log(`${yes} examples can run in the page. Different there, so no button:\n${no.join('\n')}`); process.exit(0);
}
