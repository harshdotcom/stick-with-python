---
title: Which collection fits?
lead: Do not start with the data. Start with the question that your program will ask most often. The question picks the collection.
docs: "Data structures | https://docs.python.org/3/tutorial/datastructures.html; collections.deque | https://docs.python.org/3/library/collections.html#deque-objects"
---
::: strip
```scene alt="Four friends each ask a question: who is next, how much is it, is she in, and what belongs together."
ground(204); person(44,202,{who:'asha',look:'r',say:'Who is next?',sx:58,sy:40}); person(124,202,{who:'zoya',look:'r',say:'How much?',sy:4,sx:128}); person(204,202,{who:'tara',look:'l',say:'Is she in?',sx:196,sy:40}); person(280,202,{who:'kabir',look:'l',say:'What fits?',sy:4,sx:268})
```
Four different questions about the same things.

```scene alt="A list, a dictionary, a set and a tuple, each drawn as a small picture with its name."
cells(20,38,['a','b','c'],{cw:36,h:32}); text(74,94,'list: in order',{size:14}); cabinet(186,28,['"a": 1','"b": 2'],{w:104,rh:26}); text(238,102,'dict: by label',{size:14}); ring(76,156,52,28,{fill:'w'}); text(76,161,'a   b   c',{mono:true,size:13.5}); text(76,206,'set: in or not',{size:14}); cells(186,140,['12','8','27'],{cw:36,h:32,fill:'y'}); text(240,206,'tuple: one thing',{size:14})
```
Each collection answers **one** of them very well.

```scene alt="Ravi uses a hammer on a screw and looks unhappy. Meera offers a screwdriver."
ground(204); const r=person(84,202,{who:'ravi',look:'r',pose:'up',mood:'angry'}); path('M112 92L128 64',{sw:4}); box(114,50,34,16,'',{fill:'k'}); path('M150 204V170M142 170H158',{sw:4}); spark(150,150,12); const m=person(262,202,{who:'meera',look:'l',pose:'give',mood:'happy',say:'Try this one.',sx:246}); path(`M${m.hr[0]-22} ${m.hr[1]}H${m.hr[0]-4}`,{sw:3}); box(m.hr[0]-4,m.hr[1]-5,20,10,'',{fill:'y'})
```
The wrong one works too, somehow. It costs you time, every time.
:::

## Ask the question first

| The question you ask most | Use |
| --- | --- |
| What comes next? What is at place 5? | `list` |
| What belongs to this key? | `dict` |
| Have I seen this one? Who is in both? | `set` |
| What are the parts of this one thing? | `tuple` |
| How many of each? | `Counter` |
| Add at one end, take from the other | `deque` |

Here is one task with two answers. We look up a price for each of three orders. First with a list of pairs:

```python run
price_list = [("tea", 20), ("coffee", 35), ("juice", 40)]

def price(name):
    for drink, p in price_list:
        if drink == name:
            return p

print([price(order) for order in ["juice", "tea", "juice"]])
```

Then with a dictionary:

```python run type
prices = {"tea": 20, "coffee": 35, "juice": 40}
print([prices[order] for order in ["juice", "tea", "juice"]])
```

The function has disappeared. When your code searches a list again and again, that is the sign: the data wants to be a dictionary.

## What does it cost?

"Cost" here means: how does the work grow when the collection grows?

| Action | list | dict or set |
| --- | --- | --- |
| Get place 5 | always the same | not possible |
| `x in items` | grows with the length | always about the same |
| Add at the end | about the same | about the same |
| Add or take at the front | grows with the length | has no front |

Taking from the front of a list is slow, because everyone behind has to move up. For a queue there is `deque`, which is quick at both ends:

```python run
from collections import deque

queue = deque(["Asha", "Ravi"])
queue.append("Om")
print(queue.popleft())
queue.appendleft("Zoya")
print(list(queue))

last_three = deque(maxlen=3)
for n in range(10):
    last_three.append(n)
print(list(last_three))
```

With `maxlen`, old members fall out at the other end. That is handy for "the last 100 messages".

::: hand How many looks?
A list has 10,000 members, and you ask `x in items` for 1,000 values that are **not** in it. How many comparisons does Python make? And with a set?
---
Each question goes through the whole list: 10,000 comparisons. Times 1,000 that is **10 million**. With a set, each question needs about one look: about **1,000**. That is ten thousand times fewer. Building the set with `set(items)` costs one walk through the list, and only once.
:::

::: note Small is fast anyway
With 20 members you will never notice a difference. Then choose what reads best. In part 6 you will [measure](@measure) such things instead of guessing.
:::

::: predict What does each one keep?
```python run
data = ["b", "a", "b"]
print(list(data))
print(tuple(data))
print(sorted(set(data)))
print(dict.fromkeys(data))
print(list(dict.fromkeys(data)))
```
---
The list and the tuple keep all three, in order. The set loses the double and the order. The keys of a dictionary lose the double and **keep** the order, so the last line is the usual way to remove doubles without mixing things up.
:::

::: exercise Choose, and say why
Which collection for each? (1) The songs of a playlist. (2) Country names and their capitals. (3) All e-mail addresses that must not get mail. (4) A position on a map. (5) How often each error occurred today.
---
1. A **list**: order matters, and the same song may appear twice.
2. A **dict**: you ask by country.
3. A **set**: the only question is "is it in there?".
4. A **tuple**: two numbers that mean something only together.
5. A **Counter**, which is a dict that counts.
:::

::: quiz Your program often asks "which student has the number 4711?" There are 50,000 students in a list. What do you do?
- [ ] Sort the list by number
- [x] Build a dictionary once, from number to student
- [ ] Turn the list into a tuple
---
`{s["number"]: s for s in students}` costs one walk through the list. After that, every question takes one step.
:::

::: recap
- The most frequent question decides, not the look of the data.
- Order: `list`. By key: `dict`. In or not: `set`. One thing with parts: `tuple`.
- `in` on a long list is slow, on a set or dict it is not.
- `deque` for queues, `Counter` for counting.
- `list(dict.fromkeys(items))` removes doubles and keeps the order.
:::
