# Recording script: CSS and Sass

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/05-css-sass`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (62 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Five rules, one heading

1. This week, CSS: how a page looks.
2. A rule is a selector and some declarations. Here are five rules that all want to colour headings in Crumb's style lab.
3. Next to each one is its specificity: how many ids, classes and element names its selector uses.
4. A class is written with a dot, like .special. An id is written with a hash, like #today.

### An id beats classes

5. First, the heading with the id today. Let's find its winner.
6. 5 of the 5 rules match this heading.
7. Start with h2, specificity 0-0-1.
8. .special (0-1-0) against h2 (0-0-1): .special is more specific.
9. h2.special (0-1-1) against .special (0-1-0): h2.special is more specific.
10. .menu .special (0-2-0) against h2.special (0-1-1): .menu .special is more specific.
11. #today (1-0-0) against .menu .special (0-2-0): #today is more specific.
12. The winner is #today, so the heading is purple.
13. One id beats any number of classes. Moving the rule to the top of the file would not change that.

### Two classes beat one

14. Now a heading inside the menu section, with no id.
15. 4 of the 5 rules match this heading. #today doesn't.
16. Start with h2, specificity 0-0-1.
17. .special (0-1-0) against h2 (0-0-1): .special is more specific.
18. h2.special (0-1-1) against .special (0-1-0): h2.special is more specific.
19. .menu .special (0-2-0) against h2.special (0-1-1): .menu .special is more specific.
20. The winner is .menu .special, so the heading is orange.
21. Two classes beat one class plus an element. Specificity is compared column by column, from the left.

### Outside the menu

22. The same heading, but outside the menu section.
23. 3 of the 5 rules match this heading. .menu .special and #today don't.
24. Start with h2, specificity 0-0-1.
25. .special (0-1-0) against h2 (0-0-1): .special is more specific.
26. h2.special (0-1-1) against .special (0-1-0): h2.special is more specific.
27. The winner is h2.special, so the heading is teal.
28. The descendant selector .menu .special no longer matches, so h2.special wins.

### How wide is a box?

29. Every element is a box: content, padding, border, and margin outside.
30. This box says width 300 pixels, padding 20 and a border of 5. How wide is it on screen?
31. The rule says width: 300px. But 300 pixels of what?
32. content-box: width is the content alone, 300 pixels.
33. Padding adds 20 on the left and 20 on the right.
34. The border adds 5 on each side.
35. The box is 350 pixels wide on screen. The margin pushes neighbours away, but it isn't part of the box.
36. That surprises everyone. By default, width is only the content.

### border-box

37. Now the same rule with box-sizing border-box.
38. The rule says width: 300px. But 300 pixels of what?
39. border-box: width is the whole box, so the content gets 300 − 40 − 10 = 250.
40. Padding adds 20 on the left and 20 on the right.
41. The border adds 5 on each side.
42. The box is 300 pixels wide on screen. The margin pushes neighbours away, but it isn't part of the box.
43. With border-box, the width you write is the width you get. That is why most style sheets start with a star rule setting it.

### Flexbox shares the free space

44. Flexbox puts boxes side by side. You write display flex on the parent, and its children line up in a row.
45. Here are three loaves of 120 pixels in a 600 pixel row. Watch space between.
46. Three loaves of 120 pixels take 360 of the 600.
47. That leaves 240 pixels of free space.
48. space-between: it goes between the items: 240 ÷ 2 = 120 each.
49. So the loaves start at 0, 240, 480 pixels.
50. justify content never changes the loaves. It only decides where the free space goes.

### space-around vs space-evenly

51. Two values that look alike. First, space around.
52. Three loaves of 120 pixels take 360 of the 600.
53. That leaves 240 pixels of free space.
54. space-around: each item gets 80 around it, half on each side, so the edges get 40.
55. So the loaves start at 40, 240, 440 pixels.
56. Each loaf gets 80 pixels around it, split in half, so the edges get only 40. With space evenly, all four gaps are 60.

### Sass in one minute

57. Last, Sass. It is CSS with extra tools: variables for colours, nesting that follows your HTML, and mixins you can reuse.
58. Browsers cannot read Sass. A compiler turns your scss file into plain CSS, and the page links the CSS file.

### Summary

59. Let's sum up.
60. When rules collide, specificity decides first. Order only breaks ties.
61. A box is content plus padding plus border. border-box keeps it at the width you wrote.
62. display flex goes on the parent, and justify content shares the free space. Well done.
