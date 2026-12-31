---
title: Your first program
lead: A program is a list of instructions. Python works through it from the top, one line at a time, and does exactly what each line says.
docs: "An informal introduction to Python | https://docs.python.org/3/tutorial/introduction.html; print() | https://docs.python.org/3/builtins/functions.html#print"
---
::: strip
```scene alt="Asha hands a sheet with two lines of code to Py, who wears a yellow cap."
ground(204); const a=person(62,202,{who:'asha',pose:'give',look:'r',mood:'happy',say:'Please do this.'}); paper(106,112,94,56,'print("Hi")\nprint("Bye")',{size:10.5}); person(252,202,{who:'py',pose:'give',look:'l'}); text(248,222,'Py, the interpreter',{size:14})
```
You write the instructions in a file. **Py**, the Python interpreter, reads them.

```scene alt="Py reads the first line and says Hi. The first line is marked."
ground(204); paper(24,96,122,74,'print("Hi")\nprint("Bye")',{hl:1,size:14}); const p=person(208,202,{who:'py',pose:'point',look:'l',mood:'happy',say:'Hi'}); text(85,88,'line 1',{size:14,c:'soft'})
```
Line 1 says print, so Py prints. Only then does Py look at line 2.

```scene alt="Py reads the second line, says Bye, and stops because the sheet is finished."
ground(204); paper(24,96,122,74,'print("Hi")\nprint("Bye")',{hl:2,size:14}); person(208,202,{who:'py',pose:'wave',look:'l',mood:'happy',say:'Bye'}); text(85,88,'line 2',{size:14,c:'soft'})
```
No lines left. The program ends.
:::

## Type it, run it

Make a file called `hello.py` and type these two lines yourself. Typing beats copying: your fingers learn where the quotes and brackets go.

```python run type file=hello.py
print("Hello, world")
print("My name is Asha")
```

Run it in a terminal, in the folder where you saved the file:

```sh run with=hello.py
$ python hello.py
```

`print` is a **function**: a ready-made action with a name. The round brackets mean "do it now". What stands between them is what the action works on.

The quotes say that this is **text**, not an instruction. Without them, Python would look for something called `Hello`.

::: predict What appears first?
```python run
print("three")
print("two")
print("one")
```
---
The order on the page is the order on the screen. Python never looks ahead for a better line to start with.
:::

## Notes to yourself

Everything after a `#` is a **comment**. Python skips it. People read it.

```python run
# This line does nothing.
print("Tea is ready")   # neither does this part
```

Write comments that say **why**. The code already says what.

::: trap Python is strict about spelling
```python error=NameError
Print("Hello")
```
`print` and `Print` are two different names. The message even suggests the right one. Read the last line of an error first: it says what went wrong.
:::

::: trap Every opening needs its closing
```python error=SyntaxError
print("Hello)
```
The text was opened with a quote and never closed. Python first checks that it can read the whole file. One line that it cannot read stops everything, before the first line runs.
:::

::: exercise Three lines about you
Write a program that prints your name, your city and one thing you want to build with Python. One line each.
---
```python run
print("Asha")
print("Pune")
print("I want to build an app for my cricket club")
```
Yours will say something else. If it prints three lines in the right order, it is right.
:::

::: quiz When does Python run line 3 of a program?
- [ ] At the same moment as all the other lines
- [x] After line 2 has finished
- [ ] Only if line 3 is important
---
One line after the other, from the top. Later you will meet ways to repeat or skip lines, but Python still does one thing after the other.
:::

::: recap
- A program is a list of instructions, read from top to bottom.
- `print("...")` shows text on the screen.
- Quotes mark text, and brackets run a function.
- `#` starts a comment for people.
- The last line of an error message says what went wrong.
:::
