---
title: "Project: a habit tracker"
lead: "A small tool you can really use, built like a professional one. Types, a database, a command line and tests that never touch your real data."
docs: "sqlite3 | https://docs.python.org/3/library/sqlite3.html; argparse | https://docs.python.org/3/library/argparse.html; pytest: capture output | https://docs.pytest.org/en/stable/how-to/capture-stdout-stderr.html"
---
::: strip
```scene alt="Asha tells her laptop: habit done read. The laptop answers 3 days in a row."
ground(204); person(62,202,{who:'asha',look:'r',pose:'point',mood:'happy',say:'habit done read'}); laptop(226,202,'read\n3 days in a row',{w:140,h:62,fill:'g',size:13})
```
The goal: one short command a day, and the tool keeps count of your streak.

```scene alt="Three boxes side by side, each with one person: cli talks, streak thinks, store remembers."
ground(204); [['cli.py','talks',18,'b','zoya'],['streak.py','thinks',120,'y','kabir'],['store.py','remembers',222,'g','meera']].forEach(([t,s,x,f,w])=>{box(x,40,82,42,t,{mono:true,size:13,fill:f}); text(x+41,104,s,{size:15}); person(x+41,202,{who:w,k:.6,mood:'happy'})}); arrow([102,61],[118,61],{head:6}); arrow([204,61],[220,61],{head:6})
```
Three modules, three jobs. Each can be tested without the others.

```scene alt="Seven days of a week as cells. Friday to Sunday are green, Thursday is empty. An arrow counts back from today."
const c=cells(20,96,[['Mo','g'],['Tu','g'],['We','w'],['Th','w'],['Fr','g'],['Sa','g'],['Su','g']],{cw:40,h:36,size:14}); arrow([280,84],[206,84],{c:'b',label:'count back: 3',ly:-4}); text(280,154,'today',{size:14}); ground(204); person(60,202,{who:'om',k:.68,look:'r',mood:'happy',pose:'point'})
```
A streak is counted **backwards** from today, until the first day without a tick.
:::

## 1. The part that thinks

Start with the piece that has no database and no screen. It takes a set of dates and a day, and gives a number. Such a **pure** function is the easiest thing in the world to test.

```python plain file=streak.py
from datetime import date, timedelta


def streak(days: set[date], today: date) -> int:
    """Count the days in a row up to today. If today is still open, count up to yesterday."""
    day = today if today in days else today - timedelta(days=1)
    count = 0
    while day in days:
        count += 1
        day -= timedelta(days=1)
    return count
```

```python test file=test_streak.py with=streak.py
from datetime import date

import pytest
from streak import streak

TODAY = date(2026, 3, 2)

@pytest.mark.parametrize(
    ("days", "expected"),
    [
        (set(), 0),
        ({date(2026, 3, 2)}, 1),
        ({date(2026, 3, 1), date(2026, 2, 28)}, 2),   # today still open, over the end of the month
        ({date(2026, 3, 2), date(2026, 2, 28)}, 1),   # a gap
        ({date(2026, 2, 27)}, 0),                     # too long ago
    ],
)
def test_streak(days, expected):
    assert streak(days, TODAY) == expected
```

`today` comes in as an argument. If the function asked the clock itself, these tests would be right for one day only.

## 2. The part that remembers

```python plain file=store.py
import sqlite3
from datetime import date


class Store:
    def __init__(self, path: str) -> None:
        self.db = sqlite3.connect(path)
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS ticks (habit TEXT, day TEXT, PRIMARY KEY (habit, day))"
        )

    def tick(self, habit: str, day: date) -> bool:
        """Save the tick. Return False if it was there already."""
        with self.db:
            cursor = self.db.execute(
                "INSERT OR IGNORE INTO ticks VALUES (?, ?)", (habit, day.isoformat())
            )
        return cursor.rowcount == 1

    def days(self, habit: str) -> set[date]:
        rows = self.db.execute("SELECT day FROM ticks WHERE habit = ?", (habit,))
        return {date.fromisoformat(day) for (day,) in rows}

    def habits(self) -> list[str]:
        rows = self.db.execute("SELECT DISTINCT habit FROM ticks ORDER BY habit")
        return [habit for (habit,) in rows]

    def close(self) -> None:
        self.db.close()
```

The table itself forbids a habit twice on the same day: that is what `PRIMARY KEY (habit, day)` says. `INSERT OR IGNORE` then skips the second one quietly.

