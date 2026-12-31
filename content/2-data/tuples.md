---
title: Tuples
lead: "A tuple is a row that is fixed once it is made. Use it for things that belong together: a point, a date, a name with an age."
docs: "Tuples and sequences | https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences; tuple | https://docs.python.org/3/builtins/stdtypes.html#tuples"
---
::: strip
```scene alt="Asha holds a parcel tied with a ribbon. On it stand the three parts 12, 8 and 2027."
ground(204); const a=person(70,202,{who:'asha',pose:'hold',look:'r',mood:'happy'}); const c=cells(120,118,['12','8','2027'],{cw:54,h:36,fill:'y'}); line(174,118,174,154,{c:'r',sw:5}); line(228,118,228,154,{c:'r',sw:5}); path('M174 116C160 96 150 112 174 116C198 112 188 96 174 116',{c:'r',sw:2.4}); path('M228 116C214 96 204 112 228 116C252 112 242 96 228 116',{c:'r',sw:2.4}); text(201,184,'one date, three parts',{size:15})
```
Three values that make sense only **together**. Tie them up in a tuple.

```scene alt="Ravi pulls at the parcel to swap a part. It does not open, and he is annoyed."
ground(204); const r=person(70,202,{who:'ravi',pose:'pull',look:'r',mood:'angry',say:'Come out!'}); cells(114,118,['12','8','2027'],{cw:54,h:36,fill:'y'}); line(168,118,168,154,{c:'r',sw:5}); line(222,118,222,154,{c:'r',sw:5}); lock(276,112,.9)
```
Its places cannot be changed. No adding, no removing, no swapping.

```scene alt="Tara files the parcel in a drawer that has the date as its label."
ground(204); person(62,202,{who:'tara',pose:'point',look:'r',mood:'happy'}); cabinet(128,104,[['(12, 8)','y'],'(13, 8)','(14, 8)'],{w:112,rh:32,size:15}); text(184,86,'safe as a label',{size:15})
```
Because it is fixed, others can rely on it.
:::

## The comma makes the tuple

```python run type
point = (4, 7)
print(point[0], point[1])
print(len(point), 7 in point)

person = "Asha", 24, "Pune"
print(person)
```

Look at `person`: there are no brackets, and it is still a tuple. The **comma** makes it. The brackets keep it readable and are sometimes needed.

Reading works as with lists: index, slice, `len`, `in`, `for`. Only the changing is missing.

::: trap The tuple with one member
```python run
a = (5)
b = (5,)
print(type(a), type(b))
print(("Asha") == "Asha")
```
`(5)` is the number 5 in brackets, as in arithmetic. A tuple of one needs its comma: `(5,)`. The empty tuple is `()`.
:::

```python error=TypeError
point = (4, 7)
point[0] = 5
```

The name `point` is still free. `point = (5, 7)` works, because it ties the name to a **new** tuple.

## List or tuple?

| | List | Tuple |
| --- | --- | --- |
| Holds | many of the same kind | a few parts of one thing |
| Length | grows and shrinks | fixed |
| The place means | the order | which part it is |
| Example | all guests | one guest: name, age, city |

A function that returns two results returns a tuple:

```python run
def lowest_and_highest(numbers):
    return min(numbers), max(numbers)

print(lowest_and_highest([31, 28, 36, 30]))
```

::: trace Fixed outside, soft inside
```python run
card = ("Om", [7, 9])
marks = card[1]
marks.append(10)
print(card)
```
@ 1 | The tuple holds a text and a list.
@ 2 | `marks` is a second name for the inner list.
@ 3 | The list grows. The tuple still holds the very same list, so the tuple itself did not change.
@ 4 | But what you see has changed.
:::

"Cannot be changed" means that a tuple always holds the same **objects**. If one of them is a list, that list can still change. A tuple is fixed all the way down only if its members are.

::: predict Can a tuple grow?
```python run
a = (1, 2)
b = a
a += (3,)
print(a, b)
```
---
`a += (3,)` made a new tuple and tied `a` to it. `b` still holds the old one. With lists, `+=` would have changed the shared list, and `b` would show the 3 as well.
:::

::: exercise Minutes and seconds
Write `split_time(seconds)`, which returns a tuple with whole minutes and the rest in seconds. Test it with 200.
---
```python run
def split_time(seconds):
    return seconds // 60, seconds % 60

print(split_time(200))
```
Python has this pair ready-made: `divmod(200, 60)`.
:::

::: quiz Which of these is a tuple with one member?
- [ ] `("tea")`
- [ ] `["tea"]`
- [x] `("tea",)`
---
The comma decides. Without it, the brackets do nothing.
:::

::: recap
- A tuple is a row that never changes: `(4, 7)`.
- The comma makes it. One member: `(5,)`.
- Use tuples for the parts of one thing, lists for many things of one kind.
- A list inside a tuple can still change.
:::
