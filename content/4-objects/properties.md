---
title: Properties, the polite guard
lead: "Start with plain attributes. When one of them needs a rule, a property puts a guard at the door, and nobody who uses the class has to change a line."
docs: "property | https://docs.python.org/3/library/functions.html#property; Private variables | https://docs.python.org/3/tutorial/classes.html#private-variables"
---
::: strip
```scene alt="Ravi throws minus 40 into an open box labelled level. Nobody stops him."
ground(204); const p=person(74,202,{who:'ravi',look:'r',pose:'give',mood:'happy'}); held(p,'-40',{fill:'r',dx:14,dy:-4}); arrow([146,112],[210,136],{bend:-.2}); crate(214,144,70,58,'level',{size:16})
```
An open box: anybody can put in anything, even a level of minus 40.

```scene alt="Tara guards a door with the sign level. She stops Ravi with his minus 40."
ground(204); door(262,204,{label:'level',w:52}); const p=person(56,202,{who:'ravi',look:'r',pose:'give',mood:'sad'}); held(p,'-40',{fill:'r',dx:12}); person(196,202,{who:'tara',look:'l',pose:'stop',mood:'angry',say:'0 to 100 only.',sx:176})
```
A **property** puts a guard at the door. Bad values stay outside.

```scene alt="Asha brings 80. Tara lets it in and smiles. Asha writes the same line as before."
ground(204); door(262,204,{label:'level',w:52}); const p=person(56,202,{who:'asha',look:'r',pose:'give',mood:'happy'}); held(p,'80',{fill:'g',dx:12}); person(196,202,{who:'tara',look:'l',mood:'happy',pose:'wave'}); text(100,30,'tank.level = 80',{mono:true,size:15}); tick(196,24,8)
```
Good values walk through. The line `tank.level = 80` looks as it always did.
:::

## A value that is worked out

Some values should never be stored, because they follow from others. A method can work them out. With `@property` in front, you read it **without brackets**:

```python run type hl=6,7
class Room:
    def __init__(self, length, width):
        self.length = length
        self.width = width

    @property
    def area(self):
        return self.length * self.width


room = Room(4, 3)
print(room.area)
room.width = 5
print(room.area)
```

`room.area` looks like an attribute. Behind it, the method runs each time, so the area is never out of date.

```python error=AttributeError
class Room:
    @property
    def area(self):
        return 12


Room().area = 50
```

A property without a setter can only be read. For an area that is what you want.

## A guard on the way in

A **setter** runs when somebody assigns. It has the same name, and the line above it says `@level.setter`.

```python run hl=9-13
class Tank:
    def __init__(self, level):
        self.level = level          # already goes through the setter

    @property
    def level(self):
        return self._level

    @level.setter
    def level(self, value):
        if not 0 <= value <= 100:
            raise ValueError(f"level must be 0 to 100, not {value}")
        self._level = value


tank = Tank(80)
tank.level += 15
print(tank.level)
try:
    tank.level = -40
except ValueError as error:
    print("Refused:", error)
print(tank.level)
```

The real value sits in `_level`. Even `__init__` writes `self.level`, not `self._level`, so that a tank can never start with a wrong value.

::: trap The setter that calls itself
```python error=RecursionError
class Tank:
    @property
    def level(self):
        return self.level

    @level.setter
    def level(self, value):
        self.level = value


Tank().level = 80
```
Inside the setter, `self.level = value` goes to the setter again, for ever. The stored value needs a different name: `self._level`.
:::

## One underscore, two underscores

- `_level`, one underscore: "This is mine. You can see it, but please don't rely on it." Python does not stop anybody. It is a promise between people.
- `__pin`, two underscores in front, none behind: Python renames it inside the class to `_Card__pin`. This is **name mangling**. It exists so that a subclass does not overwrite the name by accident. It is no lock.

```python run
class Card:
    def __init__(self, pin):
        self.__pin = pin

    def check(self, pin):
        return pin == self.__pin


card = Card("4711")
print(card.check("4711"))
print(vars(card))
```

::: idea Do not write getters and setters in advance
Other languages teach `get_level()` and `set_level()` for everything. In Python, begin with a plain attribute. If it needs a rule one day, make it a property. The code that uses it stays the same.
:::

::: predict What is printed?
```python run
class Circle:
    def __init__(self, r):
        self.r = r

    @property
    def size(self):
        print("working it out")
        return 2 * self.r


c = Circle(5)
c.r = 10
print(c.size + c.size)
```
---
The method runs for **every** reading, so the message appears twice, and then 40. If the work is slow, keep the result. The `cached_property` in `functools` does that.
:::

::: exercise A name that is never empty
Write a class `Friend` with a `name`. Spaces around it are removed, and an empty name is refused with a `ValueError`.
---
```python run
class Friend:
    def __init__(self, name):
        self.name = name

    @property
    def name(self):
        return self._name

    @name.setter
    def name(self, value):
        value = value.strip()
        if not value:
            raise ValueError("a friend needs a name")
        self._name = value


f = Friend("  Meera ")
print(repr(f.name))
try:
    f.name = "   "
except ValueError as error:
    print(error)
```
The setter can clean a value as well as refuse it.
:::

::: quiz Why does the class store `_level` and not `level`?
- [ ] An underscore makes the value secret
- [x] The name `level` is taken by the property
- [ ] Python requires an underscore for numbers
---
`self.level` always goes through the property. The value itself needs another place, and `_level` is the usual name for it.
:::

::: recap
- `@property` makes a method that you read like an attribute.
- `@name.setter` runs on every assignment and can refuse a value.
- The value itself lives under another name, usually with `_` in front.
- `_name` is a request to people. `__name` is renamed by Python, and is not a lock.
:::
