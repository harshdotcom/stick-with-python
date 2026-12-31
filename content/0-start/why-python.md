---
title: Why learn Python?
lead: Python reads almost like English, and the same language serves a first lesson, a data centre and a robot. Here is what it is good at, and what it is not.
docs: "Whetting your appetite | https://docs.python.org/3/tutorial/appetite.html; Python for beginners | https://www.python.org/about/gettingstarted/"
---
::: strip
```scene alt="Om reads a line of Python aloud: for friend in friends, print friend. He understands it."
ground(204); person(56,202,{who:'om',look:'r',k:1.25,mood:'happy',pose:'point',say:'I can read that!',sx:76}); paper(116,96,186,66,'for friend in friends:\n    print(friend)',{size:12.5})
```
You can nearly guess what it does. That is on purpose.

```scene alt="Asha stands in the middle. Around her are four boxes: web, data, AI, tools."
ground(204); person(160,202,{who:'asha',pose:'both',mood:'happy'}); box(20,60,76,40,'web',{fill:'b',size:17}); box(224,60,76,40,'data',{fill:'g',size:17}); box(20,136,76,40,'AI',{fill:'y',size:17}); box(224,136,76,40,'tools',{fill:'r',size:17})
```
One language, many jobs. What you learn once, you use everywhere.

```scene alt="A small Python figure tells three strong machines what to do."
ground(204); person(56,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'You, you and you.'}); [150,206,262].forEach((x,i)=>{gear(x+8,130,22,{fill:'bgr'[i]}); box(x-16,158,48,44,['C','Rust','GPU'][i],{size:16})})
```
Python gives the orders. For heavy work it calls fast code written in other languages.
:::

## What it is good at

- **Starting.** One line is already a program. No ceremony comes before it.
- **Gluing.** It connects databases, web services, files and machines.
- **Data and AI.** NumPy, pandas and PyTorch are used from Python.
- **Web APIs.** Part 7 of this course builds one with FastAPI.
- **Small tools.** Rename a thousand files, clean a table, send a report every morning.
- **Robots and physical AI.** Much of the training, the simulation and the glue around a robot is written in Python.

## What it is not good at

Be honest about a tool, and you will use it well.

- **Raw speed.** A loop in pure Python runs many times slower than the same loop in C or Rust. [Faster](@faster) and [native code](@native) show what to do about it.
- **Tiny devices and phone apps.** Possible, but rarely the first choice.
- **Catching type mistakes early.** Python finds many of them only while the program runs. [Type hints](@type-hints) and [tests](@testing) close most of that gap.

::: note If you come from Rust
Rust asks who owns a value. Python lets everyone hold a string to it, and cleans up when the last one lets go. You think less about memory and pay with some speed. Many teams write the thin fast part in Rust and the rest in Python, and [native code](@native) shows how they meet.
:::

## Which Python?

This course was written and run with {{python}}. Any version from 3.14 on is fine. Python 3.15 is the newest since October 2026, and [the lesson about new Python](@new-python) shows what it added. If an old article tells you about Python 2, close it.
