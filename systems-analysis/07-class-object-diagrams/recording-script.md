# Recording script: Class and Object Diagrams

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/07-class-object-diagrams`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (63 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### What the system knows

1. The functional model shows what the system does. The structural model shows what it knows: the people, places and things, and how they are related.
2. Each class has a name, attributes and, later, operations.
3. A class is a template, like Dog. An object is one real example, like Rex.

### Finding classes in a story

4. One way to find classes is text analysis: read the story and ask what kind of word each one is.
5. Row 1: "owner".
6. None of the questions fits, so: Class.
7. Row 2: "books".
8. Is it a doing verb? Yes, so: Operation.
9. Row 3: "walk".
10. None of the questions fits, so: Class.
11. Row 4: "Rex".
12. Is it a name for one specific thing? Yes, so: Object (an instance).
13. Row 5: "shy".
14. Does it describe a quality? Yes, so: Attribute.
15. Row 6: "is a".
16. Is it a being verb (is a)? Yes, so: Generalization.
17. Row 7: "has".
18. Is it a having verb (has)? Yes, so: Association or aggregation.
19. Totals: Class 2, Operation 1, Object (an instance) 1, Attribute 1, Generalization 1, Association or aggregation 1.
20. A quick first draft, not the final answer. Brainstorming and CRC cards then challenge every candidate.

### Three kinds of relationships

21. Classes relate in three ways: a-kind-of, a-part-of, and everything else.
22. Row 1: "LeadWalker and Walker".
23. Can the first stand in for the second everywhere (a-kind-of)? Yes, so: Generalization.
24. Row 2: "Route and Walk".
25. Is the first a part of the second (a-part-of)? Yes, so: Aggregation.
26. Row 3: "Owner and Dog".
27. None of the questions fits, so: Association.
28. Row 4: "PuppyWalk and Walk".
29. Can the first stand in for the second everywhere (a-kind-of)? Yes, so: Generalization.
30. Row 5: "Walker and Walk".
31. None of the questions fits, so: Association.
32. Totals: Generalization 2, Aggregation 1, Association 2.
33. The test for a-kind-of is substitution: wherever a Walker is expected, a LeadWalker must fit.

### Test the diagram with an example

34. Multiplicities say how many. A walk has one to three dogs; an owner has at least one dog.
35. An object diagram is one concrete example. Does this one fit?
36. Every object is checked against the multiplicity at the far end of each of its associations.
37. w1 is linked to 4 Dogs. Each Walk needs 1..3. It does not fit.
38. rex is linked to 1 Walk. Each Dog needs 0..*. It fits.
39. luna is linked to 1 Walk. Each Dog needs 0..*. It fits.
40. bo is linked to 1 Walk. Each Dog needs 0..*. It fits.
41. kiki is linked to 1 Walk. Each Dog needs 0..*. It fits.
42. mia is linked to 4 Dogs. Each Owner needs 1..*. It fits.
43. rex is linked to 1 Owner. Each Dog needs 1. It fits.
44. luna is linked to 1 Owner. Each Dog needs 1. It fits.
45. bo is linked to 1 Owner. Each Dog needs 1. It fits.
46. kiki is linked to 1 Owner. Each Dog needs 1. It fits.
47. 1 object breaks the multiplicities. Either the example is impossible, or the class diagram is wrong.
48. Walk w1 has four dogs, and the class diagram allows three at most. One of the two must change.

### Three dogs fit

49. Take one dog off the walk and check again.
50. Every object is checked against the multiplicity at the far end of each of its associations.
51. w1 is linked to 3 Dogs. Each Walk needs 1..3. It fits.
52. rex is linked to 1 Walk. Each Dog needs 0..*. It fits.
53. luna is linked to 1 Walk. Each Dog needs 0..*. It fits.
54. bo is linked to 1 Walk. Each Dog needs 0..*. It fits.
55. kiki is linked to 0 Walks. Each Dog needs 0..*. It fits.
56. mia is linked to 4 Dogs. Each Owner needs 1..*. It fits.
57. rex is linked to 1 Owner. Each Dog needs 1. It fits.
58. luna is linked to 1 Owner. Each Dog needs 1. It fits.
59. bo is linked to 1 Owner. Each Dog needs 1. It fits.
60. kiki is linked to 1 Owner. Each Dog needs 1. It fits.
61. Every object fits every multiplicity.
62. Everything fits, and Kiki simply has no walk today, which zero-to-many allows.
63. When you cannot draw a valid example, the class diagram is wrong.
