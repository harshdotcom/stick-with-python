---
title: "Command-line programs"
lead: A program can take its orders in the line that starts it. argparse reads them, checks them, and writes the help page for you.
docs: "argparse | https://docs.python.org/3/library/argparse.html; Argparse tutorial | https://docs.python.org/3/howto/argparse.html; sys.exit() | https://docs.python.org/3/library/sys.html#sys.exit"
---
::: strip
```scene alt="Asha hands Py a strip of paper with three pieces: greet.py, Om and --times 2."
ground(204); person(46,202,{who:'asha',look:'r',pose:'point',mood:'happy'}); person(284,202,{who:'py',look:'l',mood:'happy'}); box(84,38,72,30,'greet.py',{mono:true,size:13}); box(160,38,34,30,'Om',{mono:true,size:13,fill:'y'}); box(198,38,82,30,'--times 2',{mono:true,size:13,fill:'b'}); text(120,27,'program',{size:13}); text(177,27,'what',{size:13}); text(239,27,'how',{size:13})
```
The line that starts a program can carry more words. The program gets them as a list of text.

```scene alt="Tara stands at a gate called argparse. Om brings the word many, and she asks for a number."
ground(204); door(178,204,{w:56,h:104,open:true}); text(172,90,'argparse',{mono:true,size:14}); person(238,202,{who:'tara',look:'l',pose:'stop',mood:'angry',say:'A number,\nplease.'}); person(56,202,{who:'om',look:'r',mood:'oh',pose:'give'}); box(70,120,54,26,'many',{mono:true,size:14,fill:'r'})
```
`argparse` stands at the gate. It turns text into numbers and sends nonsense away with a clear message.

```scene alt="The program ends and holds up a card with 0. Another holds a card with 2."
ground(196); const a=person(84,194,{who:'dev',look:'r',mood:'happy',pose:'up',label:'all well'}), b=person(226,194,{who:'ravi',look:'r',mood:'sad',pose:'up',label:'went wrong'}); held(a,'0',{fill:'g',size:18,w:34,h:32,dx:12,dy:-18}); held(b,'2',{fill:'r',size:18,w:34,h:32,dx:12,dy:-18})
```
At the end, a program tells the computer how it went, with one number. 0 means all well.
:::

## The words behind the program

```python run local args="Om 2"
import sys

print(sys.argv)
```

This was started with `python main.py Om 2`. `sys.argv` holds the words, and the first one is the program itself. They are all text, also the 2. You could check and convert them by hand. Let `argparse` do it.

## argparse

```python run type file=greet.py args="Om --times 2"
import argparse

parser = argparse.ArgumentParser(description="Greet someone.")
parser.add_argument("name", help="who to greet")
parser.add_argument("--times", type=int, default=1, help="how often")
parser.add_argument("--loud", action="store_true", help="use capitals")
args = parser.parse_args()

line = f"Hello, {args.name}"
if args.loud:
    line = line.upper()
for _ in range(args.times):
    print(line)
```

- `"name"` without dashes is required, and found by its place.
- `"--times"` with dashes is an option. `type=int` converts it.
- `action="store_true"` makes a switch: there or not there.

The same file in the terminal. The help page comes for free:

```sh run with=greet.py exit=2
$ python greet.py Asha --loud
$ python greet.py --help
$ python greet.py Asha --times many
```

## Subcommands

Many tools have commands of their own, like `git add` and `git commit`. Each gets its own small parser.

```python run local file=jar.py args="add 50 --note tea"
import argparse

parser = argparse.ArgumentParser(prog="jar")
commands = parser.add_subparsers(dest="command", required=True)

add = commands.add_parser("add", help="put money in")
add.add_argument("amount", type=int)
add.add_argument("--note", default="")

commands.add_parser("show", help="show what is there")

args = parser.parse_args()
if args.command == "add":
    print("adding", args.amount, args.note)
else:
    print("showing")
```

## Two ways out, and one number

A program has two channels for text. **stdout** is for results, and `print` uses it. **stderr** is for messages to people. When someone sends the results into a file, the messages still show on the screen.

And it ends with an **exit code**. 0 means success, anything else means failure. Other programs read it to decide whether to go on.

```python plain file=half.py
import sys

text = sys.argv[1]
if not text.isdecimal():
    print(f"not a whole number: {text}", file=sys.stderr)
    sys.exit(1)
print(int(text) / 2)
```

```sh run with=half.py
$ python half.py 9 > result.txt; echo "exit code $?"
$ cat result.txt
$ python half.py nine > result.txt; echo "exit code $?"
```

`$?` is the exit code of the last command, in the terminals of macOS and Linux. An error that nobody catches gives 1, and `argparse` uses 2 for wrong options.

::: trap Options are text until you say otherwise
```python error=TypeError local args="--people 4"
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--people")
args = parser.parse_args()
print(100 / args.people)
```
Without `type=int`, `args.people` is the text "4".
:::

::: predict What does this print, started with `python main.py --size 3`?
```python run local args="--size 3"
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--size", type=int, default=10)
parser.add_argument("--dry-run", action="store_true")
args = parser.parse_args()
print(args.size, args.dry_run)
```
---
`3 False`. The switch was not given. A dash inside a name becomes `_`, because `args.dry-run` would mean "args.dry minus run".
:::

::: exercise A small converter
Write `convert.py`. It takes a temperature in Celsius and prints it in Fahrenheit: `c * 9 / 5 + 32`. With `--back` it goes the other way.
---
```python run local file=convert.py args="100"
import argparse

parser = argparse.ArgumentParser(description="Convert temperatures.")
parser.add_argument("degrees", type=float)
parser.add_argument("--back", action="store_true", help="Fahrenheit to Celsius")
args = parser.parse_args()

if args.back:
    print(round((args.degrees - 32) * 5 / 9, 1))
else:
    print(round(args.degrees * 9 / 5 + 32, 1))
```
```sh run with=convert.py
$ python convert.py 100
$ python convert.py 98.6 --back
```
:::

::: quiz Where should the message "file not found" go?
- [ ] stdout, with exit code 0
- [x] stderr, with an exit code that is not 0
- [ ] Nowhere, the user will notice
---
Then the message shows even when results go into a file, and the program that called yours knows that something failed.
:::

::: recap
- `sys.argv` holds the words of the start line, as text.
- `argparse` names, checks and converts them, and writes `--help`.
- `add_subparsers` gives each command its own options.
- Results go to stdout, messages to stderr, and 0 means success.
:::
