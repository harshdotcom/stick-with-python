---
title: Arguments, by place and by name
lead: A function has labelled slots. You can fill them in order, or say which slot you mean. Good functions make the second way easy.
docs: "More on defining functions | https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions; Function definitions | https://docs.python.org/3/reference/compound_stmts.html#function-definitions"
---
::: strip
```scene alt="Zoya hands over two boxes, tea and 2, and they land in the slots drink and cups in the same order."
ground(204); const a=person(52,202,{who:'zoya',pose:'give',look:'r',mood:'happy',say:'"tea", 2',smono:true}); held(a,'tea',{dx:6,dy:-8}); held(a,'2',{dx:6,dy:18}); cabinet(186,96,['drink = "tea"','cups  = 2'],{w:122,rh:32,size:13}); text(247,86,'order(drink, cups)',{size:12.5,mono:true}); arrow([116,134],[178,112]); arrow([116,140],[178,144])
```
By place: the first value goes into the first slot, the second into the second.

```scene alt="Zoya says cups equals 2, drink equals tea. The boxes cross over and still land in the right slots."
ground(204); const a=person(52,202,{who:'zoya',pose:'give',look:'r',mood:'happy',say:'cups=2,\ndrink="tea"',smono:true,ssize:13}); cabinet(186,96,['drink = "tea"','cups  = 2'],{w:122,rh:32,size:13}); text(247,86,'order(drink, cups)',{size:12.5,mono:true}); arrow([104,150],[178,112],{c:'b'}); arrow([104,126],[178,144],{c:'b'})
```
By name: say which slot you mean, and the order no longer matters.

```scene alt="Zoya says only coffee. The slot cups is already filled with 1, its default."
ground(204); const a=person(52,202,{who:'zoya',pose:'give',look:'r',mood:'calm',say:'"coffee"',smono:true}); cabinet(172,96,['drink = "coffee"',['cups  = 1','y']],{w:140,rh:32,size:13}); arrow([100,134],[166,112]); text(242,178,'already filled in',{size:14})
```
A default is a slot that is filled in before you arrive.
:::

## Three ways to fill a slot

The names in the `def` line are **parameters**: the slots. The values you hand over in a call are **arguments**.

```python run type
def order(drink, cups=1, sugar=True):
    print(f"{cups} x {drink}, sugar: {sugar}")

order("tea", 2)
order("tea", sugar=False)
order(cups=3, drink="coffee")
```

- `order("tea", 2)` fills by place.
- `order("tea", sugar=False)` fills the first by place and one by name. `cups` keeps its default.
- `order(cups=3, drink="coffee")` names everything, so the order is free.

In a call, the arguments by place come first, then the ones by name. In a `def` line, parameters with a default come after those without.

::: predict Which rule does this break?
```python error=TypeError
def order(drink, cups=1):
    print(cups, drink)

order("tea", drink="coffee")
```
---
"tea" goes into the first slot by place, and that slot is `drink`. Then `drink="coffee"` tries to fill it again. One slot, one value.
:::

## Force the clear way

What does `resize(photo, 800, 600, True)` mean? Nobody knows without looking it up. A lone `*` in the parameter list says: everything after me must be named.

```python run
def resize(photo, *, width, height, keep_shape=False):
    print(photo, width, height, keep_shape)

resize("cat.png", width=800, height=600, keep_shape=True)
```

```python error=TypeError
def resize(photo, *, width, height, keep_shape=False):
    print(photo, width, height, keep_shape)

resize("cat.png", 800, 600)
```

Use `*` in front of switches and numbers that are easy to mix up.

The opposite sign is `/`. Everything before it can only be given by place. You see it in many built-in functions, because there the name of the slot means nothing.

```python error=TypeError
def double(n, /):
    return n * 2

print(double(4))
print(double(n=4))
```

::: idea One line to remember
`def f(place_only, /, either, *, name_only)`. Most of your functions need neither sign. Reach for `*` when a call would be hard to read.
:::

## Say what it does

A text as the first line inside a function is its **docstring**. Editors show it, and `help()` prints it.

```python run
def area(width, height):
    """Return the area of a rectangle, in the square of the unit given."""
    return width * height

print(area(3, 4))
print(area.__doc__)
```

Start with a verb and write what it returns or does. How it does it belongs in the code.

::: trap A default is not a type
```python error=TypeError
def total(price, count=1):
    return price * count

print(total("40", 2.5))
```
The default `1` does not promise that `count` is a whole number, or that `price` is a number at all. Python hands over whatever you give. If the wrong kind comes in, the error appears later, where the value is used.
:::

::: exercise A greeting with options
Write `greet(name, greeting="Hello", *, loud=False)`. It returns "Hello, Asha". With `loud=True` it returns the same in capital letters.
---
```python run
def greet(name, greeting="Hello", *, loud=False):
    """Return a greeting for name."""
    line = f"{greeting}, {name}"
    if loud:
        return line.upper()
    return line

print(greet("Asha"))
print(greet("Ravi", "Good morning"))
print(greet("Om", loud=True))
```
:::

::: quiz `def book(seat, *, window=False)`. Which call works?
- [ ] `book("12A", True)`
- [ ] `book(window=True)`
- [x] `book("12A", window=True)`
---
`window` stands after the `*`, so it must be named. And `seat` has no default, so it cannot be left out.
:::

::: recap
- Arguments fill parameters by place or by name.
- A default fills the slot when the caller leaves it out.
- After a lone `*`, arguments must be named. Before a `/`, they cannot be.
- A docstring says what the function does, and `help()` shows it.
:::
