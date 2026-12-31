---
title: "Catch an error, and only that one"
lead: An error stops the program, unless someone is waiting to catch it. try and except let you plan for the failures you expect, and leave the others alone.
docs: "Errors and exceptions | https://docs.python.org/3/tutorial/errors.html; PEP 758, except without brackets | https://peps.python.org/pep-0758/"
---
::: strip
```scene alt="Om falls into a gap between two ledges. Nobody is waiting below."
ground(204); box(4,108,84,96,'',{fill:'s',r:2}); box(232,108,84,96,'',{fill:'s',r:2}); person(160,176,{who:'om',mood:'oh',k:.95,pose:'cheer'}); [128,192].forEach(x=>line(x,64,x,84,{c:'soft'})); text(160,34,'int("ten")',{mono:true,size:16}); spark(160,192,10); text(46,160,'no net',{size:15}); text(274,160,'no net',{size:15})
```
Something goes wrong, nobody is waiting, and the program ends with a traceback.

```scene alt="Om falls again, but Tara and Ravi hold a net labelled except ValueError, and he lands softly."
ground(204); const a=person(48,202,{who:'tara',look:'r',pose:'hold',mood:'happy'}), b=person(272,202,{who:'ravi',look:'l',pose:'hold',mood:'happy'}); path(`M${a.hr[0]} ${a.hr[1]}Q160 178 ${b.hr[0]} ${b.hr[1]}`,{fill:'g'}); person(160,150,{who:'om',mood:'oh',k:.8,pose:'cheer'}); text(160,194,'except ValueError',{mono:true,size:13}); 
```
With a net under the risky line, he lands, and the program goes on.

```scene alt="A box with the label NameError falls past the edge of the net, because the net is only for ValueError."
ground(204); const a=person(40,202,{who:'tara',look:'r',pose:'hold'}), b=person(200,202,{who:'ravi',look:'l',pose:'hold',mood:'oh'}); path(`M${a.hr[0]} ${a.hr[1]}Q120 172 ${b.hr[0]} ${b.hr[1]}`,{fill:'g'}); text(120,186,'ValueError',{mono:true,size:12.5}); box(230,164,84,28,'NameError',{fill:'r',mono:true,size:13}); arrow([272,70],[272,156],{c:'r',dash:true})
```
A net catches only what its label says. Your typing mistake should **not** land in it.
:::

## try and except

```python run type
def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_number("42"))
print(to_number("ten"))
```

Python runs the lines under `try`. If one of them raises a `ValueError`, it leaves the block at once and runs the lines under `except ValueError`. If nothing goes wrong, the `except` part is skipped.

An error is an object, and `as` gives it a name:

```python run
try:
    age = int("ten")
except ValueError as error:
    print("Not a number:", error)
print("the program goes on")
```

Several kinds can share a net. Since Python 3.14 you may write them without brackets. Older versions need `except (ValueError, ZeroDivisionError):`, and so does the form with `as`.

```python run
def share(total, people):
    try:
        return int(total) / int(people)
    except ValueError, ZeroDivisionError:
        return 0

print(share("10", "4"), share("10", "0"), share("ten", "2"))
```

## else and finally

```python run
def read_age(text):
    try:
        age = int(text)
    except ValueError:
        print("please type a number")
    else:
        print("next year:", age + 1)
    finally:
        print("--- thank you")

read_age("24")
read_age("x")
```

- `else` runs only when the `try` part went well. Keep in `try` only the line that may fail, and put what follows into `else`.
- `finally` runs **always**: after success, after a caught error, and also when an error flies on. It is the place to tidy up.

::: predict In which order?
```python run
def f():
    try:
        return "from try"
    finally:
        print("from finally")

print(f())
```
---
`finally` keeps its word even when there is a `return`. The value waits, `finally` runs, and then the function really returns.
:::

::: trap The net that catches everything
```python run
def average(marks):
    try:
        return sum(marks) / len(mark)
    except Exception:
        return 0

print(average([70, 85, 91]))
```
There is a typing mistake: `mark` instead of `marks`. The wide net swallows the `NameError`, and you get a wrong 0 instead of a message that names the line. Name the error you expect. Never write a bare `except:`, which even catches the Ctrl+C that should stop your program.
:::

## Ask first, or try first?

```python run
prices = {"tea": 15}

if "coffee" in prices:
    print(prices["coffee"])
else:
    print("not on the menu")

try:
    print(prices["coffee"])
except KeyError:
    print("not on the menu")
```

Both are fine. Python programmers often **try first** ("easier to ask forgiveness than permission"). It is the only safe way when the world can change between asking and doing: a file may exist when you ask and be gone when you open it.

::: exercise A stubborn question
Write `ask_until_number(answers)`. It goes through a list of texts and returns the first one that is a whole number, as an `int`. For each other one it prints "no: ...". If none fits, return `None`.
---
```python run
def ask_until_number(answers):
    for answer in answers:
        try:
            return int(answer)
        except ValueError:
            print("no:", answer)
    return None

print(ask_until_number(["ten", "7.5", "12", "9"]))
```
`int("7.5")` is a ValueError too: the text is not a whole number.
:::

::: quiz Where do lines belong that should run only if nothing went wrong?
- [ ] In `finally`
- [x] In `else`
- [ ] In `except`
---
`finally` runs in every case. `else` runs after a `try` that ended without an error.
:::

::: recap
- `try` holds the risky line, `except SomeError` handles that error.
- Catch the errors you expect, by name. Let the others through.
- `else` runs after success, `finally` always.
- Trying first is often safer than asking first.
:::
