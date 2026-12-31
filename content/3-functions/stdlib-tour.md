---
title: "Batteries included: the standard library"
lead: Python comes with about 200 modules, ready to import, nothing to install. You do not learn them by heart. You learn that they are there.
docs: "The Python standard library | https://docs.python.org/3/library/index.html; Brief tour of the standard library | https://docs.python.org/3/tutorial/stdlib.html"
---
::: strip
```scene alt="Kabir starts to carve a wheel out of stone. Beside him stands a cabinet full of finished wheels."
ground(204); person(58,202,{who:'kabir',look:'r',pose:'hold',mood:'worried',say:'My own wheel ...'}); ring(116,172,26,26,{fill:'s'}); line(96,156,134,190,{c:'dim'}); cabinet(196,84,['random','json','datetime','statistics'],{w:112,rh:30,size:13.5}); text(252,72,'already there',{size:14})
```
Before you build something, look whether Python already has it.

```scene alt="He opens a drawer called statistics and takes out median."
ground(204); const a=person(66,202,{who:'kabir',look:'r',pose:'give',mood:'happy',say:'import statistics',smono:true,ssize:13}); held(a,'median',{fill:'g',size:13,dx:18}); cabinet(196,84,['random','json','datetime',['statistics','y']],{w:112,rh:30,size:13.5}); arrow([192,188],[136,158],{bend:.2})
```
`import` opens the drawer. It was written, tested and documented by others.
:::

## Numbers and chance

```python run type
import math
import random
import statistics

marks = [70, 85, 91, 62, 85]
print(statistics.mean(marks), statistics.median(marks), statistics.mode(marks))
print(math.sqrt(2), math.ceil(4.1), math.gcd(12, 18))

random.seed(7)
print(random.randint(1, 6), random.choice(["tea", "milk"]))
print(random.sample(range(1, 50), k=6))
```

`random.seed` makes the chance repeatable: the same seed, the same numbers. That is good for tests, and bad for secrets.

```python run vary
import secrets

print(secrets.token_hex(8))
print(secrets.choice(["red", "green", "blue"]))
```

For passwords and anything that others must not guess, use `secrets`, never `random`.

Money does not like `0.1 + 0.2`. `decimal` counts as people do on paper:

```python run
from decimal import Decimal

print(0.1 + 0.2)
print(Decimal("0.1") + Decimal("0.2"))
```

Give it text in quotes. `Decimal(0.1)` would take over the small mistake that the float already has.

## Better containers

```python run
from collections import Counter, defaultdict, deque

print(Counter("banana").most_common(2))

groups = defaultdict(list)
for name in ["Asha", "Om", "Amit"]:
    groups[name[0]].append(name)
print(dict(groups))

last_three = deque(maxlen=3)
for page in range(1, 6):
    last_three.append(page)
print(last_three)
```

`Counter` counts, `defaultdict` makes a missing entry by itself, and `deque` is a queue that is fast at both ends.

## Which drawer for which job?

| You want to | Look at | Lesson |
|---|---|---|
| handle files and folders | `pathlib`, `shutil`, `tempfile` | [Paths](@paths) |
| save and load data | `json`, `csv`, `sqlite3` | [JSON and CSV](@json-csv), [SQLite](@sqlite) |
| work with dates | `datetime`, `zoneinfo` | [Dates](@dates) |
| search in text | `re` | [Patterns in text](@regex) |
| wrap and clean text | `textwrap`, `string` | |
| loop in clever ways | `itertools`, `functools` | [itertools](@itertools) |
| read command-line options | `argparse` | [Command line](@command-line) |
| fetch a web page | `urllib.request` | [HTTP](@http-client) |
| start another program | `subprocess` | |
| do many things at once | `threading`, `asyncio` | [The map](@concurrency-map) |
| find out what is slow | `time`, `timeit` | [Measure](@measure) |
| test your code | `unittest` | [Testing](@testing) |

## Look it up yourself

```python run
import textwrap

print([name for name in dir(textwrap) if not name.startswith("_")][:6])
print(textwrap.shorten("The rain is here and the tea is hot", width=24))
```

`dir(module)` lists what is in it, `help(textwrap.shorten)` explains one thing. The official library page has examples for each module. Reading it is a skill, and it grows with every visit.

::: trap Not everything that can be imported is built in
`requests`, `numpy` and `pandas` are famous, but they are not in the standard library. You must [install](@venv) them first. If an import fails with `ModuleNotFoundError`, this is often why.
:::

::: predict What is the median?
```python run
import statistics

print(statistics.median([10, 20, 1000]))
print(statistics.mean([10, 20, 1000]))
```
---
The median is the one in the middle, 20. The mean is pulled up by the 1000. With wages or house prices, that difference matters.
:::

::: exercise A fair draw
Draw two different winners from `["Asha", "Ravi", "Meera", "Kabir"]`, and count how often each letter occurs in all four names together. Two modules do nearly all the work.
---
```python run vary
import random
from collections import Counter

names = ["Asha", "Ravi", "Meera", "Kabir"]
print(random.sample(names, k=2))
print(Counter("".join(names).lower()).most_common(3))
```
`sample` never draws the same one twice. `choices` could.
:::

::: quiz You need a code that a user gets by mail to sign in. Which module?
- [ ] `random`
- [x] `secrets`
- [ ] `math`
---
The numbers of `random` can be predicted by someone who has seen enough of them. `secrets` uses the randomness that the operating system provides for exactly this.
:::

::: recap
- Look into the standard library before you write or install something.
- `statistics`, `collections`, `pathlib`, `json` and `datetime` are used every day.
- `secrets` for anything secret, `Decimal` for money.
- `dir()` and `help()` show what a module can do.
:::
