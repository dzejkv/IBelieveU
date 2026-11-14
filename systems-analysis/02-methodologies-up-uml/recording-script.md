# Recording script: Development Methodologies, the Unified Process, and UML

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/02-methodologies-up-uml`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (33 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### The SDLC is not a method

1. The SDLC says what must happen. A methodology decides how: in which order, how often, and how much is written down.
2. Here are two plans for the same app. Owners also need two dogs in one walk, and nobody wrote that down.
3. Waterfall finishes each phase before the next. Iterative goes through all the phases again and again, on a small piece each time.

### Waterfall finds it late

4. First the waterfall plan. When does anyone notice the missing requirement?
5. Month 1: Analysis. Nothing to try yet, so the missed requirement stays hidden.
6. Month 2: Analysis. Nothing to try yet, so the missed requirement stays hidden.
7. Month 3: Design. Nothing to try yet, so the missed requirement stays hidden.
8. Month 4: Build everything. Nothing to try yet, so the missed requirement stays hidden.
9. Month 5: Build everything. Nothing to try yet, so the missed requirement stays hidden.
10. Month 6: Test with users. Users try working software and say what is missing.
11. Found in month 6. Everything built before it was built on the wrong idea.
12. Month six. Booking was designed and built for one dog, and now it has to change.

### Iterative finds it early

13. Now the iterative plan, which shows working software every month.
14. Month 1: Build booking, show it to owners. Users try working software and say what is missing.
15. Found after one month, while it is still cheap to change.
16. Month one. The phases are not skipped: each month still plans, analyzes, designs and builds, just on one piece.

### One message, many answers

17. Object-oriented systems send messages. Pawtrail asks every walk for its price.
18. A message is like calling a function on an object. The object's class decides what the function does.
19. walk1 is a SoloWalk. Which price() runs? The system looks it up now, at run time.
20. SoloWalk.price(): €14.00 for 60 minutes, one dog.
21. walk2 is a GroupWalk. Which price() runs? The system looks it up now, at run time.
22. GroupWalk.price(): €9.00, the walker shares the time.
23. walk3 is a PuppyWalk. Which price() runs? The system looks it up now, at run time.
24. PuppyWalk.price(): €11.00 for a short 30-minute walk.
25. voucher1 is a GiftVoucher. Which price() runs? The system looks it up now, at run time.
26. GiftVoucher has no price() at all: a run-time error. That is the risk of dynamic binding.
27. Each class answered in its own way. That is polymorphism, and choosing the method at run time is dynamic binding.
28. The voucher had no price method, so it failed while running. That is the risk to remember.

### Looking up the family tree

29. A lead walker has a phone number, but the LeadWalker class never mentions phone. Where does it come from?
30. LeadWalker does not declare phone. LeadWalker is a-kind-of Walker, so look there.
31. Walker does not declare phone. Walker is a-kind-of Person, so look there.
32. Person declares phone. LeadWalker has it, inherited from Person.
33. Person declares it once, and every subclass inherits it. LeadWalker is a-kind-of Walker, which is a-kind-of Person.
