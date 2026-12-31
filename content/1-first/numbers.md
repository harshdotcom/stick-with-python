---
title: Numbers
lead: Python is a very good calculator. You will mostly use two kinds of numbers, and one of them is not as exact as it looks.
docs: "Numbers | https://docs.python.org/3/tutorial/introduction.html#numbers; Floating-point arithmetic: issues and limitations | https://docs.python.org/3/tutorial/floatingpoint.html"
---
::: strip
```scene alt="Kabir has 17 biscuits on the table and three friends to share them with."
ground(204); person(48,202,{who:'kabir',look:'r',pose:'point',mood:'think',say:'17 biscuits,\n3 friends'}); table(96,204,96); for(let i=0;i<17;i++) ring(106+(i%6)*15,162-Math.floor(i/6)*9,6,3.4,{fill:'y',sw:1.5}); ['om','zoya','ravi'].forEach((n,i)=>person(212+i*42,202,{who:n,k:.74,look:'l',mood:'happy'}))
```
Sharing has **two** answers: how many each one gets, and how many are left.

```scene alt="Three friends each hold a box with 5."
ground(204); ['om','zoya','ravi'].forEach((n,i)=>{const p=person(62+i*88,202,{who:n,look:'r',pose:'give',mood:'happy',k:i?1:1.15}); held(p,'5',{size:17,w:32,h:28})}); text(160,36,'17 // 3',{mono:true,size:19}); text(160,56,'each one gets 5',{size:15,c:'soft'})
```
`17 // 3` is 5. The two slashes mean: whole pieces only.

```scene alt="Two biscuits are left on the table. Kabir holds out a hand to them."
ground(204); const k=person(92,202,{who:'kabir',look:'r',pose:'give',mood:'happy'}); table(140,204,96); ring(172,163,11,6,{fill:'y'}); ring(202,163,11,6,{fill:'y'}); text(186,36,'17 % 3',{mono:true,size:19}); text(186,56,'2 are left',{size:15,c:'soft'})
```
`17 % 3` is 2. The percent sign gives the **remainder**.
:::

## Sums

```python run type
print(7 + 3)
print(7 - 3)
print(7 * 3)
print(7 / 3)
print(7 // 3)
print(7 % 3)
print(7 ** 3)
```

Two stars mean "to the power of". Multiplication goes before addition, as at school, and round brackets go first: `(2 + 3) * 4` is 20.

The remainder is more useful than it looks. A number is even when `n % 2` is 0. And after 23 hours comes `24 % 24`, which is 0 again.

## Two kinds of numbers

`7` is an **int**, a whole number. It can be as long as you like. `2.5` is a **float**, a number with a point.

```python run
print(2 ** 100)
print(type(7), type(2.5))
print(8 / 2)
```

`/` always gives a float, even when the result is whole. That is why the last line says `4.0`.

::: predict What does this print?
```python run
print(0.1 + 0.2)
```
---
Not 0.3! A float is stored with binary digits, and 0.1 has no exact binary form, as 1/3 has no exact decimal form. Python stores the nearest number it can. The error is tiny, but it is there, in every language that uses these numbers.
:::

For showing a result, `round` is enough. For comparing, ask whether two floats are close.

```python run
import math

total = 0.1 + 0.2
print(round(total, 2))
print(total == 0.3)
print(math.isclose(total, 0.3))
```

The first line, `import math`, fetches a box of extra tools. [Modules](@modules) explains it.

::: idea Money is counted in the smallest coin
Count 1999 paise, not 19.99 rupees. Whole numbers are exact. Turn them into rupees only when you show them.
:::

```python run
price = 1999          # paise
total = price * 3
print(total // 100, "rupees and", total % 100, "paise")
```

::: trap No commas inside a number
```python run
people = 1,000,000
print(people)
```
Python read three things in a row, because a comma separates. Use `_` to make long numbers readable: `1_000_000`.
:::

::: exercise Minutes
A film lasts 142 minutes. Print it as hours and minutes.
---
```python run
minutes = 142
print(minutes // 60, "h", minutes % 60, "min")
```
`//` gives the full hours and `%` what is left. The pair belongs together. Python even has a function that gives both at once: `divmod(142, 60)`.
:::

::: quiz What is `9 / 3` in Python?
- [ ] `3`
- [x] `3.0`
- [ ] An error
---
One slash always gives a float. If you want a whole number, use `//`.
:::

::: recap
- `+ - * /` and `**` work as in school; brackets go first.
- `//` gives whole pieces, `%` gives the rest.
- `int` is exact and can be any length. `float` is very close, not exact.
- Count money in paise or cents, as whole numbers.
:::
