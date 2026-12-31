---
title: Races and locks
lead: Two threads read the same number, both add one, and one of the two is lost. No error, only a wrong result, and only sometimes.
docs: "Lock objects | https://docs.python.org/3/library/threading.html#lock-objects; queue | https://docs.python.org/3/library/queue.html"
---
::: strip
```scene alt="Ravi and Meera both look at a board that says 5 and both think: 5."
ground(204); sign(160,204,'5',{size:26,w:56,h:60}); person(62,202,{who:'ravi',look:'r'}); person(258,202,{who:'meera',look:'l'}); thought(38,14,54,36,'5',[62,80]); thought(230,14,54,36,'5',[258,72])
```
**Read.** Both see 5 tickets sold. Each wants to add one.

```scene alt="Both write 6 on the board. It should say 7."
ground(204); sign(160,204,'6',{size:26,w:56,h:60,fill:'r'}); person(70,202,{who:'ravi',look:'r',pose:'point',say:'5 + 1 = 6'}); person(250,202,{who:'meera',look:'l',pose:'point',say:'5 + 1 = 6'}); text(160,20,'it should be 7',{size:15,c:'r'})
```
**Write.** Both write 6. Two sales, but the number grew by one. That is a **race**.

```scene alt="Ravi holds the only key and works at the board. Meera waits behind a line."
ground(204); sign(128,204,'7',{size:26,w:56,h:60,fill:'g'}); const r=person(56,202,{who:'ravi',look:'r',pose:'point',mood:'happy'}); key(r.hl[0]-24,r.hl[1]+6,1); line(204,204,204,124,{dash:true,c:'soft'}); lock(204,112,1); person(262,202,{who:'meera',look:'l',pose:'stand',say:'My turn next.'})
```
**Lock.** There is one key. Who has it reads **and** writes, and only then gives it back.
:::

## Make it go wrong

`sold += 1` looks like one step. It is three: read, add, write. Here they stand on separate lines, with a tiny pause that gives the other threads their chance. `threading.Thread` makes a thread by hand: `start` sets it off, `join` waits until it is finished.

```python run type
import threading
import time

sold = 0

def sell():
    global sold
    seen = sold               # read
    time.sleep(0.1)           # someone else gets a turn
    sold = seen + 1           # write

threads = [threading.Thread(target=sell) for _ in range(10)]
for t in threads:
    t.start()
for t in threads:
    t.join()                  # wait until this one is finished
print("10 sales, counted:", sold)
```

All ten threads read 0 before the first one writes. All ten write 1.

Without the pause this error hides. It may happen once in a million times, only on another machine, or only with another version of Python. Tests rarely catch it. So the rule is: do not wait to **see** a race. Look for shared data that more than one thread changes.

## One key

A `Lock` can be held by one thread at a time. `with lock:` waits for the key, runs the block, and gives the key back, even when an error happens inside.

```python run hl=5,9-12
import threading
import time

sold = 0
lock = threading.Lock()

def sell():
    global sold
    with lock:
        seen = sold
        time.sleep(0.01)
        sold = seen + 1

threads = [threading.Thread(target=sell) for _ in range(10)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("10 sales, counted:", sold)
```

The price: inside the block, the threads take turns again. So keep the block short. Put in only what belongs together, never a slow download.

::: trap Locking half of it
```python run
import threading
import time

sold = 0
lock = threading.Lock()

def sell():
    global sold
    with lock:
        seen = sold
    time.sleep(0.1)
    with lock:
        sold = seen + 1

threads = [threading.Thread(target=sell) for _ in range(10)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("10 sales, counted:", sold)
```
Both steps are locked, but between them the key is free. The read and the write that depends on it must stand in the **same** block.
:::

## Two keys, and everybody stuck

```scene alt="Kabir holds key A and waits for key B. Tara holds key B and waits for key A." cap="Each has one key and waits for the other. This is a **deadlock**: there is no error message, and nothing ever moves again."
ground(204); const k=person(78,202,{who:'kabir',look:'r',pose:'hold',mood:'worried',say:'I need key B.'}); const t=person(242,202,{who:'tara',look:'l',pose:'hold',mood:'worried',say:'I need key A.'}); held(k,'A',{dx:8}); held(t,'B',{fill:'b',dx:-8})
```

The cure is an order. If everybody always takes key A first and key B second, the circle cannot close. Better still, use one lock, or none at all.

This program would hang for ever. The `timeout` makes Kabir give up after a moment, so that you can see it.

```python run
import threading
import time

a, b = threading.Lock(), threading.Lock()

def worker(name, first, second, patience):
    with first:
        time.sleep(0.1)                      # now both hold one key
        if second.acquire(timeout=patience):
            second.release()
        else:
            print(name, "gives up waiting")
            return
    print(name, "is finished")

one = threading.Thread(target=worker, args=("Kabir", a, b, 0.3))
two = threading.Thread(target=worker, args=("Tara", b, a, 5))
one.start()
two.start()
```

## Better than locks: hand things over

Often the threads do not need to share anything. One puts jobs into a **queue**, others take them out. `queue.Queue` does all the locking inside.

```python run
import queue
import threading

jobs = queue.Queue()
results = queue.Queue()

def worker():
    while (n := jobs.get()) is not None:   # None means: go home
        results.put(n * n)

helpers = [threading.Thread(target=worker) for _ in range(3)]
for h in helpers:
    h.start()
for n in range(6):
    jobs.put(n)
for _ in helpers:
    jobs.put(None)                          # one None for each helper
for h in helpers:
    h.join()

print(sorted(results.get() for _ in range(6)))
```

`(n := jobs.get())` stores what comes out in `n` and compares it in the same line. Each number is taken out by exactly one helper. `get` waits when the queue is empty. A `ThreadPoolExecutor` has such a queue inside, too.

::: exercise A safe account
Write a class `Account` with a balance and a method `withdraw(amount)` that returns `True` if there was enough money. Ten threads each try to take 30 from a balance of 100. Exactly three may succeed.
---
```python run
import threading
import time
from concurrent.futures import ThreadPoolExecutor

class Account:
    def __init__(self, balance):
        self.balance = balance
        self._lock = threading.Lock()

    def withdraw(self, amount):
        with self._lock:                  # check and change together
            if self.balance < amount:
                return False
            time.sleep(0.01)
            self.balance -= amount
            return True

account = Account(100)
with ThreadPoolExecutor(10) as pool:
    answers = list(pool.map(account.withdraw, [30] * 10))
print(answers.count(True), "times paid out,", account.balance, "left")
```
The **check** must be inside the lock as well. Otherwise all ten could see 100 before the first one takes anything.
:::

::: quiz Why must the lock cover both the read and the write?
- [ ] Because reading is slow
- [ ] Because Python cannot read without a lock
- [x] Because the new value depends on the old one, and nobody may change it in between
---
A race needs a gap between looking and acting. The lock closes the gap.
:::

::: recap
- A race: read, someone else changes it, write over it.
- `with lock:` lets one thread at a time through. Cover the whole step, and keep it short.
- Always take several locks in the same order, or the threads wait for each other for ever.
- A `queue.Queue` often replaces shared data and locks.
:::
