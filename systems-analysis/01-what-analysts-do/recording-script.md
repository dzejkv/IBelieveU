# Recording script: Introduction to Systems Analysis and Design

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/01-what-analysts-do`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (66 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Meet Pawtrail

1. Hi, I'm Jenny. Pawtrail is a small dog-walking service, and it wants an app.
2. Owners would book walks, walkers would do them, and a coordinator would match the two.
3. Before anyone writes code, an analyst asks one question: will this create value for Pawtrail?
4. Value usually means more money coming in, or less money going out. A nice app that nobody needs has no value.

### Four phases, one direction

5. Every project passes through four phases: planning, analysis, design and implementation.
6. Watch the token travel through them.
7. A phase is a big stage. A deliverable is the document or file a phase hands to the next one.
8. One token sits on the start node.
9. Planning asks why. The sponsor's system request and a feasibility study go to the approval committee.
10. The token reaches a decision: Does the committee approve the request?
11. Decision: Does the committee approve the request? The guard [yes] holds, so only that arrow is followed.
12. Analysis asks who, what, where and when. It ends with the system proposal.
13. Design decides how the system will work. Its deliverable is the system specification.
14. The token reaches a decision: At the end of design, is the project still worth doing?
15. Decision: At the end of design, is the project still worth doing? The guard [yes] holds, so only that arrow is followed.
16. Implementation builds, tests and installs the system, with a training plan and a support plan.
17. The token reaches the activity final node.
18. Activity final: the whole activity stops, along with every other path.
19. Each phase refines the one before it: from a request, to a proposal, to a specification, to a working system.

### A project can be stopped

20. The diamonds are decisions. If the approval committee says no, the project stops right there.
21. One token sits on the start node.
22. Planning asks why. The sponsor's system request and a feasibility study go to the approval committee.
23. The token reaches a decision: Does the committee approve the request?
24. Decision: Does the committee approve the request? The guard [no] holds, so only that arrow is followed.
25. The token reaches a flow final node.
26. Flow final: this path stops here. Any other token carries on.
27. Stopping early is not a failure. It is the cheapest moment to stop a project that would not pay off.

### Phase, step, technique, deliverable

28. Four words that sound alike. A phase contains steps, a step uses techniques, and a step produces deliverables.
29. Row 1: "Analysis".
30. Is it a major stage of the project? Yes, so: Phase.
31. Row 2: "Project initiation".
32. Is it a piece of work inside a stage? Yes, so: Step.
33. Row 3: "Observation".
34. Is it a method used to carry out a step? Yes, so: Technique.
35. Row 4: "System specification".
36. None of the questions fits, so: Deliverable.
37. Row 5: "Implementation".
38. Is it a major stage of the project? Yes, so: Phase.
39. Row 6: "Program design".
40. Is it a piece of work inside a stage? Yes, so: Step.
41. Row 7: "Document analysis".
42. Is it a method used to carry out a step? Yes, so: Technique.
43. Row 8: "Project plan".
44. None of the questions fits, so: Deliverable.
45. Totals: Phase 2, Step 2, Technique 2, Deliverable 2.
46. Two of each. If you can sort these, you can read any SDLC diagram.

### Code is not enough

47. Pawtrail's first launch week. The app worked, and still eight things went wrong.
48. Each problem comes from a complexity nobody thought about.
49. Row 1: "Two walkers accepted the same walk at the same second.".
50. Is it about code, data or hardware? Yes, so: Technical.
51. Row 2: "Walkers switched the app off: nobody had asked how they plan their day.".
52. Is it about how people feel about using it? Yes, so: Psychological.
53. Row 3: "The live map of walkers was public, with no consent form.".
54. Is it about a law or a contract? Yes, so: Legal.
55. Row 4: "The map service bills per request, and the bill doubled the budget.".
56. Is it about money: the budget or running costs? Yes, so: Financial.
57. Row 5: "Two developers built the same payment screen; nobody split the work.".
58. Is it about planning and coordinating the work? Yes, so: Managerial.
59. Row 6: "The phone field rejects +387 numbers.".
60. None of the questions fits, so: Cultural.
61. Row 7: "Owners could read every walker's complaint history.".
62. Is it about fairness or confidential information? Yes, so: Ethical.
63. Row 8: "Flyers were printed for every street in town.".
64. Is it about energy or waste? Yes, so: Environmental.
65. Totals: Technical 1, Psychological 1, Legal 1, Financial 1, Managerial 1, Cultural 1, Ethical 1, Environmental 1.
66. Only one of the eight was a coding problem. That is why systems analysis exists.
