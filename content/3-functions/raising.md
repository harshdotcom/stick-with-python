---
title: "Raise your own errors"
lead: When a function cannot do what its name promises, it should say so at once, loudly and clearly. That is what raise is for.
docs: "Raising exceptions | https://docs.python.org/3/tutorial/errors.html#raising-exceptions; User-defined exceptions | https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions; assert | https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement"
---
::: strip
```scene alt="Ravi asks a cash machine for minus fifty. It quietly hands out nonsense and nobody notices."
ground(204); const a=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'calm',say:'pay(-50)',smono:true}); held(a,'-50',{size:13}); machine(150,120,92,60,'pay',{size:16}); arrow([262,150],[280,150]); text(296,155,'?',{size:26,c:'r'}); text(196,106,'balance: 150',{size:14,c:'r'})
```
Bad: the function takes nonsense and goes on. The damage shows much later.

```scene alt="Tara stands at the machine, raises a red flag and says that the amount must be positive."
ground(204); const a=person(50,202,{who:'ravi',look:'r',pose:'stand',mood:'oh'}); const t=person(232,202,{who:'tara',look:'l',pose:'up',mood:'angry',say:'amount must\nbe above 0'}); line(t.hr[0],t.hr[1],t.hr[0]-2,64); path(`M${t.hr[0]-2} 64l-34 10l34 10z`,{fill:'r'}); text(110,160,'raise',{mono:true,size:16,c:'r'})
```
Good: it stops at the door and says what is wrong.

```scene alt="The error travels back from pay to checkout to the main program, where except catches it. Asha points at it."
ground(204); ['pay()','checkout()','main'].forEach((t,i)=>box(216-i*100,22+i*42,96,34,t,{mono:true,size:13.5,fill:i==2?'g':'w'})); arrow([262,60],[216,80],{c:'r'}); arrow([162,102],[116,122],{c:'r'}); text(64,164,'except',{mono:true,size:15,c:'g'}); person(176,202,{who:'asha',look:'l',mood:'happy',pose:'give',k:.76}); text(262,80,'raise',{mono:true,size:14,c:'r'})
```
The error travels back from call to call, until someone catches it, or the program ends.
:::

## Say no

```python error=ValueError
def pay(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be above 0, got {amount}")
    return balance - amount

print(pay(100, 30))
print(pay(100, -50))
```

`raise` stops the function there. No value is returned. The caller can catch the error or let it end the program. Put the wrong value into the message: it is the first thing you will want to know.

Pick the kind that fits:

- `ValueError`: the right type, but a value that makes no sense, like -50.
- `TypeError`: the wrong type altogether, like a list where a number is needed.
- `KeyError`, `IndexError`: something asked for is not there.

## Your own kind

When callers should be able to tell **your** error from all others, give it a name. A class with one line is enough. Classes get their own part of this course; until then, read this line as "a new kind of exception".

```python run type
class NotEnoughMoney(Exception):
    """The account cannot cover the payment."""

def pay(balance, amount):
    if amount > balance:
        raise NotEnoughMoney(f"need {amount}, have {balance}")
    return balance - amount

try:
    pay(100, 250)
except NotEnoughMoney as error:
    print("Sorry:", error)
```

## Pass it on, with more to say

Often you catch a low, technical error and want to raise one that your caller understands. `from` keeps the first one, so nothing is lost.

```python error=SettingsError
class SettingsError(Exception):
    """The settings cannot be used."""

def read_port(settings):
    try:
        return int(settings["port"])
    except ValueError as error:
        raise SettingsError("port must be a number") from error

read_port({"port": "abc"})
```

Read it from the bottom: what it means for you, and above it, what caused it.

A bare `raise` inside `except` sends the same error on after you have looked at it. And `add_note` adds a line to it on the way:

```python error=ValueError
def load(rows):
    for number, row in enumerate(rows, start=1):
        try:
            int(row)
        except ValueError as error:
            error.add_note(f"in row {number}")
            raise

load(["10", "20", "3O"])
```

The last row holds a letter O, not a zero. The note took you to it.

::: trap assert is not a guard
```python run
def pay(balance, amount):
    assert amount > 0, "amount must be above 0"
    return balance - amount

print(pay(100, 30))
```
`assert` checks something that **you** believe is always true, to catch your own mistakes. Python skips all asserts when it is started with `python -O`. So never use it to check what users or other programs send you. Use `if` and `raise`.
:::

::: predict What is printed?
```python run
def check(age):
    if age < 0:
        raise ValueError("no")
        print("checked")
    return age

try:
    check(-1)
    print("fine")
except ValueError:
    print("caught")
```
---
Only `caught`. `raise` leaves the function at once, so "checked" is never reached. It also leaves the `try` block, so "fine" is skipped.
:::

::: exercise A strict percentage
Write `to_percent(part, whole)`. It returns the share in percent, rounded. If `whole` is 0, raise a `ValueError` with a helpful message. If `part` is larger than `whole`, too.
---
```python run
def to_percent(part, whole):
    if whole == 0:
        raise ValueError("whole must not be 0")
    if part > whole:
        raise ValueError(f"part {part} is larger than whole {whole}")
    return round(part / whole * 100)

print(to_percent(3, 8))
for bad in [(1, 0), (9, 8)]:
    try:
        to_percent(*bad)
    except ValueError as error:
        print("refused:", error)
```
:::

::: quiz A function gets a price as text, "12,50", and cannot use it. What should it do?
- [ ] Print a warning and return 0
- [ ] Return `None` and hope the caller checks
- [x] Raise a ValueError that shows the text
---
A printed line is lost on a server, and a 0 looks like a real price. An error cannot be overlooked, and the caller decides what to do about it.
:::

::: recap
- `raise ValueError("...")` stops at the point where things go wrong.
- `class MyError(Exception)` makes a kind that callers can catch by name.
- `raise ... from error` keeps the cause. A bare `raise` sends the same error on.
- `assert` is for your own mistakes, `raise` for bad input.
:::
