# Recording script: CSS Libraries I: Bootstrap

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/06-bootstrap`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (50 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### A framework is ready-made CSS

1. This week, Bootstrap: a big style sheet that other people wrote, so you can style a page by adding class names.
2. Its heart is the grid: a container, a row, and twelve columns. Crumb's specials page has three cards, each with three column classes.
3. Twelve is used because it divides by 2, 3, 4 and 6, so halves, thirds and quarters are easy.

### On a phone

4. Let's open the page on a phone, 375 pixels wide.
5. The window is 375 pixels wide.
6. Below 576 pixels the container is the full width of the window.
7. col-12 is the largest class whose breakpoint fits, so each card takes 12 of the 12 columns.
8. 375 × 12 ÷ 12 = 375 pixels per card.
9. The spans add up to more than 12, so the cards wrap onto 3 lines.
10. col-12 has no breakpoint name, so it applies at every width. On a phone, each card takes the whole line.

### At 800 pixels

11. Now 800 pixels, about a tablet.
12. The window is 800 pixels wide.
13. From 768 pixels up, the container stops at 720 and sits in the middle.
14. col-md-6 is the largest class whose breakpoint fits, so each card takes 6 of the 12 columns.
15. 720 × 6 ÷ 12 = 360 pixels per card.
16. The spans add up to more than 12, so the cards wrap onto 2 lines.
17. col-md-6 means: from 768 pixels and wider, take 6 of 12. Read the class names from small screens to large.

### At 1000 pixels

18. And a laptop, 1000 pixels wide.
19. The window is 1000 pixels wide.
20. From 992 pixels up, the container stops at 960 and sits in the middle.
21. col-lg-4 is the largest class whose breakpoint fits, so each card takes 4 of the 12 columns.
22. 960 × 4 ÷ 12 = 320 pixels per card.
23. Three cards of 4 make exactly 12, so they share one line.
24. From 992 pixels up, col-lg-4 takes over: three cards of 4 make exactly 12.

### A wide monitor

25. What changes at 1300 pixels? There is no xl class on the cards.
26. The window is 1300 pixels wide.
27. From 1200 pixels up, the container stops at 1140 and sits in the middle.
28. col-lg-4 is the largest class whose breakpoint fits, so each card takes 4 of the 12 columns.
29. 1140 × 4 ÷ 12 = 380 pixels per card.
30. Three cards of 4 make exactly 12, so they share one line.
31. The cards still use col-lg-4. Only the container grew, to its maximum of 1140 pixels, and stays centred.

### Spacing utilities

32. Bootstrap also has utility classes: one small job each. The spacing ones read like a sentence.
33. Let's decode mt-3.
34. mt-3 has three parts: m, t and 3.
35. m means margin.
36. t means top.
37. Size 3 is 1 rem, which is 16 pixels.
38. The other sides keep their own values, so the paragraph's bottom margin of 16 pixels stays.
39. A utility only touches the sides it names. The paragraph's own bottom margin is still there.

### Two sides at once

40. Now px-4.
41. px-4 has three parts: p, x and 4.
42. p means padding.
43. x means right (end) and left (start).
44. Size 4 is 1.5 rem, which is 24 pixels.
45. The other sides keep their own values, so the paragraph's bottom margin of 16 pixels stays.
46. x means left and right together, and y means top and bottom. Bootstrap 5 says s for start and e for end instead of left and right.

### Summary

47. Let's sum up.
48. A layout is a container, a row, and columns that add up to 12.
49. col-md-6 means 6 columns from 768 pixels and wider. Below that, a smaller class applies.
50. Spacing classes are property, side and size, and your own CSS goes after Bootstrap. Well done.
