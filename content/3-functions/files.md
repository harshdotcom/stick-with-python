---
title: "Files: open, read, write, close"
lead: Names vanish when a program ends. A file stays. You borrow it from the computer, use it, and give it back, and with makes sure that you do.
docs: "Reading and writing files | https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files; open() | https://docs.python.org/3/library/functions.html#open"
---
::: strip
```scene alt="Asha has opened a door labelled notes.txt. A sheet of paper is behind it."
ground(204); const a=person(60,202,{who:'asha',look:'r',pose:'give',mood:'happy',say:'open',smono:true}); door(232,204,{open:true,w:70,h:104,label:'notes.txt',mono:true}); paper(208,124,48,60,4)
```
`open` asks the computer for the file. Now you may use it.

```scene alt="Asha writes a line on the sheet."
ground(204); paper(150,84,140,96,'tea\nmilk',{size:16}); const a=person(66,202,{who:'asha',look:'r',mood:'happy',say:'write',smono:true,hr:[108,122,-1]}); line(108,122,152,100,{sw:3.4}); dot(152,100,2.4)
```
You read from it or write to it.

```scene alt="The door closes by itself behind her, and Py says that he has closed it."
ground(204); door(232,204,{w:70,h:104,label:'notes.txt',mono:true}); person(60,202,{who:'asha',look:'l',walk:true,mood:'happy'}); person(152,202,{who:'py',look:'r',pose:'point',mood:'happy',say:'I close it.'})
```
At the end of the `with` block, Python closes the file. Always, even after an error.
:::

## Write, then read

```python run type
with open("shopping.txt", "w", encoding="utf-8") as file:
    file.write("tea\n")
    file.write("milk\n")

with open("shopping.txt", encoding="utf-8") as file:
    text = file.read()

print(text)
```

- `"w"` is the **mode**: write. Without a mode, a file is opened for reading.
- `as file` gives the open file a name.
- `write` does not start a new line by itself. The `\n` does.
- When the indented block ends, the file is closed. Only then can you be sure that everything you wrote is in the file.

`encoding="utf-8"` says how letters become bytes, as in [the lesson on text](@unicode). Write it every time. Up to Python 3.14 the default depends on the computer, and on many Windows machines it is something else. From 3.15 on, UTF-8 is the default everywhere.

## Line by line

Do not read a huge file in one go. A file gives you its lines one after the other in a `for` loop, and only one is in memory at a time.

```python run
with open("marks.txt", "w", encoding="utf-8") as file:
    file.write("Asha 91\nRavi 70\nMeera 85\n")

total = 0
with open("marks.txt", encoding="utf-8") as file:
    for line in file:
        name, mark = line.split()
        total += int(mark)
        print(repr(line))

print(total)
```

`repr` shows that each line still ends with `\n`. `split()` drops it. If you want the line without it, use `line.rstrip("\n")`.

## The modes

| Mode | What it does | If the file exists | If it does not |
|---|---|---|---|
| `"r"` | read (the default) | opens it | FileNotFoundError |
| `"w"` | write | **empties it first** | creates it |
| `"a"` | append, add at the end | keeps what is there | creates it |
| `"x"` | write a new file | FileExistsError | creates it |

Add a `b`, as in `"rb"`, for things that are not text, like pictures. You then get bytes, and no encoding is used.

::: predict What is in the file at the end?
```python run
for name in ["Asha", "Ravi"]:
    with open("guests.txt", "w", encoding="utf-8") as file:
        file.write(name + "\n")

with open("guests.txt", encoding="utf-8") as file:
    print(file.read())
```
---
Only Ravi. Each `open` with `"w"` empties the file. To add a line, use `"a"`, or open the file once and put the loop inside the `with`.
:::

::: trap Not there
```python error=FileNotFoundError
with open("shoping.txt", encoding="utf-8") as file:
    print(file.read())
```
A name is wrong, or the program runs in another folder than you think. A plain file name is searched in the folder where you **started** the program, not where the program lies. The [next lesson](@paths) shows how to be sure.

When a missing file is normal, say so:

```python run
try:
    with open("settings.txt", encoding="utf-8") as file:
        settings = file.read()
except FileNotFoundError:
    settings = ""

print(repr(settings))
```
:::

::: deep What the program does without `with`
`file = open(...)` and later `file.close()` works too. But if an error happens between the two lines, `close` never runs. `with` is a short way to write a `try` with a `finally` that closes. How you make your own things that work with `with` is the topic of [context managers](@context-managers).
:::

::: exercise Count
Write three lines of text into `poem.txt`. Then open it for reading and print how many lines and how many words it has.
---
```python run
with open("poem.txt", "w", encoding="utf-8") as file:
    file.write("the rain is here\n")
    file.write("the tea is hot\n")
    file.write("stay\n")

lines = 0
words = 0
with open("poem.txt", encoding="utf-8") as file:
    for line in file:
        lines += 1
        words += len(line.split())

print(lines, "lines,", words, "words")
```
:::

::: quiz You want to add one line to a log file every day. Which mode?
- [ ] `"w"`
- [x] `"a"`
- [ ] `"x"`
---
`"a"` keeps what is there and writes at the end. `"w"` would throw away every earlier day.
:::

::: recap
- `with open(name, mode, encoding="utf-8") as file:` opens and closes for you.
- `for line in file:` reads one line at a time, each with its `\n`.
- `"w"` empties the file first, `"a"` adds to it, `"x"` refuses to overwrite.
- A missing file raises FileNotFoundError.
:::
