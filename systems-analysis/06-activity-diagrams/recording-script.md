# Recording script: Activity Diagrams and Use-Case Descriptions

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/06-activity-diagrams`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (44 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### A process, step by step

1. An activity diagram shows one process from start to finish. This one handles a walk request at Pawtrail.
2. Rounded boxes are actions, the diamond is a decision, and the black bars split and rejoin parallel work.
3. A token is an imaginary marker. Following it shows exactly what happens, and in which order.

### Decision, then fork and join

4. Saturday at ten, and a walker is free. Follow the token.
5. One token sits on the start node.
6. Receive Request: an owner asks for a walk on Saturday at ten.
7. The token reaches a decision: Is a walker free at that time?
8. Decision: Is a walker free at that time? The guard [yes] holds, so only that arrow is followed.
9. The token reaches a fork.
10. A fork: 2 tokens leave at once, one per arrow. These paths run in parallel.
11. Notify Owner: the walk is confirmed.
12. Block Calendar: the walker's ten o'clock slot is taken.
13. A token reaches the join.
14. A token reaches the join.
15. The join has 1 of 2 tokens. It waits for the rest.
16. All 2 tokens have arrived, so the join lets one token through.
17. Take Deposit: only now that both parallel steps are done.
18. The token reaches the activity final node.
19. Activity final: the whole activity stops, along with every other path.
20. A decision picks one path. A fork runs both paths at once, and the join waits until every one of them has arrived.

### Flow final, not activity final

21. Now nobody is free.
22. One token sits on the start node.
23. Receive Request: an owner asks for a walk on Saturday at ten.
24. The token reaches a decision: Is a walker free at that time?
25. Decision: Is a walker free at that time? The guard [no] holds, so only that arrow is followed.
26. Add to Waitlist: nobody is free, so the request waits.
27. The token reaches a flow final node.
28. Flow final: this path stops here. Any other token carries on.
29. The circle with a cross stops only this path. The bullseye at the bottom would have stopped the whole activity.

### A black hole

30. A faulty draft. Follow the token when a walker is free.
31. One token sits on the start node.
32. Receive Request.
33. The token reaches a decision: Is a walker free?
34. Decision: Is a walker free? The guard [yes] holds, so only that arrow is followed.
35. Assign Walker.
36. Nothing leaves "Assign Walker": the token is stuck there. That is a black hole.
37. Assign Walker has no way out, so the process can never finish. That is called a black hole.

### Check the draft

38. Three checks catch most mistakes in activity diagrams.
39. Every activity has a way out (no black holes)? No: "Assign Walker".
40. Every activity has a way in (no miracles)? No: "Send Invoice".
41. Every arrow out of a decision has a guard? No: the line Is a walker free? to Add to Waitlist.
42. 3 problems to fix before anyone else reads this diagram.
43. Send Invoice can never start, because nothing leads to it: a miracle. And one arrow out of the decision has no guard.
44. Next, the same steps become the normal flow of events in a use-case description.
