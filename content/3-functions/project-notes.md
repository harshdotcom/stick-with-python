---
title: "Project: a notes app for the terminal"
lead: A small tool you will really use. It remembers notes in a JSON file, takes commands, and says clearly when something is wrong.
docs: "argparse | https://docs.python.org/3/library/argparse.html; json | https://docs.python.org/3/library/json.html; pathlib | https://docs.python.org/3/library/pathlib.html"
---
::: strip
```scene alt="Meera tells the app: add, buy tea. A note is pinned on a board."
ground(204); person(56,202,{who:'meera',look:'r',pose:'point',mood:'happy',say:'add "buy tea"',smono:true}); box(156,70,150,120,'',{fill:'s'}); paper(174,86,54,42,2,{fill:'y'}); dot(201,88,3,'r'); paper(240,96,48,42,2); dot(264,98,3,'r')
```
You type a command. The app pins a note.

```scene alt="The board is packed into a sheet called notes.json before the app ends."
ground(204); box(18,84,104,86,'',{fill:'s'}); paper(32,98,34,30,1,{fill:'y'}); paper(74,104,34,30,1); arrow([128,128],[170,128],{label:'save'}); paper(182,84,116,86,'[{"text":\n "buy tea",\n "done": false',{size:11.5}); text(240,190,'notes.json',{mono:true,size:14})
```
Before it ends, it writes everything into a file. Names vanish, files stay.

```scene alt="Next day, Meera asks for the list and gets it back, with a tick at the first note."
ground(204); person(56,202,{who:'meera',look:'r',pose:'point',mood:'happy',say:'list',smono:true}); paper(140,92,150,84,'1 [x] buy tea\n2 [ ] call Om',{size:13.5}); tick(274,113,8); clock(268,46,16)
```
Tomorrow it reads the file and knows it all again.
:::

## The plan

Two files, each with one job. This is a habit that will carry you far: keep the part that **thinks** apart from the part that **talks**.

- `notes.py` knows what a note is, and how to load and save. It prints nothing.
- `app.py` reads the command, calls `notes.py`, and prints.

## Step 1: the part that thinks

```python plain file=notes.py
"""Notes in a JSON file."""
import json
from pathlib import Path


class NoteError(Exception):
    """Something the user can correct."""


def load(path):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return []                       # the first start: no notes yet
    except json.JSONDecodeError as error:
        raise NoteError(f"{path} is damaged: {error}") from error


def save(path, notes):
    text = json.dumps(notes, ensure_ascii=False, indent=2)
    Path(path).write_text(text, encoding="utf-8")


def add(notes, text):
    text = text.strip()
    if not text:
        raise NoteError("a note needs some text")
    return notes + [{"text": text, "done": False}]


def finish(notes, number):
    if not 1 <= number <= len(notes):
        raise NoteError(f"there is no note {number}")
    changed = [dict(note) for note in notes]
    changed[number - 1]["done"] = True
    return changed


def show(notes):
    lines = []
    for number, note in enumerate(notes, start=1):
        mark = "x" if note["done"] else " "
        lines.append(f"{number} [{mark}] {note['text']}")
    return lines
```

Look at three decisions:

- A missing file is normal at the first start, so `load` returns an empty list. A **damaged** file is not normal, and says so.
- `add` and `finish` give back a new list instead of changing the old one. Nothing surprising happens to the list of the caller.
- What the user did wrong becomes a `NoteError`. Mistakes in our own code stay what they are, and are not caught.

Try it before you go on:

```python run type with=notes.py
import notes

board = notes.add([], "buy tea")
board = notes.add(board, "call Om")
board = notes.finish(board, 1)
print(notes.show(board))

notes.save("board.json", board)
print(notes.load("board.json") == board)
print(notes.load("nothing.json"))
```

## Step 2: the part that talks

