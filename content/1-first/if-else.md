---
title: "Decide: if, elif, else"
lead: A fork in the road. Python tests the questions from the top, takes the first path that fits, and skips the others.
docs: "if statements | https://docs.python.org/3/tutorial/controlflow.html#if-statements"
---
::: strip
```scene alt="Ravi stands at a fork with a sign: raining? One path leads to an umbrella, the other to sunglasses."
person(60,202,{who:'ravi',look:'r',mood:'think',pose:'think'}); path('M78 204H132L196 128H312M132 204H312'); sign(132,204,'raining?',{h:76}); text(252,118,'yes: umbrella',{size:15}); text(252,194,'no: sunglasses',{size:15})
```
One question, two paths. Nobody walks on both.

```scene alt="It rains. Ravi goes along the upper path with an umbrella. The lower path is grey."
path('M20 204H132L196 150H312'); path('M132 204H312',{c:'dim',dash:true}); const p=person(236,148,{who:'ravi',look:'r',walk:true,mood:'happy',k:.8,pose:'up'}); path('M'+(p.hr[0]-32)+' '+(p.hr[1]-26)+'q32 -30 64 0Z',{fill:'b'}); line(p.hr[0],p.hr[1]-26,p.hr[0],p.hr[1]); text(252,194,'skipped',{size:14,c:'dim'}); [30,60,90,120,150].forEach((x,i)=>line(x,40+i%2*18,x-5,54+i%2*18,{c:'b'}))
```
`if` it is true, Python walks the path below it ...

```scene alt="The sun shines. Ravi goes along the lower path with sunglasses."
path('M20 204H312'); path('M132 204L196 82H312',{c:'dim',dash:true}); person(238,202,{who:'ravi',look:'r',walk:true,mood:'happy',k:.86}); ring(60,50,17,17,{fill:'y'}); text(230,72,'skipped',{size:14,c:'dim'}); path('M231 111h9v5h-9zM244 111h9v5h-9z',{fill:'k'})
```
... `else` it walks the other. The skipped lines are never run.
:::

## The path is indented

```python run type
temperature = 34
if temperature > 30:
    print("It is hot.")
    print("Drink water.")
else:
    print("Nice weather.")
print("Have a good day!")
```

The colon opens a block. The lines that belong to it stand **four spaces** further in. Python reads this space, it is not decoration. The last line stands at the left edge again, so it runs in every case.

::: predict It is only 20 degrees, and the last line has no spaces in front. What is printed?
```python run
temperature = 20
if temperature > 30:
    print("It is hot.")
print("Drink water.")
```
---
Only "Drink water." The second `print` is not indented, so it does not belong to the `if`.
:::

## More than two paths

`elif` is short for "else if". Python goes from the top and takes the **first** one that is true.

```python run
marks = 72
if marks >= 90:
    grade = "A"
elif marks >= 70:
    grade = "B"
elif marks >= 50:
    grade = "C"
else:
    grade = "try again"
print(grade)
```

72 is also at least 50, but Python never asks. It has already taken the B path.

::: trap The order matters
```python run
marks = 95
if marks >= 50:
    grade = "C"
elif marks >= 90:
    grade = "A"
print(grade)
```
95 fits the first question, so the second is never asked. Put the strictest question first.
:::

::: trap Forgotten space
```python error=IndentationError
if 5 > 3:
print("Yes")
```
After the colon of an `if`, Python expects at least one indented line. If you have nothing to do there yet, write `pass`.
:::

## A decision inside one line

```python run
age = 9
price = 50 if age < 12 else 120
print(price)
```

Read it like a sentence: 50 if the age is under 12, else 120. Use it for short choices only.

::: exercise Leap year
A year is a leap year if it can be divided by 4. But full centuries are not, unless they can be divided by 400. Print whether 2028 is one. Try 1900 and 2000 as well.
---
```python run
year = 2028
if year % 400 == 0:
    leap = True
elif year % 100 == 0:
    leap = False
elif year % 4 == 0:
    leap = True
else:
    leap = False
print(year, leap)
```
The rarest rule goes first. 1900 is not a leap year, 2000 is.
:::

::: quiz A chain has one `if`, three `elif` and one `else`. How many of the blocks run?
- [ ] All whose question is true
- [x] Exactly one
- [ ] One or none
---
The first true question wins, and `else` catches the rest. Without the `else`, it could also be none.
:::

::: recap
- `if` question, colon, then an indented block.
- `elif` asks another question, `else` takes what is left.
- Only the first true path is walked.
- Four spaces show what belongs together.
:::
