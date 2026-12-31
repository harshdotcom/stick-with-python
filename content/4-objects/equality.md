---
title: Equal, or the same?
lead: "Two objects can hold the same values and still be two objects. You decide what equal means for your class, and then you must keep a promise about hash."
docs: "object.__eq__ | https://docs.python.org/3/reference/datamodel.html#object.__eq__; object.__hash__ | https://docs.python.org/3/reference/datamodel.html#object.__hash__; Glossary: hashable | https://docs.python.org/3/glossary.html#term-hashable"
---
::: strip
```scene alt="Asha and Meera each hold a card with 3, 4. A question between them: equal?"
ground(204); const a=person(58,202,{who:'asha',look:'r',pose:'give'}), b=person(262,202,{who:'meera',look:'l',pose:'give'}); held(a,'(3, 4)',{dx:10,w:58}); held(b,'(3, 4)',{dx:-10,w:58}); text(160,84,'equal?',{size:19})
```
Two cards with the same numbers. Are they equal? Python cannot know what counts for you.

```scene alt="Py with no rule says False: two different cards."
ground(204); box(38,84,66,38,'(3, 4)',{mono:true}); box(216,84,66,38,'(3, 4)',{mono:true}); person(160,202,{who:'py',mood:'calm',pose:'both'}); text(160,40,'two cards, so: False',{size:15}); cross(160,66,7)
```
Without a rule, Py compares **identity**: these are two cards, so the answer is `False`.

```scene alt="Py now has the rule compare x and y, and says True."
ground(204); box(38,84,66,38,'(3, 4)',{mono:true,fill:'g'}); box(216,84,66,38,'(3, 4)',{mono:true,fill:'g'}); person(160,202,{who:'py',mood:'happy',pose:'both'}); text(160,40,'same x, same y: True',{size:15}); tick(160,64,8)
```
With `__eq__` you give Py the rule: compare the values.
:::

## Python's own rule is identity

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y


a = Point(3, 4)
b = Point(3, 4)
print(a == b)
print(a == a)
```

`a == b` asks `a` through the special method `__eq__`. Your class has none, so it uses the one that every object has, which says: equal only if it is the very same object.

## Give it your rule

```python run type hl=6-9
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)


a = Point(3, 4)
b = Point(3, 4)
print(a == b, a != b, a is b)
print(a == "somewhere")
```

- Comparing two tuples compares x and y in one go.
- `!=` comes free: Python turns the answer of `__eq__` round.
- `NotImplemented` means "I don't know this kind of thing, ask the other side". When neither side knows, Python goes back to identity, and two different objects give `False`.

::: trap Returning False too early, or not checking at all
```python error=AttributeError
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y


print(Point(3, 4) == None)
```
Without the check, comparing with anything else breaks the program. And if you answer `False` where you mean "I don't know", another class never gets the chance to say yes. `NotImplemented` is the polite answer.
:::

## The promise about hash

Sets and dictionaries find things quickly by their **hash**: a number computed from the value, which says which shelf to look on. So there is a promise:

::: idea The contract
If two objects are equal, their hashes must be equal. And the hash must not change while the object is in a set or is a key.
:::

```scene w=640 h=214 alt="A set as a row of numbered shelves. Py takes the hash of a card, 5, and goes straight to shelf 5, where the equal card lies." cap="Py computes the hash and goes straight to that shelf. Only there does it compare with ==. If equal cards had different hashes, Py would look on the wrong shelf."
ground(194); const p=person(56,192,{who:'py',look:'r',pose:'give',mood:'happy'}); held(p,'(3, 4)',{dx:14,w:58}); text(196,112,'hash: 5',{size:15,mono:true}); arrow([150,126],[250,126],{c:'b'}); cells(272,104,['','','','',''  ,['(3,4)','y'],''],{cw:50,h:44,size:12.5,idx:true}); arrow([252,86],[546,96],{bend:-.16,c:'b'}); text(420,34,'straight to shelf 5',{size:15})
```

When you write `__eq__` and no `__hash__`, Python takes the hash away, because it can no longer trust it:

```python error=TypeError
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)


places = {Point(3, 4)}
```

Give it back, from the **same values** that `__eq__` compares:

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))


places = {Point(3, 4), Point(3, 4), Point(0, 1)}
print(len(places))
print(Point(3, 4) in places)
```

::: predict Change it while it is in the set
`Point` is the class from above, with `__eq__` and `__hash__`.

```python run
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))


p = Point(3, 4)
places = {p}
p.x = 100
print(p in places)
print(len(places))
```
---
`False`, although the set still holds it. The card lies on the shelf of its old hash, and Python looks on the shelf of the new one. That is why a hash made from values belongs only in objects that never change. [Dataclasses](@dataclasses) can make such objects for you with one word.
:::

::: exercise Email addresses
Write a class `Email` where `Email("Asha@Mail.com")` equals `Email("asha@mail.com")`, and a set keeps only one of them.
---
```python run
class Email:
    def __init__(self, text):
        self.text = text

    def key(self):
        return self.text.casefold()

    def __eq__(self, other):
        if not isinstance(other, Email):
            return NotImplemented
        return self.key() == other.key()

    def __hash__(self):
        return hash(self.key())


print(len({Email("Asha@Mail.com"), Email("asha@mail.com")}))
```
Both methods use the same `key()`. So they cannot drift apart, and the promise is kept.
:::

::: quiz Two objects have the same hash. Are they equal?
- [ ] Always
- [x] Not necessarily
- [ ] Never
---
Different values may land on the same shelf by chance. That is allowed: Python then compares with `==`. Only the other direction is a must: equal objects need equal hashes.
:::

::: recap
- `is` asks for the same object, `==` asks `__eq__`.
- Return `NotImplemented` for things you do not know.
- Equal objects must have equal hashes, made from the same values.
- Write a `__hash__` only for objects that do not change.
:::
