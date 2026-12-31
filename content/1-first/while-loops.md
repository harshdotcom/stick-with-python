---
title: "Repeat while: loops"
lead: A while loop asks its question again before every round. As long as the answer is yes, it goes around once more.
docs: "First steps towards programming | https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming; The while statement | https://docs.python.org/3/reference/compound_stmts.html#the-while-statement"
---
::: strip
```scene alt="Om blows air into a balloon. A sign asks: is it small? Yes."
ground(204); const p=person(70,202,{who:'om',look:'r',pose:'read',k:1.3}); ring(136,132,17,15,{fill:'r'}); line(106,132,119,132); sign(246,204,'size < 3 ?',{mono:true,h:88}); text(246,82,'yes',{size:17,c:'g'})
```
First the question: is it still small? Yes, so blow.

```scene alt="The balloon is bigger. The sign asks again: yes."
ground(204); const p=person(70,202,{who:'om',look:'r',pose:'read',k:1.3}); ring(148,126,29,26,{fill:'r'}); line(106,132,119,130); sign(246,204,'size < 3 ?',{mono:true,h:88}); text(246,82,'yes',{size:17,c:'g'})
```
Back to the top, and the **same** question again. Yes, so blow.

```scene alt="The balloon is big. The sign says no. Om holds the balloon on a string and is happy."
ground(204); const p=person(70,202,{who:'om',look:'r',pose:'point',k:1.3,mood:'happy'}); ring(152,70,40,37,{fill:'r'}); path('M152 107Q140 130 '+p.hr[0]+' '+p.hr[1],{sw:1.6}); sign(256,204,'size < 3 ?',{mono:true,h:88}); text(256,82,'no',{size:17,c:'r'})
```
Now the answer is no. The loop ends and the program goes on below.
:::

## Around and around

```python run type
size = 0
while size < 3:
    size = size + 1
    print("blow, size is", size)
print("tie a knot")
```

Three parts make a safe loop: a **start** (`size = 0`), a **question** (`size < 3`), and a **step** that brings the end closer (`size + 1`).

::: trace Count the rounds
```python run
n = 3
while n > 0:
    print(n)
    n = n - 1
print("Go!")
```
@ 1 | We start at 3.
@ 3 | 3 is more than 0, so the block runs and prints 3.
@ 4 | The step: `n` becomes 2. Then Python goes back up to the question.
@ 4 | Second round. `n` is 1 now.
@ 4 | Third round. `n` is 0, and the question will say no.
@ end | The loop is over, and the line below it runs.
:::

::: trap The loop that never ends
```python plain
size = 0
while size < 3:
    print("blow")
```
The step is missing, so `size` stays 0 for ever. Your computer is not broken. Press `Ctrl` and `C` together in the terminal to stop it.
:::

## When you do not know how many rounds

That is what `while` is best at: the number of rounds is not known at the start.

```python run
savings = 1000
years = 0
while savings < 2000:
    savings = savings * 1.08
    years += 1
print(f"After {years} years: {savings:.0f}")
```

With 8% interest, ten years are enough to double the money. We did not have to know that. The loop found out.

::: predict How often is "tea" printed?
```python run
cups = 5
while cups > 10:
    print("tea")
    cups += 1
print("done")
```
---
Never. The question comes **before** the first round, and 5 is not more than 10. A while loop can run zero times.
:::

::: exercise Ask until it fits
Ask for a number from 1 to 10. If it is outside, ask again. Test it with the answers 50, 0 and 7.
---
```python run stdin="50\n0\n7"
number = int(input("From 1 to 10: "))
while number < 1 or number > 10:
    number = int(input("No, from 1 to 10: "))
print()
print("Thank you for", number)
```
The step here is the new answer. Each round brings a chance to end.
:::

::: quiz When does a while loop check its question?
- [x] Before every round
- [ ] After every line in the block
- [ ] Once, at the start
---
If the answer becomes false in the middle of a round, Python still finishes that round first.
:::

::: recap
- `while question:` repeats its block as long as the answer is true.
- Start, question, step. If the step is missing, the loop never ends.
- `Ctrl` + `C` stops a program that runs away.
- Use `while` when you cannot know the number of rounds.
:::
