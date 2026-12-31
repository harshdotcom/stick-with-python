---
title: Set up Python
lead: You need two things, Python itself and an editor. Ten minutes, and then never again.
docs: "Python downloads | https://www.python.org/downloads/; Using Python on Windows | https://docs.python.org/3/using/windows.html; Installing uv | https://docs.astral.sh/uv/getting-started/installation/"
---
::: strip
```scene alt="Zoya carries a box with the word Python into her room."
ground(204); const p=person(110,202,{who:'zoya',look:'r',walk:true,pose:'hold',mood:'happy'}); held(p,'Python',{w:78,h:44,dx:24,size:17}); door(270,204,{open:true,fill:'b'})
```
Install Python once.

```scene alt="A screen with the command python hello.py. Py stands beside it, ready to start."
ground(204); laptop(124,196,'$ python\n  hello.py',{w:150,h:92,size:15,fill:'w'}); person(258,202,{who:'py',look:'l',mood:'happy',say:'Ready.'})
```
A **terminal** is a window where you type commands. `python file.py` starts your program.

```scene alt="Three folders side by side, each with its own small box of tools."
ground(204); ['quiz','notes','api'].forEach((t,i)=>{const x=24+i*98; path('M'+x+' 110h30l8 10h42v66h-80z',{fill:'y'}); text(x+40,206-18-24,t,{size:15}); box(x+16,56,48,30,'tools',{size:12.5,fill:'w'}); arrow([x+40,88],[x+40,108],{c:'b'})})
```
Later, every project gets its **own** folder with its own tools.
:::

## Install

**Windows.** Get the Python install manager from python.org or the Microsoft Store. Then open a terminal and type:

```sh plain
$ py install 3.14
$ python --version
```

**macOS.** Download the installer from python.org and open it. In the terminal the command is `python3`.

**Linux.** It is most likely there already: try `python3 --version`. If it is older than 3.14, use uv.

**uv** is a fast tool that works the same way on all three systems. It installs Python versions and manages projects. If you like the terminal, start with it. The first line installs Python. The second one starts a program: with uv, write `uv run hello.py` wherever this course writes `python hello.py`.

```sh plain
$ uv python install 3.14
$ uv run hello.py
```

::: note python or python3?
On some machines both names exist, on others only one of them. Try `python --version` first, then `python3 --version`, and use the one that answers with 3.14 or newer. This course writes `python`.
:::

## An editor

Any editor for code will do. Visual Studio Code with its Python extension is free and a common choice. PyCharm is another. Turn on two settings: **format on save**, and **show spaces**.

Do not write programs in Word. It changes the quotes, and Python cannot read them.

## The first check

Make a folder `stick-with-python`. In it, make a file `hello.py`:

```python run file=hello.py
import sys

print("It works!")
print("Python", sys.version.split()[0])
```

Open a terminal **in that folder** and run it:

```sh run with=hello.py
$ python hello.py
```

::: trap "No such file or directory"
```sh plain
$ python hello.py
python: can't open file '/home/asha/hello.py': [Errno 2] No such file or directory
```
Python looks in the folder where the terminal stands, and your file is somewhere else. `cd stick-with-python` goes into the folder. `ls` (on Windows `dir`) shows what is in it.
:::

## The prompt

Type `python` alone, and you get `>>>`, a place to try single lines. It answers at once, without `print`.

```text
>>> 7 * 6
42
>>> "chai".upper()
'CHAI'
>>> exit
```

Use it all the time. "What happens if ...?" costs you five seconds there.
