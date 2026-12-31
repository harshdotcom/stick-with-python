---
title: How to use this course
lead: Watch the scene, type the program, guess what it prints, then break it. Reading alone teaches you to recognise Python, not to write it.
---
::: strip
```scene alt="Meera looks at a comic panel and smiles."
ground(204); person(60,202,{who:'meera',look:'r',mood:'happy',pose:'point',say:'I see!'}); box(120,70,170,96,'',{fill:'w'}); person(170,162,{who:'om',k:.62,look:'r',mood:'happy'}); box(210,118,40,28,'5',{mono:true,fill:'y'}); line(182,132,210,132,{c:'b'})
```
**1. Watch.** Look at the scene. Say in your own words what happens.

```scene alt="Meera sits at a table and types on a laptop."
ground(204); person(92,202,{who:'meera',look:'r',mood:'calm',hr:[150,142,1],hl:[146,146,1]}); table(118,204,130,{h:46}); laptop(184,158,'price = 5',{w:92,h:54,size:13})
```
**2. Type.** Your fingers find mistakes that your eyes read over.

```scene alt="Meera changes a character. A spark comes out of the laptop. She smiles."
ground(204); person(92,202,{who:'meera',look:'r',mood:'happy',pose:'point',say:'What if ...'}); table(138,204,130,{h:46}); laptop(204,158,'pric = 5',{w:92,h:54,size:13,fill:'r'}); spark(262,92,15)
```
**3. Break it.** Change one thing and guess first. Being wrong is where you learn.
:::

## What is in a lesson

| You see | You do |
| --- | --- |
| A scene with stick figures | Explain it aloud before you read on |
| **Type it here** | Type the program, character by character. The page shows the first slip |
| **Run** | Change the program and run it in the page |
| **Predict** | Say your answer before you open the solution |
| **Step by step** | Press "Next step" and watch the names and objects. These pictures come from a real run |
| **Watch out** | A mistake that nearly everyone makes, with its real message |
| **Exercise** | Try for ten minutes before you look |
| **Question** | It comes back later in the [review](review.html) |

## The cast

**Py** wears the yellow cap. Py is the interpreter, the program that reads your code and does what it says. Not what you meant, what it **says**. All the others are people like you and me. A yellow tag is a name, a blue string leads from a name to its object, and green means a result.

## A plan that works

- **One or two lessons a day.** Half an hour every day beats one long Sunday.
- **Start with yesterday.** Before the new lesson, write yesterday's program again without looking.
- **Do every project.** There is one at the end of each part. This is where the pieces grow together.
- **Review.** The [review page](review.html) brings questions back after 1, 3, 7, 16 and 35 days, shortly before you would forget them.

Your progress is kept in this browser only. Nothing is sent anywhere.

::: idea When are you allowed to go on?
When you can write the program of the lesson from an empty file, and say why each line is there. Not earlier. It feels slow for two weeks, and then it becomes fast.
:::

## If you know another language already

Read the scenes and the "Watch out" boxes of parts 1 and 2 quickly, but do not skip [names and objects](@names), [two names for one list](@aliasing) and [the default trap](@default-trap). There Python differs from what you expect. Begin to work seriously in part 3.
