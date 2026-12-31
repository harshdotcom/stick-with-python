---
title: Sets
lead: A set knows who is in it, and nothing else. No order, no doubles, and an answer to "is it in there?" that stays fast at any size.
docs: "Sets | https://docs.python.org/3/tutorial/datastructures.html#sets; Set types | https://docs.python.org/3/builtins/stdtypes.html#set-types-set-frozenset"
---
::: strip
```scene alt="Tara guards a door. Ravi wants in a second time, and Tara stops him because his name is on the list already."
ground(204); door(272,204,{open:false,label:'club'}); person(206,202,{who:'tara',pose:'stop',look:'l',mood:'calm',say:'You are in already.',sx:190}); person(92,202,{who:'ravi',look:'r',mood:'oh',walk:true})
```
A set lets each value in **once**. A second try changes nothing.

```scene alt="Two overlapping circles. Left tea with Asha, right coffee with Om, and Meera in the part that both share."
ring(122,112,84,84,{fill:'n'}); ring(198,112,84,84,{fill:'n'}); person(72,168,{who:'asha',k:.72,mood:'happy'}); person(160,168,{who:'meera',k:.72,mood:'happy'}); person(246,168,{who:'om',k:.86,mood:'happy'}); text(72,20,'tea',{size:15}); text(248,20,'coffee',{size:15}); text(160,218,'Meera drinks both',{size:14.5})
```
Sets can be compared: who is in both, in either, or in only one?

```scene alt="Kabir walks along a long line of people and checks each face. Py points straight at the right place."
ground(204); person(38,202,{who:'kabir',look:'r',mood:'worried',walk:true,say:'Not you, not you ...',sx:70}); [92,118,144].forEach((x,i)=>person(x,202,{who:['dev','zoya','ravi'][i],k:.5,look:'l'})); line(172,40,172,204,{c:'dim'}); person(212,202,{who:'py',pose:'point',look:'r',mood:'happy',say:'There.',sx:230}); person(288,202,{who:'om',mood:'happy',look:'l'})
```
A list checks one after the other. A set goes straight to the right spot.
:::

## Everyone once

```python run type
guests = {"Asha", "Om", "Asha"}
print(len(guests))
guests.add("Ravi")
guests.add("Om")
print(len(guests))
print("Ravi" in guests)
guests.discard("Zoya")
print(sorted(guests))
```

Curly brackets again, but without colons. `add` puts something in, `discard` takes it out and does not mind if it was not there. (`remove` does mind: `KeyError`.)

A set has **no order**, so there is no `guests[0]`. When you print one, the members may come in any order, and that order can differ from one run to the next. That is why the last line uses `sorted`, which makes an ordered list.

The most common use: throw out the doubles.

```python run
cities = ["Pune", "Delhi", "Pune", "Goa", "Delhi"]
print(len(set(cities)), "different cities")
print(sorted(set(cities)))
```

::: trap Empty brackets
```python run
print(type({}))
print(type(set()))
```
`{}` is an empty **dictionary**. Dictionaries were there first. An empty set is written `set()`.
:::

## Compare two groups

```python run
tea = {"Asha", "Meera"}
coffee = {"Om", "Meera"}
print(sorted(tea & coffee))   # in both
print(sorted(tea | coffee))   # in at least one
print(sorted(tea - coffee))   # only in the first
print(sorted(tea ^ coffee))   # in exactly one
print({"Asha"} <= tea)        # is it a part of the other?
```

These replace whole loops with `if` inside. "Which invited guests have not answered?" is `invited - answered`.

## Why it is fast

In a list of a million members, `in` may need a million comparisons. A set turns the value into a number, its **hash**, and that number says where to look. So it needs about the same time for ten members as for ten million.

```python run vary local
from timeit import timeit

numbers = list(range(100_000))
as_set = set(numbers)
slow = timeit(lambda: 99_999 in numbers, number=200)
fast = timeit(lambda: 99_999 in as_set, number=200)
print(f"list: {slow * 1000:8.3f} ms")
print(f"set:  {fast * 1000:8.3f} ms")
```

`timeit` runs a small piece of code 200 times here and measures the time. `lambda:` is a short way to hand it that code. You meet it in [sorting](@sorting).

The price: the members of a set must never change, exactly like the keys of a dictionary. Numbers, text and tuples are fine. A list is not.

::: predict Same or not?
```python run
print({1, 2, 3} == {3, 1, 2})
print([1, 2, 3] == [3, 1, 2])
print(len({1, 1.0, "1"}))
```
---
Order does not count for sets, and it does for lists. In the last line, `1` and `1.0` are equal, so the set keeps only one of them. The text `"1"` is something else.
:::

::: exercise Who is missing?
`invited` is Asha, Ravi, Meera, Om. `came` is Om, Asha, Zoya. Print who was invited and did not come, who came without an invitation, and how many different people that makes in total.
---
```python run
invited = {"Asha", "Ravi", "Meera", "Om"}
came = {"Om", "Asha", "Zoya"}
print(sorted(invited - came))
print(sorted(came - invited))
print(len(invited | came))
```
:::

::: quiz You must check 50,000 orders against a list of 20,000 blocked numbers. What helps most?
- [ ] Sort the orders first
- [x] Turn the blocked numbers into a set once, then use `in`
- [ ] Use a tuple instead of a list
---
Each `in` on the list may need 20,000 comparisons. On the set it needs about one. Make the set **before** the loop, not inside it.
:::

::: recap
- `{"a", "b"}` is a set: no order, no doubles. The empty one is `set()`.
- `set(items)` removes doubles. `sorted(...)` gives you an order again.
- `&` both, `|` either, `-` only in the first, `^` in exactly one.
- `in` on a set takes about the same time at any size.
:::
