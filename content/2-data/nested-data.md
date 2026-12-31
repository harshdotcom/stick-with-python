---
title: Lists of dictionaries of lists
lead: Real data is nested. A list of orders, and in each order a dictionary, and in it another list. You read it one step at a time, from the outside in.
docs: "Data structures | https://docs.python.org/3/tutorial/datastructures.html; json | https://docs.python.org/3/library/json.html"
---
::: strip
```scene alt="Kabir stands before a big open box. In it is a smaller box, and in that a card with the word milk."
ground(204); person(52,202,{who:'kabir',look:'r',mood:'think',pose:'think'}); crate(116,62,184,136,'',{fill:'w'}); crate(146,96,126,86,'',{fill:'s'}); box(172,122,74,34,'milk',{mono:true,fill:'y',size:16}); text(208,82,'orders',{mono:true,size:14}); text(209,114,'items',{mono:true,size:13})
```
A box in a box in a box. That is what data from the real world looks like.

```scene alt="Py stands on a staircase of three steps. The steps are marked 0, items and 1."
const at=steps(30,204,3,86,44); person(at(0)[0],at(0)[1],{who:'py',look:'r',mood:'happy',k:.9}); text(73,190,'[0]',{mono:true,size:15}); text(159,190,'["items"]',{mono:true,size:14}); text(245,190,'[1]',{mono:true,size:15}); arrow([112,92],[140,74],{c:'b'}); text(200,52,'one step at a time',{size:15})
```
Each pair of square brackets goes **one step** further in.

```scene alt="Asha shows a card with four lines: a list of dictionaries."
ground(204); person(48,202,{who:'asha',pose:'hold',look:'r',mood:'happy'}); paper(84,58,222,118,'[{"name": "Om",\n  "marks": [7, 9]},\n {"name": "Dev",\n  "marks": [8]}]',{size:14}); 
```
Before you write code, look at the shape: what is outside, what is inside?
:::

## Read it from the outside in

```python run type
orders = [
    {"who": "Asha", "items": ["milk", "rice"], "paid": True},
    {"who": "Om", "items": ["juice"], "paid": False},
]
print(orders[0])
print(orders[0]["items"])
print(orders[0]["items"][1])
print(orders[-1]["who"])
```

Say it aloud: "of all orders, the first; of that, the items; of those, the second". When you are lost, print one step less and look at what you have.

::: trace Three steps in
```python run
team = [{"name": "Om", "marks": [7, 9]}]
om = team[0]
marks = om["marks"]
marks.append(8)
print(team[0]["marks"])
```
@ 1 | A list with one dictionary, and in it a list.
@ 2 | One step in: `om` is a name for the dictionary. Not a copy.
@ 3 | Two steps in.
@ 4 | A change deep inside is a change of the whole.
@ 5 | The long way leads to the same list.
:::

## Loops inside loops

The code has the same shape as the data. One loop for the orders, one for the items:

```python run
orders = [
    {"who": "Asha", "items": ["milk", "rice"], "paid": True},
    {"who": "Om", "items": ["juice"], "paid": False},
]
for order in orders:
    print(order["who"])
    for item in order["items"]:
        print("  -", item)

open_orders = []
for order in orders:
    if not order["paid"]:
        open_orders.append(order["who"])
print("not paid:", open_orders)
```

To see a big structure clearly, let `pprint` print it:

```python run
from pprint import pprint

shop = {"name": "Corner Shop", "open": {"mon": [9, 18], "sun": []},
        "staff": [{"name": "Meera", "days": ["mon", "tue", "wed"]}]}
pprint(shop, width=50, sort_dicts=False)
```

::: note This shape has a name
Programs send each other data in exactly this form: lists, dictionaries, text, numbers, true, false and nothing. Written as text it is called **JSON**. You will read and write it in [JSON and CSV](@json-csv), and every web API speaks it.
:::

::: trap When something in the middle is missing
```python error=KeyError
user = {"name": "Dev"}
print(user["address"]["city"])
```
Dev has no address, so the first step already fails. If gaps are normal in your data, plan for them, with an empty dictionary as the stand-in:

```python run
user = {"name": "Dev"}
print(user.get("address", {}).get("city", "unknown"))
```
:::

::: exercise The class report
Print the average for each student, and then the name of the one with the best average.

```python run quiet
students = [
    {"name": "Om", "marks": [7, 9, 8]},
    {"name": "Tara", "marks": [10, 8]},
    {"name": "Ravi", "marks": [6, 7, 5]},
]
```
---
```python run
students = [
    {"name": "Om", "marks": [7, 9, 8]},
    {"name": "Tara", "marks": [10, 8]},
    {"name": "Ravi", "marks": [6, 7, 5]},
]
best_name, best = "", 0
for student in students:
    average = sum(student["marks"]) / len(student["marks"])
    print(student["name"], average)
    if average > best:
        best_name, best = student["name"], average
print("best:", best_name)
```
:::

::: quiz `d = {"a": [{"b": 5}]}`. How do you reach the 5?
- [ ] `d["a"]["b"]`
- [x] `d["a"][0]["b"]`
- [ ] `d[0]["a"]["b"]`
---
Under "a" there is a **list**, so the next step must be a place, `[0]`. Only then do you have the dictionary with "b".
:::

::: recap
- Go from the outside in, one pair of brackets for each step.
- Lists are asked by place, dictionaries by key.
- The loops have the same shape as the data.
- `pprint` makes nested data readable.
- For gaps, chain `get(key, {})`.
:::
