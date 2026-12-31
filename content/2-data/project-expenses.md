---
title: "Project: where does the money go?"
lead: You build an expense tracker, one small function at a time. Lists, dictionaries, sorting and match work together in it.
docs: "Data structures | https://docs.python.org/3/tutorial/datastructures.html; Format specification | https://docs.python.org/3/library/string.html#format-specification-mini-language"
---
::: strip
```scene alt="Asha holds a long receipt and looks worried. An empty purse lies on the table."
ground(204); person(62,202,{who:'asha',look:'r',pose:'hold',mood:'worried',say:'Where did it go?',sx:86}); paper(88,96,54,96,6); table(196,204,96); path('M222 170C214 144 266 144 258 170Z',{fill:'y'}); path('M230 150Q240 140 250 150',{}); 
```
The problem: at the end of the month the money is gone, and nobody knows why.

```scene alt="Asha writes three expenses as cards. An arrow leads to two trays, food with 200 and travel with 60."
ground(204); person(36,202,{who:'asha',look:'r',pose:'give',mood:'happy'}); [['food 120',50],['travel 60',84],['food 80',118]].forEach(([t,y])=>box(80,y,92,26,t,{mono:true,size:13,fill:'y'})); arrow([178,96],[204,112],{c:'b'}); crate(216,86,92,34,'200',{mono:true,fill:'g'}); crate(216,154,92,34,'60',{mono:true,fill:'g'}); text(262,70,'food',{size:14}); text(262,138,'travel',{size:14})
```
The plan: write down each expense, group by category, add up.

```scene alt="Three bars of different length with names, and Om points at the longest."
[['food',150,'200'],['travel',62,'60'],['fun',40,'35']].forEach(([t,w,v],i)=>{text(62,72+i*42,t,{size:15,anchor:'end'}); box(70,56+i*42,w,24,'',{fill:i?'b':'y',r:2}); text(78+w,73+i*42,v,{mono:true,size:14,anchor:'start'})}); person(286,202,{who:'om',look:'l',pose:'up',mood:'oh'}); ground(204)
```
The result: one look, and you know.
:::

## Step 1: choose the shape

One expense has four parts: a day, a category, an amount and a note. We will ask for the parts **by name**, so an expense is a dictionary. All expenses come one after the other, so they form a list.

```python run
expenses = [
    {"day": 1, "category": "food", "amount": 120, "note": "market"},
    {"day": 2, "category": "travel", "amount": 60, "note": "bus card"},
]
print(expenses[0]["amount"] + expenses[1]["amount"])
```

Decide this on paper before you write functions. Everything after it depends on it.

## Step 2: one function for each question

```python run type file=expenses.py quiet
def add(expenses, day, category, amount, note=""):
    expenses.append({"day": day, "category": category.strip().casefold(),
                     "amount": amount, "note": note})


def total(expenses):
    return sum(e["amount"] for e in expenses)


def by_category(expenses):
    sums = {}
    for e in expenses:
        sums[e["category"]] = sums.get(e["category"], 0) + e["amount"]
    return sums


def biggest(expenses, count=3):
    return sorted(expenses, key=lambda e: -e["amount"])[:count]
```

You know every line of this. `add` changes the list it gets, on purpose. The other three only read it. `note=""` gives the parameter a value that is used when you leave it out. More on that in [arguments](@arguments).

`casefold` and `strip` in `add` make sure that "Food " and "food" end up in the same group. Clean the data **once**, on the way in.

Try the functions before you build on them:

```python run with=expenses.py
from expenses import add, total, by_category, biggest

data = []
add(data, 1, "food", 120, "market")
add(data, 2, "travel", 60, "bus card")
add(data, 2, "Food ", 80, "lunch")
add(data, 3, "fun", 35, "cinema")

print(total(data))
print(by_category(data))
print([e["note"] for e in biggest(data, 2)])
print(total([]), by_category([]))
```

The first line fetches the functions from the file `expenses.py`. The last line tests the empty case. It is the one that people forget.

