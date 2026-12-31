---
title: Text
lead: Text is a row of characters between quotes. Programmers call it a string. You can join it, measure it and ask it to make a changed copy of itself.
docs: "Text | https://docs.python.org/3/tutorial/introduction.html#text; String methods | https://docs.python.org/3/builtins/stdtypes.html#string-methods"
---
::: strip
```scene alt="Four friends stand side by side. Each holds one letter. Together they spell CHAI."
ground(204); ['asha','ravi','meera','om'].forEach((n,i)=>{const p=person(46+i*76,202,{who:n,mood:'happy',k:i==3?1.28:1,hl:[34+i*76,132,1],hr:[58+i*76,132,-1]}); box(31+i*76,118,30,30,'CHAI'[i],{fill:'y',mono:true,size:19})}); text(160,40,'"CHAI"',{mono:true,size:19})
```
A string is a row of characters. The quotes only show where it starts and ends.

```scene alt="Asha asks a string to shout. A new string, CHAI in capitals, comes out. The old one stays."
ground(204); person(48,202,{who:'asha',look:'r',pose:'point',say:'chai, .upper()!',ssize:13}); box(104,112,62,32,'"chai"',{mono:true}); arrow([172,128],[214,128]); box(222,112,62,32,'"CHAI"',{mono:true,fill:'g'}); text(135,166,'still here',{size:14,c:'soft'}); text(253,166,'a new one',{size:14,c:'soft'})
```
Ask for a change, and you get a **new** string. The old one is never altered.

```scene alt="Ravi tries to write on the string with a brush. Py stops him."
ground(204); const r=person(74,202,{who:'ravi',look:'r',pose:'point',mood:'worried'}); box(124,112,62,32,'"chai"',{mono:true}); line(114,120,130,108,{sw:3}); person(250,202,{who:'py',look:'l',pose:'stop',mood:'angry',say:'Make a new\none instead.'}); cross(155,166)
```
You cannot paint over a letter. Strings are **immutable**: they do not change.
:::

## Join, repeat, measure

```python run type
first = "masala"
second = 'chai'
drink = first + " " + second
print(drink)
print(len(drink))
print("ha" * 3)
```

In code, the word string means text. It has nothing to do with the string in the pictures that ties a name to an object.

Single or double quotes, both are fine. `+` joins two strings, `*` repeats one, and `len` counts the characters, spaces included.

Choose the quotes that do not appear in the text: `"It's hot"`. For text over several lines, use three quotes.

```python run
print("It's hot")
print("""Menu:
  chai
  coffee""")
```

A backslash starts a special character: `\n` is a new line, `\t` a tab, and `\\` a real backslash.

## Ask it to do something

A string has its own actions. They are called **methods**, and you call them with a dot after the string.

```python run
name = "  asha Rao "
print(name.strip())
print(name.strip().title())
print("milk,tea,sugar".split(","))
print("tea" in "steamed")
print("chai chai".replace("chai", "tea"))
```

`strip` cuts spaces off the ends. `split` cuts at a mark and gives a [list](@lists), several values in a row. `in` asks whether one text stands inside another: "s-**tea**-med" does hold "tea".

::: predict Does this print the big letters?
```python run
city = "pune"
city.upper()
print(city)
```
---
No. `city.upper()` made a new string, and nobody tied a name to it, so it was lost at once. Write `city = city.upper()`.
:::

::: trap Text and numbers do not add
```python error=TypeError
age = 30
print("Age: " + age)
```
`"Age: "` is text and `30` is a number. Python does not guess which of the two you want. Either write `print("Age:", age)`, or use an [f-string](@fstrings).
:::

::: trap You cannot change one letter
```python error=TypeError
word = "tea"
word[0] = "s"
```
Build a new string: `word = "s" + "ea"`, or `word.replace("t", "s")`.
:::

::: exercise Clean a name
`raw = "   mEERA iyer  "`. Print it as `Meera Iyer`, and then print how many characters the clean version has.
---
```python run
raw = "   mEERA iyer  "
clean = raw.strip().title()
print(clean)
print(len(clean))
```
Methods can stand in a chain. Each one works on the result of the one before.
:::

::: quiz What is `len("a b")`?
- [ ] 2
- [x] 3
- [ ] 1
---
A space is a character like any other.
:::

::: recap
- A string is a row of characters between quotes.
- `+` joins, `*` repeats, `len` counts, `in` searches.
- Methods such as `strip`, `title`, `split` and `replace` give a new string.
- A string never changes. Keep the new one by giving it a name.
:::
