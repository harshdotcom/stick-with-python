---
title: Refactoring
lead: Refactoring means changing how the code is built without changing what it does. Small steps, and the tests after every one.
docs: "pytest: How to invoke pytest | https://docs.pytest.org/en/stable/how-to/usage.html; Refactoring, by Martin Fowler | https://refactoring.com/"
---
::: strip
```scene alt="Ravi carries one huge box that says does everything, and it nearly falls."
ground(204); person(150,202,{who:'ravi',mood:'worried',pose:'carry'}); box(76,18,148,40,'does everything',{size:17,fill:'r'}); text(258,120,'nobody dares\nto touch it',{size:14,c:'soft'})
```
One long function does five jobs. Every change shakes all five.

```scene alt="Asha and Dev hold a net labelled tests. Ravi jumps above it and is happy."
ground(204); person(34,202,{who:'asha',look:'r',pose:'give',mood:'happy'}); person(286,202,{who:'dev',look:'l',pose:'give',mood:'happy'}); path('M74 134Q160 188 246 134',{sw:3,c:'g'}); for(let i=0;i<5;i++) line(98+i*30,146+[4,11,14,11,4][i],106+i*30,136+[4,11,14,11,4][i],{c:'g'}); text(160,192,'tests',{size:15,c:'g'}); person(160,120,{who:'ravi',k:.7,look:'r',mood:'happy',pose:'up',up:8})
```
First spread a **net**: tests that fix what the code does today. Now you may fall.

```scene alt="Four small boxes in a row labelled read, check, sum, print, and Ravi is relaxed."
ground(204); ['read','check','sum','print'].forEach((t,i)=>{box(16+i*62,96,54,38,t,{size:14.5,fill:i%2?'b':'g'}); if(i<3) arrow([70+i*62,115],[77+i*62,115],{head:5})}); person(288,202,{who:'ravi',mood:'happy',pose:'hips'}); text(132,170,'each one can be read,\ntested and changed alone',{size:14.5})
```
Then take out **one** piece at a time. After each step the net must hold.
:::

## The patient

This function works. It also reads, checks, calculates and formats, all in one breath:

```python plain file=report.py
def report(lines):
    t = 0
    n = 0
    out = []
    for l in lines:
        p = l.split(",")
        if len(p) == 3:
            if p[2] == "paid":
                a = int(p[1])
                if a > 100:
                    a = a - a * 10 // 100
                t = t + a
                n = n + 1
                out.append(p[0] + ": " + str(a))
    out.append("total " + str(t) + " from " + str(n))
    return "\n".join(out)
```

## Step 1: the net

Before you touch anything, write down what it does **today**, odd corners included. This is called a characterisation test. It does not ask whether the behaviour is good.

```python test file=test_report.py with=report.py
from report import report

LINES = ["asha,200,paid", "om,50,paid", "ravi,80,open", "broken line"]

def test_report_as_it_is_today():
    assert report(LINES) == "asha: 180\nom: 50\ntotal 230 from 2"

def test_exactly_100_gets_no_discount():
    assert report(["dev,100,paid"]) == "dev: 100\ntotal 100 from 1"

def test_nothing():
    assert report([]) == "total 0 from 0"
```

## Step 2: names

Only rename: `l` becomes `line`, `t` becomes `total`, `a` becomes `amount`. Run the tests. Boring steps like this one are the safe ones, and they show you what the code is about.

## Step 3: take out one job

The discount is a rule of its own. Give it a name and a home:

```python plain
def discounted(amount):
    """Orders above 100 get 10 percent off."""
    if amount > 100:
        return amount - amount * 10 // 100
    return amount
```

Call it from the long function, and run the tests again. Then take out the next job: reading a line. And the next. After four small steps, the result looks like this:

```python plain file=report_new.py
def report(lines):
    orders = [(name, discounted(amount)) for name, amount in paid_orders(lines)]
    total = sum(amount for _, amount in orders)
    rows = [f"{name}: {amount}" for name, amount in orders]
    return "\n".join([*rows, f"total {total} from {len(orders)}"])


def paid_orders(lines):
    """Yield name and amount of every paid order. Skip broken lines."""
    for line in lines:
        fields = line.split(",")
        if len(fields) != 3:
            continue
        name, amount, status = fields
        if status == "paid":
            yield name, int(amount)


def discounted(amount):
    """Orders above 100 get 10 percent off."""
    if amount > 100:
        return amount - amount * 10 // 100
    return amount
```

The same three checks, with the same expected answers, say whether we broke something:

```python test type file=test_report_new.py with=report_new.py
from report_new import discounted, report

LINES = ["asha,200,paid", "om,50,paid", "ravi,80,open", "broken line"]

def test_report_as_it_was():
    assert report(LINES) == "asha: 180\nom: 50\ntotal 230 from 2"

def test_exactly_100_gets_no_discount():
    assert report(["dev,100,paid"]) == "dev: 100\ntotal 100 from 1"

def test_nothing():
    assert report([]) == "total 0 from 0"

def test_the_rule_alone():
    assert discounted(200) == 180
```

The last test is a gift of the new shape. The discount could never be tested alone before.

::: idea One hat at a time
Either you change the **structure** or you change the **behaviour**, never both in one step. If you find a bug while tidying, write it down, finish the step, and repair it afterwards in a commit of its own.
:::

## Smells: where to look

- A function you cannot see in one screen
- The same five lines in three places
- A comment that explains what the next block does: that comment wants to be a function name
- `if` inside `for` inside `if`: turn conditions round and [leave early](@style)
- `True` and `False` as arguments: `save(data, True, False)` tells nobody anything
- Five arguments that always travel together: make them a [dataclass](@dataclasses)

::: trap The big rewrite
"I will throw it away and write it properly." For weeks nothing works, and all the odd corners that somebody once learned the hard way are gone. Small steps are slower per hour and much faster per month, because you can stop and ship after any one of them.
:::

::: trap Same twice is not always a copy
Two pieces of code that look alike today may change for different reasons tomorrow. A common advice: accept it twice, and take it out the **third** time.
:::

::: predict Is this a refactoring?
You move the discount into its own function and, while you are there, change `> 100` to `>= 100`, because it "makes more sense".
---
No. That changes the price of an order of exactly 100. The test `test_exactly_100_gets_no_discount` turns red, and it is right. Perhaps the new rule is better, but that is a decision for the people who run the shop, and a separate step.
:::

::: exercise Flatten it
Rewrite this with early returns, so that nothing is nested more than once. It must give the same answers.

`def fee(user): if user is not None: if user["active"]: if user["age"] >= 18: return 100; else: return 50; else: return 0; else: return 0`
---
```python run
def fee(user):
    if user is None or not user["active"]:
        return 0
    if user["age"] < 18:
        return 50
    return 100

print(fee(None))
print(fee({"active": False, "age": 30}))
print(fee({"active": True, "age": 9}))
print(fee({"active": True, "age": 24}))
```
Four paths, four checks: that is the smallest net for this function.
:::

::: quiz What comes first?
- [ ] Better names
- [x] Tests that describe what the code does now
- [ ] Deleting code that looks useless
---
Without a net you only hope that nothing changed. With one you know it after a second.
:::

::: recap
- Refactoring changes the structure, never the behaviour.
- First tests for today's behaviour, then one small step, then the tests again.
- Rename, take out one job, flatten, repeat.
- Repair bugs in a separate step.
- You may stop after any step, and the program still works.
:::
