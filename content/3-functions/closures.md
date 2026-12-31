---
title: "Closures: functions with a backpack"
lead: A function made inside another function keeps the names it needs, even after the outer function has ended. It carries them along like a backpack.
docs: "Naming and binding | https://docs.python.org/3/reference/executionmodel.html#naming-and-binding; Why do lambdas defined in a loop all return the same result? | https://docs.python.org/3/faq/programming.html#why-do-lambdas-defined-in-a-loop-with-different-values-all-return-the-same-result"
---
::: strip
```scene alt="Meera, in a workshop called make_multiplier, packs a 3 into the backpack of a small machine."
ground(204); box(8,40,304,164,'',{fill:'s'}); text(20,60,'inside make_multiplier(3)',{anchor:'start',size:14}); const a=person(70,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); held(a,'3',{size:16}); machine(182,118,92,44,'n * factor',{size:13}); path('M200 162V184Q200 192 208 192H246Q254 192 254 184V162',{fill:'y'}); text(227,183,'factor',{mono:true,size:12.5}); arrow([126,146],[192,176])
```
The outer function makes a new function and packs `factor = 3` for it.

```scene alt="The workshop has faded. The machine stands alone and still has the backpack with factor 3."
ground(204); box(8,40,304,164,'',{dash:true,fill:'p'}); text(20,60,'finished',{anchor:'start',size:14,c:'dim'}); machine(112,104,96,46,'n * factor',{size:13}); path('M118 150V174Q118 184 128 184H192Q202 184 202 174V150',{fill:'y'}); text(160,173,'factor: 3',{mono:true,size:12}); 
```
The workshop is closed. The new function has left it, with its backpack on.

```scene alt="Zoya gives the machine a 5 and gets 15."
ground(204); const a=person(44,202,{who:'zoya',look:'r',pose:'give',mood:'happy',say:'triple(5)',smono:true}); held(a,'5',{size:16}); machine(132,110,94,44,'n * factor',{size:13}); path('M138 154V176Q138 186 148 186H210Q220 186 220 176V154',{fill:'y'}); text(179,175,'factor: 3',{mono:true,size:12}); arrow([242,132],[262,132]); box(266,118,40,28,'15',{fill:'g',mono:true})
```
Later, anyone can use it. It looks into the backpack for the 3.
:::

## A function that makes functions

```python run type
def make_multiplier(factor):
    def multiply(n):
        return n * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5))
```

`return multiply` has no brackets: the function itself goes out. `make_multiplier(2)` has ended long before `double(5)` runs. Normally its local name `factor` would be gone. But `multiply` still needs it, so Python keeps it alive, packed with the function. A function together with the outer names it holds is called a **closure**.

::: trace Two functions, two backpacks
```python run hide=make_multiplier
def make_multiplier(factor):
    def multiply(n):
        return n * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(triple(5))
```
@ ?4 | First call. In the room of this call, `factor` is 2, and a new function `multiply` has been made.
@ ?7 | The call is over. The new function got the name `double`.
@ ?4 | Second call, second room: here `factor` is 3, and `multiply` is another new function.
@ ?3 | `triple(5)` runs. It has its own `n`, and it finds `factor` in its backpack: 3.
@ end | It returns 5 times 3.
:::

You can open the backpack:

```python run
def make_multiplier(factor):
    def multiply(n):
        return n * factor
    return multiply

triple = make_multiplier(3)
print(triple.__closure__[0].cell_contents)
```

## A small memory

With `nonlocal`, the function can also change what it carries. Each closure has its own memory, and nobody can reach it by accident.

```python run
def make_account(balance):
    def pay(amount):
        nonlocal balance
        balance -= amount
        return balance
    return pay

asha = make_account(100)
ravi = make_account(50)
print(asha(30))
print(asha(30))
print(ravi(10))
```

If you find yourself packing three or four values and several functions, you want a [class](@classes). That is the same idea with more order.

::: trap The backpack holds the name, not the value
```python run
actions = []
for i in range(3):
    actions.append(lambda: i)

print([action() for action in actions])
```
You expected 0, 1, 2. All three functions use the **same name** `i`, and look it up only when they run. By then the loop is over and `i` is 2. Here `i` is a global name. In a loop inside a function it would be in the backpack, with the same result.

The usual cure is a default, because [defaults are made at once](@default-trap):

```python run
actions = []
for i in range(3):
    actions.append(lambda i=i: i)

print([action() for action in actions])
```
:::

::: predict What does it say?
```python run
def outer():
    word = "first"
    def say():
        return word
    word = "second"
    return say

print(outer()())
```
---
`say` holds the name `word`, not the text it had when `say` was made. When `say` runs, `word` is tied to "second". The two pairs of brackets run `outer`, then the function that came back.
:::

::: exercise A tax for each country
Write `make_tax(rate)`. It returns a function that takes a price and returns the price with tax, rounded to 2 digits. Make one for 18 percent and one for 5 percent.
---
```python run
def make_tax(rate):
    def with_tax(price):
        return round(price * (1 + rate / 100), 2)
    return with_tax

standard = make_tax(18)
reduced = make_tax(5)
print(standard(200), reduced(200))
```
:::

::: quiz What makes a function a closure?
- [ ] It has no name
- [ ] It returns another function
- [x] It uses a name of the function around it, and keeps it alive
---
`make_multiplier` returns a function, but it carries nothing. `multiply` carries `factor`, so `multiply` is the closure.
:::

::: recap
- A function made inside another one keeps the outer names it uses.
- Each call of the outer function makes a new function with its own backpack.
- `nonlocal` lets it change what it carries.
- It carries names, not values. In a loop, pack the value with `i=i`.
:::