```python test file=test_store.py with=store.py
from datetime import date

import pytest
from store import Store

DAY = date(2026, 3, 2)

@pytest.fixture
def store():
    store = Store(":memory:")
    yield store
    store.close()

def test_a_tick_is_remembered(store):
    assert store.tick("read", DAY)
    assert store.days("read") == {DAY}

def test_the_second_tick_of_a_day_changes_nothing(store):
    store.tick("read", DAY)
    assert not store.tick("read", DAY)
    assert store.days("read") == {DAY}

def test_habits_do_not_mix(store):
    store.tick("walk", DAY)
    store.tick("read", DAY)
    assert store.habits() == ["read", "walk"]
```

## 3. The part that talks

```python plain file=cli.py
import argparse
from collections.abc import Sequence
from contextlib import closing
from datetime import date

from store import Store
from streak import streak


def main(argv: Sequence[str] | None = None, today: date | None = None) -> int:
    today = today or date.today()
    parser = argparse.ArgumentParser(prog="habit", description="Tick off your habits.")
    parser.add_argument("--db", default="habits.db", help="where the ticks are kept")
    commands = parser.add_subparsers(dest="command", required=True)
    done = commands.add_parser("done", help="tick a habit for today")
    done.add_argument("habit")
    commands.add_parser("list", help="show all habits")
    args = parser.parse_args(argv)

    with closing(Store(args.db)) as store:
        if args.command == "done":
            new = store.tick(args.habit, today)
            print("Ticked." if new else "You did that already today.")
            print(f"{args.habit}: {streak(store.days(args.habit), today)} in a row")
        else:
            for habit in store.habits():
                print(f"{habit}: {streak(store.days(habit), today)} in a row")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

It holds no rules and no SQL. It reads the command, asks the other two, and prints. Try it:

```sh run with=cli.py,store.py,streak.py
$ python cli.py done read
$ python cli.py done read
$ python cli.py list
$ python cli.py --help
```

A test can call `main` like a user would, with a date of its own. `capsys` is a pytest fixture that catches what was printed:

```python test type file=test_cli.py with=cli.py,store.py,streak.py
from datetime import date

from cli import main

def test_two_days_in_a_row(tmp_path, capsys):
    db = str(tmp_path / "habits.db")
    main(["--db", db, "done", "read"], today=date(2026, 3, 1))
    main(["--db", db, "done", "read"], today=date(2026, 3, 2))
    assert capsys.readouterr().out.splitlines()[-1] == "read: 2 in a row"
```

## 4. The last checks

```sh run with=cli.py,store.py,streak.py
$ mypy --strict cli.py store.py streak.py
$ ruff check cli.py store.py streak.py
```

No complaints. Put the three modules into `src/habit/`, change the imports to `from habit.store import Store`, add an entry point `habit = "habit.cli:main"` as in [project layout](@project-layout), and `uv tool install .` makes `habit` a command on your machine.

::: trap A streak that depends on the time zone
`date.today()` is the date on **this** computer. On a server in another country, a tick at 11 in the evening may land on tomorrow. For a tool on your own laptop that is fine. For a service, store the user's [time zone](@dates) and work out their today.
:::

::: exercise Undo
Add a command `undo` that removes today's tick. Think first: which of the three modules must change, and which test do you write first?
---
`streak.py` does not change at all. `store.py` gets a method, and the test for it comes first:

```python plain
def test_untick(store):
    store.tick("read", DAY)
    store.untick("read", DAY)
    assert store.days("read") == set()

def untick(self, habit: str, day: date) -> None:
    with self.db:
        self.db.execute("DELETE FROM ticks WHERE habit = ? AND day = ?", (habit, day.isoformat()))
```
In `cli.py`, add the sub-command and one more branch. Further ideas: habits with a goal per week, the longest streak ever, a small calendar drawn with letters.
:::

::: quiz Why does `streak` not read the database itself?
- [ ] Databases are too slow for it
- [ ] Python does not allow it in a function without a class
- [x] So that the rule can be tested and changed without any database
---
Keep the thinking in the middle and the outside world at the edges. You will meet the same shape again in the [FastAPI project](@project-api), only with a web page at the edge in place of a terminal.
:::

::: recap
- Rules in pure functions, storage in one class, talking to people in one module.
- Hand in what changes: the date, the path, the arguments.
- Let the database guard what must never happen twice.
- Tests, mypy and ruff together take seconds, so run them every time.
:::
