---
title: "Recursion: a function that calls itself"
lead: Some problems contain a smaller copy of themselves. Solve the smallest one directly, and let the function hand every other one to itself.
docs: "sys.setrecursionlimit() | https://docs.python.org/3/library/sys.html#sys.setrecursionlimit; RecursionError | https://docs.python.org/3/library/exceptions.html#RecursionError"
---
::: strip
```scene alt="Four people stand in a queue. The last one asks the one in front how many are ahead."
ground(196); ['asha','ravi','meera'].forEach((n,i)=>person(46+i*76,194,{who:n,look:'l',mood:'calm'})); person(276,194,{who:'om',look:'l',mood:'happy',say:'How many are\nin front of you?',ssize:13.5,sy:6}); arrow([244,120],[222,120])
```
Om cannot see the front. So he asks the person before him the **same question**.

```scene alt="Each passes the question forward until the first one says zero."
ground(196); person(46,194,{who:'asha',look:'l',mood:'happy',say:'0',pose:'up'}); person(122,194,{who:'ravi',look:'l',pose:'stand'}); person(198,194,{who:'meera',look:'l'}); person(276,194,{who:'om',look:'l'}); arrow([246,116],[222,116]); arrow([170,116],[146,116]); arrow([96,116],[74,116]); text(60,216,'nobody in front',{size:14})
```
Everyone passes it on, until the first one can answer without asking: 0.

```scene alt="The answers travel back: 0, 1, 2, 3. Each adds one."
ground(196); ['asha','ravi','meera','om'].forEach((n,i)=>person(46+i*76,194,{who:n,look:i?'l':'r',mood:'happy',say:String(i)})); [0,1,2].forEach(i=>arrow([72+i*76,130],[96+i*76,130],{c:'g'})); text(160,216,'each adds one',{size:14})
```
Then the answers come back. Each one adds 1 and tells the person behind.
:::

## Two parts, always

```python run type
def ahead(position):
    if position == 0:
        return 0
    return 1 + ahead(position - 1)

print(ahead(3))
```

- The **base case** answers without calling again: at the front, 0.
- The **recursive case** makes the problem smaller and calls itself with that.

Every recursive function needs both, and every call must come closer to the base case.

Each call has its own room with its own `position`, as you know from [scope](@scope). The calls that are waiting pile up. This pile is the **call stack**.

::: trace The stack grows and shrinks
```python run hide=ahead
def ahead(position):
    if position == 0:
        return 0
    return 1 + ahead(position - 1)

answer = ahead(2)
print(answer)
```
@ ?2 | First call. Its `position` is 2. It cannot answer yet.
@ ?2 x2 | It called `ahead(1)` and waits. A second room is open.
@ ?2 x2 | It called `ahead(0)`. Three rooms are open, each with its own `position`.
@ 3 | The base case returns 0. From here the rooms close, one after the other, and each adds 1.
@ end | All closed. The answer is 2.
:::

## Where it is worth it

Counting is easier with a loop. Recursion pays when the **data** contains itself: folders with folders in them, comments with answers to comments, lists in lists.

```scene w=640 h=210 alt="A tree of folders: course holds notes and code, and code holds a further folder called old." cap="A folder holds files and folders. A folder is the same kind of thing again, so the same function can handle it."
const f=(x,y,t,c)=>{path(`M${x} ${y}h26l7 8h45v36h-78z`,{fill:c??'y'}); text(x+39,y+32,t,{size:14})}; f(280,16,'course'); f(130,96,'notes','w'); f(430,96,'code'); f(430,160,'old','w'); line(319,62,169,98); line(319,62,469,98); line(469,142,469,166); text(169,166,'2 files',{size:14,c:'soft'}); text(400,130,'1 file',{size:14,c:'soft',anchor:'end'}); text(400,194,'1 file',{size:14,c:'soft',anchor:'end'}); person(60,204,{who:'kabir',look:'r',pose:'point',mood:'happy',k:.9})
```

```python run
course = {
    "readme.txt": 120,
    "notes": {"day1.txt": 300, "day2.txt": 250},
    "code": {"app.py": 900, "old": {"app_v1.py": 700}},
}

def size(folder):
    total = 0
    for name, item in folder.items():
        if isinstance(item, dict):
            total += size(item)
        else:
            total += item
    return total

print(size(course))
```

`isinstance(item, dict)` asks whether `item` is a dict. A number is the base case. A dict is a smaller tree, and `size` already knows how to handle those. With loops inside loops you would have to know how deep the folders go.

::: trap No base case, or never reaching it
```python error=RecursionError
def ahead(position):
    return 1 + ahead(position - 1)

ahead(3)
```
Python stops you when about 1000 calls are waiting, so that endless calls cannot use up the memory. The same happens with `ahead(-1)` in the first version: it steps away from 0 for ever.
:::

::: note Python does not shortcut
Some languages turn certain recursions into loops by themselves. Python does not. If a plain chain may be thousands of steps long, write a loop.
:::

::: predict What comes out?
```python run
def back(text):
    if text == "":
        return ""
    return back(text[1:]) + text[0]

print(back("tea"))
```
---
Turn the rest around, then put the first letter behind it: `back("ea") + "t"`. Each call has a shorter text, until nothing is left.
:::

::: exercise Flatten a list
Lists in lists in lists: write `flat(items)` that returns one plain list of all numbers.
---
```python run
def flat(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(flat(item))
        else:
            result.append(item)
    return result

print(flat([1, [2, 3], [4, [5, [6]]]]))
```
:::

::: quiz What must be true of every recursive call?
- [ ] It must return a number
- [x] It must work on something closer to the base case
- [ ] It must be the last line of the function
---
If the problem does not shrink, the calls pile up until RecursionError.
:::

::: recap
- A recursive function calls itself with a smaller problem.
- The base case answers directly and ends the chain.
- Each waiting call has its own names, on the call stack.
- Use it for things that contain themselves: folders, trees, lists in lists.
:::
