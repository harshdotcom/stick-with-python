---
title: Measure first
lead: "Everybody guesses wrong about what makes a program slow. Python brings a stopwatch, a profiler and a memory meter, so nobody has to guess."
docs: "timeit | https://docs.python.org/3/library/timeit.html; Tracing profiler (cProfile) | https://docs.python.org/3/library/profiling.tracing.html; tracemalloc | https://docs.python.org/3/library/tracemalloc.html; Sampling profiler | https://docs.python.org/3/library/profiling.sampling.html"
---
::: strip
```scene alt="Ravi polishes a small wheel. Behind him stands a huge slow wheel that he ignores."
ground(204); gear(236,140,58); text(236,144,'',{size:14}); gear(116,180,18); person(66,202,{who:'ravi',look:'r',pose:'give',mood:'happy',say:'This one is slow!',sx:84}); text(236,220,'the real reason',{size:14,c:'r'})
```
Ravi improves what he **believes** is slow. The program does not get faster.

```scene alt="Dev holds a clock and writes numbers beside each part of the program."
ground(204); person(60,202,{who:'dev',look:'r',pose:'point',mood:'think',say:'Let me look.'}); clock(126,100,18); cabinet(160,96,['read    2 %',['search 91 %','r'],'save    7 %'],{w:140,rh:34,size:14})
```
Dev measures. One part takes 91 percent of the time.

```scene alt="Dev and Ravi both work on the large wheel now."
ground(204); gear(160,142,54); person(54,202,{who:'dev',look:'r',pose:'point',mood:'happy'}); person(264,202,{who:'ravi',look:'l',pose:'point',mood:'happy',say:'Now this one.'})
```
Now the work goes where it counts.
:::

## A stopwatch for small things

`timeit` runs a piece of code many times and measures the whole. One run would be far too short and too shaky.

```python run type vary
import timeit

setup = "names = [str(i) for i in range(10_000)]; quick = set(names)"
in_list = min(timeit.repeat('"9999" in names', setup, number=200, repeat=5))
in_set = min(timeit.repeat('"9999" in quick', setup, number=200, repeat=5))

print(f"list {in_list / 200 * 1e6:8.2f} microseconds")
print(f"set  {in_set / 200 * 1e6:8.2f} microseconds")
```

Take the **smallest** of several results. A computer always does other things on the side, and those can only make a run slower, never faster.

In the terminal it is even shorter. Python chooses the number of rounds itself.

```sh run vary
$ python -m timeit -s "words = ['tea'] * 1000" "' '.join(words)"
```

For a longer stretch inside a program, take the time before and after with `time.perf_counter()`.

## Where does the time go?

A **profiler** watches the whole program and writes a list: which function was called how often, and how long it took.

```python run vary
import cProfile
import pstats

def clean(word):
    return word.strip().lower()

def known(word, book):
    return word in book

def check(words, book):
    return sum(known(clean(w), book) for w in words)

book = [f"word{i}" for i in range(2000)]
words = [f" Word{i} " for i in range(2000)]

profile = cProfile.Profile()
profile.runcall(check, words, book)
pstats.Stats(profile).strip_dirs().sort_stats("tottime").print_stats(4)
```

Read two columns. **ncalls** is how often it was called. **tottime** is the time spent in the function itself, without the functions it calls. At the top stands `known`: a search through a list, 2,000 times.

You can profile a whole program without changing it: `python -m cProfile -s tottime app.py`. The profiler itself slows things down, so use its numbers to compare, not as a stopwatch.

::: predict You make `clean` twice as fast. What does the program gain?
Suppose the profile says: `known` 90 percent, `clean` 5 percent, the rest 5 percent.
---
At most **2.5 percent**. Halving 5 percent saves 2.5. Halving `known` would save 45. This is why you look first.
:::

## How much memory?

```python run vary
import tracemalloc

def peak(make):
    tracemalloc.start()
    make()
    _, top = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return top / 1024

n = 100_000
print(f"list      {peak(lambda: sum([i * i for i in range(n)])):8.1f} kB")
print(f"generator {peak(lambda: sum(i * i for i in range(n))):8.1f} kB")
```

Both give the same sum. The first builds the whole list before adding, the second keeps one number at a time.

::: note New in Python 3.15: a profiler that hardly disturbs
Python 3.15 has a package called `profiling`. Its **sampling** profiler looks at the running program many times a second and notes where it is, instead of stopping at every call. So it slows the program very little, and it can join one that is already running.

```sh plain
$ python -m profiling.sampling run --flamegraph -o profile.html app.py
$ python -m profiling.sampling attach 12345
```

The first writes a picture you open in the browser, the second watches the process with that number. Joining another process usually needs extra rights. `cProfile` keeps working and now also has the name `profiling.tracing`.
:::

::: trap Measuring the wrong thing
```python run
def numbers():
    print("  working")
    yield from [1, 2, 3]

result = numbers()
print("the clock would stop here")
print(sum(result))
```
A generator does nothing until somebody asks. Time only the first line, and you measure almost zero. Make sure that the work really happens between start and stop.
:::

::: exercise Which is faster?
Write a small measurement that compares `"".join(parts)` with adding the same 1,000 pieces in a loop. Check first that both give the same text.
---
```python run vary
import timeit

parts = ["tea"] * 1000

def add():
    text = ""
    for part in parts:
        text += part
    return text

assert add() == "".join(parts)
print(f"loop {min(timeit.repeat(add, number=500, repeat=5)):.4f} s")
print(f"join {min(timeit.repeat(lambda: ''.join(parts), number=500, repeat=5)):.4f} s")
```
Always compare the results before you compare the times. A wrong answer is easy to get quickly.
:::

::: quiz Why do you take the smallest of several measurements?
- [ ] It makes your program look better
- [x] Other work on the computer can only add time, so the smallest is closest to the truth
- [ ] The first runs are always wrong
---
This is also the advice of the official documentation of `timeit`.
:::

::: recap
- `timeit` for a small piece, `cProfile` for a whole program, `tracemalloc` for memory.
- Look at `ncalls` and `tottime`, and start at the top.
- A part that takes 5 percent can never save more than 5 percent.
- Check that the result is right, then measure.
:::
