---
title: Ask the user
lead: "input() stops the program and waits for someone to type. What comes back is always text, even when it looks like a number."
docs: "input() | https://docs.python.org/3/builtins/functions.html#input; int() | https://docs.python.org/3/builtins/functions.html#int"
---
::: strip
```scene alt="Py asks Zoya how old she is, and waits."
ground(204); person(76,202,{who:'py',look:'r',pose:'point',say:'How old are you?'}); person(236,202,{who:'zoya',look:'l',mood:'think',pose:'think'}); clock(160,150,15)
```
`input()` asks and then **waits**. The program stands still.

```scene alt="Zoya says 24. Py holds a small card with the characters 2 and 4 in quotes: text, not a number."
ground(204); const p=person(76,202,{who:'py',look:'r',pose:'give'}); held(p,'"24"',{fill:'w',dx:12,w:46}); person(236,202,{who:'zoya',look:'l',mood:'happy',say:'24'}); text(168,158,'text,\nnot a number',{size:13.5,c:'r'})
```
What arrives is **text**: the character 2 and the character 4.

```scene alt="The text 24 goes into a machine called int, and the number 24 comes out."
ground(204); box(16,112,48,32,'"24"',{mono:true}); arrow([68,128],[88,128]); machine(110,98,76,60,'int()',{size:17}); arrow([204,128],[224,128]); box(232,112,48,32,'24',{mono:true,fill:'g'}); text(256,166,'a number',{size:14,c:'soft'}); text(40,166,'text',{size:14,c:'soft'})
```
`int()` makes a number out of it. Now you can calculate.
:::

## Ask

```python run type stdin="Zoya\n24"
name = input("What is your name? ")
age = int(input("How old are you? "))
print()
print(f"Hello {name}. In ten years you will be {age + 10}.")
```

Read the second line from the inside to the outside. `input` asks and gives text. `int` makes a whole number of it. Then the number gets the name `age`.

You will use these three converters every day:

```python run
print(int("42") + 1)
print(float("3.5") * 2)
print(str(42) + "!")
print(int(3.99))
```

`int` cuts off what stands after the point. It does not round.

::: predict Someone types 5 and 7. What does it print?
```python run stdin="5\n7"
a = input()
b = input()
print(a + b)
```
---
`57`. Both are text, and `+` joins text. No error, no warning, only a wrong answer. If a sum looks like two numbers stuck together, you forgot `int`.
:::

::: trap Not every text is a number
```python error=ValueError
age = int("twenty")
```
`int` can read `"20"` and even `" 20 "`, but not words. People will type words. In [exceptions](@exceptions) you will learn to catch this and ask again.
:::

::: exercise Split the bill
Ask for the total in rupees and for the number of people. Print what each one pays, with two digits after the point.
---
```python run stdin="1250\n4"
total = float(input("Total: "))
people = int(input("How many people? "))
print()
print(f"Each one pays {total / people:.2f}")
```
Money may have a part after the point, so `float`. People come only in whole numbers, so `int`.
:::

::: quiz What kind of object does `input()` always give back?
- [x] A string
- [ ] A number if a number was typed
- [ ] Whatever fits best
---
Python never guesses here. `"007"` might be a number, a room or a film. You decide.
:::

::: recap
- `input("question ")` waits and gives back text.
- `int()`, `float()` and `str()` turn one kind of object into another.
- `"5" + "7"` is `"57"`.
- Text that is not a whole number makes `int()` stop with a `ValueError`.
:::
