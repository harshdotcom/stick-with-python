---
title: Names and objects
lead: "A name is a tag on a string, and the string is tied to an object. The = sign does the tying. That one picture explains most of Python."
docs: "Assignment statements | https://docs.python.org/3/reference/simple_stmts.html#assignment-statements; Naming and binding | https://docs.python.org/3/reference/executionmodel.html#naming-and-binding"
---
::: strip
```scene alt="Meera holds a string that is tied to a box with the number 5. Her tag says price."
ground(196); const m=person(80,194,{who:'meera',pose:'pull',look:'r',mood:'happy',tag:'price'}); const b=box(196,96,56,44,'5',{mono:true,size:22}); string(m.hr,b.l,{sag:14})
```
`price = 5` makes the object 5 and ties the name `price` to it.

```scene alt="The string is now tied to a box with 8. The box with 5 is no longer held."
ground(196); const m=person(80,194,{who:'meera',pose:'pull',look:'r',tag:'price'}); box(214,48,48,36,'5',{mono:true,size:18,dash:true,tc:'dim'}); const b=box(196,112,56,44,'8',{mono:true,size:22,fill:'g'}); string(m.hr,b.l,{sag:12})
```
`price = 8` ties the string to another object. The 5 did not change. It was let go.

```scene alt="Meera and Kabir both hold strings tied to the same box with 8."
ground(196); const m=person(58,194,{who:'meera',pose:'pull',look:'r',mood:'happy',tag:'price'}); const k=person(262,194,{who:'kabir',pose:'pull',look:'l',mood:'happy',tag:'cost'}); const b=box(132,72,56,44,'8',{mono:true,size:22}); string(m.hr,[134,114]); string(k.hr,[186,114])
```
`cost = price` adds a second name to the **same** object.
:::

## Give something a name

```python run type
price = 5
print(price)
price = 8
print(price)
```

Read `price = 5` from right to left: make the object `5`, then tie the name `price` to it. In mathematics, `=` states a fact. In Python it is an **action**.

That is why this line makes sense in Python, although it would be nonsense in a school book:

```python run
score = 10
score = score + 5
print(score)
```

The right side goes first: take the object behind `score`, add 5, and get a new object, 15. Then tie `score` to that. There is a short form for it: `score += 5`.

::: trace Watch the strings move
```python run
a = 7
b = a
a = 9
print(a, b)
```
@ 1 | `a` is tied to 7.
@ 2 | `b` is tied to whatever `a` is tied to: the same 7.
@ 3 | `a` lets go and is tied to 9. Nobody touched `b`.
@ 4 | So this prints 9 and 7.
:::

::: predict What does this print?
```python run
first = "tea"
second = first
first = "coffee"
print(second)
```
---
`tea`. The name `second` was tied to the text itself, not to the name `first`. Names never point to names, only to objects.
:::

## Good names

A name may hold letters, digits and `_`, and may not start with a digit. Python programmers write words in small letters with `_` between them: `total_price`, not `TotalPrice` or `tp`.

```python error=SyntaxError
2nd_place = "Ravi"
```

::: trap A name must be tied before you use it
```python error=NameError
print(total)
total = 100
```
Python reads from the top. In line 1 there is no string with the tag `total` yet, so there is nothing to follow.
:::

::: exercise Swap them
`left` holds "salt" and `right` holds "sugar". Swap them, so that each name holds what the other held. Use a third name.
---
```python run
left = "salt"
right = "sugar"
keep = left
left = right
right = keep
print(left, right)
```
Without `keep`, the "salt" would have no string left after `left = right`. Python also has a one-line swap, `left, right = right, left`. You will see why it works in [unpacking](@unpacking).
:::

::: quiz After `x = 3` and `y = x`, how many objects are the two names tied to?
- [x] One object, with two names
- [ ] Two objects, one for each name
- [ ] None, names store the number themselves
---
`y = x` never copies. It ties one more string to the object that is already there. With numbers you will hardly notice. With lists it becomes the most important fact of [a whole lesson](@aliasing).
:::

::: recap
- `name = value` makes or finds an object and ties a name to it.
- Assigning again moves the string. The old object is not changed.
- `b = a` gives the same object a second name, without a copy.
- Use small letters and `_` in names, and say what the thing is.
:::
