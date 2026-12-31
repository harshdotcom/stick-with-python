---
title: Where to go next
lead: You know enough to build something that people use. From here on, building teaches more than reading. This page helps you choose what.
docs: "FastAPI tutorial | https://fastapi.tiangolo.com/tutorial/; MCP in FastAPI | https://fastapi.tiangolo.com/tutorial/mcp/; Python documentation | https://docs.python.org/3/"
---
::: strip
```scene alt="Om stands at the bottom of a staircase with seven steps and looks up at Asha on the top step."
const s=steps(92,204,7,28,17,{fill:'y'}); ground(204,10,92); person(44,202,{who:'om',look:'r',mood:'oh'}); const [x,y]=s(6); person(x,y,{who:'asha',look:'l',mood:'happy',k:.55,pose:'wave'})
```
Seven parts, one step at a time. You climbed them.

```scene alt="Om has built a small house of three boxes, data, rules and pages, with a red roof, and says: Mine!"
ground(204); person(60,202,{who:'om',look:'r',pose:'give',mood:'happy',say:'Mine!'}); box(148,158,56,44,'data',{fill:'b',size:14}); box(206,160,56,42,'rules',{fill:'g',size:14}); box(170,112,62,44,'pages',{fill:'y',size:14}); path('M164 110L202 78L240 112Z',{fill:'r'})
```
Now build something small that **you** want. It may lean a little.

```scene alt="Kabir points at a large sheet of code with a magnifier on it, called the source, and says: So that is how."
ground(204); person(62,202,{who:'kabir',look:'r',pose:'point',mood:'happy',say:'So that is how.'}); paper(116,84,128,96,'def get(self):\n  return (\n    self.api)',{size:11}); glass(222,150,18); text(180,196,'the source',{size:14,c:'soft'})
```
And when you wonder how a library does it: open it and look.
:::

## Read the source

Most of the standard library and all of FastAPI lie on your disk as Python files, and nobody minds if you read them.

```python run type local
import inspect

from starlette.background import BackgroundTasks

print(inspect.getsource(BackgroundTasks))
place = inspect.getsourcefile(BackgroundTasks)
print("lives in", place.split("packages/")[1])
```

That is all of it: a list and a loop. FastAPI builds on this class from Starlette. Your editor finds such places with "go to definition". Start with small modules: `functools`, `dataclasses`, `contextlib` in Python, `security/oauth2.py` in FastAPI. After the [framework project](@project-framework) you will recognise the ideas.

When you read documentation, read in this order: the example, the names and types of the parameters, then the warnings. Look at the version on the page. FastAPI had more than a hundred releases in 2026, so pin the version in your project, read the release notes when you update, and let your tests tell you what changed.

## Your functions as tools for AI

Many programs now contain a language model that can call tools. The **Model Context Protocol**, MCP, is a common way to offer them. FastAPI has had this since version 0.169, from December 2026:

```python plain
# pip install "fastapi[standard,mcp]"
from fastapi import FastAPI

app = FastAPI()
mcp = app.mcp()              # an MCP server at /mcp


@mcp.tool
def get_price(drink: str) -> int:
    """Get the price of a drink in rupees."""
    return {"masala chai": 20, "filter coffee": 30}.get(drink, 0)
```

The docstring and the types tell the model what the tool does.

::: trap Your locks do not apply there
The dependencies of your paths do **not** protect MCP tools, not even those set for the whole app. Without its own protection, anyone who can reach `/mcp` can call every tool. Give the server an authentication provider, `app.mcp(auth=...)`, and offer only what a stranger could be trusted with. And remember that a model can be talked into things by the text it reads.
:::

## Twelve weeks of practice

Thirty to sixty minutes on most days beat one long Sunday. Every week ends with something that runs and has tests.

| Week | Build | You practise |
| --- | --- | --- |
| 1 | A quiz from a text file | files, loops, functions |
| 2 | An expense book in the terminal | dicts, CSV, `argparse` |
| 3 | A tool that tidies your downloads folder | `pathlib`, tests, dry run first |
| 4 | A small library with classes | dataclasses, `__eq__`, type hints |
| 5 | A log reader for very large files | generators, memory, profiling |
| 6 | Put week 5 into a package | `pyproject.toml`, versions, ruff |
| 7 | Fetch 50 pages politely | `asyncio`, limits, timeouts |
| 8 | An API for your expense book | models, validation, SQLModel |
| 9 | Users for it | hashes, tokens, owners |
| 10 | Live news for it | streaming, background work |
| 11 | Put it online | container, settings, a backup you restored |
| 12 | Let a friend use it, and repair what they find | everything else |

Week 12 is the most important one. Nothing teaches like a person who presses the wrong button.

## After Python

- **Data and AI**: NumPy, then pandas or Polars, then PyTorch. You already know what an array in memory is.
- **Robots and Physical AI**: ROS 2 speaks Python for the thinking and C++ for the fast parts. `asyncio`, processes and NumPy from part 6 are what you will need first.
- **Deeper into the web**: PostgreSQL and how its indexes work, one page in JavaScript that talks to your API, queues.

Choose one. The others will still be there next year.

::: exercise One page before you begin
Write down for your own project: who will use it, the one thing it must do, three things it will **not** do in the first version, and the date on which a friend sees it.
---
There is no solution to show, and that is the exercise. If the page is hard to write, the project is still too big. Cut it in half, twice if necessary. A small thing that runs can grow. A large plan cannot.
:::

::: quiz You learned something today. What helps most to still know it in a month?
- [ ] Reading the lesson again tonight
- [x] Trying to answer questions about it after a day, a week and a month
- [ ] Copying the code into a notebook
---
Remembering makes memory stronger, even when it feels harder than reading. The [review page](@review) does the planning for you: right answers come back later, wrong ones today.
:::

::: recap
- Build something small that you want to exist, and let somebody use it.
- Read source code. It is only Python.
- Pin versions, read release notes, trust your tests.
- Come back to the [review questions](@review) for a few minutes a day.
- Stick with it.
:::
