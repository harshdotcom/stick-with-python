---
title: Code that strangers cannot bend
lead: Many break-ins work the same way. Text from a stranger is treated as an instruction. Keep data and instructions apart, and many doors stay shut.
docs: "Security considerations | https://docs.python.org/3/library/security_warnings.html; secrets | https://docs.python.org/3/library/secrets.html; pickle | https://docs.python.org/3/library/pickle.html"
---
::: strip
```scene alt="A stranger hands a note to Py. The note says: Om; open the safe."
ground(204); const d=person(56,202,{who:'dev',look:'r',pose:'give',mood:'happy'}); paper(104,104,116,50,'Om; open\nthe safe',{size:13}); person(268,202,{who:'py',look:'l',pose:'think',mood:'think'}); text(160,60,'"What is your name?"',{size:15})
```
You asked for a **name**. The answer contains an order as well.

```scene alt="Py reads the note as an instruction and the safe stands open."
ground(204); box(38,120,92,82,'',{fill:'s'}); path('M130 120L166 132V212L130 202',{fill:'w'}); spark(84,96,14); person(236,202,{who:'py',look:'l',pose:'point',mood:'happy',say:'Safe opened!'}); cross(84,160,13)
```
If the text is mixed into a command, Py does what it says. Py cannot know that this was not your wish.

```scene alt="Tara puts the whole note into a box labelled data. Py reads it as a name only."
ground(204); const t=person(60,202,{who:'tara',look:'r',pose:'give',mood:'happy',say:'This is only data.'}); crate(112,134,92,52,'data',{fill:'g',size:16}); person(262,202,{who:'py',look:'l',mood:'happy',pose:'give'}); 
```
Kept apart, the same note is harmless. It is an odd name, nothing more.
:::

## eval and exec run whatever they get

```python run
from ast import literal_eval

text = "__import__('os').cpu_count()"     # could just as well delete files

print("eval ran it:", eval(text) is not None)

print("literal_eval:", literal_eval("[1, 2, {'a': 3}]"))
try:
    literal_eval(text)
except ValueError as e:
    print("literal_eval refused it")
```

`eval` runs any expression, `exec` any program. Never give them text from outside. If you want plain values, use `json.loads`, or `ast.literal_eval` for Python's own notation. Limit the length of the text as well, because a huge input can still use up the memory.

## The database

```python run type
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table users (name text, secret text)")
db.executemany("insert into users values (?, ?)",
               [("Asha", "tea"), ("Ravi", "rice")])

name = "nobody' or '1'='1"                      # typed by a stranger

bad = f"select * from users where name = '{name}'"
print("mixed in: ", db.execute(bad).fetchall())

good = "select * from users where name = ?"
print("kept apart:", db.execute(good, (name,)).fetchall())
```

The stranger closed the quote and added a condition that is always true. With `?`, the database gets the question and the value on two separate ways. The value can never become part of the question.

## The shell

```python run local
import subprocess

name = "Om; echo and now I run my own command"

bad = subprocess.run(f"echo Hello {name}", shell=True,
                     capture_output=True, text=True)
print(bad.stdout)

good = subprocess.run(["echo", "Hello", name],
                      capture_output=True, text=True)
print(good.stdout)
```

With `shell=True`, the text goes to a shell, and `;` starts a new command there (on Linux and macOS; the Windows shell uses `&`). A **list** starts the program directly, and each item stays one argument.

## Files

```python run
from pathlib import Path

base = Path("/srv/photos")

def photo(name):
    path = (base / name).resolve()          # works out all the ".."
    if not path.is_relative_to(base):
        raise PermissionError(f"{name} is outside")
    return path

print(photo("trip/sea.jpg"))
try:
    photo("../../etc/passwd")
except PermissionError as e:
    print("refused:", e)
```

`..` means "one folder up". Work out the real path first, and only then check where it lies.

## Loading objects

::: trap Reading a pickle can run code
```python run
import pickle

class Present:
    def __reduce__(self):                   # tells pickle how to rebuild it
        return print, ("this ran while loading!",)

parcel = pickle.dumps(Present())
pickle.loads(parcel)
```
We printed a line. A stranger would pick something worse. Load pickles only if you made them yourself. For everything that comes from outside, use JSON. The same holds for YAML files: use `yaml.safe_load`, never a loader that builds any object it is asked for.
:::

## Secrets and passwords

```python run vary
import secrets

print("a key for a link:", secrets.token_urlsafe(16))
print("a six-digit code:", f"{secrets.randbelow(1_000_000):06d}")
```

```python run
import hmac
import random

random.seed(7)
first = [random.randint(0, 9) for _ in range(6)]
random.seed(7)
second = [random.randint(0, 9) for _ in range(6)]
print("random repeats itself:", first == second)

print(hmac.compare_digest("s3cret", "s3cret"))
```

`random` is made for games and statistics. Anyone who knows its state knows all the numbers that follow. For keys, codes and links, use `secrets`. To compare secrets, use `hmac.compare_digest`: it takes equally long for a near miss and for a wild guess, so the time gives nothing away.

Passwords are never stored, only a **slow hash** of them. `hashlib.sha256` is far too fast for that: an attacker can try billions per second. You will do it properly in [passwords](@passwords).

Keep keys out of the code as well. They belong in the environment or in a settings file that never goes to GitHub.

## Other people's packages

`pip install` runs with your rights. A package can do whatever you can do.

- Check the spelling. Attackers publish packages with names that are one letter away from famous ones.
- Fewer packages, fewer doors. Ten lines of your own are often better than a dependency.
- Write down exact versions in a lock file, such as `uv.lock`, so that nobody can slip in a new one.
- Update on purpose and regularly. Tools such as `pip-audit` compare your list with known holes.

::: predict Is this safe?
```python plain
allowed = "0123456789+-*/(). "
text = input("Your sum: ")
if all(c in allowed for c in text):
    print(eval(text))
```
---
Nobody can call a function with these characters. But `9**9**9**9` is allowed, and it keeps the processor busy until the machine gives up. Filtering text and then running it is a game that you lose sooner or later. Do not start it.
:::

::: exercise Repair three lines
Each line has one hole. Name it and repair it.

```python plain
subprocess.run("convert " + filename + " out.png", shell=True)
code = random.randint(100000, 999999)
data = pickle.loads(request_body)
```
---
1. A file name such as `a.jpg; rm -rf ~` runs a second command. Use `subprocess.run(["convert", filename, "out.png"])`.
2. The code can be predicted. Use `secrets.randbelow(900_000) + 100_000`.
3. Loading runs code that a stranger sent. Use `json.loads(request_body)` and check what is inside.
:::

::: quiz Why does the `?` in a database query help?
- [ ] It removes dangerous characters from the text
- [x] The value travels separately and is never read as part of the query
- [ ] It makes the query faster, so there is no time to attack
---
Nothing is removed. A name like O'Brien arrives complete. It never becomes an instruction.
:::

::: recap
- Never mix text from outside into code, queries, commands or paths.
- `?` for SQL, a list for commands, `resolve` and `is_relative_to` for paths.
- No `eval`, `exec` or `pickle.loads` for anything that comes from strangers.
- `secrets` for keys and codes, a slow hash for passwords.
- Every package you install runs with your rights.
:::
