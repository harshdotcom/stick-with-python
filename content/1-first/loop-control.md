---
title: Leave early, skip one
lead: "break ends a loop at once. continue skips the rest of this round. And a loop can have an else, which many programmers do not know."
docs: "break and continue statements | https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements; else clauses on loops | https://docs.python.org/3/tutorial/controlflow.html#else-clauses-on-loops"
---
::: strip
```scene alt="Dev searches along four boxes. The key is in the second one. He stops there. The last two boxes stay closed."
ground(204); [0,1,2,3].forEach(i=>box(92+i*56,164,40,38,i==1?'':'?',{fill:i==1?'y':'w',tc:i>1?'dim':undefined,size:18})); key(158,150,1.1); const d=person(44,202,{who:'dev',look:'r',mood:'happy',pose:'cheer',say:'Found it!'}); text(256,150,'not opened',{size:14,c:'soft'})
```
**break**: found what you wanted? Leave the loop. The rest is not looked at.

```scene alt="Asha checks apples on a belt. She lets the bad one pass and goes on with the next."
belt(20,168,284); ['y','y','r','y'].forEach((c,i)=>{ring(60+i*66,155,13,12,{fill:c})}); cross(192,155,8); person(192,150,{who:'asha',look:'r',k:.72,pose:'point'}); arrow([206,132],[250,132],{bend:-.4,c:'b'}); text(160,204,'skip it, take the next one',{size:15,c:'soft'})
```
**continue**: this one is no good? Skip the rest of the round and take the next.

```scene alt="Dev has opened all boxes. All are empty. He says: nothing here."
ground(204); [0,1,2,3].forEach(i=>crate(100+i*54,168,36,34,'',{fill:'w'})); person(44,202,{who:'dev',look:'r',mood:'sad',pose:'shrug',say:'Nothing here.'})
```
**else** after a loop: runs only if the loop was **not** broken off.
:::

## Stop when you have it

```python run type
queue = ["Ravi", "Zoya", "Dev", "Om"]
for friend in queue:
    print("Looking at", friend)
    if friend == "Zoya":
        print("There you are!")
        break
print("Loop is over")
```

Python jumps out of the loop to the first line after it. Dev and Om were never looked at.

## Skip one round

```python run
for number in [4, 0, 5, 0, 2]:
    if number == 0:
        continue
    print(100 / number)
```

At `continue`, Python goes straight back to the top and takes the next member. The division never sees a zero.

`continue` keeps the main path at the left edge: sort out the special cases first, then write the normal work without another indentation.

## Searched everywhere, found nothing

```python run
queue = ["Ravi", "Zoya", "Dev"]
for friend in queue:
    if friend == "Tara":
        print("Found her")
        break
else:
    print("Tara is not here")
```

Look at the left edge: this `else` belongs to the `for`, not to the `if`. Read it as "if there was no break".

::: predict And when the list is empty?
```python run
for friend in []:
    print(friend)
else:
    print("no break happened")
```
---
The `else` runs. There were zero rounds, and none of them hit a `break`.
:::

## A loop with the exit in the middle

`while True` would run for ever, but a `break` inside gives it a door.

```python run stdin="chai\nsamosa\nstop"
order = []
while True:
    item = input("Order (or stop): ")
    if item == "stop":
        break
    order.append(item)
print()
print(order)
```

`order.append(item)` puts the item at the end of the list. This is the usual way to read input until someone is finished. The question stands in one place only.

::: trap break leaves one loop, not all of them
```python run
for row in range(2):
    for column in range(3):
        if column == 1:
            break
        print(row, column)
```
The `break` ends the inner loop. The outer loop goes on with its next row. To leave both, put the loops into a [function](@functions) and use `return`.
:::

::: exercise The first prime number after 90
A prime number can only be divided by 1 and by itself. Find the first one after 90. Use `for`, `break` and `else`.
---
```python run
number = 91
while True:
    for divisor in range(2, number):
        if number % divisor == 0:
            break
    else:
        print(number)
        break
    number += 1
```
The `else` runs when no divisor was found. Its own `break` then ends the outer `while`.
:::

::: quiz What does `continue` do?
- [ ] It ends the loop
- [ ] It repeats the same round
- [x] It jumps to the next round
---
In a `for` loop the next member comes. In a `while` loop the question is asked again, so take care that the step was not skipped.
:::

::: recap
- `break` leaves the loop at once.
- `continue` goes to the next round.
- `else` after a loop runs if there was no `break`.
- `while True` with a `break` reads input until it ends.
:::
