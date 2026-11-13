# Recording script: Analysis of Algorithms, Search & Bubble Sort

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/04-analysis-search`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (87 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### How fast is fast?

1. Hi, I'm Jenny. This week's question is simple: how fast is an algorithm?
2. Seconds are a bad answer. They change with the computer, the compiler and what else is running.
3. So instead, we count the basic operations, like comparisons, as a function of the input size. We call the size N.
4. A basic operation is one small step that takes about the same time every time, like comparing two numbers.

### Orders of growth

5. Almost every algorithm you will meet grows like one of these.
6. Constant, 1: the same cost whatever N is. Logarithmic, log N: it grows very slowly.
7. Linear, N. Linearithmic, N log N: the fast sorts. And quadratic, N squared: two nested loops.
8. There is also exponential, 2 to the N. That one is too tall to draw. It doubles every time N grows by one.
9. log N means: how many times can you halve N until you reach 1? For 8 that is 3: 8, 4, 2, 1.

### Doubling N

10. Now N doubled, from 8 to 16. Look at what happened to each bar.
11. log N went up by just one. N doubled. And N squared went up four times.
12. That gives us an experiment you can run: time the program for N, then for 2 N.
13. If the ratio is about 2, it is linear. About 4, quadratic. About 8, cubic. This is the doubling hypothesis.

### Big-O, Omega and Theta

14. To write growth down, we keep only the biggest term and drop the constants.
15. So 3 N squared plus 5 N plus 7 is just order N squared. For large N, the N squared part wins.
16. Big-O is an upper bound: it never grows faster than this. Big-Omega is a lower bound: at least this.
17. Big-Theta means both at once: it grows exactly like this.
18. The tilde notation keeps the constant: tilde N squared over 2. Use it to compare two algorithms of the same order.
19. Think of Big-O as a speed limit: the algorithm never goes over it. Theta says it drives at that speed.

### Best, worst and average case

20. The same algorithm can be fast on one input and slow on another.
21. The best case is the luckiest input, the worst case is the unluckiest, and the average case is what you expect from random input.
22. Usually we quote the worst case. It is a promise that holds for every input.
23. One more idea from last week: amortized cost. The resizing array copied everything now and then, but averaged out to O of 1 per push.

### Linear search

24. Our first algorithm finds a value in an array. The simplest way is to check every element, left to right. Let us look for 5.
25. a[0] is 7, not 5. Move on.
26. a[1] is 3, not 5. Move on.
27. a[2] is 9, not 5. Move on.
28. a[3] is 1, not 5. Move on.
29. a[4] is 5. Found it at index 4 after 5 comparisons.
30. Five comparisons. If 5 had been first, one comparison: that is the best case.
31. If it is not there at all, we check all N. So linear search is O of N, and it works on any array.

### Binary search

32. If the array is sorted, we can do much better. Think of looking up a word in a dictionary.
33. Open it in the middle. If your word comes earlier, throw away the right half. If later, the left half. Let us find 23.
34. lo and hi mark the part of the array where the value could still be. Everything outside is greyed out.
35. Search the whole array: lo = 0, hi = 7.
36. mid = 0 + (7 - 0) / 2 = 3. a[mid] is 12.
37. 23 > 12, so it can only be on the right. lo = 4.
38. mid = 4 + (7 - 4) / 2 = 5. a[mid] is 23.
39. 23 == a[5]. Found it at index 5 after 2 comparisons.
40. Two comparisons instead of six. Each one cut the search in half.

### When the value is not there

41. Now a value that is missing: 13. Watch lo and hi close in on each other.
42. Search the whole array: lo = 0, hi = 7.
43. mid = 0 + (7 - 0) / 2 = 3. a[mid] is 12.
44. 13 > 12, so it can only be on the right. lo = 4.
45. mid = 4 + (7 - 4) / 2 = 5. a[mid] is 23.
46. 13 < 23, so it can only be on the left. hi = 4.
47. mid = 4 + (4 - 4) / 2 = 4. a[mid] is 16.
48. 13 < 16, so it can only be on the left. hi = 3.
49. lo (4) passed hi (3): nothing is left to search. 13 is not there. Return -1.
50. lo passed hi, so nothing was left, and we return minus 1.
51. For a million elements, binary search needs at most about 20 comparisons. Linear search could need a million.
52. That is O of log N against O of N.

### Two classic binary search bugs

53. Two bugs to avoid.
54. First: computing mid as lo plus hi, over 2. For a huge array, lo plus hi can overflow an int. lo plus hi minus lo, over 2, never does.
55. Second: the loop must run while lo is less than or equal to hi. With just less than, a one element range is never checked.

### Bubble sort

56. Searching is fast when the data is sorted. So how do we sort?
57. Bubble sort is the simplest idea: walk along the array, compare each pair of neighbours, and swap them if they are in the wrong order.
58. After one pass, the biggest value has bubbled all the way to the end.
59. Green bars at the right are already in their final place. Each pass can stop one element earlier.
60. 5 > 1: swap them. The bigger one bubbles right.
61. 5 > 4: swap them. The bigger one bubbles right.
62. 5 > 2: swap them. The bigger one bubbles right.
63. 5 ≤ 8: already in order, no swap.
64. End of pass: 8 is the biggest of the rest, so it is in its final place.
65. 1 ≤ 4: already in order, no swap.
66. 4 > 2: swap them. The bigger one bubbles right.
67. 4 ≤ 5: already in order, no swap.
68. End of pass: 5 is the biggest of the rest, so it is in its final place.
69. 1 ≤ 2: already in order, no swap.
70. 2 ≤ 4: already in order, no swap.
71. No swaps in this whole pass, so every neighbour is in order. The array is sorted: stop early.
72. The third pass had no swaps at all, so we stopped early.
73. In the worst case, a reversed array, the passes compare N minus 1 pairs, then N minus 2, and so on.
74. That adds up to about N squared over 2. So bubble sort is O of N squared.

### Already sorted? One pass

75. Here is why the swapped flag matters. This array is already sorted.
76. 1 ≤ 2: already in order, no swap.
77. 2 ≤ 3: already in order, no swap.
78. 3 ≤ 4: already in order, no swap.
79. 4 ≤ 5: already in order, no swap.
80. No swaps in this whole pass, so every neighbour is in order. The array is sorted: stop early.
81. One pass, N minus 1 comparisons, no swaps, done. The best case is O of N.
82. Bubble sort is also stable: it never swaps equal neighbours, so equal values keep their order. More on that next week.

### Summary

83. Let us sum up.
84. We measure algorithms by counting operations as N grows, and we keep only the biggest term.
85. Linear search is O of N and works on anything. Binary search is O of log N, but needs sorted data.
86. Bubble sort is O of N squared, and O of N if the data is already sorted.
87. Next week: three better elementary sorts, selection, insertion and Shell sort. Well done.
