---
title: "Packages from others: pip, venv and uv"
lead: Thousands of people have solved problems and share the result. Install what you need, but give every project its own box for it.
docs: "Virtual environments and packages | https://docs.python.org/3/tutorial/venv.html; Installing packages | https://packaging.python.org/en/latest/tutorials/installing-packages/; uv | https://docs.astral.sh/uv/"
---
::: strip
```scene alt="Zoya points at a big shelf called PyPI full of parcels, and one parcel flies to her."
ground(204); const p=person(50,202,{who:'zoya',look:'r',mood:'happy',pose:'cheer',say:'pip install httpx',smono:true,ssize:13}); cabinet(208,72,['fastapi',['httpx','y'],'numpy','pytest'],{w:98,rh:32,size:14}); text(257,60,'PyPI',{size:16}); arrow([202,120],[112,142],{bend:-.15}); box(100,150,58,28,'httpx',{fill:'y',mono:true,size:13})
```
**PyPI** is the public shelf of Python packages. `pip` fetches one for you.

```scene alt="Two projects fight over one box: one wants version 1, the other version 2."
ground(204); person(52,202,{who:'dev',look:'r',mood:'angry',pose:'pull',say:'I need 1.0'}); person(268,202,{who:'tara',look:'l',mood:'angry',pose:'pull',say:'I need 2.0'}); box(122,112,76,44,'one box\nfor all',{fill:'r',size:14})
```
If all projects share one box, two of them will want different versions sooner or later.

```scene alt="Now each project has its own box with its own version. Both are happy."
ground(196); person(54,194,{who:'dev',look:'r',mood:'happy',pose:'give',label:'shop'}); person(266,194,{who:'tara',look:'l',mood:'happy',pose:'give',label:'blog'}); crate(98,130,48,38,'1.0',{fill:'g'}); crate(174,130,48,38,'2.0',{fill:'g'}); text(160,92,'.venv        .venv',{mono:true,size:13})
```
So each project gets its own: a **virtual environment**, a folder called `.venv`.
:::

## A box for each project

Do these steps in the terminal, in the folder of your project.

On macOS and Linux:

```sh plain
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install httpx
```

On Windows, in PowerShell:

```sh plain
$ py -m venv .venv
$ .venv\Scripts\Activate.ps1
(.venv) $ python -m pip install httpx
```

1. The first line makes the box, once for each project.
2. The second line steps into it. You see `(.venv)` in front of the line. You do this in every new terminal.
3. Now `python` and `pip` mean the ones in the box. Nothing you install touches other projects.

`deactivate` steps out. If the box is broken, delete the folder `.venv` and make a new one. Your own code does not live in it.

In your program you then write `import httpx`, as with any [module](@modules).

A program can see whether it runs in a box:

```python run local
import sys

print(sys.prefix != sys.base_prefix)
```

## Write down what you need

A friend who gets your project needs the same packages. Write them into `requirements.txt`, with their versions:

```text
httpx==0.29.0
rich==15.0.0
```

```sh plain
(.venv) $ python -m pip install -r requirements.txt
```

`==` asks for exactly this version, so that it works tomorrow as it does today. Put the list into the project, and never the folder `.venv` itself: it is large and only fits your computer.

## uv: the fast way

**uv** is a newer tool that does all of this in one, and much faster. Many projects use it now. It makes the box by itself, writes the list, and also notes the exact version of everything that was installed.

```sh plain
$ uv init shop
$ cd shop
$ uv add httpx
$ uv run main.py
```

`uv run` always uses the box of the project, so there is nothing to activate. Learn `venv` and `pip` first, because every guide mentions them. Then use what you like better. You will meet uv again in [project layout](@project-layout).

::: trap Installed, but Python cannot find it
```python error=ModuleNotFoundError
import htpx
```
Three usual reasons: the name is misspelt, as here. You did not step into the box. Or `pip` belongs to another Python than the one that runs your program. `python -m pip` avoids the last one, because it uses the pip of exactly this `python`.
:::

::: trap Installing runs the code of strangers
Anyone can put a package on PyPI. Some copy the name of a well-known one with one letter changed, and wait for typing mistakes. Copy the name from the official page of the project, look at when it was last updated, and do not install things that a stranger or a chatbot names until you have looked them up.
:::

::: exercise Your first box
Make a folder `playground`, make a virtual environment in it, step into it, and install `rich`. Then run `python -m rich`. What do you see?
---
```sh plain
$ mkdir playground
$ cd playground
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install rich
(.venv) $ python -m rich
```
A colourful page that shows what the package can do. If you see "No module named rich", check that `(.venv)` stands in front of the line.
:::

::: quiz What do you hand to a friend so that they can run your project?
- [ ] Your code and the folder `.venv`
- [x] Your code and `requirements.txt`
- [ ] Only the code, pip guesses the rest
---
The box is made for one computer. The list is short, and from it anyone can build their own box.
:::

::: recap
- `pip` installs packages from PyPI.
- Each project gets its own `.venv`, made with `python -m venv .venv`.
- `requirements.txt` lists packages with their versions.
- `uv` does the same jobs in one fast tool.
- Check a package before you install it.
:::
