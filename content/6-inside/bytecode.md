---
title: What Python really runs
lead: Your text is first translated into small, simple steps called bytecode. A loop inside the interpreter then carries them out, one after another.
docs: "dis: disassembler | https://docs.python.org/3/library/dis.html; Cached bytecode | https://docs.python.org/3/reference/import.html#cached-bytecode-invalidation"
---
::: strip
```scene alt="Asha hands a sheet with a + b to a machine called compile. A long slip with three short steps comes out."
ground(204); person(34,202,{who:'asha',look:'r',mood:'happy'}); paper(62,130,56,44,'a + b',{size:12}); machine(140,118,76,64,'compile',{size:14}); paper(240,106,74,86,'LOAD a\nLOAD b\nADD',{size:12.5})
```
First your line is translated into tiny steps. Nothing has been calculated yet.

```scene alt="Py takes a 2 and a 3 and puts them on a pile."
ground(204); const p=person(70,202,{who:'py',look:'r',pose:'give',mood:'calm',say:'LOAD, LOAD',smono:true}); table(130,202,90,{h:34}); box(152,136,46,30,'2',{mono:true}); box(152,106,46,30,'3',{mono:true,fill:'y'}); text(262,134,'the stack',{size:14})
```
Py has a pile on the table, the **stack**. LOAD puts a value on top.

```scene alt="Py takes both numbers off the pile and puts a 5 there."
ground(204); person(70,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'ADD',smono:true}); table(130,202,90,{h:34}); box(152,136,46,30,'5',{mono:true,fill:'g'}); text(262,154,'2 and 3 are\nused up',{size:14,c:'soft'})
```
ADD takes the two top values off and puts the result back.
:::

## Look at the steps

The module `dis` shows the bytecode of any function.

```python run type
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

The number on the left is the line in your file. Then come the steps. `RESUME` marks the start. `LOAD_FAST` steps put local names on the stack; CPython 3.14 has joined two of them into one here. `BINARY_OP` adds, and `RETURN_VALUE` hands the top of the stack back.

Bytecode belongs to CPython and changes with almost every version. Read it to understand. Never write a program that depends on it.

## Build the machine yourself

The heart of CPython is a loop: take the next step, do it, repeat. It is written in C, but the idea fits into a few lines of Python.

```python run hl=5-6
def run(steps, names):
    stack = []
    for op, arg in steps:
        match op:
            case "LOAD":
                stack.append(names[arg])
            case "CONST":
                stack.append(arg)
            case "ADD":
                right, left = stack.pop(), stack.pop()
                stack.append(left + right)
            case "MULTIPLY":
                right, left = stack.pop(), stack.pop()
                stack.append(left * right)
            case "RETURN":
                return stack.pop()

price_plus_tax = [
    ("LOAD", "price"), ("CONST", 5), ("ADD", None),
    ("LOAD", "count"), ("MULTIPLY", None), ("RETURN", None),
]
print(run(price_plus_tax, {"price": 40, "count": 3}))
```

::: trace The stack for (price + 5) * count
```python run
price, count = 40, 3
stack = []
stack.append(price)
stack.append(5)
stack.append(stack.pop() + stack.pop())
stack.append(count)
stack.append(stack.pop() * stack.pop())
print(stack)
```
@ 3 | LOAD price
@ 4 | CONST 5
@ 5 | ADD: two values leave, one comes back.
@ 6 | LOAD count
@ 7 | MULTIPLY: 45 times 3.
@ 8 | One value is left. That is the result.
:::

## It learns while it runs

Steps such as `BINARY_OP` must work for numbers, text and lists. Finding out each time costs time. So the interpreter watches. If a step keeps meeting whole numbers, it swaps the step for a version made for whole numbers. This is called the **specialising adaptive interpreter**, and it has been in CPython since 3.11.

```python run
import dis

def add(a, b):
    return a + b

for _ in range(1000):
    add(1, 2)

for step in dis.get_instructions(add, adaptive=True):
    print(step.opname)
```

`BINARY_OP` has become `BINARY_OP_ADD_INT`. If text arrives later, Python notices and goes back. Your results never change, only the speed.

This is also a hint for you: code that always handles the same types runs a little faster.

::: note And the JIT?
A JIT compiler turns busy steps into real machine code while the program runs. CPython has had an experimental one for some versions. In Python 3.15 it is still experimental: the official Windows and macOS builds contain it, switched off, and `PYTHON_JIT=1` turns it on. Its developers report about 4 to 12 percent more speed on average, depending on the machine ([PEP 836](https://peps.python.org/pep-0836/), a proposal that was withdrawn later).
:::

## Those .pyc files

Translating takes time as well. When you **import** a module, Python saves the bytecode in a folder called `__pycache__` and uses it next time, as long as your file has not changed.

```python run file=tea.py
price = 40
```

```sh run with=tea.py
$ python -c "import sys; sys.dont_write_bytecode = False; import tea; print(tea.price)"
$ ls __pycache__
```

The part `sys.dont_write_bytecode = False` is only there because the computer that ran this example had saving switched off. Normally you do not need it.

You may delete the folder whenever you like, and you should keep it out of git. The program you start directly gets no such file.

::: predict Which of these two is worked out while the program runs?
```python run
import dis

def day():
    return 24 * 60 * 60

for step in dis.get_instructions(day):
    print(step.opname, step.argrepr)
```
---
Neither multiplication is. The compiler sees only constants, does the sum once and stores 86400. Write `24 * 60 * 60` in your code without fear: it is clearer, and it costs nothing.
:::

::: trap Syntax errors come before everything
```python error=SyntaxError
print("this never appears")
if True
    print("hello")
```
The whole file is translated before the first line runs. One line that cannot be read stops the translation. A wrong **name**, on the other hand, is found only when its line runs.
:::

::: exercise One more instruction
Add `"SUBTRACT"` to the machine and calculate `10 - 4`. Mind the order of the two values.
---
```python run
def run(steps):
    stack = []
    for op, arg in steps:
        match op:
            case "CONST":
                stack.append(arg)
            case "SUBTRACT":
                right, left = stack.pop(), stack.pop()
                stack.append(left - right)
            case "RETURN":
                return stack.pop()

print(run([("CONST", 10), ("CONST", 4), ("SUBTRACT", None), ("RETURN", None)]))
```
The right value was put down last, so it comes off first. For adding this did not matter.
:::

::: quiz What is in a `.pyc` file?
- [ ] Machine code for your processor
- [x] Bytecode, the steps for Python's own loop
- [ ] A backup of your source file
---
That is why a `.pyc` still needs Python to run, and the right version of it.
:::

::: recap
- Python compiles your text to bytecode, then a loop runs it.
- Most steps move values on and off a stack.
- `dis` shows the steps. They differ between versions.
- Busy steps are swapped for faster, specialised ones.
- `__pycache__` holds saved bytecode of imported modules.
:::
