---
title: "Any number of arguments"
lead: One star packs many values into a tuple. Two stars pack named values into a dictionary. In a call, the same signs unpack them again.
docs: "Arbitrary argument lists | https://docs.python.org/3/tutorial/controlflow.html#arbitrary-argument-lists; Unpacking argument lists | https://docs.python.org/3/tutorial/controlflow.html#unpacking-argument-lists"
---
::: strip
```scene alt="Three friends each bring a number. All of them drop into one open crate called prices."
ground(204); ['asha','ravi','om'].forEach((n,i)=>{const p=person(26+i*62,202,{who:n,look:'r',pose:'give',mood:'happy',k:.84}); held(p,['40','25','10'][i],{size:13,dx:2})}); crate(212,146,94,54,'(40, 25, 10)',{mono:true,size:12,fill:'y'}); text(259,126,'*prices',{mono:true,size:16})
```
In a `def`, one star collects all the values into one tuple, however many come.

```scene alt="Two labelled boxes, city Pune and age 24, go into a cabinet with labels."
ground(204); const p=person(56,202,{who:'meera',look:'r',pose:'give',mood:'happy',say:'city="Pune",\nage=24',smono:true,ssize:13}); arrow([106,136],[172,136]); cabinet(180,104,['"city": "Pune"','"age": 24'],{w:128,rh:32,size:13}); text(244,92,'**facts',{mono:true,size:16})
```
Two stars collect the named values into a dictionary, with the names as labels.

```scene alt="Kabir opens a box with 3 and 4 and the two values fly to two separate slots."
ground(204); person(48,202,{who:'kabir',look:'r',pose:'point',mood:'happy',say:'move(*point)',smono:true}); cells(106,126,['3','4'],{cw:30,fill:'y'}); cabinet(222,100,['x = 3','y = 4'],{w:76,rh:36,size:14}); arrow([170,134],[216,118]); arrow([170,146],[216,154]); text(136,176,'point',{mono:true,size:14})
```
In a call the star works the other way: it takes a collection apart.
:::

## Pack: when you do not know how many

`print` takes one value or twenty. Your own functions can do that too.

```python run type
def total(*prices):
    print(prices)
    return sum(prices)

print(total(40, 25, 10))
print(total())
```

Inside the function, `prices` is an ordinary tuple. With no arguments it is an empty one, not an error.

The name after the star is free. Programmers write `*args` when they have no better word. A better word is better.

Two stars do the same for named arguments, and give you a dictionary.

```python run
def profile(name, **facts):
    print(name)
    for key, value in facts.items():
        print(f"  {key}: {value}")

profile("Meera", city="Pune", age=24)
```

::: trace One of each
```python run
def show(first, *rest, **named):
    print(first, rest, named)

show(1, 2, 3, size="M")
```
@ ?2 | `first` takes the first value. `rest` packs what is left. `named` packs everything that came with a name.
@ 2 | The three names hold an int, a tuple and a dict.
:::

## Unpack: when you already have them

You have a tuple, and the function wants separate values. Put the star in the **call**.

```python run
def distance(x, y):
    return (x ** 2 + y ** 2) ** 0.5

point = (3, 4)
print(distance(*point))

options = {"sep": " | ", "end": " END\n"}
print("tea", "milk", "sugar", **options)
```

`distance(*point)` means `distance(3, 4)`. And `**options` turns each label into a named argument, as if you had written `sep=" | ", end=" END\n"`.

::: trap Forget the star
```python error=TypeError
def distance(x, y):
    return (x ** 2 + y ** 2) ** 0.5

point = (3, 4)
print(distance(point))
```
Without the star, the whole tuple goes into the first slot. Nothing is left for `y`.
:::

## Pass everything on

Pack and unpack together, and you can write a function that hands its arguments to another one without knowing what they are. A function can itself be an argument: here `func` is `max`, then `sorted`. More on that in [functions are values](@function-values).

```python run
def noisy(func, *args, **kwargs):
    print("calling", func.__name__, "with", args, kwargs)
    return func(*args, **kwargs)

print(noisy(max, 3, 9, 4))
print(noisy(sorted, [3, 9, 4], reverse=True))
```

This small pattern is the heart of [decorators](@decorators), a few lessons from here.

::: predict What is `letters` here?
```python run
def spell(*letters):
    return len(letters)

print(spell("tea"))
print(spell(*"tea"))
```
---
Without a star you hand over one text, so the tuple has one item. With the star, the text is taken apart into its letters first, and three arguments arrive.
:::

::: exercise The average
Write `average(*numbers)` that returns the average, and 0 when no numbers are given. Then use it on the list `marks = [70, 85, 91]`.
---
```python run
def average(*numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

marks = [70, 85, 91]
print(average(*marks))
print(average())
```
An empty tuple counts as false, so `not numbers` catches the call with no arguments.
:::

::: quiz In `def log(message, *tags, **details)`, what does `log("saved", "disk", size=3)` put into `tags`?
- [ ] `["disk"]`
- [x] `("disk",)`
- [ ] `{"size": 3}`
---
One star always packs a tuple. A tuple with one item is written with a comma. `size=3` came with a name, so it lands in `details`.
:::

::: recap
- `*name` in a `def` packs extra values into a tuple.
- `**name` in a `def` packs extra named values into a dict.
- `f(*items)` and `f(**options)` in a call unpack them.
- `def wrapper(*args, **kwargs)` can pass on any call.
:::
