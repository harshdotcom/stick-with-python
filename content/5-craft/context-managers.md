---
title: Context managers
lead: Some things must be put back whatever happens. The file must be closed, the lock released, the setting restored. A with block promises exactly that.
docs: "The with statement | https://docs.python.org/3/reference/compound_stmts.html#the-with-statement; Context manager types | https://docs.python.org/3/builtins/stdtypes.html#context-manager-types; contextlib | https://docs.python.org/3/library/contextlib.html"
---
::: strip
```scene alt="Tara opens a door for Ravi. The tag above says enter."
ground(204); door(150,202,{open:true}); person(56,202,{who:'ravi',look:'r',walk:true,mood:'happy'}); person(248,202,{who:'tara',look:'l',mood:'happy',pose:'point',say:'Come in.'}); text(150,96,'__enter__',{mono:true,size:14.5})
```
`with` first calls `__enter__`: the door opens, and you get what you came for.

```scene alt="Ravi trips inside the room and a red spark shows an error. Tara looks on."
ground(204); person(112,202,{who:'ravi',look:'r',mood:'dizzy',pose:'cheer'}); spark(166,70,16); text(236,76,'ValueError',{mono:true,size:14,c:'r'}); person(258,202,{who:'tara',look:'l',mood:'oh'})
```
Inside the block you work. Things may go wrong there.

```scene alt="Ravi is out again, and Tara locks the door behind him all the same."
ground(204); person(48,202,{who:'ravi',look:'l',walk:true,mood:'worried'}); door(150,202); lock(150,132,1.1); person(244,202,{who:'tara',look:'l',mood:'calm',pose:'point'}); text(150,96,'__exit__',{mono:true,size:14.5})
```
Leaving calls `__exit__`, error or not. The door is **always** closed behind you.
:::

## The promise

You know `with open(...)` from [files](@files). Written by hand, the same promise needs `try` and `finally`:

```python run
from pathlib import Path
Path("note.txt").write_text("tea\n", encoding="utf-8")

file = open("note.txt", encoding="utf-8")
try:
    print(file.read().strip())
finally:
    file.close()
print(file.closed)

with open("note.txt", encoding="utf-8") as file:
    print(file.read().strip())
print(file.closed)
```

Any object with `__enter__` and `__exit__` works with `with`. This one shows when each part runs:

```python run type
class Room:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("open", self.name)
        return self

    def __exit__(self, exc_type, exc, traceback):
        print("close", self.name, "after", exc_type)
        return False


with Room("lab") as room:
    print("working in", room.name)
```

What `__enter__` returns is what `as` gives you. `__exit__` gets three things that describe the error, or three times `None` when all went well.

::: predict An error inside. Does the room get closed?
```python run
class Room:
    def __enter__(self):
        print("open")
    def __exit__(self, exc_type, exc, traceback):
        print("close after", exc_type.__name__)
        return False

try:
    with Room():
        print(1 / 0)
        print("never")
except ZeroDivisionError:
    print("the error still came out")
```
---
Yes. `__exit__` runs first, and because it returns `False` the error travels on. If it returned `True`, the error would be swallowed, so do that only when it is the purpose of the class.
:::

## The short way

Most context managers are "do this, wait, undo it". That is a [generator](@generators) with one `yield`, and `contextmanager` turns it into one:

```python run
from contextlib import contextmanager

settings = {"theme": "dark"}

@contextmanager
def temporary(key, value):
    old = settings[key]
    settings[key] = value
    try:
        yield
    finally:
        settings[key] = old

with temporary("theme", "light"):
    print(settings)
print(settings)
```

Everything before `yield` is `__enter__`. Everything after it is `__exit__`. If the block raises an error, it appears at the `yield` line, so the undoing must stand in `finally`.

::: trap Forgetting try and finally
```python run
from contextlib import contextmanager

lights = "off"

@contextmanager
def lights_on():
    global lights
    lights = "on"
    yield
    lights = "off"

try:
    with lights_on():
        raise ValueError("someone tripped")
except ValueError:
    print("lights are", lights)
```
The error came out of `yield`, and the last line never ran. A context manager without `finally` breaks its promise exactly when it is needed.
:::

The library has more of them ready. `suppress` ignores one kind of error on purpose, and `with` can hold several at once:

```python run
from contextlib import suppress
from pathlib import Path

with suppress(FileNotFoundError):
    Path("old-report.txt").unlink()
print("gone, or never there")

with open("a.txt", "w") as a, open("b.txt", "w") as b:
    a.write("left")
    b.write("right")
print(Path("a.txt").read_text(), Path("b.txt").read_text())
```

::: exercise A stopwatch
Write `stopwatch(label)` with `@contextmanager`. It prints the label and how many seconds the block took, also if the block fails.
---
```python run vary local
import time
from contextlib import contextmanager

@contextmanager
def stopwatch(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.2f} s")

with stopwatch("nap"):
    time.sleep(0.1)
```
:::

::: quiz When does `__exit__` run?
- [ ] Only when the block ended without an error
- [ ] Only when there was an error
- [x] Both times, and also when the block is left with `return` or `break`
---
That is why files, locks and database connections come as context managers. Whichever way you leave, the door is closed.
:::

::: recap
- `with` calls `__enter__`, runs the block, and always calls `__exit__`.
- `as` names whatever `__enter__` returned.
- `@contextmanager` turns a generator with one `yield` into a context manager.
- Put the undoing in `finally`, or an error will skip it.
:::
