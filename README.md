# Stick with Python

A Python course from the first line to mastery, then FastAPI, acted out by a small cast of
stick figures: 4 opening pages, 140 lessons in seven parts, an error decoder, a one-page
summary, a glossary, a picture dictionary, a playground and review questions. It is a plain
static site. There is no server, no tracking, and nothing to install to build it except Node.

## Look at it

```sh
node tools/build.mjs
```

Then open `dist/index.html` in a browser. Node 20 or newer is enough.
`node tools/build.mjs --single` also writes `dist-single/index.html`, the whole course in one file.

## Put it on GitHub Pages

1. Make a repository on GitHub. On a free plan it has to be public.
2. In the repository, open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch.

The workflow in `.github/workflows/deploy.yml` builds the site and publishes it. Every later push
updates it. All links are relative, so it works under any repository name and any domain.
**Anyone on the internet can open a GitHub Pages site**, also when its repository is private.
The small `index.html` in this folder is only shown while GitHub publishes.

## Change a lesson

| Folder | What is in it |
| --- | --- |
| `content/` | The lessons, in Markdown. `AUTHORING.md` says how one is written |
| `tools/course.mjs` | The order of the lessons |
| `tools/stage.mjs` | The cast and the props: every drawing is a few lines of code |
| `tools/tracer.py`, `tools/mem.mjs` | The step-by-step pictures, drawn from a real run |
| `tools/look.mjs`, `assets/` | The look, the script and the fonts |
| `verified/` | What every example really printed |

After you change an example, run the checker, then the build:

```sh
python3.14 -m venv .venv && .venv/bin/pip install -r requirements.txt
COURSE_PYTHON=.venv/bin/python node tools/verify.mjs          # runs what changed
COURSE_PYTHON=.venv/bin/python node tools/verify.mjs --all    # runs everything again
PYODIDE=/path/to/node_modules/pyodide node tools/webcheck.mjs # which examples may have a Run button
node tools/build.mjs
```

The lesson on new Python also needs a Python 3.15, given as `COURSE_PYTHON_NEXT`. The build stops
if an example was not run, or if a link inside the site is broken.

The recorded results come from Python 3.14.6 and FastAPI 0.170.7 on Linux, and from Python
3.15.0b4 for the few examples that need 3.15. Blocks marked "not run here" on the pages were not run.

See `LICENSES.md` for the fonts and libraries.
