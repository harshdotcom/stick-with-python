---
title: True and false
lead: Before a program can decide, it has to ask a question that has only two answers. In Python they are called True and False.
docs: "Comparisons | https://docs.python.org/3/builtins/stdtypes.html#comparisons; Truth value testing | https://docs.python.org/3/builtins/stdtypes.html#truth-value-testing"
---
::: strip
```scene alt="Tara stands at a door with the sign: age at least 18. Om, who is 9, stands before her."
ground(204); door(270,204,{label:'age >= 18',mono:true,size:14}); person(184,202,{who:'tara',look:'l',pose:'stop'}); person(72,202,{who:'om',look:'r',mood:'happy',say:'I am 9.',k:1.15})
```
A comparison is a question at the door: is 9 at least 18?

```scene alt="A card says False in red. Om looks sad."
ground(204); person(84,202,{who:'om',look:'r',mood:'sad',k:1.15}); box(150,96,110,46,'False',{fill:'r',mono:true,size:22}); text(205,82,'9 >= 18',{mono:true,size:16})
```
The answer is an object of its own. It is either `False` ...

```scene alt="Meera, who is 24, gets a green card that says True."
ground(204); person(84,202,{who:'meera',look:'r',mood:'happy',say:'I am 24.'}); box(150,96,110,46,'True',{fill:'g',mono:true,size:22}); text(205,82,'24 >= 18',{mono:true,size:16})
```
... or `True`. There is no third answer.
:::

## Compare

```python run type
age = 24
print(age > 18)
print(age == 24)
print(age != 24)
print(18 <= age < 65)
print("chai" == "Chai")
```

`==` asks whether two things are equal. `!=` asks whether they differ. The fourth line checks both sides at once, as in mathematics.

`True` and `False` are written with a big first letter. Their kind is called **bool**, after the mathematician George Boole.

::: trap One = or two
```python error=SyntaxError
age = 24
answer = (age = 24)
```
One `=` ties a name. Two `==` ask a question. If you write one `=` where a question belongs, Python nearly always notices, and says what you probably meant.
:::

## Join questions

`and` is true when both sides are true. `or` is true when at least one is. `not` turns the answer around.

::: strip
```scene alt="Two doors in a row. Zoya must pass both. The first is open, the second is closed."
ground(204); person(48,202,{who:'zoya',look:'r',walk:true}); door(136,204,{open:true,fill:'g',label:'ticket'}); door(240,204,{fill:'r',label:'adult'}); text(188,40,'and: through both doors',{size:16})
```
`has_ticket and is_adult`: one closed door is enough to stop you.

```scene alt="Two doors side by side. One is open, and Zoya walks to it."
ground(204); person(48,202,{who:'zoya',look:'r',walk:true,mood:'happy'}); door(136,204,{open:true,fill:'g',label:'cash'}); door(240,204,{fill:'r',label:'card'}); text(188,40,'or: one open door will do',{size:16})
```
`has_cash or has_card`: one open door is enough to get in.
:::

```python run
has_ticket = True
is_adult = False
print(has_ticket and is_adult)
print(has_ticket or is_adult)
print(not is_adult)
```

Python stops as soon as the answer is clear. In `a and b`, if `a` is false, it does not even look at `b`. That is useful, because the first question can protect the second:

```python run
people = 0
print(people > 0 and 100 / people > 20)
```

The division by zero never happens.

::: trap "or" does not work as in English
```python run
drink = "milk"
print(drink == "tea" or "coffee")
```
We meant: is it tea or coffee? Python reads `(drink == "tea") or "coffee"`. The left side is false, so the answer is the right side, the text "coffee". Write `drink in ("tea", "coffee")`, which asks whether it is one of the two.
:::

## Everything is a little true

Where Python needs a yes or no, every object can answer. Empty things and zero count as false. Everything else counts as true.

```python run
print(bool(0), bool(42))
print(bool(""), bool("no"))
print(bool([]), bool([0]))
print(bool(None))
```

The text `"no"` is true, because it is not empty. Python does not read its meaning. `[]` is an empty [list](@lists), and `[0]` is a list with one thing in it. `None` is Python's word for "nothing here".

::: exercise Free delivery
Delivery is free from 500 rupees, or for members. It is never free on Sundays. With `total = 320`, `member = True` and `sunday = False`, print whether it is free.
---
```python run
total = 320
member = True
sunday = False
print((total >= 500 or member) and not sunday)
```
The round brackets matter. Without them, `and` would be joined first, and a total of 900 would be free on Sundays too.
:::

::: quiz What is `not (3 > 2)`?
- [x] `False`
- [ ] `True`
- [ ] An error
---
`3 > 2` is `True`, and `not` turns it around.
:::

::: recap
- `== != < <= > >=` ask questions, and `True` or `False` is the answer.
- `and` needs both, `or` needs one, `not` turns around.
- Python stops looking as soon as the answer is clear.
- Zero, empty things and `None` count as false. All others count as true.
:::
