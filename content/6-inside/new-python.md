---
title: "What is new, and worth using"
lead: Python gets a new version every October. Here are the additions from 3.12 to 3.15 that make everyday code shorter, safer or faster to start.
docs: "What's new in Python 3.15 | https://docs.python.org/3/whatsnew/3.15.html; What's new in Python 3.14 | https://docs.python.org/3/whatsnew/3.14.html; What's new in Python 3.12 | https://docs.python.org/3/whatsnew/3.12.html"
---
::: strip
```scene alt="Four steps with the numbers 3.12 to 3.15. Om stands on the first step, Py waves from the top."
ground(204); const at=steps(60,204,4,56,24,{fill:'w'}); ['3.12','3.13','3.14','3.15'].forEach((v,i)=>text(at(i)[0],at(i)[1]+17,v,{mono:true,size:13,free:true})); person(at(3)[0],at(3)[1]-1,{who:'py',look:'l',mood:'happy',k:.74,pose:'wave'}); person(at(0)[0]-2,at(0)[1]-1,{who:'om',look:'r',mood:'happy',k:.95})
```
One step a year. Your old code keeps running, apart from what was announced as leaving long before.

```scene alt="Kabir reads a sheet with news and ticks what he can use."
ground(204); const k=person(64,202,{who:'kabir',look:'r',pose:'read',mood:'happy',say:'Which of these help me?'}); paper(128,86,150,106,''); ['t-strings','lazy import','frozendict'].forEach((t,i)=>text(168,118+i*27,t,{size:15,anchor:'start',free:true})); tick(148,113+27,8); tick(148,113,8); tick(148,113+54,8)
```
You need not know every novelty. Know the ones that remove a problem you have.

```scene alt="Zoya asks who has the old version. Two hands go up."
ground(204); person(60,202,{who:'zoya',look:'r',pose:'shrug',mood:'oh',say:'Who still has 3.12?'}); person(190,202,{who:'dev',look:'l',pose:'up'}); person(268,202,{who:'asha',look:'l',pose:'up'})
```
Before you use a new word, ask which versions your readers have. `requires-python` in the project file says it.
:::

## From 3.12: quotes inside f-strings, short generics

```python run
people = {"Asha": 24, "Om": 9}
print(f"{people["Asha"]} years, {", ".join(people)}")   # same quotes inside

type Age = int                                          # a name for a type

def first[T](items: list[T]) -> T:                      # T needs no import
    return items[0]

print(first([3, 1, 2]))
```

## From 3.14: except without brackets, annotations that wait

```python run
def to_number(text):
    try:
        return int(text)
    except ValueError, TypeError:          # brackets needed before 3.14
        return None

print(to_number("42"), to_number("tea"), to_number(None))

class Person:
    def __init__(self, name: str, friend: Person | None = None):
        self.name, self.friend = name, friend

print(Person("Asha", Person("Ravi")).friend.name)
```

If you add `as error`, the brackets are still needed: `except (ValueError, TypeError) as error:`.

`Person` is used in a type hint before the class is finished. In older versions this needed quotes, `"Person | None"`. Since 3.14, Python looks at annotations only when somebody asks for them.

## From 3.14: t-strings

An f-string builds the finished text at once. Then nobody can see any more which part came from you and which from a stranger. A **t-string** looks the same but gives you the parts.

```python run type
from html import escape
from string.templatelib import Template

def page(template: Template) -> str:
    out = []
    for part in template:
        if isinstance(part, str):
            out.append(part)                       # written by you
        else:
            out.append(escape(str(part.value)))    # came from outside
    return "".join(out)

name = "<script>steal()</script>"
print(f"<p>Hello {name}</p>")
print(page(t"<p>Hello {name}</p>"))
```

The first line would run a stranger's script in the browser. The second shows it as harmless text. This is the idea of [safe code](@safe-code), built into the language.

## New in 3.15

Python 3.15 came out on 9 October 2026. The examples in this part need it. In an older version, most of them are a `SyntaxError` or a `NameError`.

**Lazy imports.** `lazy import` ties the name, but loads the module only when you first use it. Command-line tools start faster, because they do not load what this run does not need. It is allowed only at the top level of a file.

```python run py=3.15
import sys

lazy import json

print("loaded?", "json" in sys.modules)
print(json.dumps({"tea": 2}))
print("loaded?", "json" in sys.modules)
```

**frozendict.** A dictionary that cannot change. So it can be a safe default value, or a key in another dictionary (if all its values are hashable, too).

```python run py=3.15
tea = frozendict(size="large", sugar=1)
prices = {tea: 40}

print(tea["size"], prices[frozendict(sugar=1, size="large")])
print(isinstance(tea, dict))               # no: it is a type of its own
```

**sentinel.** Sometimes `None` is a real answer, and you need another way to say "nothing was given".

```python run py=3.15
MISSING = sentinel("MISSING")

def set_nickname(name=MISSING):
    if name is MISSING:
        return "keep the old one"
    if name is None:
        return "remove it"
    return f"use {name}"

print(set_nickname(), "|", set_nickname(None), "|", set_nickname("Omi"))
print(MISSING)
```

**Unpacking in comprehensions.** Flatten a list of lists without a double loop.

```python run py=3.15
teams = [["Asha", "Ravi"], ["Om"], []]
print([*team for team in teams])

extras = [{"tea": 2}, {"rice": 1}, {"tea": 5}]
print({**e for e in extras})
```

**UTF-8 everywhere.** `open("notes.txt")` without an `encoding` now reads UTF-8 on every system, Windows included. If your code also runs on older versions, keep writing `encoding="utf-8"`.

**A new profiler.** `profiling.sampling` looks at a running program many times per second from outside and hardly slows it down.

```sh plain
$ python3.15 -m profiling.sampling run shop.py
$ python3.15 -m profiling.sampling attach 1234
```

`cProfile` still works. Under its new name it is called `profiling.tracing`.

::: trap New words in old Pythons
```python error=SyntaxError
lazy import json
```
This is the answer of Python 3.14. The whole file fails, not only this line, because Python reads the complete file before it runs the first line. So `if sys.version_info >= (3, 15):` around it does not help. Use new syntax only when all your readers have the version.
:::

::: predict Does the default change?
```python run py=3.15
def order(options=frozendict(sugar=1)):
    try:
        options["milk"] = True
    except TypeError as e:
        print("refused:", e)
    return options

order()
print(order())
```
---
It cannot. The trap with [mutable defaults](@default-trap) comes from a `dict` or `list` that someone changes. A frozendict refuses, loudly, at the place of the mistake.
:::

::: exercise Which version do you need?
A friend sends you a file with `type Point = tuple[int, int]`, `except KeyError, IndexError:` and `frozendict`. Which is the oldest Python that can run it?
---
`type` needs 3.12, `except` without brackets 3.14, `frozendict` 3.15. The youngest one decides: **3.15**. In the project file, that would be `requires-python = ">=3.15"`.
:::

::: quiz What does a t-string give you?
- [ ] A text that is translated later
- [ ] The same as an f-string, but faster
- [x] A template with your text and the inserted values still apart
---
What happens with the values is decided by the function that receives the template. It can escape them, log them, or turn them into a safe query.
:::

::: recap
- 3.12: same quotes in f-strings, `type` and `def f[T]`.
- 3.14: t-strings, annotations that wait, `except A, B:`.
- 3.15: `lazy import`, `frozendict`, `sentinel`, `[*x for x in xs]`, UTF-8 by default.
- New syntax breaks the whole file on old versions. Say in `requires-python` what you need.
:::
