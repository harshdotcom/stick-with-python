---
title: Pipelines
lead: Connect small generators, each doing one job, and a file of any size flows through them one line at a time.
docs: "Generator expressions | https://docs.python.org/3/reference/expressions.html#generator-expressions; yield from | https://docs.python.org/3/reference/expressions.html#yield-expressions; Functional programming HOWTO | https://docs.python.org/3/howto/functional.html"
---
::: strip
```scene alt="Three people at a belt. Asha reads, Dev checks, Tara counts. One line of text moves along."
ground(204); belt(14,150,292); person(52,148,{who:'asha',k:.8,look:'r',mood:'happy'}); person(160,148,{who:'dev',k:.8,look:'r'}); person(268,148,{who:'tara',k:.8,look:'l',mood:'happy'}); text(52,184,'read',{size:14}); text(160,184,'keep errors',{size:14}); text(268,184,'count',{size:14}); line(30,164,30,202); line(290,164,290,202)
```
Each worker does **one** job and passes the item on. None of them knows the whole plan.

```scene alt="Tara at the end calls next. The call goes back along the line to Asha, and one line comes forward."
ground(204); person(44,202,{who:'asha',look:'r',mood:'happy',pose:'give'}); person(156,202,{who:'dev',look:'r'}); person(272,202,{who:'tara',look:'l',mood:'happy',say:'next!'}); arrow([240,84],[186,84],{c:'b'}); arrow([128,84],[76,84],{c:'b'}); text(160,58,'the question goes back',{size:13.5,c:'b'}); box(80,136,48,24,'line 1',{size:11,fill:'y',mono:true})
```
The work starts at the **end**. The last one asks, so the one before asks, and one item comes forward.

```scene alt="A huge stack of paper on the left, a tiny box with one line in the middle, and the answer 2 on the right."
ground(204); for(let i=0;i<9;i++) paper(18+i%2*4,172-i*16,78,28,0); arrow([110,150],[138,150]); box(146,134,70,32,'one line',{size:14,fill:'y'}); arrow([222,150],[250,150]); box(258,132,42,36,'2',{mono:true,size:19,fill:'g'}); text(181,190,'in memory at a time',{size:13.5,c:'soft'})
```
The file may hold a hundred million lines. Your program holds only one of them at a time.
:::

## Generator expressions

A list comprehension in round brackets makes a generator instead of a list:

```python run type
prices = [120, 80, 45, 300]
with_tax = (price * 1.18 for price in prices)
print(type(with_tax).__name__)
print(round(sum(with_tax), 2))
```

As the only argument of a function it needs no extra brackets: `sum(p * 1.18 for p in prices)`. Use the round form when something consumes the values straight away (`sum`, `max`, `any`, `"".join`, a loop). Use the square form when you need the list itself: its length, an index, a second pass.

## Many small steps

Here is a log file, and three generators that each do one thing:

```python run file=scan.py
from pathlib import Path

Path("app.log").write_text("""\
09:01 INFO start
09:02 ERROR disk full
09:05 INFO saved
09:07 ERROR no network
""", encoding="utf-8")


def read_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            yield line.rstrip("\n")


def only_errors(lines):
    for line in lines:
        if " ERROR " in line:
            yield line


def messages(lines):
    for line in lines:
        yield line.split(" ", 2)[2]


for message in messages(only_errors(read_lines("app.log"))):
    print(message)
```

Read the last call from the inside out: read, keep, cut. Each step is short enough to test alone, and each can be used in another pipeline.

::: trace One item walks through
```python run hide=double,small
def double(numbers):
    for n in numbers:
        yield n * 2

def small(numbers):
    for n in numbers:
        if n < 5:
            yield n

steps = small(double([1, 4]))
print(next(steps))
```
@ 10 | The pipe is built. Nothing has flowed yet.
@ 6 | `next` wakes `small`. It asks `double`, and `double` asks the list. Python is inside both now.
@ end | 2 is smaller than 5, so it comes out. The 4 was never touched.
:::

`yield from` hands on everything from another iterable, one item at a time. It saves a loop:

```python run
def all_lines(paths):
    for path in paths:
        yield from read(path)

def read(path):
    yield f"first line of {path}"
    yield f"last line of {path}"

print(list(all_lines(["a.log", "b.log"])))
```

::: trap The file was closed before anyone read
```python error=ValueError
from pathlib import Path
Path("names.txt").write_text("asha\nom\n", encoding="utf-8")

with open("names.txt", encoding="utf-8") as file:
    names = (line.strip().title() for line in file)

print(list(names))
```
The generator had read nothing yet when `with` closed the file. Use the values **inside** the `with` block, or put the `with` inside the generator, as `read_lines` does above.
:::

::: predict How many times does "work" print?
```python run
def slow(n):
    print("work")
    return n * 10

results = (slow(n) for n in [1, 2, 3])
print(any(r >= 20 for r in results))
```
---
Twice. `any` stops at the first true answer, so the pipeline never asks for the third. With a list comprehension, all three would have run.
:::

::: exercise Sum the paid orders
Each line looks like `"7,paid,250"`. Write two generators, `split_rows(lines)` and `paid(rows)`, and add up the amounts of the paid orders.
---
```python run
lines = ["7,paid,250", "8,open,90", "9,paid,100"]

def split_rows(lines):
    for line in lines:
        number, status, amount = line.split(",")
        yield status, int(amount)

def paid(rows):
    for status, amount in rows:
        if status == "paid":
            yield amount

print(sum(paid(split_rows(lines))))
```
For a real CSV file, let the [csv module](@json-csv) do the splitting. A `csv.reader` is an iterator too, so it fits in the pipe.
:::

::: quiz Which part of a pipeline starts the work?
- [ ] The first generator, as soon as it is created
- [x] The last consumer, when it asks for a value
- [ ] Python, when the program ends
---
Generators are lazy. Until a loop, `sum` or `list` at the end asks, nothing moves.
:::

::: recap
- `(f(x) for x in items)` is a generator expression: a comprehension that waits.
- Give each generator one small job and connect them.
- The last one asks, and one item at a time comes through.
- `yield from` hands on another iterable.
- Keep the file open for as long as the pipeline reads from it.
:::
