---
title: Read the error
lead: An error message is a letter from Python. It says what happened, where, and often what to do. Read it from the bottom.
docs: "Errors and exceptions | https://docs.python.org/3/tutorial/errors.html; Built-in exceptions | https://docs.python.org/3/builtins/exceptions.html"
---
::: strip
```scene alt="Ravi stands before a red sheet of paper and throws up both arms in panic."
ground(204); person(70,202,{who:'ravi',look:'r',pose:'cheer',mood:'oh',say:'Oh no!'}); paper(146,74,134,110,7,{fill:'r'})
```
Red text appears. Most beginners look away.

```scene alt="Dev calmly points at the sheet and says: start here. A red arrow leads to the last line, which is marked."
ground(204); person(56,202,{who:'dev',look:'r',pose:'point',mood:'happy',say:'Start here.'}); paper(118,74,186,110,'Traceback ...\n  File "tea.py"\n    line 4\nNameError: suger',{size:12.5,hl:4}); arrow([98,148],[116,152],{c:'r'})
```
Dev looks at the **last line** first. It says **what** went wrong.

```scene alt="Dev goes one line up and finds the place: line 4. Then he goes to line 4 of the program and repairs it."
ground(204); paper(10,34,130,54,'line 4\nNameError: suger',{size:11.5,hl:1}); arrow([146,72],[196,72]); paper(202,40,108,92,'1\n2\n3\n4  sugar',{size:12.5,hl:4}); person(140,202,{who:'dev',k:.78,look:'r',pose:'point',mood:'happy'}); arrow([176,136],[198,120],{c:'r'})
```
Just above it stands **where**. Go there and look.
:::

## The parts of the letter

```python error=NameError
def make_tea(cups):
    sugar = cups * 2
    print("Water:", cups * 200)
    print("Sugar:", suger)

make_tea(2)
```

Read it from the bottom to the top.

1. **What**: `NameError`, a name that nobody has tied. Python even noticed that `sugar` looks similar.
2. **Where**: line 4, inside `make_tea`. The little marks `^` show the exact place.
3. **How we got there**: line 6 called the function.

This list of calls is a **traceback**. The most recent call stands last.

::: predict Which line is the real mistake?
```python error=TypeError
def total(prices):
    return sum(prices)

prices = "120"
print(total(prices))
```
---
`sum` adds up the members of a list. Python stops in line 2, but line 2 is fine. The mistake is in line 4: `"120"` is a text, not a list of numbers. The traceback shows where it **hurt**. Follow it upwards to find where it **began**.
:::

## The six you will meet most

| Last line starts with | It means | First thing to check |
| --- | --- | --- |
| `SyntaxError` | Python cannot read the line | Quotes, brackets, a missing colon. Look at the line above as well |
| `IndentationError` | The spaces at the start do not fit | Four spaces in the block under a line that ends with a colon |
| `NameError` | This name is not tied to anything | Spelling, or used before it was made |
| `TypeError` | The wrong kind of object | Text where a number should be, a missing argument |
| `ValueError` | The right kind, but an impossible value | `int("twenty")` |
| `IndexError` | There is no such place | Length minus one is the last place |

The [error decoder](@errors) has many more, each with an example.

::: trap The marked line may be innocent
```python error=SyntaxError
prices = [120, 45, 30
print(prices)
```
The bracket opened in line 1 is never closed. Python tells you here, because it remembers the opening. In other cases it points at the line **after** the mistake, so always look one line up.
:::

::: exercise Repair three mistakes
This program has three. Run it, read, repair one, and run it again.

```python plain
def greet(name)
    print(f"Hello {nane}")

greet("Zoya"
```
---
The colon after `def greet(name)`, the name `nane`, and the closing bracket in the last line.

```python run
def greet(name):
    print(f"Hello {name}")

greet("Zoya")
```
One at a time is the way to do it. Python stops at one mistake in each run, so a new message after a repair means that you got further.
:::

::: quiz Where do you start to read a traceback?
- [ ] At the top, like any text
- [x] At the last line
- [ ] At the line with the most marks
---
The last line says what happened. Then go up, line by line, until you reach code that you wrote yourself.
:::

::: recap
- The last line says what, the lines above it say where.
- A traceback lists the calls, the newest one last.
- The place that hurts is not always the place of the mistake.
- Repair one thing, run again, read again.
:::
