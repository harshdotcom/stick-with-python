::: trace Two names, one list
```python run
team = ["Asha", "Ravi"]
crew = team
crew.append("Om")
print(team)
```
@ 1 | Python makes a list, and the name `team` holds on to it.
@ 2 | No copy is made. `crew` holds on to the **same** list.
@ 3 | Om joins the one list there is.
@ 4 | So `team` shows three people, although we never touched `team`.
:::
