---
title: How import works
lead: "An import finds a file, runs it once, and keeps the module on a shelf. Every later import takes it from the shelf."
docs: "The import system | https://docs.python.org/3/reference/import.html; importlib | https://docs.python.org/3/library/importlib.html; What's new in 3.15 | https://docs.python.org/3/whatsnew/3.15.html"
---
::: strip
```scene alt="Py looks at a shelf called sys.modules and does not find tea there."
ground(204); person(54,202,{who:'py',look:'r',pose:'point',mood:'think',say:'import tea',smono:true}); cabinet(150,112,['sys','os','json'],{w:120,rh:30}); text(210,98,'sys.modules',{mono:true,size:13}); cross(292,156,9)
```
First Py looks on the shelf: has `tea` been imported before?

```scene alt="Py searches through folders from left to right and finds tea.py in the second."
ground(204); person(44,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'Here.'}); ['your folder','packages'].forEach((t,i)=>{box(96+i*110,122,100,78,'',{fill:'s'}); text(146+i*110,140,t,{size:13.5})}); paper(222,150,64,38,'tea.py',{size:12,hl:0}); text(146,176,'no',{size:14,c:'soft'}); text(200,108,'sys.path',{mono:true,size:13})
```
If not, Py searches the folders of `sys.path`, in order, for `tea.py`.

```scene alt="Py runs the file and puts the finished module on the shelf."
ground(204); const p=person(54,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'Run once, keep.',sx:80}); arrow([104,142],[142,126],{}); cabinet(150,112,[['tea','y'],'sys','os'],{w:120,rh:30}); text(210,98,'sys.modules',{mono:true,size:13})
```
Then the file is **run from top to bottom**, and the module stays on the shelf.
:::

## Once and only once

```python run file=tea.py
print("tea.py is running")
price = 40
```

```python run type with=tea.py
import sys

print("tea" in sys.modules)
import tea
import tea
print("tea" in sys.modules)
print(sys.modules["tea"] is tea)
```

Two imports, but the file ran once. `import tea` means two things: make sure the module is on the shelf, and tie the name `tea` to it here.

This has a useful effect. Everyone who imports `tea` gets the **same object**. If one file sets `tea.price = 45`, all others see 45.

::: trap from takes a copy of the string
```python run with=tea.py
import tea
from tea import price

tea.price = 45
print(tea.price, price)
```
`from tea import price` ties your own name to the object that was there at that moment. When the module later ties its name to another object, yours does not move.
:::

## Who searches

`sys.path` is an ordinary list of folders. The folder of the program you started comes first, then the standard library, then the installed packages.

```python run
import sys

for finder in sys.meta_path:
    print(finder.__name__)
```

These three helpers are asked in turn. The first knows the modules built into Python, the second a few frozen ones. The third goes through `sys.path`. You can ask without importing:

```python run
import importlib.util

print(importlib.util.find_spec("json").name)
print(importlib.util.find_spec("no_such_module"))
```

::: trap Your file hides the real one
```python run file=random.py
print("this is my own random.py")
```

```python error=AttributeError with=random.py
import random

print(random.randint(1, 6))
```
Your folder comes first in `sys.path`, so your file wins over the standard library. Recent versions of Python even say so in the message. Never name a file like a module you use.
:::

## Import by name

If the name of the module is known only while the program runs, for plugins for example, use `importlib`.

```python run
import importlib

for name in ["math", "statistics"]:
    module = importlib.import_module(name)
    print(module.__name__, hasattr(module, "mean"))
```

## Two files that need each other

```python plain file=cook.py
import waiter

def cook():
    return "soup"
```

```python plain file=waiter.py
from cook import cook

def serve():
    return cook()
```

```python error=ImportError with=cook.py,waiter.py
import cook
```

`cook` starts running, and on its way imports `waiter`. That asks for `cook.cook`, which does not exist yet, because `cook.py` has stopped in the middle. This is a **circular import**. In a package the message says so in these words. Here it only guesses that `cook.py` may have an unlucky name.

Three cures, best first: move the shared part into a third file, write `import cook` and use `cook.cook()` later, or put the import inside the function that needs it.

## Lazy imports, new in 3.15

A command-line tool may import twenty modules and need two. Python 3.15 lets you say `lazy` before an import. The module is loaded when its name is first used.

```python run py=3.15
import sys
lazy import json

print("json" in sys.modules)
print(json.dumps(["tea", 40]))
print("json" in sys.modules)
```

This needs Python 3.15 or newer. In older versions it is a syntax error. It is allowed only at the top level of a file, not inside functions, classes or `try`. And an error in the module appears at its first use, not at the import.

::: exercise Watch the shelf
How many modules does Python have on the shelf before your program imports anything? And how many more does `import json` add? Use `len(sys.modules)`.
---
```python run vary
import sys

before = len(sys.modules)
import json
print(before, "then", len(sys.modules) - before, "more")
```
The numbers depend on your version and system. One import often brings a small crowd with it.
:::

::: quiz You change `tea.py` while a long-running program is using it. When does the program notice?
- [ ] At the next `import tea`
- [x] Not at all, until it is started again
- [ ] At once
---
The next `import tea` takes the old module from the shelf. `importlib.reload` runs the file again, but objects made from the old code stay old. A restart is safer. Development servers do exactly that for you.
:::

::: recap
- `sys.modules` is the shelf. A module's file runs once per program.
- `sys.path` is the list of folders, and your own folder comes first.
- `from x import y` ties a new name to the present object.
- Circular imports are cured best by a third file.
- `lazy import`, from 3.15, waits until the first use.
:::