```python plain file=app.py
"""Notes in the terminal."""
import argparse
import sys

import notes


def read_command():
    parser = argparse.ArgumentParser(description="Keep short notes.")
    parser.add_argument("--file", default="notes.json", help="where to keep them")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("add", help="add a note").add_argument("text")
    commands.add_parser("done", help="tick a note").add_argument("number", type=int)
    commands.add_parser("list", help="show all notes")
    return parser.parse_args()


def main():
    args = read_command()
    try:
        board = notes.load(args.file)
        if args.command == "add":
            board = notes.add(board, args.text)
            notes.save(args.file, board)
        elif args.command == "done":
            board = notes.finish(board, args.number)
            notes.save(args.file, board)
    except notes.NoteError as error:
        print(f"Sorry, {error}", file=sys.stderr)
        return 1
    print("\n".join(notes.show(board)) or "no notes yet")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

`main` returns the exit code, and the last line hands it to the computer. The error is caught in **one** place, near the user.

## Step 3: use it

```sh run with=notes.py,app.py
$ python app.py list
$ python app.py add "buy tea"
$ python app.py add "call Om"
$ python app.py done 1
$ python app.py done 7; echo "exit code $?"
```

## Step 4: prove it

Trying by hand is good. Tests that run by themselves are better, because they still know the rules in half a year. Each `assert` states a fact. You learn all about this in [testing](@testing).

```python test file=test_notes.py with=notes.py
import notes


def test_add_keeps_the_old_list():
    old = []
    new = notes.add(old, "  buy tea ")
    assert old == []
    assert new == [{"text": "buy tea", "done": False}]


def test_empty_note_is_refused():
    try:
        notes.add([], "   ")
    except notes.NoteError as error:
        assert "needs some text" in str(error)
    else:
        assert False, "should have been refused"


def test_wrong_number_is_refused():
    for number in [0, 2, -1]:
        try:
            notes.finish([{"text": "a", "done": False}], number)
        except notes.NoteError:
            continue
        assert False, f"{number} should have been refused"


def test_damaged_file_is_reported(tmp_path):
    file = tmp_path / "notes.json"
    file.write_text("[{", encoding="utf-8")
    try:
        notes.load(file)
    except notes.NoteError as error:
        assert "damaged" in str(error)
    else:
        assert False, "should have been reported"
```

`tmp_path` is an empty folder that pytest hands to the test and clears away later.

::: predict Why does `finish` check `1 <= number` when a list knows its own length?
```python run
notes = ["first", "last"]
number = 0
print(notes[number - 1])
```
---
`0 - 1` is `-1`, and that is the **last** note. Without the check, `done 0` would quietly tick the wrong one. Errors that do not crash are the worst ones.
:::

::: trap Saving can fail halfway
If the computer stops while `write_text` is running, the file may be half written. A careful program writes to a second file first and then renames it, because renaming happens in one step:

```python run
from pathlib import Path

target = Path("notes.json")
target.write_text("old", encoding="utf-8")

draft = target.with_suffix(".tmp")
draft.write_text("new", encoding="utf-8")
draft.replace(target)
print(target.read_text(encoding="utf-8"), draft.exists())
```
:::

::: exercise Make it yours
Add a command `remove 2` that deletes a note. First write `remove(notes, number)` in `notes.py`, with the same check as `finish`. Then add the command to `app.py`.
---
```python run with=notes.py
import notes

def remove(board, number):
    if not 1 <= number <= len(board):
        raise notes.NoteError(f"there is no note {number}")
    return board[:number - 1] + board[number:]

board = [{"text": "a", "done": False}, {"text": "b", "done": False}]
print(notes.show(remove(board, 1)))
```
In `app.py` it needs one line for the parser and three for the command, like `done`. More ideas: a date for each note, a command that shows only open ones, a search.
:::

::: quiz Why does `notes.py` never call `print`?
- [ ] Printing is slow
- [x] So that anything can use it: the terminal, a test, later a web page
- [ ] Modules are not allowed to print
---
In the last part of this course, a [FastAPI](@http) program could import the very same file. Only the part that talks would be new.
:::

::: recap
- Keep the part that thinks apart from the part that talks.
- Expected problems get an error of their own, caught once, near the user.
- Give back new data instead of changing what the caller handed over.
- Exit codes and stderr make a script into a tool that others can build on.
:::
