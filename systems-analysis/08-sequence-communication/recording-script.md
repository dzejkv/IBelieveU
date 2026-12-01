# Recording script: Sequence and Communication Diagrams

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/08-sequence-communication`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (57 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### How objects work together

1. Use cases say what the system does, and the class diagram what it knows. Behavioral models show how the objects work together over time.
2. A sequence diagram puts the actor and the objects across the top. Time runs down the dashed lifelines.
3. A message is one object asking another to do something, like calling a function.

### One scenario, message by message

4. Mia books a walk for her two dogs, and a walker is free.
5. Time runs from top to bottom. Read the messages in that order.
6. 1: bookWalk(date, dogs). Mia asks the scheduler for a walk on Saturday at ten.
7. A loop frame, loop [for each dog]: the next 2 messages run 2 times.
8. 2: getSize() (dog 1 of 2). The scheduler asks the dog for its size: big dogs need a walker who can handle them.
9. size (dog 1 of 2). The size comes back.
10. 2: getSize() (dog 2 of 2). The scheduler asks the dog for its size: big dogs need a walker who can handle them.
11. size (dog 2 of 2). The size comes back.
12. 3: findFreeWalker(date, sizes). The scheduler looks for a walker who is free at ten and fits the dogs.
13. rami. Rami is free.
14. 4: create(date, dogs, rami). The scheduler creates the walk. Its box sits lower, because it did not exist before this moment.
15. confirmation. The confirmation goes back to Mia.
16. 9 messages in this scenario.
17. Solid arrows are calls, dashed arrows are the answers. The loop frame repeats its messages once for each dog.

### Another scenario, another diagram

18. Same use case, but this time nobody is free.
19. Time runs from top to bottom. Read the messages in that order.
20. 1: bookWalk(date, dogs). Mia asks the scheduler for a walk on Saturday at ten.
21. A loop frame, loop [for each dog]: the next 2 messages run 2 times.
22. 2: getSize() (dog 1 of 2). The scheduler asks the dog for its size: big dogs need a walker who can handle them.
23. size (dog 1 of 2). The size comes back.
24. 2: getSize() (dog 2 of 2). The scheduler asks the dog for its size: big dogs need a walker who can handle them.
25. size (dog 2 of 2). The size comes back.
26. 3: findFreeWalker(date, sizes). The scheduler looks for a walker who is free at ten and fits the dogs.
27. nobody. Nobody is free at ten.
28. 4: addRequest(date, dogs). The scheduler puts the request on the waitlist.
29. place 3. Mia's request is third in line.
30. waitlisted, place 3. Mia hears that she is on the waitlist, in third place.
31. 10 messages in this scenario.
32. Each path through the activity diagram is a scenario, and each scenario gets its own instance sequence diagram. That keeps every diagram simple enough to check.

### The same messages, around the links

33. A communication diagram shows the same messages, but there is no time line. The numbers give the order.
34. Time runs from top to bottom. Read the messages in that order.
35. 1: bookWalk(…). Mia asks the scheduler for a walk.
36. An asterisk marks iteration: the next 1 message run 2 times.
37. *2: getSize() (dog 1 of 2). The scheduler asks each dog for its size. The asterisk says this repeats.
38. *2: getSize() (dog 2 of 2). The scheduler asks each dog for its size. The asterisk says this repeats.
39. 3: findFreeWalker(…). The scheduler finds a free walker.
40. 4: create(…). The scheduler creates the walk.
41. 5 messages in this scenario.
42. A sequence diagram is best for checking the order step by step. A communication diagram is best for seeing who works with whom.

### The CRUDE matrix

43. Now collect every message from every sequence diagram into one matrix. The row sends, the column receives.
44. "bookWalk(date, dogs)": Owner sends an execute to Scheduler, so E goes in Owner:Scheduler.
45. "getSize()": Scheduler sends a read to Dog, so R goes in Scheduler:Dog.
46. "findFreeWalker(date, sizes)": Scheduler sends a read to Walker, so R goes in Scheduler:Walker.
47. "create(date, dogs, walker)": Scheduler sends a create to Walk, so C goes in Scheduler:Walk.
48. "addRequest(date, dogs)": Scheduler sends an update to Waitlist, so U goes in Scheduler:Waitlist.
49. "openWaitlist(date)": Coordinator sends a create to Waitlist, so C goes in Coordinator:Waitlist.
50. "registerDog(name, size)": Owner sends a create to Dog, so C goes in Owner:Dog.
51. "changeTime(time)": Owner sends an update to Walk, so U goes in Owner:Walk.
52. "cancel()": Owner sends a delete to Walk, so D goes in Owner:Walk.
53. "start()": Walker sends an update to Walk, so U goes in Walker:Walk.
54. "finish(minutes)": Walker sends an update to Walk, so U goes in Walker:Walk.
55. Every class created somewhere? No: nothing creates Walker. A use case is missing.
56. Walk receives the most C, U and D entries (4). Its state changes often: draw a state machine for it.
57. Two findings. Nothing creates a walker, so a use case like Register Walker is missing. And a walk is created, updated and deleted from many places, so it deserves a state machine next week.
