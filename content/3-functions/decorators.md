---
title: "Decorators, built from nothing"
lead: A decorator takes a function, wraps something around it, and gives it back. The @ sign is only a short way to write that.
docs: "functools.wraps | https://docs.python.org/3/library/functools.html#functools.wraps; Glossary: decorator | https://docs.python.org/3/glossary.html#term-decorator"
---
::: strip
```scene alt="A plain machine called greet stands on the ground."
ground(204); const a=person(56,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'It works.'}); machine(150,126,96,56,'greet',{size:16})
```
A function that does its job. You do not want to touch the code inside it.

```scene alt="Dev lowers a bigger box over the machine. The box says before at the front and after at the back."
ground(204); const a=person(44,202,{who:'dev',look:'r',pose:'give',mood:'happy'}); box(104,78,202,112,'',{fill:'y'}); text(205,98,'wrapper',{mono:true,size:14.5}); machine(160,116,90,48,'greet',{size:15}); text(136,182,'before',{size:14}); text(278,182,'after',{size:14})
```
A decorator builds a wrapper around it: do something before, run the old one, do something after.

```scene alt="Zoya calls greet as always. She does not notice that a wrapper is around it."
ground(204); person(48,202,{who:'zoya',look:'r',pose:'point',mood:'happy',say:'greet("Om")',smono:true}); box(110,86,140,88,'',{fill:'y'}); text(180,192,'greet',{mono:true,size:15}); machine(144,106,72,44,'greet',{size:13}); arrow([252,130],[270,130]); text(292,126,'Hello',{size:14}); text(292,142,'+ log',{size:14})
```
The name `greet` now means the wrapped one. Callers change nothing.
:::

## Step 1: wrap by hand

You have [functions as values](@function-values) and [closures](@closures). That is all a decorator needs.

```python run type
def announce(func):
    def wrapper():
        print("starting")
        func()
        print("done")
    return wrapper

def greet():
    print("hello")

greet = announce(greet)
greet()
```

`announce` takes a function and returns a new one, which carries the old one in its backpack. The line `greet = announce(greet)` ties the name `greet` to the wrapper.

## Step 2: the @ sign

That line is so common that Python has a short form. `@announce` above the `def` does the same job as `greet = announce(greet)` below it.

```python run hl=8
def announce(func):
    def wrapper():
        print("starting")
        func()
        print("done")
    return wrapper

@announce
def greet():
    print("hello")

greet()
```

::: trace Who holds what?
```python run
def announce(func):
    def wrapper():
        return func() + "!"
    return wrapper

@announce
def greet():
    return "hello"

print(greet())
```
@ ?4 | Python has made the function `greet` and hands it to `announce` as `func`. A `wrapper` was made.
@ ?10 | Now the name `greet` is tied to the wrapper. The old function lives on, inside it.
@ ?3 | `greet()` runs the wrapper.
@ ?8 | The wrapper runs the old `greet`.
@ end | "hello" came back, and the wrapper added the "!".
:::

## Step 3: any arguments, and the result

Real functions take arguments and return something. The wrapper must pass both on. [Stars](@star-args) do that.

```python run
from functools import wraps

def announce(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print("->", func.__name__, args, kwargs)
        result = func(*args, **kwargs)
        print("<-", result)
        return result
    return wrapper

@announce
def add(a, b):
    """Add two numbers."""
    return a + b

add(2, b=3)
print(add.__name__, "|", add.__doc__)
```

`@wraps(func)` copies the name and the docstring of the old function to the wrapper. Without it, `add.__name__` would say `wrapper`, and error messages would confuse you.

::: idea The shape to know by heart
`def deco(func)`, inside it `@wraps(func)` and `def wrapper(*args, **kwargs)`, inside that `return func(*args, **kwargs)`, and at the end `return wrapper`.
:::

## Step 4: a decorator with settings

`@retry(times=3)` first **calls** `retry`, and what comes back is the decorator. So there is one more layer.

```python run
from functools import wraps

def retry(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                answer = func(*args, **kwargs)
                if answer is not None:
                    return answer
                print("attempt", attempt, "gave nothing")
            return None
        return wrapper
    return decorator

replies = [None, None, "pong"]

@retry(times=3)
def ping():
    return replies.pop(0)

print(ping())
```

Read it from the outside: settings, then the function, then the arguments of each call.

::: trap The wrapper that forgets to return
```python run
def announce(func):
    def wrapper(*args):
        print("calling")
        func(*args)
    return wrapper

@announce
def double(n):
    return n * 2

print(double(4))
```
The old function returned 8, and the wrapper dropped it. A function without `return` gives `None`. Write `return func(*args)`, or keep the result and return it at the end.
:::

::: exercise A stopwatch
Write a decorator `timed` that prints the name of the function and whether it took less than a second. Use `time.perf_counter()` before and after.
---
```python run
import time
from functools import wraps

def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        seconds = time.perf_counter() - start
        print(func.__name__, "under a second:", seconds < 1)
        return result
    return wrapper

@timed
def count_up(n):
    return sum(range(n))

print(count_up(100_000))
```
:::

::: quiz Two decorators stand on top of each other: `@bold`, below it `@italic`, below that `def text()`. What does Python do?
- [x] `text = bold(italic(text))`
- [ ] `text = italic(bold(text))`
- [ ] Only the upper one counts
---
The one nearest to the function goes first. `bold` then wraps what `italic` gave back, so `bold` is the outermost layer.
:::

::: recap
- A decorator takes a function and returns a function.
- `@deco` above `def f` means `f = deco(f)`.
- The wrapper takes `*args, **kwargs`, and must return the result.
- `functools.wraps` keeps the name and the docstring.
- A decorator with settings is a function that returns a decorator.
:::
