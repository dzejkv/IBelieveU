# Recording script: CSS Libraries II: Tailwind CSS

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/07-tailwind`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (49 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### One class, one job

1. This week, Tailwind CSS. Last week Bootstrap gave us finished buttons and cards. Tailwind gives us building blocks instead.
2. Almost every Tailwind class sets one CSS property. You combine many of them, right in the HTML.
3. A utility class is like a single Lego brick. The design is whatever you build from them.

### The spacing scale

4. Let's read p-4.
5. p-4: the part before the dash names the property, the part after it the value.
6. p means padding on all four sides.
7. 4 on the spacing scale is 4 × 0.25 rem, which is 16 pixels.
8. Every other side stays 0: Preflight removed the paragraph's default margins, unlike Bootstrap.
9. Every number on the scale is a quarter of a rem, so 4 means 16 pixels. And Preflight, Tailwind's reset, starts every margin at 0.

### One side, two sides

10. Now mt-8.
11. mt-8: the part before the dash names the property, the part after it the value.
12. mt means margin on the top.
13. 8 on the spacing scale is 8 × 0.25 rem, which is 32 pixels.
14. Every other side stays 0: Preflight removed the paragraph's default margins, unlike Bootstrap.
15. t, r, b and l are single sides. x means left and right, y means top and bottom, as in px-6.

### Names from the theme

16. Not every class has a number. text-lg uses a name.
17. text-lg: the part before the dash names the property, the part after it the value.
18. text followed by a size name sets the font size, and a matching line height with it.
19. lg is a name, so it comes from the theme: 18 pixels, with lines 28 pixels apart.
20. Names like sm, lg and xl come from Tailwind's theme, and in a real project you can add your own colours and sizes to it.

### Mobile first: a phone

21. Crumb's loaves page has three cards in a grid: grid-cols-1, sm:grid-cols-2, lg:grid-cols-3, with gap-4 between them.
22. First, a phone, 375 pixels wide.
23. A prefix like sm colon is a condition: use this class only when the screen is at least this wide.
24. The window is 375 pixels wide.
25. Tailwind is mobile first. grid-cols-1 has no prefix, so it is the starting point at every width.
26. 375 is below 640, so no prefix applies. One column.
27. No gap is needed in one column, so each card is 375 pixels wide.
28. Only 1 fit side by side, so the cards fill 3 rows.
29. The class with no prefix is the phone layout. Everything else is added for wider screens.

### At 800 pixels

30. Now 800 pixels.
31. The window is 800 pixels wide.
32. Tailwind is mobile first. grid-cols-1 has no prefix, so it is the starting point at every width.
33. 800 is at least 640, so sm:grid-cols-2 takes over: 2 columns.
34. 1 gaps of 16 pixels come off first: (800 − 16) ÷ 2 = 392 pixels per card.
35. Only 2 fit side by side, so the cards fill 2 rows.
36. sm starts at 640 and lg only at 1024, so at 800 we get two columns. The 16 pixel gap comes off before the cards share the rest.

### At 1100 pixels

37. And a laptop, 1100 pixels wide.
38. The window is 1100 pixels wide.
39. Tailwind is mobile first. grid-cols-1 has no prefix, so it is the starting point at every width.
40. 1100 is at least 1024, so lg:grid-cols-3 takes over: 3 columns.
41. 2 gaps of 16 pixels come off first: (1100 − 32) ÷ 3 = 356 pixels per card.
42. Three columns, three cards: one row.
43. At 1100, both sm and lg apply, and the larger one wins. Three columns, two gaps.

### Hover and focus

44. Breakpoints are not the only prefixes. hover colon applies a class only while the pointer is over the element.
45. The Pre-order button turns a darker amber on hover, and focus colon ring 4 draws a ring when you reach it with the Tab key.

### Summary

46. Let's sum up.
47. Tailwind is utility-first: one class, one job, combined in the HTML.
48. Numbers are quarters of a rem, so 4 is 16 pixels. Names like lg come from the theme.
49. Classes without a prefix are for phones. sm, md and lg add changes from their width up. Well done.
