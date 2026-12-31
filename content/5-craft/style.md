---
title: Style
lead: Code is read far more often than it is written. A shared style lets the reader think about your idea and not about your commas.
docs: "PEP 8, the style guide | https://peps.python.org/pep-0008/; Ruff: the linter | https://docs.astral.sh/ruff/linter/; Ruff: the formatter | https://docs.astral.sh/ruff/formatter/"
---
::: strip
```scene alt="Om reads a messy sheet with crooked lines and looks dizzy."
ground(204); person(236,202,{who:'om',look:'l',mood:'dizzy',k:1.1}); paper(36,72,146,96,'def f( x,y ):\n   t=x*y\n   if t==None:\n    return 0',{size:13}); 
```
Python would run this. But a person has to solve it like a puzzle.

```scene alt="Meera sweeps the sheet with a broom named ruff, and the lines become straight."
ground(204); paper(30,72,150,96,'def area(w, h):\n    return w * h',{size:13}); const m=person(240,202,{who:'meera',look:'l',pose:'give',mood:'happy'}); path(`M${m.hr[0]+14} ${m.hr[1]-46}L${m.hr[0]-22} ${m.hr[1]+44}`,{sw:3}); path(`M${m.hr[0]-34} ${m.hr[1]+42}L${m.hr[0]-10} ${m.hr[1]+48}L${m.hr[0]-22} ${m.hr[1]+66}L${m.hr[0]-46} ${m.hr[1]+58}Z`,{fill:'y'}); text(268,64,'ruff',{mono:true,size:15})
```
A tool tidies the spaces and lines in a second. Nobody needs to argue about them.

```scene alt="Meera thinks about a name tag that says d, and changes it to days_left."
ground(204); const m=person(80,202,{who:'meera',look:'r',mood:'think',pose:'think'}); tag(186,92,'d',{fill:'r'}); arrow([206,92],[224,92]); tag(186,136,'days_left',{size:15}); cross(240,92,8); tick(250,134,9)
```
**Names** are your job. No tool knows what a thing means.
:::

## The rules everyone shares

Python has a style guide, **PEP 8**. The parts you use every day:

| What | How |
| --- | --- |
| names of variables and functions | `small_with_underscores` |
| classes | `CapitalWords` |
| constants | `BIG_LETTERS` |
| not meant for others | `_starts_with_underscore` |
| indentation | four spaces |
| comparing with None | `x is None`, not `x == None` |
| an empty list | `if not items:` |

## Let ruff do it

**ruff** is a formatter and a linter in one (`pip install ruff`). The **formatter** changes only how the code looks. The **linter** looks for likely mistakes.

```python plain file=messy.py
import os
import json
def Total( l ):
  t=0
  for i in range(len(l)):
      t=t+l[i]
  if t==None: return 0
  return t
print( Total([1,2,3]) )
```

```sh run with=messy.py
$ ruff format messy.py
$ cat messy.py
```

The spaces are right now. The names are as bad as before. So let the linter look, with a few more rules switched on: `E` for style, `F` for real mistakes, `N` for names.

```sh run with=messy.py exit=1
$ ruff format --quiet messy.py
$ ruff check --select E,F,N --output-format concise messy.py
```

Each line gives the place, the code of the rule, and what is wrong. `ruff check --fix` repairs what it safely can, such as the unused imports. `ruff rule E711` explains a rule.

Choose the rules once for the whole project, in `pyproject.toml`:

```toml
[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "N", "B", "UP"]
```

`I` sorts imports, `B` finds common bugs, `UP` suggests newer syntax.

## What no tool can do

Look at the same function, written by someone who thought about the reader:

```python run type
def total(prices):
    return sum(prices)

print(total([1, 2, 3]))
```

Six lines became one, because Python already has `sum`. Good style is mostly this:

- **A name says what it is.** `days_left`, not `d` or `data2`. A function is a verb: `send_mail`. A yes-or-no is a question: `is_open`, `has_paid`.
- **One function, one job.** If you need "and" to describe it, split it.
- **Leave early.** Deal with the odd cases first and return. Then the main path needs no deep nesting.
- **A docstring** says what the function promises. A comment says **why** something surprising is there.

```python run
def ticket_price(age, is_member):
    """Return the price in rupees for one person."""
    if age < 5:
        return 0
    if is_member:
        return 80
    return 120

print(ticket_price(4, False), ticket_price(30, True))
```

::: note The Zen of Python
Type `import this` in Python, and it prints 19 short sentences about good design. Three to remember: "Explicit is better than implicit." "Flat is better than nested." "Readability counts."
:::

::: trap Hiding a warning instead of understanding it
`# noqa` behind a line tells ruff to be quiet about it. Sometimes that is right. But name the rule (`# noqa: E501`), say why, and never use it to make a red list green. The unused import may be harmless. The unused **variable** two lines below is often the bug.
:::

::: predict What does ruff check say?
```python plain
def add(item, basket=[]):
    basket.append(item)
    return basket
```
---
With the `B` rules on, it reports B006: do not use mutable data structures for parameter defaults. A linter knows [this trap](@default-trap), and it never gets tired of looking for it.
:::

::: exercise Say it better
Rewrite this so that a stranger understands it at once.

`def chk(u): return True if len(u) > 0 and u[0] != " " else False`
---
```python run
def is_valid_username(name):
    """A user name is not empty and does not start with a space."""
    return bool(name) and not name.startswith(" ")

print(is_valid_username("asha"), is_valid_username(" om"), is_valid_username(""))
```
A comparison is already `True` or `False`, so `True if ... else False` adds nothing.
:::

::: quiz What does `ruff format` change?
- [x] Only the look: spaces, quotes, line breaks
- [ ] Bad names and unused imports
- [ ] What the program does
---
The formatter promises to keep the meaning. Mistakes are the linter's job, and names are yours.
:::

::: recap
- `small_names`, `ClassNames`, `CONSTANTS`, four spaces.
- `ruff format` tidies, `ruff check` finds likely mistakes. Run both before every commit.
- Good names and short functions matter more than any rule.
- Comments say why, docstrings say what is promised.
:::
