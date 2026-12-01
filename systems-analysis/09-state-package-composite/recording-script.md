# Recording script: State Machine, Package and Composite Structure Diagrams

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/09-state-package-composite`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (47 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### One object, its whole life

1. A sequence diagram follows one scenario across many objects. A behavioral state machine follows one object across all the use cases that touch it.
2. Last week, the walk had the most creates, updates and deletes. So here is the life of one walk.
3. A state is what the object is like at one moment, for example Scheduled. An event is what makes it change, for example the walker pressing Start.

### Events move the object

4. A walk is booked, assigned, walked and paid. Send the events one by one.
5. The object is created and enters Requested.
6. "assign": Requested → Scheduled. The class needs an operation for it: assignWalker().
7. "start": Scheduled → In Progress. The class needs an operation for it: start().
8. "finish": In Progress → Completed. The class needs an operation for it: finish().
9. "charge [card ok]": Completed → Paid. The class needs an operation for it: charge().
10. "1 year passes": the object reaches the final state and is deleted.
11. Its whole life: Requested → Scheduled → In Progress → Completed → Paid, then deleted.
12. A guard in brackets decides between two transitions for the same event: the card is accepted or declined, never both. And "one year passes" is an event too: time passing can change an object.

### An event that does not fit

13. Now the walker presses Finish before pressing Start.
14. The object is created and enters Requested.
15. "assign": Requested → Scheduled. The class needs an operation for it: assignWalker().
16. "finish" while Scheduled: no transition with that label leaves this state, so nothing happens.
17. "start": Scheduled → In Progress. The class needs an operation for it: start().
18. "finish": In Progress → Completed. The class needs an operation for it: finish().
19. It is now Completed. 1 event changed nothing.
20. No transition leaves Scheduled with "finish", so nothing happens. If the business says that should be possible, the diagram is missing a transition.

### Check a draft

21. A faulty draft. Three checks catch the usual mistakes.
22. Every activity has a way out (no black holes)? No: "Reassigning".
23. Every activity has a way in (no miracles)? No: "Refunded".
24. Guards on the same event never overlap? No: the line Scheduled to Delayed, the line Scheduled to Reassigning.
25. 4 problems to fix before anyone else reads this diagram.
26. Reassigning is a black hole: a walk gets in and never out. Refunded is a miracle: nothing ever leads to it. And a walker exactly fifteen minutes late fits both guards.

### States or subclasses?

27. Sometimes a class diagram shows subclasses that are really states.
28. Row 1: "Puppy and Adult (a dog)".
29. Does one object move from one to the other over time? Yes, so: States of one class.
30. Row 2: "Requested and Scheduled (a walk)".
31. Does one object move from one to the other over time? Yes, so: States of one class.
32. Row 3: "Owner and Walker (a person)".
33. None of the questions fits, so: Subclasses.
34. Row 4: "New and Experienced (a walker)".
35. Does one object move from one to the other over time? Yes, so: States of one class.
36. Row 5: "CardPayment and VoucherPayment".
37. None of the questions fits, so: Subclasses.
38. Totals: States of one class 3, Subclasses 2.
39. A puppy grows into an adult dog, so Puppy is a state, not a kind of dog. An owner never turns into a walker object, so those stay subclasses.

### Layers and packages

40. Moving on to design, classes are grouped into packages, and packages sit on layers. A dashed arrow means: depends on.
41. Change the Walks package and see what else may have to change.
42. Walks changes.
43. Booking Screens depends on Walks, so it may have to change too.
44. Walk DAM depends on Walks, so it may have to change too.
45. 2 other packages may have to change: Booking Screens, Walk DAM.
46. The screens and the data access class depend on Walks, so they may change. Walks depends on neither of them, so switching the database never touches the problem domain.

### Composite structure

47. A composite structure diagram looks inside one class. A group walk is made of parts: one leader, two or three dogs and one route, and the lines show which parts work together.
