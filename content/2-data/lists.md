---
title: Lists
lead: A list is a row of places. Each place has a number, the first number is 0, and each place holds one object.
docs: "Lists | https://docs.python.org/3/tutorial/introduction.html#lists; Common sequence operations | https://docs.python.org/3/builtins/stdtypes.html#common-sequence-operations"
---
::: strip
```scene alt="Four friends stand in a row. Under their feet are the numbers 0, 1, 2 and 3."
ground(196); ['asha','ravi','meera','om'].forEach((n,i)=>{person(48+i*75,194,{who:n,look:'l',mood:i==0?'happy':'calm'}); text(48+i*75,218,String(i),{mono:true,size:16,c:'soft'})}); text(160,38,'queue',{mono:true,size:16})
```
A list keeps its members **in order**. Counting starts at 0.

```scene alt="Py asks for number 2. In the row, the third friend, Meera, raises her hand."
ground(196); person(36,194,{who:'py',look:'r',pose:'point',say:'queue[2]',smono:true,sx:52}); ['asha','ravi','meera','om'].forEach((n,i)=>{person(124+i*54,194,{who:n,k:.8,look:i==2?'l':'l',pose:i==2?'wave':'stand',mood:i==2?'happy':'calm'}); text(124+i*54,218,String(i),{mono:true,size:15,c:i==2?'r':'soft'})})
```
`queue[2]` calls the one who stands at place 2. That is the third person.

```scene alt="The same row with the numbers minus 4 to minus 1 under it. The last friend, Om, raises a hand."
ground(196); person(36,194,{who:'py',look:'r',pose:'point',say:'queue[-1]',smono:true,sx:56}); ['asha','ravi','meera','om'].forEach((n,i)=>{person(124+i*54,194,{who:n,k:.8,look:'l',pose:i==3?'wave':'stand',mood:i==3?'happy':'calm'}); text(124+i*54,218,String(i-4),{mono:true,size:15,c:i==3?'r':'soft'})})
```
Negative numbers count from the end. `-1` is always the last one.
:::

## Make one, and look inside

Write a list in square brackets, with commas between the members.

```python run type
queue = ["Asha", "Ravi", "Meera", "Om"]
print(queue[0])
print(queue[2])
print(queue[-1])
print(len(queue))
```

`len` counts the members. The number in the brackets is called the **index**. With 4 members the last index is 3, because the first is 0.

A list may hold anything: numbers, text, other lists. It may be empty, too: `[]`.

::: trap There is no place 4
```python error=IndexError
queue = ["Asha", "Ravi", "Meera", "Om"]
print(queue[4])
```
Four members, places 0 to 3. Being one place too far is so common that it has a name: the off-by-one error.
:::

## Is it in there?

`in` asks whether a value is one of the members. The answer is `True` or `False`.

```python run
queue = ["Asha", "Ravi", "Meera", "Om"]
print("Ravi" in queue)
print("ravi" in queue)
if "Zoya" not in queue:
    print("Zoya is not waiting")
```

And `for` visits every member, from the first to the last:

```python run
for name in ["Asha", "Ravi", "Om"]:
    print("Next:", name)
```

## Change a place, take a slice

Text cannot be changed, but a list can. Assign to a place, and it holds another object from then on.

```python run
prices = [40, 25, 60, 10]
prices[1] = 30
print(prices)
print(prices[1:3])
print(prices[:2])
print(prices[-2:])
```

A **slice** `prices[1:3]` works as it does with [text](@slicing): it starts at 1 and stops **before** 3. The result is a new list. The old one stays as it is.

::: predict A slice that goes too far
```python run
prices = [40, 25, 60]
print(prices[1:100])
print(prices[5:])
```
---
No error. A slice takes what is there and stops at the end, and it may come back empty. Only a single index such as `prices[5]` insists that the place exists.
:::

::: exercise First and last
`temperatures = [31, 33, 30, 36, 34]`. Print the first value, the last value, the middle three, and the difference between the last and the first.
---
```python run
temperatures = [31, 33, 30, 36, 34]
print(temperatures[0])
print(temperatures[-1])
print(temperatures[1:4])
print(temperatures[-1] - temperatures[0])
```
`temperatures[1:-1]` also gives the middle, and it still works when the list grows.
:::

::: quiz `letters = ["a", "b", "c"]`. What is `letters[1]`?
- [ ] `"a"`
- [x] `"b"`
- [ ] An error, because a slice needs a colon
---
Index 1 is the second place. A colon is only needed when you want a piece of the list.
:::

::: recap
- `[...]` makes a list, `len` counts it, and the first index is 0.
- `-1` is the last member, `-2` the one before it.
- `in` asks whether a value is a member.
- `items[1:3]` gives a new list with places 1 and 2.
- A missing index is an `IndexError`. A slice never complains.
:::
