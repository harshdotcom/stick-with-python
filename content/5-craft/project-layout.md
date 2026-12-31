---
title: Project layout
lead: One file is a script. A project is a folder that anyone can download, install and run, on any computer, with the same result.
docs: "Packaging Python projects | https://packaging.python.org/en/latest/tutorials/packaging-projects/; Writing your pyproject.toml | https://packaging.python.org/en/latest/guides/writing-pyproject-toml/; uv: Working on projects | https://docs.astral.sh/uv/guides/projects/"
---
::: strip
```scene alt="Ravi's desk is covered with files named final.py, final2.py and final2_ok.py. He scratches his head."
ground(204); table(118,202,180,{h:60}); [['final.py',124,118],['final2.py',206,118],['final2_ok.py',158,95]].forEach(([t,x,y])=>box(x,y,t.length>10?98:80,22,t,{mono:true,size:11.5,fill:'w'})); person(70,202,{who:'ravi',look:'r',mood:'worried',pose:'think'}); text(214,70,'which one runs?',{size:14.5})
```
"Works on my computer" is how most scripts end.

```scene alt="A neat cabinet with drawers pyproject.toml, uv.lock, src and tests. Meera points at it."
ground(204); cabinet(136,76,[['pyproject.toml','y'],'uv.lock','src/teabook/','tests/'],{w:152,rh:31,size:14}); person(66,202,{who:'meera',look:'r',pose:'point',mood:'happy'})
```
A project has a **fixed place** for everything, so that people and tools find their way.

```scene alt="Zoya on another computer gets a box from Meera and runs teabook at once."
ground(204); const m=person(50,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); held(m,'teabook',{dx:20}); arrow([146,133],[172,133]); person(206,202,{who:'zoya',look:'r',mood:'happy'}); laptop(276,202,'It runs',{w:62,h:44,fill:'g'}); 
```
Then somebody else needs one command to have exactly what you have.
:::

## The folder

```text
teabook/
├── pyproject.toml      what the project is and needs
├── uv.lock             the exact version of everything
├── README.md           how to start
├── src/
│   └── teabook/        the package: your code
│       ├── __init__.py
│       ├── cli.py
│       └── store.py
└── tests/
    └── test_store.py
```

Why `src/`? Because then `import teabook` finds only the **installed** package, never by accident the folder you happen to stand in. If the packaging is broken, your own tests notice it, and not your users.

## pyproject.toml

This one file describes the project. Every modern tool reads it:

```toml
[project]
name = "teabook"
version = "0.1.0"
description = "Keep a list of the teas you tried"
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["httpx2>=2.18"]

[project.scripts]
teabook = "teabook.cli:main"

[dependency-groups]
dev = ["pytest>=9", "ruff", "mypy"]

[build-system]
requires = ["uv_build>=0.11.32,<0.12.0"]
build-backend = "uv_build"
```

- `dependencies`: what a user needs. pip installs these too.
- `dependency-groups`: what only developers need.
- `[project.scripts]` is an **entry point**: the command `teabook` calls the function `main` in `teabook/cli.py`.
- `[build-system]` says which tool turns the folder into an installable package.

Python can read the file as well:

```python run
import tomllib

text = """
[project]
name = "teabook"
version = "0.1.0"
dependencies = ["httpx2>=2.18"]
"""
project = tomllib.loads(text)["project"]
print(project["name"], project["version"], project["dependencies"])
```

## uv does the walking

**uv** is a fast tool that takes care of the Python version, the [virtual environment](@venv), the packages and the lock file:

```sh plain
$ uv init --package teabook     # start a folder like the one above
$ cd teabook
$ uv add httpx2                 # add a dependency and write the lock file
$ uv add --dev pytest           # one for developers
$ uv run teabook                # run your command
$ uv run pytest                 # run the tests
```

You never activate anything: `uv run` uses the project's own environment and brings it up to date first. Without uv, `python -m venv .venv` and `pip install -e .` do most of the same job in more steps, but they write no lock file. The `-e` means "editable": changes in `src/` count at once.

## Versions and the lock file

`httpx2>=2.18` is a **wish**: anything from 2.18 on. The lock file records what was **chosen**, for example 2.18.4, together with every package that package needs, and a fingerprint of each file.

- An application: commit `uv.lock`, which means saving it in **git**, the tool that keeps the history of a project. Everyone, and the server, gets the same versions.
- A library: keep the wishes wide, because it must live beside other packages.

Your own version tells users what to expect. In **semantic versioning**, `2.4.1` means: 2 changes when something old breaks, 4 when something new is added, 1 when something is only repaired.

::: trap Files that do not belong in the repository
`.venv/`, `__pycache__/`, databases, and above all `.env` files with secrets. The repository is the project with its whole history, as git keeps it. List these files in `.gitignore` before your first commit. A password that was once pushed must be changed, even if you delete the file later: the history keeps it.
:::

::: predict Which line does Python run for the command teabook?
```toml
[project.scripts]
teabook = "teabook.cli:main"
```
---
In effect: `from teabook.cli import main`, then `sys.exit(main())`. The part before the colon is the module, the part after it the function. If `main` returns a number, it becomes the exit code.
:::

::: exercise Sort these into the folder
Where do they belong? (a) `test_prices.py`, (b) `prices.py`, (c) the line "needs Python 3.12", (d) "how to install and run", (e) the exact version of every package.
---
(a) `tests/`. (b) `src/teabook/`. (c) `requires-python` in `pyproject.toml`. (d) `README.md`. (e) `uv.lock`, which a tool writes, never you.
:::

::: quiz What is the difference between `dependencies` and `uv.lock`?
- [ ] None, one is a copy of the other
- [x] `dependencies` say what is acceptable, the lock file says exactly what was installed
- [ ] The lock file lists only the tools for developers
---
You write the wishes by hand. The tool finds versions that fit together, and writes them down, so that next month's install is the same as today's.
:::

::: recap
- Code in `src/<name>/`, tests in `tests/`, everything about the project in `pyproject.toml`.
- `[project.scripts]` turns a function into a command.
- `uv add`, `uv run` and `uv.lock` keep the environment the same for everyone.
- Version numbers are a promise: break, add, repair.
- Secrets and `.venv` stay out of the repository.
:::
