---
title: Borrow the speed of C
lead: Python is a good boss. It says what is to be done, and lets fast code written in C or Rust do the heavy lifting. That is how large calculations in Python become quick.
docs: "ctypes | https://docs.python.org/3/library/ctypes.html; Extending and embedding Python | https://docs.python.org/3/extending/index.html; What is NumPy? | https://numpy.org/doc/stable/user/whatisnumpy.html"
---
::: strip
```scene alt="Py opens the first box in a long row and asks what is in it. A million more are waiting."
ground(204); const p=person(60,202,{who:'py',look:'r',pose:'give',mood:'worried',say:'What is in this one?'}); [104,146,188,230,272].forEach((x,i)=>crate(x,140,26,26,i<1?'3':'?',{mono:true,size:13,fill:i<1?'y':'w'})); text(200,196,'... a million more',{size:14,c:'soft'})
```
In a Python loop, Py opens every box, checks what is in it, does one sum, and packs the result into a new box.

```scene alt="Py hands the whole tray to a machine in one go."
ground(204); const p=person(52,202,{who:'py',look:'r',pose:'give',mood:'happy',say:'All of it, please.'}); cells(92,140,['3','1','4','1'],{cw:22,h:26,size:13}); arrow([184,153],[202,153]); machine(222,118,72,70,'C',{size:24});
```
NumPy keeps plain numbers side by side in one tray. Py hands over the **whole tray** once.

```scene alt="The machine gives back a finished tray while Py waves."
ground(204); machine(36,118,72,70,'C',{size:24}); arrow([126,153],[146,153]); cells(150,140,['9','1','16','1'],{cw:26,h:26,size:13,fill:'g'}); person(284,202,{who:'py',look:'l',mood:'happy',pose:'wave',say:'Done.'})
```
The machine runs through the tray without asking Py about each number.
:::

## One operation for the whole array

```python run type vary
import time
import numpy as np

n = 2_000_000
numbers = list(range(n))
array = np.arange(n)                  # the same numbers in one block

start = time.perf_counter()
squares = [x * x for x in numbers]
slow = time.perf_counter() - start

start = time.perf_counter()
fast_squares = array * array          # one line, no loop
fast = time.perf_counter() - start

print(f"list:  {slow * 1000:.0f} ms")
print(f"array: {fast * 1000:.0f} ms, about {slow / fast:.0f} times as fast")
print("same result:", squares[-1] == fast_squares[-1])
```

There is a loop, but it runs in C. All numbers in the array have the same type, so nobody has to ask "what are you?" two million times. This style is called **vectorised**: you write what happens to the whole, not to each piece.

```python run local
import numpy as np

prices = np.array([48, 41, 65, 30])
print(prices * 1.05)                  # with tax
print(prices > 40)                    # a question to all of them
print(prices[prices > 40])            # only those where it is true
print(prices.sum(), prices.mean(), prices.max())
```

::: trap A Python loop is slower over an array than over a list
```python run vary
import timeit
import numpy as np

numbers = list(range(100_000))
array = np.arange(100_000)

def add(items):
    total = 0
    for x in items:
        total += x
    return total

for name, items in [("list", numbers), ("array", array)]:
    print(name, f"{timeit.timeit(lambda: add(items), number=5) * 200:.1f} ms")
print("array.sum()", f"{timeit.timeit(array.sum, number=5) * 200:.2f} ms")
```
Each number must be taken out of the tray and packed into a Python object. If you loop over an array, you pay for the tray and do not use it. Look for a method that does the whole job, such as `sum`.
:::

::: trap Numbers with walls
```python run local
import numpy as np

small = np.array([250], dtype=np.uint8)     # room for 0 to 255
print(small + np.uint8(10))
print(250 + 10)
```
A Python `int` grows as large as it must. A number in an array has a fixed size and starts again from the beginning when it is full. Usually an array uses 64 bits, and you rarely notice. With small types, you do.
:::

## Call C yourself

`ctypes` loads a library that is already on your computer and calls a function in it. Here it is the C library that every program uses. (This works on Linux and macOS. On Windows, use `ctypes.cdll.msvcrt` instead of `CDLL(None)`.)

```python run local
import ctypes

c = ctypes.CDLL(None)

c.strlen.argtypes = [ctypes.c_char_p]       # what goes in
c.strlen.restype = ctypes.c_size_t          # what comes out
print(c.strlen(b"stick with python"))

c.atoi.argtypes = [ctypes.c_char_p]
c.atoi.restype = ctypes.c_int
print(c.atoi(b"42 pots") + 1)
```

Always declare the types. C does not check them. A wrong one does not raise an exception. It gives nonsense, or ends the whole program at once.

## Write your own fast part

When a measured, important loop is still too slow and no library has it, you can write that one function in another language.

| Tool | You write | Good for |
|---|---|---|
| NumPy | array operations | tables of numbers |
| Numba | Python with `@njit` | loops over numbers, compiled while running |
| Cython | Python with C types | speeding up existing code step by step |
| PyO3 and maturin | Rust | new modules that should be fast and safe |
| ctypes, cffi | nothing, or a little C | libraries that already exist |

Many packages you use every day work like this. The core of pydantic is written in Rust, and so are ruff and uv.

::: deep Wheels and the GIL
A compiled package is shipped as a **wheel**, a file built for one system. That is why `pip install numpy` needs no compiler. An extension can let go of the [GIL](@gil) while it computes, and NumPy does so for many operations. Then even ordinary threads work side by side. For the free-threaded Python, an extension must be built separately, and marked as ready. If the mark is missing, importing it switches the GIL back on.
:::

::: idea First measure, then borrow
Most programs never need this lesson. [Measure](@measure), improve the plan, look for a ready library, and only then write native code.
:::

::: exercise Without a loop
`temps` holds a week of temperatures in Celsius: 31, 29, 35, 33, 28, 36, 30. With NumPy and without `for`: turn them into Fahrenheit (times 1.8 plus 32), count the days above 32 °C, and find the number of the hottest day.
---
```python run local
import numpy as np

temps = np.array([31, 29, 35, 33, 28, 36, 30])
print(temps * 1.8 + 32)
print((temps > 32).sum(), "hot days")
print("hottest day:", temps.argmax())
```
`True` counts as 1, so the sum of the answers is the number of hot days. Days are counted from 0.
:::

::: quiz Why is `array * array` so much faster than a loop?
- [ ] NumPy uses a faster processor
- [x] One call runs a loop in C over plain numbers of the same type
- [ ] NumPy skips some of the numbers
---
The work is the same. What disappears is the effort around each number: unpacking, asking for the type, packing the result.
:::

::: recap
- A Python loop pays for every single number. An array pays once.
- Think in whole arrays: `a * 2`, `a > 3`, `a.sum()`.
- `ctypes` calls existing C code. Declare the types yourself.
- Cython, Numba or Rust with PyO3 are for the few functions that still need it.
:::
