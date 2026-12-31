---
title: Unpacking
lead: One line can hand out the members of a row to several names at once. It is how Python swaps, splits and returns more than one thing.
docs: "Assignment statements | https://docs.python.org/3/reference/simple_stmts.html#assignment-statements; Unpacking argument lists | https://docs.python.org/3/tutorial/controlflow.html#unpacking-argument-lists"
---
::: strip
```scene alt="Asha hands out two parcels, one to Ravi and one to Om, who stand in a row."
ground(196); person(52,194,{who:'asha',pose:'give',look:'r',mood:'happy'}); box(94,112,34,30,'4',{mono:true,fill:'y',size:16}); box(134,112,34,30,'7',{mono:true,fill:'y',size:16}); person(212,194,{who:'ravi',look:'l',pose:'give',tag:'x'}); person(282,194,{who:'om',look:'l',pose:'give',tag:'y'})
```
`x, y = (4, 7)`: the first value goes to the first name, the second to the second.

```scene alt="Three parcels but only two friends. Ravi and Om each hold one, and the third is left on the floor."
ground(196); person(60,194,{who:'ravi',look:'r',pose:'hold',tag:'x'}); box(78,118,28,26,'4',{mono:true,fill:'y'}); person(148,194,{who:'om',look:'r',pose:'hold',tag:'y'}); box(160,132,28,26,'7',{mono:true,fill:'y'}); box(230,168,30,27,'9',{mono:true,fill:'r'}); spark(245,146,12); text(245,110,'whose is this?',{size:14.5})
```
The numbers must match. One value too many is an error.

```scene alt="Zoya holds a big basket marked star rest and catches all the remaining parcels."
ground(196); person(52,194,{who:'ravi',look:'r',pose:'hold',tag:'first'}); box(70,118,28,26,'4',{mono:true,fill:'y'}); const z=person(180,194,{who:'zoya',look:'r',pose:'hold',mood:'happy',tag:'*rest'}); crate(204,122,100,34,'7 9 2',{mono:true,fill:'y'})
```
A name with a `*` takes **all the rest**, as a list.
:::

## One line, several names

```python run type
point = (4, 7)
x, y = point
print(x)
print(y)

name, age, city = ["Asha", 24, "Pune"]
print(f"{name} is {age} and lives in {city}")
```

Any row will do on the right: a tuple, a list, even text. This is why functions that return a tuple are so pleasant to use:

```python run
def lowest_and_highest(numbers):
    return min(numbers), max(numbers)

low, high = lowest_and_highest([31, 28, 36, 30])
print(low, high)
```

## The one-line swap

::: trace Swap without a helper
```python run
left = "salt"
right = "sugar"
left, right = right, left
print(left, right)
```
@ 2 | Two names, two objects.
@ 3 | The right side came first: Python looked up both objects and put them side by side. Then it tied both names, from left to right.
@ 4 | Swapped, with no third name.
:::

Everything on the right of `=` is worked out **before** any name on the left moves. That is the whole secret.

::: predict Three in a circle
```python run
a, b, c = 1, 2, 3
a, b, c = b, c, a
print(a, b, c)
```
---
The right side reads 2, 3, 1 with the old values, and then the names are tied in order.
:::

## The star takes the rest

```python run
first, *others = ["Asha", "Ravi", "Meera", "Om"]
print(first)
print(others)

head, *middle, last = [1, 2, 3, 4, 5]
print(middle)

*path, file = "home/asha/notes.txt".split("/")
print(path, file)
```

There may be one star on the left side, and it always makes a list, even an empty one. For values you do not need, the usual name is `_`: `name, _, city = person`.

A star also works the other way round, where it opens a row into a bigger one:

```python run
morning = ["tea", "bread"]
evening = ["rice", "dal"]
print([*morning, "fruit", *evening])
print(*morning)
```

`print(*morning)` hands `print` two separate texts instead of one list.

::: trap Too many, too few
```python error=ValueError
name, age = ("Asha", 24, "Pune")
```
"Too many values to unpack" means the right side holds more than you gave names. The opposite message says "not enough values to unpack". Count both sides, or add a star.
:::

## Unpacking in a loop

When each member of a list is itself a small row, the loop can open it on the way:

```python run
guests = [("Asha", 24), ("Ravi", 31), ("Om", 9)]
for name, age in guests:
    print(f"{name}: {age}")
```

::: exercise First, last, and how many between
Write `ends(row)`, which returns the first member, the last member and how many stand between them. Test it with `[5, 8, 1, 9]`.
---
```python run
def ends(row):
    first, *middle, last = row
    return first, last, len(middle)

a, b, between = ends([5, 8, 1, 9])
print(a, b, between)
```
:::

::: quiz What is `rest` after `a, b, *rest = "xy"`?
- [x] `[]`
- [ ] `None`
- [ ] It is an error
---
`a` takes "x", `b` takes "y", and nothing is left. The star is happy with an empty list.
:::

::: recap
- `x, y = pair` ties several names at once. The counts must match.
- The right side is worked out first, so `a, b = b, a` swaps.
- `first, *rest = row` puts the remainder in a list.
- `for name, age in pairs` opens each pair on the way.
:::
