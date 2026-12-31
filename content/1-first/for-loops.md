---
title: "For each one: for loops"
lead: A for loop walks along a row and does the same thing for each member. It stops by itself at the end.
docs: "for statements | https://docs.python.org/3/tutorial/controlflow.html#for-statements; The range() function | https://docs.python.org/3/tutorial/controlflow.html#the-range-function"
---
::: strip
```scene alt="Meera stands with a tea pot before a queue of three friends. She pours tea for Ravi, the first one."
ground(204); const m=person(50,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); held(m,'tea',{fill:'b',dx:8}); ['ravi','zoya','dev'].forEach((n,i)=>person(158+i*58,202,{who:n,look:'l',mood:i==0?'happy':'calm'})); text(158,54,'friend',{mono:true,size:15}); arrow([158,60],[158,78],{c:'b'})
```
`for friend in queue:` The name `friend` is tied to the first one. Pour tea.

```scene alt="Ravi has a tick above and is done. Meera now pours tea for Zoya, the second."
ground(204); const m=person(50,202,{who:'meera',look:'r',pose:'give',mood:'happy'}); held(m,'tea',{fill:'b',dx:8}); ['ravi','zoya','dev'].forEach((n,i)=>person(158+i*58,202,{who:n,look:'l',mood:i<2?'happy':'calm'})); text(216,54,'friend',{mono:true,size:15}); arrow([216,60],[216,78],{c:'b'}); tick(158,62,8)
```
The same lines again, but now `friend` is the second one.

```scene alt="All three friends have tea and Meera rests. There are ticks above everyone."
ground(204); person(50,202,{who:'meera',look:'r',mood:'happy',pose:'hips'}); ['ravi','zoya','dev'].forEach((n,i)=>{person(158+i*58,202,{who:n,look:'l',mood:'happy'}); tick(158+i*58,62,8)})
```
Nobody is left. The loop ends by itself. There is no step to forget.
:::

## One after the other

```python run type
queue = ["Ravi", "Zoya", "Dev"]
for friend in queue:
    print("Tea for", friend)
print("All done")
```

The square brackets make a **list**, a row of objects. Part 2 is about lists. For now it is enough that you can walk along one.

`friend` is a name that you choose. In every round Python ties it to the next member.

::: trace The name moves along
```python run
total = 0
for n in [4, 1, 5]:
    total = total + n
print(total)
```
@ 1 | We begin with 0.
@ 2 | First round: `n` is tied to 4.
@ 3 | `total` is 0 + 4.
@ 3 | Second round: `n` is 1, and `total` grows to 5.
@ 3 | Third round: `n` is 5, and `total` is 10.
@ end | No members left, so the loop ends.
:::

A text is a row too, a row of characters:

```python run
for letter in "chai":
    print(letter, end=" ")
print()
```

`end=" "` tells `print` to finish with a space instead of a new line. `print()` with nothing inside starts a new line.

## A number of times

`range` gives you numbers one by one, without writing them down.

```python run
for i in range(3):
    print("round", i)
```

`range(3)` starts at 0 and stops **before** 3. That is three rounds. Like a slice, it can have a start and a step as well. Here `list(...)` writes the numbers out as a list, so that we can see them.

```python run
print(list(range(2, 6)))
print(list(range(0, 20, 5)))
print(list(range(5, 0, -1)))
```

::: predict What is the last number?
```python run
for i in range(1, 10):
    last = i
print(last)
```
---
9. The stop is never reached. For the numbers 1 to 10, write `range(1, 11)`.
:::

## A loop in a loop

For every round outside, the inner loop runs completely.

```python run
for row in range(1, 4):
    for column in range(1, 5):
        print(row * column, end="\t")
    print()
```

::: trap Do not change the list while you walk along it
```python run
queue = ["Ravi", "Zoya", "Dev", "Om"]
for friend in queue:
    queue.remove(friend)
print(queue)
```
`queue.remove(friend)` takes that friend out of the list. Two people were never visited! When the first leaves, everyone moves up one place, and the loop steps over the next one. Walk along a copy, `for friend in queue.copy():`, or build a new list.
:::

::: exercise Count the vowels
How many vowels (a, e, i, o, u) are in "masala chai"?
---
```python run
count = 0
for letter in "masala chai":
    if letter in "aeiou":
        count += 1
print(count)
```
This pattern comes back all the time: start with 0, walk along, add one when it fits.
:::

::: quiz How many rounds does `for i in range(4):` make?
- [ ] 3
- [x] 4
- [ ] 5
---
0, 1, 2, 3. The last number is 3, but the number of rounds is 4.
:::

::: recap
- `for name in row:` ties the name to each member, one after the other.
- It ends by itself.
- `range(n)` gives n numbers, from 0 up to n - 1.
- Use `for` when there is something to walk along, `while` when there is a question.
:::
