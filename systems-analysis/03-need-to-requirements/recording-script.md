# Recording script: From Business Need to Requirements

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs systems-analysis/03-need-to-requirements`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (45 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### It starts with a business need

1. Every project starts with a business need and a sponsor. At Pawtrail, the coordinator is drowning in phone bookings.
2. The sponsor writes a short system request: the need, the business requirements, the value, and any constraints.
3. A sponsor is the person who wants the system and speaks for it. Here, the owner of Pawtrail.

### Tangible or intangible?

4. Business value comes in two kinds. Sort each sentence with one question.
5. Row 1: "The coordinator spends 6 hours less a week on phone bookings.".
6. Can it be counted or measured? Yes, so: Tangible.
7. Row 2: "Owners trust the walkers more.".
8. None of the questions fits, so: Intangible.
9. Row 3: "Missed walks fall from 9 to 2 a month.".
10. Can it be counted or measured? Yes, so: Tangible.
11. Row 4: "Pawtrail looks more professional than its rivals.".
12. None of the questions fits, so: Intangible.
13. Row 5: "€1,500 a year saved on printed booking forms.".
14. Can it be counted or measured? Yes, so: Tangible.
15. Totals: Tangible 3, Intangible 2.
16. Give a number whenever one exists, and list the intangible benefits as well. They count, even without a number.

### Should we build it?

17. Economic feasibility asks: should we build it? Here are three years of estimates.
18. Development costs are paid once, while the app is built. Operational costs come back every year.
19. Year 1: 12 in benefits, 34 in costs, so the net cash flow is -22.
20. Running total after year 1: -22.
21. Year 2: 28 in benefits, 4 in costs, so the net cash flow is 24.
22. Running total after year 2: 2. It just turned positive.
23. Year 3: 28 in benefits, 4 in costs, so the net cash flow is 24.
24. Running total after year 3: 26.
25. ROI: (68 − 42) ÷ 42 = 61.9%. Positive: it earns more than it costs.
26. Break-even: 1 full year, plus 22 ÷ 24 of year 2: 1.92 years.
27. NPV at 10%: -20.0 + 19.8 + 18.0 = 17.9. Future money counts for less, so NPV is below the plain total of 26.
28. A positive ROI and NPV, and break-even before the end of year two. Economically, Pawtrail should build it.

### Where does the time go?

29. Duration analysis compares the real work with the time a case actually takes.
30. Application form: 20 minutes of real work. Total so far: 20.
31. ID check: 25 minutes of real work. Total so far: 45.
32. Reference call: 30 minutes of real work. Total so far: 75.
33. Trial walk: 60 minutes of real work. Total so far: 135.
34. Contract: 15 minutes of real work. Total so far: 150.
35. Elapsed: 80 working hours = 4800 minutes, for 150 minutes of work. That is 32 times longer: the case mostly waits.
36. Two and a half hours of work take two working weeks. The application spends most of its life waiting.

### Do the independent steps at once

37. The ID check and the reference call do not depend on each other. What if they ran at the same time?
38. Application form: 20 minutes of real work. Total so far: 20.
39. ID check: 25 minutes of real work. Total so far: 45.
40. Reference call: 30 minutes of real work. Total so far: 75.
41. Trial walk: 60 minutes of real work. Total so far: 135.
42. Contract: 15 minutes of real work. Total so far: 150.
43. Elapsed: 80 working hours = 4800 minutes, for 150 minutes of work. That is 32 times longer: the case mostly waits.
44. ID check and Reference call need nothing from each other, so they run at once. The longest takes 30 minutes, and the chain drops to 125. The work itself is still 150.
45. The longest chain drops from 150 to 125 minutes. The other cure is integration: one person does more of the steps.
