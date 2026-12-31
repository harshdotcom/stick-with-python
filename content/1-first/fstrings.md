---
title: "Text with gaps: f-strings"
lead: Put an f before the quotes, and every pair of curly brackets becomes a gap that Python fills with a value.
docs: "Formatted string literals | https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals; Format specification | https://docs.python.org/3/library/string.html#format-specification-mini-language"
---
::: strip
```scene alt="Meera reads a card with two gaps, name and age, in curly brackets. Two boxes with the values Om and 9 wait beside it."
ground(204); person(52,202,{who:'meera',look:'r',pose:'read',mood:'happy'}); paper(92,92,150,62,'f"Hello {name},\nyou are {age}"',{size:13}); box(262,88,46,28,'"Om"',{mono:true,fill:'y',size:13}); box(262,124,46,28,'9',{mono:true,fill:'y'}); text(284,80,'the values',{size:13,c:'soft'})
```
The card has gaps, written with curly brackets.

```scene alt="Py puts the values Om and 9 into the gaps of the card."
ground(204); const p=person(262,202,{who:'py',look:'l',pose:'give',mood:'happy',say:'Filling in ...'}); held(p,'9',{dx:-4}); paper(42,92,146,62,'Hello Om,\nyou are   ',{size:14}); arrow([206,132],[172,132],{c:'b'})
```
Python looks at each gap, works it out and puts the result there.

```scene alt="Om reads the finished card: Hello Om, you are 9."
ground(204); person(244,202,{who:'om',look:'l',pose:'cheer',mood:'happy',k:1.25}); paper(42,92,146,62,'Hello Om,\nyou are 9',{size:14,fill:'g'})
```
What comes out is an ordinary string.
:::

## Fill the gaps

```python run type
name = "Om"
age = 9
print(f"Hello {name}, you are {age}")
print(f"Next year you will be {age + 1}")
print(f"{name.upper()} has {len(name)} letters")
```

Inside the brackets may stand any expression: a sum, a method, a function call. Without the `f`, Python prints the brackets as they are.

## Say how it should look

After a colon comes the format.

```python run
price = 1234.5
part = 0.256
print(f"{price:.2f}")
print(f"{price:,.2f}")
print(f"{part:.1%}")
print(f"{7:03}")
```

`.2f` means two digits after the point. A comma groups the thousands. `%` turns a part into a percentage. `03` fills up with zeros to three places.

A number alone is a width. `<` pushes to the left, `>` to the right and `^` to the middle. That makes a table:

```python run
print(f"{'drink':<10}{'price':>8}")
print(f"{'chai':<10}{20:>8}")
print(f"{'coffee':<10}{45:>8}")
```

## The best trick for finding mistakes

An `=` before the closing bracket prints the expression **and** its value.

```python run
width = 4
height = 3
print(f"{width * height = }")
```

::: predict How do you print a real curly bracket?
```python run
print(f"{{name}} is a gap")
```
---
Double it. `{{` in an f-string is one ordinary bracket.
:::

::: trap Rounding is only for the eyes
```python run
price = 2.675
print(f"{price:.2f}")
print(price)
```
The number itself did not change. And 2.675 was rounded down, because the stored float is a hair below 2.675. For money, count in paise, as in [numbers](@numbers).
:::

::: exercise A receipt line
With `item = "Samosa"`, `count = 3` and `price = 15`, print `Samosa     x3     45.00`: the name 10 wide, then the count, then the total 10 wide with two decimals.
---
```python run
item = "Samosa"
count = 3
price = 15
print(f"{item:<10} x{count}{count * price:>10.2f}")
```
:::

::: quiz What does `f"{3 + 4}"` give?
- [ ] `"3 + 4"`
- [ ] The number 7
- [x] The text `"7"`
---
The sum is worked out, and the result is put into a string. An f-string always gives text.
:::

::: recap
- `f"..."` fills every `{gap}` with a value.
- After a colon you say how it should look: `:.2f`, `:,`, `:>8`, `:.1%`.
- `{x = }` shows the name and the value, which is perfect for checking.
:::
