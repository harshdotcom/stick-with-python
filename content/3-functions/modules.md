---
title: "Modules: one program, many files"
lead: Every Python file is a module, and any other file can import what is in it. That is how programs grow without turning into one endless page.
docs: "Modules | https://docs.python.org/3/tutorial/modules.html; __main__ | https://docs.python.org/3/library/__main__.html"
---
::: strip
```scene alt="Dev calls into another room labelled prices.py and asks for with_tax."
ground(204); const a=person(58,202,{who:'dev',look:'r',mood:'happy',pose:'point',say:'import prices',smono:true}); box(170,84,138,120,'',{fill:'s'}); text(239,104,'prices.py',{mono:true,size:15}); machine(200,120,78,34,'with_tax',{size:13}); box(208,164,62,28,'RATE',{fill:'y',mono:true,size:13})
```
A file with useful things in it. You need it, but you do not want to copy it.

```scene alt="Py reads the file from top to bottom once, and puts a tag prices on it."
ground(204); person(52,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'I read it once.'}); paper(116,92,112,92,'RATE = 0.18\n\ndef with_tax\n  ...',{size:12.5}); const t=tag(276,138,'prices',{size:13}); string([230,140],t.l,{sag:6})
```
`import prices` runs that file **once**, from top to bottom, and ties the name `prices` to the result.

```scene alt="Two programs reach into the same module."
ground(204); const a=person(46,202,{who:'dev',look:'r',mood:'happy',pose:'point',label:'shop.py'}), b=person(274,202,{who:'meera',look:'l',mood:'happy',pose:'point',label:'report.py'}); box(112,96,96,64,'prices.py',{mono:true,size:14,fill:'b'}); 
```
Any number of programs can use it. Mend it in one place, and it is mended everywhere.
:::

## Two files

```python plain file=prices.py
"""Prices and tax."""

RATE = 0.18

def with_tax(price):
    return round(price * (1 + RATE), 2)
```

```python run type file=shop.py with=prices.py
import prices

print(prices.with_tax(100))
print(prices.RATE)
```

Both files lie in the same folder. The name of the module is the file name without `.py`. What is in it, you reach with a dot.

There are three forms of import:

```python run with=prices.py
import prices as p
from prices import with_tax, RATE

print(p.with_tax(50), with_tax(50), RATE)
```

- `import prices`: clear, because every use says where it comes from.
- `import prices as p`: the same, with a shorter tag.
- `from prices import with_tax`: ties only this name, without the dot.

Do not write `from prices import *`. It pours all names into your file, and nobody can tell later where one came from.

## Is this file the main one?

Importing a file runs it. So what about the lines that should only run when you start the file itself? Python gives each module a name in `__name__`. For the file you **start**, that name is `"__main__"`.

```python run file=greet.py
def greet(name):
    return f"Hello, {name}"

if __name__ == "__main__":
    print(greet("Om"))
```

```python run with=greet.py
import greet

print("nothing was printed by the import")
print(greet.greet("Asha"))
```

Put this `if` at the end of every file that is both a tool and a program. Then others can import it without setting it off.

::: predict How often does "loading" appear?
```python plain file=tools.py
print("loading")
size = 3
```
```python run with=tools.py
import tools
import tools
from tools import size
print(size)
```
---
Once. Python remembers the modules it has read. The second `import` only ties a name to the module that is already there.
:::

## Packages: folders of modules

A folder with modules in it is a **package**. An `__init__.py`, which may be empty, marks it. A dot in the import goes into the folder.

```python plain file=shop/__init__.py
"""The shop package."""
```

```python plain file=shop/stock.py
items = {"tea": 12, "milk": 0}

def in_stock(name):
    return items.get(name, 0) > 0
```

```python plain file=shop/till.py
from shop.stock import in_stock

def sell(name):
    if not in_stock(name):
        return f"no {name} left"
    return f"sold: {name}"
```

```python run with=shop/__init__.py,shop/stock.py,shop/till.py
from shop.till import sell

print(sell("tea"))
print(sell("milk"))
```

::: trap A file with the name of a standard module
```python plain file=random.py
print("my own little test")
```
```python error=AttributeError with=random.py
import random

print(random.randint(1, 6))
```
You called your test `random.py`, and Python searches your own folder first. So it finds your file instead of the real module. The message in this version even tells you. Rename the file. The same happens with `json.py`, `email.py`, `test.py` and `copy.py`.
:::

::: trap Two files that import each other
```python plain file=cart.py
from customer import name

total = 40
```
```python plain file=customer.py
from cart import total

name = "Zoya"
```
```python error=ImportError with=cart.py,customer.py
import cart
```
`cart` starts and asks for `customer`. `customer` asks for `total` from `cart`, but `cart` has not come that far yet. This is a **circular import**. Move what both need into a third file that imports neither of them.
:::

::: exercise Split it
Put `def area(width, height)` into a file `shapes.py`. It should print `area(2, 3)` when it is started directly, and nothing when it is imported. Use it from a second file.
---
```python run file=shapes.py
def area(width, height):
    return width * height

if __name__ == "__main__":
    print(area(2, 3))
```
```python run with=shapes.py
from shapes import area

print(area(10, 5))
```
:::

::: quiz What is `__name__` in a file that was imported as `import prices`?
- [ ] `"__main__"`
- [x] `"prices"`
- [ ] It does not exist
---
Only the file you started is `"__main__"`. All others carry their own module name.
:::

::: recap
- A file is a module. `import` runs it once and ties a name to it.
- `if __name__ == "__main__":` guards the lines for a direct start.
- A folder with modules is a package, and dots lead into it.
- Do not give your files the names of standard modules.
- Two files that import each other need a third one.
:::
