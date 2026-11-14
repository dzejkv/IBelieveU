# Recording script: Use Cases and Use-Case Diagrams

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/05-use-case-diagrams`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (42 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Who, and what for

1. A use-case diagram shows two things: who uses the system, and what it does for them.
2. Actors are roles, drawn outside the box. Use cases are goals, drawn as ovals inside it.
3. The box is the system boundary. Anything inside is what we build; anything outside talks to it.

### Include: every time

4. Booking a walk always checks whether a walker is free.
5. Check Walker Availability happens every single time Book Walk runs.
6. Include: the arrow goes from Book Walk to Check Walker Availability, because the base needs it every time.
7. The arrow points to the shared piece. Read it as: Book Walk always uses Check Walker Availability.

### Extend: only sometimes

8. Adding a second dog happens only when an owner has two dogs.
9. Add a Second Dog happens only now and then, under a condition.
10. Extend: the arrow goes from Add a Second Dog back to Book Walk. The base is complete without it.
11. This arrow points the other way, back to the base. That direction is the most common mistake on exams.

### Generalization: a kind of

12. A repeat walk is a special kind of booking: same steps, plus a schedule.
13. Book Repeat Walk happens as a special kind of Book Walk.
14. Generalization: a solid line with a hollow triangle at Book Walk, the general one.
15. A hollow triangle at the general use case. Always, sometimes, a kind of: that test picks the relationship.

### Can it be an actor?

16. Interviews produce names of all kinds. Only roles and outside systems are actors.
17. Row 1: "Dog owner".
18. None of the questions fits, so: Actor (role).
19. Row 2: "Mia Kurt".
20. Is it one specific person? Yes, so: Not an actor: use the role.
21. Row 3: "The bookings database".
22. Is it part of the system itself? Yes, so: Not an actor: it is inside.
23. Row 4: "Card payment service".
24. Is it another system outside ours? Yes, so: Actor (external system).
25. Row 5: "Pawtrail's investor".
26. Does it never use the system? Yes, so: Stakeholder, not an actor.
27. Row 6: "Walker".
28. None of the questions fits, so: Actor (role).
29. Row 7: "SMS gateway".
30. Is it another system outside ours? Yes, so: Actor (external system).
31. Totals: Actor (role) 2, Not an actor: use the role 1, Not an actor: it is inside 1, Actor (external system) 2, Stakeholder, not an actor 1.
32. A stakeholder can affect the system without ever using it. An actor has to interact with it.

### Check the draft

33. Here is a first draft. Let the checklist read it, one rule at a time.
34. Every actor stands outside the system boundary? No: "Walker".
35. Every actor is a role, not a person? No: "Mia".
36. No line joins two actors? No: the line Coordinator to Walker.
37. Every use case is a goal, not a button or a step? No: "Tap Pay Button".
38. Every use case has an actor, or is included or extended? No: "Take Payment", "Write Walk Report".
39. Include points from the base use case to the shared one? No: the line Take Payment to Book Walk.
40. Extend is only for behavior that happens sometimes? No: the line Send Confirmation to Book Walk.
41. 8 problems to fix before anyone else reads this diagram.
42. Eight problems. Notice that the reversed include also left Take Payment with no actor at all.