## Step 3: a report that people can read

```python run with=expenses.py file=report.py
from expenses import add, total, by_category


def report(expenses):
    if not expenses:
        return "Nothing yet."
    everything = total(expenses)
    lines = []
    sums = by_category(expenses)
    for category, amount in sorted(sums.items(), key=lambda p: -p[1]):
        share = amount / everything
        bar = "#" * round(share * 20)
        lines.append(f"{category:8} {amount:6} {share:5.0%} {bar}")
    lines.append(f"{'total':8} {everything:6}")
    return "\n".join(lines)


if __name__ == "__main__":
    data = []
    add(data, 1, "food", 120)
    add(data, 2, "travel", 60)
    add(data, 2, "food", 80)
    add(data, 3, "fun", 35)
    print(report(data))
```

`report` returns the text and does not print it. So you can test it, and later send it by mail or show it on a web page. The line `if __name__ == "__main__":` means "only when this file is started directly, not when another file fetches something from it". The lesson on [modules](@modules) explains it.

## Step 4: talk to the person

`match` splits what was typed into a command and its parts.

```python run with=expenses.py,report.py stdin="add food 120 market\nadd travel 60\nadd Food 80 lunch\nadd fun lots\nreport\ntop 1\nquit"
from expenses import add, biggest
from report import report

data = []
day = 1
while True:
    match input("> ").split():
        case ["add", category, amount, *note] if amount.isdecimal():
            add(data, day, category, int(amount), " ".join(note))
            print("noted")
        case ["report"]:
            print(report(data))
        case ["top", count] if count.isdecimal():
            for e in biggest(data, int(count)):
                print(e["amount"], e["category"], e["note"])
        case ["next"]:
            day += 1
            print("day", day)
        case ["quit"]:
            break
        case _:
            print("add CATEGORY AMOUNT [note] | report | top N | next | quit")
```

"add fun lots" has no number, so its guard fails and the help appears. The program does not stop, and nothing wrong gets into the list.

::: trap Two jobs in one function
It is tempting to let `add` also ask for input and print "noted". Then you can neither test it nor use it elsewhere. Keep the part that **thinks** (expenses.py) apart from the part that **talks** (the loop).
:::

::: exercise A budget
Write `over_budget(expenses, limits)`. `limits` is a dictionary such as `{"food": 150, "fun": 50}`. Return a dictionary with the categories that went over, and by how much. Categories without a limit do not count.
---
```python run with=expenses.py
from expenses import add, by_category


def over_budget(expenses, limits):
    return {c: spent - limits[c] for c, spent in by_category(expenses).items()
            if c in limits and spent > limits[c]}


data = []
add(data, 1, "food", 120)
add(data, 2, "food", 80)
add(data, 2, "travel", 900)
print(over_budget(data, {"food": 150, "fun": 50}))
```
:::

::: exercise Go on by yourself
Three ideas, from easy to harder: (1) a command `list food` that shows only one category, (2) a command `undo` that removes the last expense, (3) the total for each day, as a dictionary from day to amount.
---
For (1), filter with a comprehension: `[e for e in data if e["category"] == category]`. For (2), `data.pop()`, but only `if data`. For (3), copy `by_category` and replace the key by `e["day"]`. If you notice that both functions are nearly the same, you are ready for the next part: there you will hand the key over as a function.
:::

::: quiz Why does the program clean the category in `add` and not in `by_category`?
- [ ] Because `by_category` may not change text
- [x] So that the data is clean from the start, for every function that reads it
- [ ] Because it is faster to clean it while grouping
---
If each reader had to clean for itself, one of them would forget. Clean once, at the door.
:::

::: recap
- Choose the shape of the data first: here a list of dictionaries.
- One small function for each question, each tested on its own, also with nothing in it.
- Clean input at the door.
- Keep thinking and talking apart.
- When the program ends, the data is gone. Saving it is the subject of [files](@files).
:::
