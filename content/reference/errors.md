---
title: Error decoder
lead: "Take the first word of the last line of the message and find it here. Each entry says what it means, shows the smallest program that causes it, and how to repair it."
docs: "Built-in exceptions | https://docs.python.org/3/builtins/exceptions.html; Errors and exceptions | https://docs.python.org/3/tutorial/errors.html"
---
New to error messages? Begin with [read the error](@reading-errors).

## Python cannot read the line

### SyntaxError: was never closed

An opening bracket has no partner. If it is a quote, the message says `unterminated string literal`.

```python error=SyntaxError
menu = ["chai", "samosa"
print(menu)
```

Close it. Look at the marked line **and** the line above.

### SyntaxError: expected ':'

`if`, `for`, `while`, `def`, `class`, `with` and `try` lines end with a colon.

```python error=SyntaxError
for cup in range(3)
    print(cup)
```

### SyntaxError: Maybe you meant '=='

One `=` ties a name, two ask a question.

```python error=SyntaxError
cups = 2
if cups = 2:
    print("two")
```

### IndentationError: expected an indented block

Under a line that ends with a colon, at least one line must stand further in. Use four spaces.

```python error=IndentationError
def pour():
print("tea")
```

### IndentationError: unindent does not match

A line goes back to a depth that no line above has. Usually tabs and spaces are mixed, or one space is missing.

```python error=IndentationError
def pour():
    print("tea")
  print("milk")
```

Let your editor show spaces, and use four of them everywhere.

## A name or a part is missing

### NameError

The name is not tied to anything here.

```python error=NameError
print(totl)
```

Check the spelling. Is it made further down, or inside a function? See [scope](@scope).

### UnboundLocalError

A function gives a name a value somewhere, so Python treats it as local in the **whole** function, and it is read too early.

```python error=UnboundLocalError
count = 0

def add():
    count += 1

add()
```

Pass the value in and return it, or see [scope](@scope) for `global` and `nonlocal`.

### AttributeError

The object has no such part or method.

```python error=AttributeError
queue = ["Asha"]
queue.push("Om")
```

Look up the right name (`append`). If the message says `'NoneType' object has no attribute`, some call before gave back `None`. See [return](@return-values).

### ModuleNotFoundError

Python cannot find the module that you import.

```python error=ModuleNotFoundError
import teapot
```

Install it in **this** project's environment, or check the spelling. See [environments](@venv).

### ImportError: cannot import name

The module was found, but not the name in it. Often your own file has the name of a library, or two files import each other.

```python error=ImportError
from math import squareroot
```

See [modules](@modules).

## The wrong kind of object

### TypeError: can only concatenate str

Text and number do not add.

```python error=TypeError
print("Cups: " + 3)
```

Use an f-string: `f"Cups: {3}"`.

### TypeError: missing required positional argument

The function has an opening that you did not fill.

```python error=TypeError
def order(drink, cups):
    print(drink, cups)

order("chai")
```

### TypeError: object is not callable

Round brackets after something that is no function. Often a name like `list`, `str` or `sum` was given to something else.

```python error=TypeError
sum = 10
print(sum([1, 2]))
```

Rename your variable.

### TypeError: object is not subscriptable

Square brackets after something that has no places.

```python error=TypeError
number = 42
print(number[0])
```

If it says `'NoneType'`, look for a function without `return`.

### TypeError: object is not iterable

A loop needs something to walk along.

```python error=TypeError
for i in 5:
    print(i)
```

Use `range(5)`.

### TypeError: unhashable type

Lists and dicts cannot be a key or a member of a set, because they can change.

```python error=TypeError
places = {["Pune", 1]: "Asha"}
```

Use a tuple. See [equality and hash](@equality).

## The right kind, the wrong value

### ValueError: invalid literal for int()

The text is not a whole number.

```python error=ValueError
cups = int("2.5")
```

`float("2.5")` works. For input from people, see [exceptions](@exceptions).

### ValueError: not enough values to unpack

The names on the left and the values on the right do not match in number.

```python error=ValueError
name, age, city = ("Asha", 24)
```

See [unpacking](@unpacking).

### IndexError

There is no such place in the row.

```python error=IndexError
queue = ["Asha", "Ravi"]
print(queue[2])
```

The last place is the length minus one. For the last member write `queue[-1]`.

### KeyError

The dict has no such key.

```python error=KeyError
prices = {"chai": 20}
print(prices["coffee"])
```

Use `prices.get("coffee")`, or test with `in`. See [dicts](@dicts).

### ZeroDivisionError

Something was divided by 0, often the average of an empty list.

```python error=ZeroDivisionError
numbers = []
print(sum(numbers) / len(numbers))
```

### StopIteration

`next` was called on an iterator that has nothing left.

```python error=StopIteration
cups = iter([1])
next(cups)
next(cups)
```

Give a default, `next(cups, None)`. See [iterators](@iterators).

## Files and the world outside

### FileNotFoundError

No such file, seen from the folder where the program was started.

```python error=FileNotFoundError
open("notes.txt", encoding="utf-8")
```

Print `Path.cwd()` to see where you are. See [paths](@paths).

### UnicodeDecodeError

The bytes were not written in the encoding that you read them with.

```python error=UnicodeDecodeError
"पुणे".encode("utf-16").decode("utf-8")
```

Say `encoding=` when you open a file. See [text and bytes](@unicode).

### json.JSONDecodeError

The text is not valid JSON. Single quotes and a comma at the end are the usual reasons.

```python error=JSONDecodeError
import json
json.loads("{'chai': 20}")
```

## Too deep, too long

### RecursionError

A function calls itself and never reaches an end.

```python error=RecursionError stderr
def down(n):
    return down(n - 1)

down(3)
```

It needs a case that does not call again. See [recursion](@recursion).

### KeyboardInterrupt

You pressed `Ctrl` and `C`. That is not a mistake, it is how you stop a program.

## Async and FastAPI

### RuntimeWarning: coroutine was never awaited

You called an `async def` function without `await`. It never ran. See [asyncio](@asyncio).

### 422 from FastAPI

The request did not fit the types that you declared. The body of the answer names the place (`loc`) and the reason (`msg`). See [validation](@validation).

### 500 Internal Server Error

Your own code raised an exception. The reason is in the terminal where the server runs, and normally not in the answer. Read the traceback there from the bottom.

### 401 or 403?

401: we do not know who you are. 403: we know you, and you may not do this. See [permissions](@permissions).
