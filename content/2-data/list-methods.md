---
title: Make a list grow and shrink
lead: Lists come with their own actions, called methods. Most of them change the list itself and give you nothing back, and that surprises everyone once.
docs: "More on lists | https://docs.python.org/3/tutorial/datastructures.html#more-on-lists; Mutable sequence types | https://docs.python.org/3/builtins/stdtypes.html#mutable-sequence-types"
---
::: strip
```scene alt="Zoya walks to the end of a row of three friends. The tag says append."
ground(204); ['asha','ravi','om'].forEach((n,i)=>person(42+i*58,202,{who:n,look:'l'})); person(262,202,{who:'zoya',look:'l',walk:true,mood:'happy'}); arrow([236,72],[196,72],{c:'b'}); text(250,50,'.append("Zoya")',{mono:true,size:13,anchor:'middle',c:'b'})
```
`append` puts a new member at the **end**.

```scene alt="Dev steps into a gap between Asha and Ravi. Ravi and Om have moved one place to the right."
ground(204); person(42,202,{who:'asha',look:'l'}); person(120,186,{who:'dev',look:'l',mood:'happy',up:0}); arrow([120,186],[120,203],{c:'b'}); person(204,202,{who:'ravi',look:'l',mood:'oh'}); person(270,202,{who:'om',look:'l',mood:'oh'}); text(160,34,'.insert(1, "Dev")',{mono:true,size:14,c:'b'}); arrow([178,56],[250,56],{c:'dim'})
```
`insert` puts one in the middle. Everyone behind moves one place on.

```scene alt="Om, the last one in the row, walks out on the right and says: here I am."
ground(204); person(40,202,{who:'asha',look:'l'}); person(98,202,{who:'dev',look:'l'}); person(156,202,{who:'ravi',look:'l'}); person(236,202,{who:'om',look:'r',walk:true,mood:'happy',say:'Here I am.'}); arrow([262,170],[306,170],{c:'r'}); text(90,46,'.pop()',{mono:true,size:15,c:'r'})
```
`pop` takes the last one out **and hands it to you**.
:::

## In and out

A **method** is a function that belongs to an object. You call it with a dot: the list, a dot, the action.

```python run type
queue = ["Asha", "Ravi"]
queue.append("Om")
queue.insert(1, "Dev")
print(queue)

last = queue.pop()
first = queue.pop(0)
print(first, "and", last, "have left")
print(queue)
```

To add several members at once, use `extend`. With `append`, a list goes in as **one** member:

```python run
a = [1, 2]
a.extend([3, 4])
print(a)

b = [1, 2]
b.append([3, 4])
print(b, len(b))
```

## Find, count, remove

```python run
marks = [7, 9, 7, 4]
print(marks.count(7))
print(marks.index(9))
marks.remove(7)
print(marks)
del marks[0]
print(marks)
marks.clear()
print(marks)
```

`remove` looks for a **value** and takes out only the first one it finds. `del` and `pop` work with a **place**. If the value is not there, `remove` and `index` stop with a `ValueError`, so ask with `in` first.

::: trace A list at work
```python run
trail = ["home"]
trail.append("shop")
trail.append("park")
now = trail.pop()
print(trail, now)
```
@ 1 | A list with one member.
@ 3 | Two `append` calls. It is still the same list, only longer.
@ 4 | `pop` took the last member out of the list and gave it to `now`.
@ 5 | Both are printed.
:::

::: trap The list that became nothing
```python run
queue = ["Asha", "Ravi"]
queue = queue.append("Om")
print(queue)
```
`append` changes the list in place and returns `None`, the object that means "nothing". The `=` then ties the name to that `None`, and the list is lost. Write `queue.append("Om")` alone on its line. The same goes for `extend`, `insert`, `remove`, `reverse`, `sort` and `clear`.
:::

::: predict Remove while walking
```python run
numbers = [2, 4, 6, 7]
for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)
print(numbers)
```
---
The 4 survives. After the 2 is gone, everything moves one place forward, while the loop goes on to place 1. There it finds the 6 and never sees the 4. Do not change a list while you loop over it. Build a new one instead.
:::

::: exercise The to-do list
Start with an empty list `todo`. Add "wash", "cook" and "read". "wash" is done, so take it out. Something urgent comes first: put "call home" at the front. Print the list and how many jobs are left.
---
```python run
todo = []
todo.append("wash")
todo.append("cook")
todo.append("read")
todo.remove("wash")
todo.insert(0, "call home")
print(todo)
print(len(todo), "jobs left")
```
:::

::: quiz What does `x = [3, 1].append(2)` leave in `x`?
- [ ] `[3, 1, 2]`
- [ ] `2`
- [x] `None`
---
The list did grow, but nobody holds on to it. The name got what the method returned, and that is `None`.
:::

::: recap
- `append` adds one at the end, `extend` adds many, `insert` adds at a place.
- `pop` takes out by place and returns it. `remove` takes out by value.
- Methods that change a list return `None`. Never write `items = items.append(x)`.
- Do not add or remove members while you loop over the same list.
:::
