---
title: "JSON and CSV"
lead: To save a list or a dictionary, you must turn it into text, and later back. JSON does that for nested data, CSV for tables.
docs: "json | https://docs.python.org/3/library/json.html; csv | https://docs.python.org/3/library/csv.html"
---
::: strip
```scene alt="Meera feeds a dictionary with two drawers into a machine called json.dump, and a sheet of text comes out."
ground(204); cabinet(10,110,['"name": "Om"','"age": 9'],{w:104,rh:28,size:12.5}); text(62,98,'a dict',{size:14}); machine(138,108,66,60,'dump',{size:14}); arrow([218,138],[232,138]); paper(236,108,78,60,'{"name":\n "Om", ..',{size:11}); text(275,98,'text',{size:14})
```
`dump` turns living Python objects into text that a file can keep.

```scene alt="A sheet of text travels from a computer with Python to another one with a phone app."
ground(204); laptop(70,150,'Python',{w:84,h:52}); laptop(252,150,'phone app',{w:84,h:52}); paper(140,58,44,46,3); arrow([88,82],[134,76],{bend:-.2}); arrow([190,76],[240,86],{bend:-.2}); text(160,184,'same text, any language',{size:14.5})
```
Text can travel. Other programs, in other languages, read the same JSON.

```scene alt="A table with a header row name and mark and two rows, held by Kabir."
ground(204); person(48,202,{who:'kabir',look:'r',pose:'point',mood:'happy'}); [['name','mark'],['Asha','91'],['Ravi','70']].forEach((r,i)=>cells(116,82+i*32,r.map(v=>i?v:[v,'y']),{cw:88,h:32})); text(204,204,'')
```
CSV is for plain tables: one line for each row, commas between the cells.
:::

## JSON: nested data

```python run type
import json

friend = {"name": "Om", "age": 9, "likes": ["cricket", "tea"], "tall": False}

with open("friend.json", "w", encoding="utf-8") as file:
    json.dump(friend, file, indent=2)

with open("friend.json", encoding="utf-8") as file:
    back = json.load(file)

print(back["likes"][0], back == friend)
```

This is what lies in the file:

```json
{
  "name": "Om",
  "age": 9,
  "likes": [
    "cricket",
    "tea"
  ],
  "tall": false
}
```

It looks like Python, but it is not: `false`, `true` and `null` instead of `False`, `True` and `None`, and only double quotes.

With an **s** at the end, the functions work with a text instead of a file: `dumps` makes one, `loads` reads one.

```python run
import json

text = json.dumps({"city": "München", "open": True})
print(text)
print(json.dumps({"city": "München"}, ensure_ascii=False))
print(json.loads("[1, 2.5, null]"))
```

`ensure_ascii=False` keeps letters like ü or हिन्दी readable in the file. Both forms are correct JSON.

::: trap JSON knows only a few types
Text, numbers, true and false, null, lists, and dictionaries with text as keys. Everything else changes or fails:

```python run
import json

data = {1: "one", "place": (3, 4)}
print(json.loads(json.dumps(data)))
```

The number 1 became the text "1", and the tuple became a list. A set or a date is refused:

```python error=TypeError
import json
from datetime import date

json.dumps({"day": date(2027, 1, 5)})
```

Turn such values into text yourself, for a date with `.isoformat()`, and back when you load.
:::

## CSV: tables

Spreadsheets save and open CSV. `DictReader` gives each row as a dictionary, with the first line as labels.

```python run
import csv

rows = [{"name": "Asha", "mark": 91}, {"name": "Rao, Ravi", "mark": 70}]

with open("marks.csv", "w", encoding="utf-8", newline="") as file:
    writer = csv.DictWriter(file, fieldnames=["name", "mark"])
    writer.writeheader()
    writer.writerows(rows)

with open("marks.csv", encoding="utf-8", newline="") as file:
    for row in csv.DictReader(file):
        print(row)
```

`newline=""` belongs in every `open` for CSV. It lets the `csv` module look after the line ends itself. Without it you get an empty line after each row on Windows.

::: predict What is the total?
```python run
import csv
from io import StringIO

file = StringIO("name,mark\nAsha,91\nRavi,70\n")
total = 0
for row in csv.DictReader(file):
    total += int(row["mark"])

print(total, row)
```
---
161. The mark in the row is the **text** `'70'`: CSV has no types, everything comes in as text. Without `int(...)` you would get a TypeError. `StringIO` is a text that behaves like an open file, handy for trying things out.
:::

::: trap Do not split at the commas
```python run
line = '"Rao, Ravi",70'
print(line.split(","))
```
A cell may hold a comma, if it stands in quotes. The `csv` module knows that rule and a few more. `split` does not.
:::

::: exercise From table to JSON
Read the CSV text below and print it as JSON: a list of dictionaries, with the prices as whole numbers.

```csv
item,price
tea,15
samosa,20
```
---
```python run
import csv
import json
from io import StringIO

file = StringIO("item,price\ntea,15\nsamosa,20\n")
menu = [{"item": row["item"], "price": int(row["price"])} for row in csv.DictReader(file)]
print(json.dumps(menu, indent=2))
```
:::

::: quiz You save `{"seats": {4, 7}}` with `json.dump`. What happens?
- [ ] The set is saved as a list
- [ ] The set is saved as text
- [x] TypeError
---
JSON has no sets, and Python will not guess. Write `sorted(seats)` to save a list, and `set(...)` when you load it.
:::

::: recap
- `json.dump` and `json.load` work with files, `dumps` and `loads` with text.
- JSON holds text, numbers, true, false, null, lists and dicts with text keys.
- `csv.DictReader` gives rows as dicts, and every value is text.
- Open CSV files with `newline=""`, and never split them by hand.
:::
