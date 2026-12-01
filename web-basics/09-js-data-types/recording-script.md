# Recording script: Advanced JavaScript Data Types

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/09-js-data-types`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (59 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Two kinds of values

1. JavaScript has two kinds of values. Primitives, like strings, numbers and booleans, and objects, which include arrays, Maps and Sets.
2. The difference shows up when you copy them. On the left are the variables. Objects get their own rows, numbered like hash 1.
3. Think of an object as a box on a shelf. A variable does not hold the box, it holds a note saying which shelf it is on.

### Copying a string

4. First a string.
5. Copying a string: 3 lines to run.
6. a holds the text rye. A string is a primitive value.
7. b gets a copy of the value. There are now two separate strings.
8. Changing b changes only b. a still says rye.
9. With primitives, every copy is independent. No surprises.

### Copying an object

10. Now the same thing with an order object.
11. Copying an object: 3 lines to run.
12. The object lives once, as #1. The variable order holds a reference to it, an arrow.
13. This copies the arrow, not the object. Both names point at #1.
14. Changing the object through copy changes the one object, so order.qty is 5 too.
15. One object, two arrows. That is the most common surprise in JavaScript.

### A real copy

16. So how do we get a copy we can change safely? Crumb's copyOrder function uses spread.
17. A real copy with spread: 3 lines to run.
18. Again one object, #1, and a reference to it in order.
19. The braces make a new object, #2, and the three dots copy every property into it.
20. Now copy has its own object. order still says 2.
21. Spread copies one level. If the order held another object inside it, that inner object would still be shared.

### Arrays

22. Now the containers. An array first: Crumb's tray.
23. An array: 5 lines to run.
24. An array keeps values in order, numbered from 0.
25. push adds to the end and gives back the new length.
26. pop removes the last value and gives it back.
27. unshift adds to the front. Everything else moves one place along.
28. includes asks: is this value in the array?
29. push and pop work at the end, unshift and shift at the front. Each one changes the same array object.

### Sets

30. How many different loaves were ordered this morning? A Set answers that.
31. A Set: 4 lines to run.
32. Five orders from this morning's list. Rye appears three times.
33. A Set keeps each value only once, so the repeats disappear.
34. Spelt is already there, so add changes nothing.
35. Three different loaves were ordered.
36. To remove duplicates from an array in one line, spread a Set back into an array: square brackets, three dots, new Set.

### Maps

37. And how many of each? A Map from each loaf to its count.
38. A Map: 4 lines to run.
39. The same five orders.
40. A Map stores key and value pairs, and any value can be a key.
41. For each order: read its count, or 0 if it is new, and store one more.
42. get looks a key up: rye was ordered three times.
43. A Map keeps the order its keys were added in, which is why the page lists rye, spelt, then croissant.

### Objects and brackets

44. Last, a plain object, a loaf with named properties.
45. An object: 4 lines to run.
46. An object has named properties.
47. A name with a space needs bracket notation and quotes.
48. delete removes a property and gives back true.
49. Object.keys lists the property names that are left.
50. Dot notation for normal names, brackets for names with spaces, or names stored in a variable.

### Math and Date

51. Two built-in objects to finish. Math dot round of minus 2.5 gave minus 2. Now a date: the fifth of December 2026.
52. JavaScript reads: new Date(2026, 11, 5).getMonth()
53. Months count from 0: January is 0, so December is 11.
54. The result is 11, of type number.
55. So new Date with 2026, 11, 5 is December. Writing 12 would give you January of the next year.

### Summary

56. Let's sum up.
57. Primitives are copied by value. Objects live once, and a variable holds a reference to them.
58. Use spread to make a real copy. const fixes the arrow, not the object.
59. An array for order, a Set for unique values, a Map for lookups, an object for named fields. Well done.
