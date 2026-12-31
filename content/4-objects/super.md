---
title: super and the order of parents
lead: "A child often wants the parent's method and a little more. super() calls the next class in line. With two parents, that line has an exact order you can print."
docs: "super | https://docs.python.org/3/library/functions.html#super; Multiple inheritance | https://docs.python.org/3/tutorial/classes.html#multiple-inheritance; The method resolution order (written for Python 2.3, still the rule) | https://docs.python.org/3/howto/mro.html"
---
::: strip
```scene alt="Om has filled in the box school. The box name above it is only a dashed outline, and Asha asks where the name is."
ground(204); box(118,96,86,34,'name',{dash:true,mono:true,tc:'dim'}); box(118,140,86,34,'school',{fill:'y',mono:true}); person(56,202,{who:'om',look:'r',pose:'point',mood:'happy',k:1.1}); person(262,202,{who:'asha',look:'l',mood:'worried',say:'Where is\nthe name?'})
```
The child writes its own `__init__`. Now the parent's does not run, and the name is missing.

```scene alt="Om asks Asha behind him: you first, please. Asha puts the name in."
ground(204); const a=person(262,202,{who:'asha',look:'l',pose:'give',mood:'happy'}); box(118,96,86,34,'name',{fill:'g',mono:true}); person(56,202,{who:'om',look:'r',pose:'wave',mood:'happy',k:1.1,say:'You first,\nplease.',sx:62})
```
`super().__init__(name)` says: parent, do your part first.

```scene alt="Then Om adds his school below the name. The object is complete."
ground(204); box(118,96,86,34,'name',{fill:'g',mono:true}); box(118,140,86,34,'school',{fill:'y',mono:true}); person(56,202,{who:'om',look:'r',pose:'point',mood:'happy',k:1.1}); person(262,202,{who:'asha',look:'l',mood:'happy',pose:'cheer'})
```
Then the child adds its own part. Nothing is written twice.
:::

## Do the parent's part first

::: trap An __init__ that forgets its parent
```python error=AttributeError
class Person:
    def __init__(self, name):
        self.name = name


class Student(Person):
    def __init__(self, name, school):
        self.school = school


om = Student("Om", "Green Hill")
print(om.name)
```
`Student` has its own `__init__`, so the one in `Person` never runs. Nobody stored the name.
:::

```python run type hl=8
class Person:
    def __init__(self, name):
        self.name = name


class Student(Person):
    def __init__(self, name, school):
        super().__init__(name)
        self.school = school


om = Student("Om", "Green Hill")
print(om.name, om.school)
```

`super()` finds the next class in line and calls its method on the same object. It works for every method, not only for `__init__`:

```python run
class Person:
    def __init__(self, name):
        self.name = name

    def show(self):
        return self.name


class Student(Person):
    def show(self):
        return super().show() + ", student"


print(Student("Om").show())
```

## Two parents

A class may have more than one parent. Small classes that add one ability are called **mixins**.

```python run
class Document:
    def __init__(self, text):
        self.text = text

    def show(self):
        return self.text


class Loud:
    def show(self):
        return super().show().upper()


class Framed:
    def show(self):
        return f"[ {super().show()} ]"


class Poster(Framed, Loud, Document):
    pass


print(Poster("tea is ready").show())
print([c.__name__ for c in Poster.__mro__])
```

`__mro__` is the **method resolution order**: the exact line in which Python searches. `super()` means "the next one in this line". So `Framed` calls `Loud`, although `Loud` is not its parent.

```scene w=640 h=236 alt="Five friends in a row with signs: Poster, Framed, Loud, Document, object. The call show goes from Poster to Framed to Loud to Document, and the text comes back." cap="The line for Poster. Every super().show() hands the call one place to the right, and the text comes back the same way."
ground(204); [['om','Poster'],['asha','Framed'],['ravi','Loud'],['meera','Document'],['kabir','object']].forEach(([w,t],i)=>{person(64+i*128,202,{who:w,look:i<4?'r':'l',pose:i>0&&i<3?'point':'stand',mood:i<4?'happy':'calm',tag:t,k:w=='om'?1.15:1}); if(i>0&&i<3) text(128+i*128,114,'super()',{size:13,mono:true,c:'b'}); if(i<3) arrow([98+i*128,60],[158+i*128,60],{c:'b'})}); text(64,64,'show()',{mono:true,size:14}); arrow([448,34],[70,34],{c:'g',bend:0}); text(262,24,'the text comes back',{size:14,c:'g'})
```

## The diamond

When two parents share a parent, the drawing looks like a diamond. The danger would be that the class at the top runs twice. It does not:

```python run
class Base:
    def setup(self):
        print("Base")


class Left(Base):
    def setup(self):
        print("Left")
        super().setup()


class Right(Base):
    def setup(self):
        print("Right")
        super().setup()


class Child(Left, Right):
    def setup(self):
        print("Child")
        super().setup()


Child().setup()
```

`Base` runs once, at the end. The order follows two rules: a child comes before its parents, and parents keep the order in which you wrote them.

::: trap Calling the parent by name
```python run
class Base:
    def setup(self):
        print("Base")


class Left(Base):
    def setup(self):
        Base.setup(self)


class Right(Base):
    def setup(self):
        Base.setup(self)


class Child(Left, Right):
    def setup(self):
        Left.setup(self)
        Right.setup(self)


Child().setup()
```
Now `Base` runs twice. If it opened a file or booked a seat, it would do so twice. With `super()` everywhere, each class has its turn exactly once.
:::

::: predict Change the order of the parents
Now `Loud` stands before `Framed`, and `Framed` puts marks for bold text around it. What comes out?

```python run
class Document:
    def show(self):
        return "tea"


class Loud:
    def show(self):
        return super().show().upper()


class Framed:
    def show(self):
        return f"<b>{super().show()}</b>"


class Poster(Loud, Framed, Document):
    pass


print(Poster().show())
```
---
`Loud` comes first in the line, so it works on the finished result, and turns the marks into capitals too. The order of parents is part of the program.
:::

::: exercise A teacher
Write `Teacher`, a child of `Person`. It has a name and a list of subjects. `show()` gives `Meera: Python, Maths`, using the parent's `show()` for the name.
---
```python run
class Person:
    def __init__(self, name):
        self.name = name

    def show(self):
        return self.name


class Teacher(Person):
    def __init__(self, name, subjects):
        super().__init__(name)
        self.subjects = subjects

    def show(self):
        return f"{super().show()}: {', '.join(self.subjects)}"


print(Teacher("Meera", ["Python", "Maths"]).show())
```
If `Person` shows a title with the name one day, the teacher gets it for free.
:::

::: quiz In a class with several parents, whom does `super()` call?
- [ ] Always the first parent of the class where it is written
- [x] The next class in the `__mro__` of the object
- [ ] All parents, one after the other
---
The line belongs to the class of the **object**. The same `super()` in `Loud` can lead to different classes in different posters.
:::

::: recap
- A child's `__init__` hides the parent's. Call `super().__init__(...)`.
- `super()` is the next class in the `__mro__`, which is not always the parent.
- In a diamond, every class runs once if all use `super()`.
- Keep it shallow. Two levels and small mixins are plenty.
:::
