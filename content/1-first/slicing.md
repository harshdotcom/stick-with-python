---
title: Slicing
lead: Every character has a place number. With two numbers you cut out a piece, and the numbers mark the gaps, not the characters.
docs: "Text: indexing and slicing | https://docs.python.org/3/tutorial/introduction.html#text; Common sequence operations | https://docs.python.org/3/builtins/stdtypes.html#common-sequence-operations"
---
::: strip
```scene alt="The word PYTHON in six cells with numbers 0 to 5 below. Om points at the cell with number 0."
const c=cells(82,84,[['P','y'],'Y','T','H','O','N'],{cw:36,h:36,size:19,idx:true}); ground(204); person(34,202,{who:'om',look:'r',pose:'point',mood:'happy',k:1.15}); text(190,44,'word[0]',{mono:true,size:17}); text(190,64,'gives "P"',{size:15,c:'soft'})
```
The first place is number **0**. One number takes one character.

```scene alt="The word PYTHON in six cells, with the gaps numbered 0 to 6. Two red lines cut at gap 1 and gap 4. The piece Y, T, H is marked."
cells(52,96,['P',['Y','y'],['T','y'],['H','y'],'O','N'],{cw:36,h:36,size:19}); [0,1,2,3,4,5,6].forEach(i=>text(52+i*36,152,String(i),{mono:true,size:13,c:i==1||i==4?'r':'dim'})); line(88,82,88,142,{c:'r',dash:true}); line(196,82,196,142,{c:'r',dash:true}); text(160,44,'word[1:4]',{mono:true,size:17}); text(160,64,'gives "YTH"',{size:15,c:'soft'}); text(160,184,'cut at gap 1, cut at gap 4',{size:15})
```
Two numbers cut at the **gaps**. `[1:4]` takes three characters, 4 minus 1.

```scene alt="Tara stands at the end of the word and counts backwards, minus 1 is the last letter."
const c=cells(28,84,['P','Y','T','H','O',['N','y']],{cw:36,h:36,size:19,idx:'neg'}); ground(204); person(284,202,{who:'tara',look:'l',pose:'point',mood:'happy'}); text(136,44,'word[-1]',{mono:true,size:17}); text(136,64,'gives "N"',{size:15,c:'soft'})
```
Negative numbers count from the end.
:::

## One character

```python run type
word = "PYTHON"
print(word[0])
print(word[1])
print(word[-1])
```

::: trap The last place is one less than the length
```python error=IndexError
word = "PYTHON"
print(word[6])
```
Six characters have the places 0 to 5. There is no place 6. Say `word[-1]` when you want the last one, and you never have to count.
:::

## A piece

`word[start:stop]` goes from `start` up to `stop`, and `stop` itself is **not** taken.

```python run
word = "PYTHON"
print(word[1:4])
print(word[:2])
print(word[2:])
print(word[-3:])
```

Leave out the first number and the piece starts at the beginning. Leave out the second and it goes to the end.

That "stop is not taken" has two pleasant results. The length of a piece is `stop - start`, as long as both places lie inside the word. And `word[:2] + word[2:]` is the whole word again, with nothing missing and nothing twice.

::: predict A piece that goes too far. Error or not?
```python run
word = "PYTHON"
print(word[4:100])
```
---
No error. A single place must exist, but a slice takes what is there: "ON".
:::

## Every second one

A third number is the step.

```python run
word = "PYTHON"
print(word[::2])
print(word[::-1])
```

A step of -1 walks backwards, so `[::-1]` turns the text around.

::: exercise Is it the same backwards?
Print `True` if a word reads the same from both sides, like "level".
---
```python run
word = "level"
print(word == word[::-1])
```
`==` asks "are these equal?" and answers `True` or `False`. A word that reads the same both ways is called a palindrome.
:::

::: exercise Hide a card number
From `card = "4000123412341234"`, print stars and only the last four digits.
---
```python run
card = "4000123412341234"
print("*" * 12 + card[-4:])
```
:::

::: quiz What is `"banana"[2:4]`?
- [ ] `"ana"`
- [ ] `"an"`
- [x] `"na"`
---
Place 2 is "n", place 3 is "a", and place 4 is not taken any more.
:::

::: recap
- Places start at 0, and -1 is the last one.
- `[start:stop]` takes `start` and leaves out `stop`.
- A missing number means "from the beginning" or "to the end".
- `[::-1]` turns it around. All of this works for lists too.
:::
