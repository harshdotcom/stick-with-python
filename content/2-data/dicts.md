---
title: Dictionaries
lead: "In a list you find things by their place. In a dictionary you find them by a label that you choose: a name, a number, a word."
docs: "Dictionaries | https://docs.python.org/3/tutorial/datastructures.html#dictionaries; Mapping types: dict | https://docs.python.org/3/builtins/stdtypes.html#mapping-types-dict-frozendict"
---
::: strip
```scene alt="Meera stands beside a cabinet. Its drawers have the labels tea, coffee and juice, and each holds a price."
ground(204); person(56,202,{who:'meera',pose:'point',look:'r',mood:'happy'}); cabinet(120,94,['"tea": 20','"coffee": 35','"juice": 40'],{w:140,rh:36,size:15}); text(190,78,'label: value',{size:15})
```
Every drawer has a **key**, the label outside, and a **value**, the thing inside.

```scene alt="Zoya asks for coffee. The drawer coffee is marked, and Meera hands out 35."
ground(204); person(42,202,{who:'zoya',pose:'point',look:'r',say:'"coffee"?',smono:true,sx:54}); cabinet(94,94,['"tea": 20',['"coffee": 35','y'],'"juice": 40'],{w:126,rh:36,size:14}); const m=person(280,202,{who:'meera',look:'l',pose:'give',mood:'happy'}); held(m,'35',{fill:'g',size:16,dy:2})
```
You give the key, you get the value. Nobody searches from the top.

```scene alt="Ravi asks for soup. There is no such drawer, and Meera shrugs."
ground(204); person(42,202,{who:'ravi',pose:'point',look:'r',mood:'worried',say:'"soup"?',smono:true,sx:48}); cabinet(94,94,['"tea": 20','"coffee": 35','"juice": 40'],{w:126,rh:36,size:14}); person(276,202,{who:'meera',pose:'shrug',mood:'worried',say:'No such key.',sx:262})
```
If you ask for a label that does not exist, you get a `KeyError`.
:::

## Make one, ask it, change it

```python run type
prices = {"tea": 20, "coffee": 35}
print(prices["coffee"])
prices["juice"] = 40
prices["tea"] = 25
print(prices)
print(len(prices), "tea" in prices)
del prices["coffee"]
print(prices)
```

Curly brackets, and in them pairs of `key: value`. The same `prices[key] = value` does two jobs: if the key is new, it adds a pair, and if it exists, it replaces the value. So a key can appear only **once**.

`in` looks at the keys, not at the values.

::: trace A key is new, or it is not
```python run
stock = {"pen": 3}
stock["book"] = 1
stock["pen"] = stock["pen"] - 1
print(stock)
```
@ 1 | One pair.
@ 2 | `"book"` is a new key, so the dictionary grows.
@ 3 | `"pen"` exists already. Read the old value, take 1 away, store the new one under the same key.
@ 4 | Pairs stay in the order in which their keys were first added.
:::

## Ask without fear

If you are not sure that a key exists, use `get`. It returns `None`, or a value of your choice, instead of stopping.

```python run
prices = {"tea": 20, "coffee": 35}
print(prices.get("soup"))
print(prices.get("soup", 0))
print(prices.get("tea", 0))
```

::: trap The missing key
```python error=KeyError
prices = {"tea": 20, "coffee": 35}
print(prices["Tea"])
```
Keys must match exactly, capital letters included. Use `[...]` when the key **must** be there, so that a mistake is noticed at once. Use `get` when it is fine that it is missing.
:::

## Walk through all pairs

```python run
prices = {"tea": 20, "coffee": 35, "juice": 40}
for drink in prices:
    print(drink)
for drink, price in prices.items():
    print(f"{drink} costs {price}")
print(sum(prices.values()))
```

A plain `for` gives the keys. `items()` gives pairs, which the loop [unpacks](@unpacking) at once.

Two dictionaries become a new one with `|`. If a key is in both, the right side wins:

```python run
usual = {"tea": 20, "coffee": 35}
today = {"coffee": 30, "cake": 50}
print(usual | today)
```

::: note What can be a key?
Anything that never changes: text, numbers, `True`, tuples of such things. A list cannot, because its content could change and Python would no longer find it. The error then says `cannot use 'list' as a dict key (unhashable type: 'list')`. The reason comes in [equality](@equality).
:::

::: predict How many pairs?
```python run
box = {"a": 1, "b": 2, "a": 3}
print(box)
print(len(box))
```
---
Two. A key exists once, and the last value given to it stays. Its place is still that of the first time.
:::

::: exercise A small phone book
Start with an empty `{}`. Add Asha with "555-0101" and Om with "555-0102". Then print Asha's number, print the number of Ravi or "unknown", and print all pairs in the form `Asha -> 555-0101`.
---
```python run
phones = {}
phones["Asha"] = "555-0101"
phones["Om"] = "555-0102"
print(phones["Asha"])
print(phones.get("Ravi", "unknown"))
for name, number in phones.items():
    print(name, "->", number)
```
:::

::: quiz What does `for x in {"a": 1, "b": 2}:` put into `x`?
- [ ] The values 1 and 2
- [ ] Pairs such as `("a", 1)`
- [x] The keys "a" and "b"
---
A dictionary on its own means its keys, in a loop as well as after `in`. For pairs, ask for `.items()`.
:::

::: recap
- `{key: value}` finds a value by its label.
- `d[key] = value` adds or replaces. A key exists only once.
- `d[key]` stops with a `KeyError` if it is missing, `d.get(key, other)` does not.
- `for key, value in d.items()` walks through all pairs, in the order they were added.
:::
