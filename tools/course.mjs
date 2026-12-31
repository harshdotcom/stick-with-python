// The order of the course. Every lesson may only use ideas from lessons above it.
import { existsSync } from 'node:fs';
export const site = { title: 'Stick with Python', sub: 'Python from the first line to mastery, then FastAPI, acted out by stick figures', prefix: 'swp' };
export const parts = [
  { id: 'start', dir: '0-start', title: 'Before you start', blurb: '', lessons: ['why-python', 'how-to-learn', 'setup', 'roadmap'] },
  { id: 'first', dir: '1-first', n: 1, title: 'First steps', blurb: 'From an empty file to a small game that works. You learn how Python reads a program, and how to read what it tells you.',
    groups: [['Talk to Python', ['first-program', 'names', 'numbers', 'text', 'slicing', 'fstrings', 'input']],
      ['Decide and repeat', ['true-false', 'if-else', 'while-loops', 'for-loops', 'loop-control']],
      ['Give a name to an action', ['functions', 'return-values']],
      ['When it goes wrong', ['reading-errors', 'debugging', 'project-quiz']]] },
  { id: 'data', dir: '2-data', n: 2, title: 'Collections', blurb: 'Lists, tuples, dictionaries and sets: how each one stores things, what happens when two names share one, and which to choose.',
    groups: [['Things in a row', ['lists', 'list-methods', 'aliasing', 'copies', 'tuples', 'unpacking']],
      ['Things with a label', ['dicts', 'dict-patterns', 'sets', 'nested-data']],
      ['Work through them', ['loop-tools', 'sorting', 'comprehensions', 'match']],
      ['Choose well', ['unicode', 'choosing', 'project-expenses']]] },
  { id: 'functions', dir: '3-functions', n: 3, title: 'Functions, files and modules', blurb: 'Functions that take and return functions, errors you handle on purpose, files on the disk, and programs that grow over many files.',
    groups: [['Functions in depth', ['arguments', 'star-args', 'default-trap', 'scope', 'function-values', 'closures', 'decorators', 'recursion']],
      ['Plan for failure', ['exceptions', 'raising']],
      ['Read and write files', ['files', 'paths', 'json-csv', 'dates']],
      ['Programs of many files', ['modules', 'venv', 'stdlib-tour', 'command-line', 'project-notes']]] },
  { id: 'objects', dir: '4-objects', n: 4, title: 'Objects', blurb: 'Your own types: how a class makes objects, how they print, compare and add up, and when to share code by inheriting and when not to.',
    groups: [['Make your own type', ['classes', 'attributes', 'special-methods', 'equality', 'operators', 'properties', 'class-methods']],
      ['Types that build on types', ['inheritance', 'super', 'composition']],
      ['Ready-made helpers', ['dataclasses', 'enums', 'protocols', 'containers', 'project-library']]] },
  { id: 'craft', dir: '5-craft', n: 5, title: 'Write like a professional', blurb: 'Generators, context managers, type hints, tests, logs, databases and projects: the habits that make code last.',
    groups: [['One value at a time', ['iterators', 'generators', 'pipelines', 'itertools', 'functools', 'context-managers']],
      ['Say what you mean', ['type-hints', 'generics']],
      ['Prove that it works', ['testing', 'test-tools', 'logging']],
      ['Talk to the world', ['regex', 'sqlite', 'http-client']],
      ['Projects that last', ['project-layout', 'style', 'refactoring', 'project-tracker']]] },
  { id: 'inside', dir: '6-inside', n: 6, title: 'How Python works inside', blurb: 'Open the machine: objects and memory, attribute lookup, bytecode, speed, threads, processes and async. This is where mastery starts.',
    groups: [['What an object really is', ['everything-object', 'memory', 'attribute-lookup', 'descriptors', 'slots', 'metaclasses', 'bytecode', 'imports-inside']],
      ['Make it fast', ['big-o', 'measure', 'faster']],
      ['Many things at once', ['concurrency-map', 'threads', 'locks', 'gil', 'processes', 'asyncio', 'tasks', 'async-tools', 'event-loop']],
      ['The last mile', ['safe-code', 'native', 'new-python', 'project-framework']]] },
  { id: 'api', dir: '7-api', n: 7, title: 'FastAPI', blurb: 'Put your Python on the web: requests, validation, dependencies, a database, sign-in, tests and deployment, one small step at a time.',
    groups: [['Your first API', ['http', 'first-api', 'path-parameters', 'query-parameters', 'request-body', 'validation', 'responses', 'http-errors', 'api-docs']],
      ['Give it structure', ['dependencies', 'resources', 'routers', 'settings']],
      ['Keep the data', ['database', 'crud', 'relationships']],
      ['Know who is asking', ['passwords', 'tokens', 'permissions', 'middleware']],
      ['Beyond the basics', ['async-or-def', 'background', 'files-forms', 'streaming', 'websockets']],
      ['Ship it', ['api-testing', 'api-safety', 'deploy', 'project-api', 'next-steps']]] },
];
for (const p of parts) if (p.groups) p.lessons = p.groups.flatMap(g => g[1]);
// pages outside the lessons; the last ones are made by the build
export const refs = [['pictures', 'Python in pictures'], ['cheatsheet', 'One-page Python'], ['errors', 'Error decoder'], ['playground', 'Playground'], ['glossary', 'Glossary'], ['review', 'Review questions'], ['sources', 'Sources']];
const at = p => new URL('../content/' + p, import.meta.url).pathname;
export function lessonFiles() {
  const out = [];
  for (const p of parts) p.lessons.forEach((id, i) => { const path = at(`${p.dir}/${id}.md`); if (existsSync(path)) out.push({ id, path, part: p, n: i + 1 }); });
  for (const id of ['cheatsheet', 'errors', 'glossary']) if (existsSync(at(`reference/${id}.md`))) out.push({ id, path: at(`reference/${id}.md`), part: null });
  return out;
}
