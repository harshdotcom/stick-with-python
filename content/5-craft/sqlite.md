---
title: Databases with sqlite3
lead: A database keeps your data in tables on the disk and answers questions about it. One is already built into Python, and it needs no server.
docs: "sqlite3 | https://docs.python.org/3/library/sqlite3.html; sqlite3: placeholders | https://docs.python.org/3/library/sqlite3.html#how-to-use-placeholders-to-bind-values-in-sql-queries"
---
::: strip
```scene alt="Meera asks a clerk behind a counter for all orders from Pune. Behind the clerk stands a cabinet with four numbered orders, two of them from Pune."
ground(204); person(50,202,{who:'meera',look:'r',mood:'happy',say:'All orders\nfrom Pune?'}); table(100,202,66,{h:56}); person(196,202,{who:'dev',look:'l',mood:'happy'}); cabinet(242,92,['1 Goa',['2 Pune','y'],'3 Delhi',['4 Pune','y']],{w:66,rh:27,size:12.5})
```
A database is an archive with a clerk. You ask a question, and the clerk does the searching. The language of the questions is **SQL**.

```scene alt="Tara carries a form that says city = ?. The value Pune comes from the other side, in a box of its own."
ground(204); paper(18,96,144,44,'city = ?',{size:14}); box(196,100,86,36,"'Pune'",{mono:true,size:14,fill:'y'}); arrow([192,118],[166,118],{c:'b'}); person(104,202,{who:'tara',k:.5,mood:'happy',pose:'carry'}); text(160,66,'the question, and the value, apart',{size:14.5}); text(236,162,'only a value,\nnever a command',{size:13.5,c:'soft'})
```
Values go into the blanks. They travel **separately**, so nobody can hide a command in them.

```scene alt="Asha gives 100 and Om gets 100. The two changes are tied together with one lock."
ground(204); person(38,202,{who:'asha',look:'r',pose:'give',mood:'calm'}); person(284,202,{who:'om',look:'l',pose:'give',mood:'happy'}); box(72,112,62,40,'-100',{mono:true,size:15,fill:'r'}); box(184,112,62,40,'+100',{mono:true,size:15,fill:'g'}); path('M134 132H184',{sw:3}); lock(159,136,1); text(160,60,'both, or neither',{size:15.5})
```
A **transaction** ties changes together. If the second fails, the first is taken back.
:::

## A table, some rows, a question

```python run type
import sqlite3

db = sqlite3.connect("shop.db")
db.execute("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)")
rows = [("Pune", 250), ("Goa", 90), ("Pune", 100)]
db.executemany("INSERT INTO orders (city, amount) VALUES (?, ?)", rows)
db.commit()

for row in db.execute("SELECT id, amount FROM orders WHERE city = ?", ("Pune",)):
    print(row)
db.close()
```

The whole database is the one file `shop.db`. `INTEGER PRIMARY KEY` gives every row its own number by itself. For tests, connect to `":memory:"`: such a database lives only in memory.

Four SQL words go a long way: `SELECT` (read), `INSERT` (add), `UPDATE` (change), `DELETE` (remove). The database can also count and add up for you:

```python run
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (city TEXT, amount INTEGER)")
db.executemany("INSERT INTO orders VALUES (?, ?)", [("Pune", 250), ("Goa", 90), ("Pune", 100)])

query = "SELECT city, COUNT(*), SUM(amount) FROM orders GROUP BY city ORDER BY city"
print(db.execute(query).fetchall())
db.close()
```

::: trap Building SQL with an f-string
```python run hl=8
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT, secret TEXT)")
db.executemany("INSERT INTO users VALUES (?, ?)", [("asha", "red"), ("om", "blue")])

typed = "nobody' OR '1'='1"
print(db.execute(f"SELECT * FROM users WHERE name = '{typed}'").fetchall())
print(db.execute("SELECT * FROM users WHERE name = ?", (typed,)).fetchall())
db.close()
```
The first query gave away **everyone's** secret: the typed text became part of the command. This is SQL injection, one of the oldest attacks on websites. With `?` the text stays a value, and nobody has that strange name. Use `?` always, also when you trust the input.
:::

## Rows you can read, connections that close

With `row_factory`, the columns have names. And `closing` makes sure that the connection is closed:

```python run
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.row_factory = sqlite3.Row
    db.execute("CREATE TABLE orders (city TEXT, amount INTEGER)")
    db.execute("INSERT INTO orders VALUES (?, ?)", ("Pune", 250))
    row = db.execute("SELECT * FROM orders").fetchone()
    print(row["city"], row["amount"])
    print(dict(row))
```

## Both, or neither

`with db:` is something else: a **transaction**. If the block ends well, everything in it is saved with a commit. If an error comes out, everything in it is undone with a rollback.

```python run
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE accounts (name TEXT, money INTEGER CHECK (money >= 0))")
with db:
    db.executemany("INSERT INTO accounts VALUES (?, ?)", [("asha", 50), ("om", 0)])

def move(amount):
    with db:
        db.execute("UPDATE accounts SET money = money + ? WHERE name = 'om'", (amount,))
        db.execute("UPDATE accounts SET money = money - ? WHERE name = 'asha'", (amount,))

try:
    move(80)
except sqlite3.IntegrityError as error:
    print("refused:", error)
print(db.execute("SELECT * FROM accounts").fetchall())
db.close()
```

Om had already received 80 when Asha's account refused. The rollback took it back. No money appeared from nowhere.

::: trap with db: does not close the connection
It only commits or rolls back. The connection stays open, so that you can go on using it. For closing, use `closing(...)` or `db.close()`.
:::

::: predict Another program looks into the file. What does it see?
```python run
import sqlite3

one = sqlite3.connect("a.db")
one.execute("CREATE TABLE t (x INTEGER)")
one.execute("INSERT INTO t VALUES (1)")
two = sqlite3.connect("a.db")
print(two.execute("SELECT COUNT(*) FROM t").fetchone())
one.commit()
print(two.execute("SELECT COUNT(*) FROM t").fetchone())
one.close(); two.close()
```
---
First `(0,)`, then `(1,)`. An `INSERT` opens a transaction, and until `commit()` only its own connection sees the new row. If a program ends without a commit, the row is lost. That is the usual answer to "why is my table empty?"
:::

::: exercise The dearest order
Make a table in memory with the orders ("Pune", 250), ("Goa", 90), ("Delhi", 400). Ask for the city with the highest amount. Let the database do the sorting.
---
```python run
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE orders (city TEXT, amount INTEGER)")
    db.executemany("INSERT INTO orders VALUES (?, ?)", [("Pune", 250), ("Goa", 90), ("Delhi", 400)])
    query = "SELECT city FROM orders ORDER BY amount DESC LIMIT 1"
    print(db.execute(query).fetchone()[0])
```
`DESC` means from high to low. Fetching all rows and using `max` in Python also works, but with a million rows the database is much faster.
:::

::: quiz Why `(city,)` with a comma in `db.execute(sql, (city,))`?
- [ ] It is a spelling rule of SQL
- [x] The second argument is a sequence of values, and one value alone needs a comma to be a tuple
- [ ] The comma protects against injection
---
Without the comma, `(city)` is only the text itself, and sqlite3 would take each letter for a value of its own.
:::

::: recap
- `sqlite3.connect("file.db")` opens a database in one file.
- Always put values in through `?`, never with an f-string.
- `with db:` is a transaction: everything or nothing.
- Without a commit, changes are lost. Without `close`, the file stays open.
- `row_factory = sqlite3.Row` gives rows with names.
:::
