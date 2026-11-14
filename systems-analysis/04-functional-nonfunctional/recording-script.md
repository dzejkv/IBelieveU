# Recording script: Functional and Nonfunctional Requirements

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/04-functional-nonfunctional`). If the lesson changes,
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

### What it does, and what it is like

1. A functional requirement says what the system does. A nonfunctional requirement says what it is like: where it runs, how fast, who may use it, which rules apply.
2. Users mostly talk about the first kind. The analyst has to ask about the second.
3. Think of a car. "Carries five people" is a function. "Uses six litres per hundred kilometres" is a property.

### The two-question test

4. First question: does it name a process or information? If not, the second question picks the type.
5. Row 1: "An owner books a walk for a chosen date and time.".
6. Does it name a process the system performs? Yes, so: Functional.
7. Row 2: "The system keeps each dog's vet phone number.".
8. Is it information the system keeps? Yes, so: Functional.
9. Row 3: "The walker app runs on Android and iPhone.".
10. Is it about where or on what the system runs? Yes, so: Operational.
11. Row 4: "A booking is confirmed in 3 seconds or less.".
12. Is it about how fast, how many or how reliable? Yes, so: Performance.
13. Row 5: "Only the coordinator can refund a walk.".
14. Is it about who may see or do what? Yes, so: Security.
15. Row 6: "Walk routes are stored according to data protection law.".
16. None of the questions fits, so: Cultural and political.
17. Row 7: "The system handles 300 bookings in the busiest hour.".
18. Is it about how fast, how many or how reliable? Yes, so: Performance.
19. Row 8: "A walker sends a walk report with a photo.".
20. Does it name a process the system performs? Yes, so: Functional.
21. Totals: Functional 3, Operational 1, Performance 2, Security 1, Cultural and political 1.
22. Three functional, five nonfunctional, and every one of the four types appears at least once.

### The word "only"

23. Statement five has a verb, refund. So is it functional?
24. Row 5: "Only the coordinator can refund a walk.".
25. Is it about who may see or do what? Yes, so: Security.
26. Totals: Security 1.
27. No. "Only" does not describe the refund. It limits who may do it, which makes it a security requirement.

### One sentence, two requirements

28. "Owners book a walk using their Google account." That sentence holds two requirements. Split it, then sort each half.
29. Row 1: "Owners book a walk".
30. Does it name a process the system performs? Yes, so: Functional.
31. Row 2: "… using their Google account".
32. Is it about who may see or do what? Yes, so: Security.
33. Totals: Functional 1, Security 1.
34. One function and one security rule. Two requirements in one line means one of them gets lost in testing.

### Wishes are not requirements

35. Fast, easy and secure sound like requirements. Can anyone test them?
36. Row 1: "The app is fast.".
37. None of the questions fits, so: Wish: rewrite it. Fast for whom? A number makes it testable: a booking is confirmed in 3 seconds or less.
38. Row 2: "The walker map refreshes every 30 seconds.".
39. Could a tester check it with a number or a clear yes or no? Yes, so: Requirement.
40. Row 3: "The app is easy to use.".
41. None of the questions fits, so: Wish: rewrite it. Make it checkable: a new owner books a first walk without help in under 4 minutes.
42. Row 4: "Every screen is in Bosnian and English.".
43. Could a tester check it with a number or a clear yes or no? Yes, so: Requirement.
44. Row 5: "The system is secure.".
45. None of the questions fits, so: Wish: rewrite it. Say who may do what: only the coordinator can refund a walk.
46. Totals: Wish: rewrite it 3, Requirement 2.
47. Three wishes needed a number or a rule before anyone could test them. The client has to confirm those numbers.
