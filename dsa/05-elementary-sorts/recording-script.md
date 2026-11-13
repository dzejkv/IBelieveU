# Recording script: Elementary Sorts

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/05-elementary-sorts`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (99 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### The rules of the game

1. Hi, I'm Jenny. Last week we met bubble sort. Today: three more elementary sorts.
2. All of them play by the same rules. They can only compare two elements with less than, and swap two elements.
3. So we measure them the same way: count the compares and the swaps. Watch the counters under the bars.
4. Only using less than means the same code sorts numbers, words, or anything else that can be ordered.

### Selection sort

5. Selection sort is the way most people sort cards. Find the smallest, put it first. Then find the smallest of the rest, and so on.
6. Find the smallest of a[0..4]. Start with min = 0 (4).
7. a[1] = 2 is smaller. min = 1.
8. a[3] = 1 is smaller. min = 3.
9. Scanned to the end. Swap the minimum 1 into index 0 (4 goes to index 3).
10. Find the smallest of a[1..4]. Start with min = 1 (2).
11. 2 was already the smallest. It stays at index 1 and is final.
12. Find the smallest of a[2..4]. Start with min = 2 (5).
13. a[3] = 4 is smaller. min = 3.
14. a[4] = 3 is smaller. min = 4.
15. Scanned to the end. Swap the minimum 3 into index 2 (5 goes to index 4).
16. Find the smallest of a[3..4]. Start with min = 3 (4).
17. 4 was already the smallest. It stays at index 3 and is final.
18. Only one element is left, so it must be the largest. Sorted.
19. Ten compares and four swaps. Each swap put one element in its final place, so there are at most N minus 1 swaps.
20. But the compares are always about N squared over 2: N minus 1, plus N minus 2, and so on.

### Selection sort never takes a shortcut

21. What if the array is already sorted, like this one?
22. Selection sort does not notice. It still scans the whole rest of the array every time: the same N squared over 2 compares.
23. A sort that runs faster on input that is already nearly sorted is called adaptive. Selection sort is not adaptive.

### Insertion sort

24. Insertion sort works like sorting a hand of cards as you pick them up.
25. Take the next element, and swap it to the left until the one before it is not bigger.
26. The part on the left is sorted, but not final yet: a smaller element can still arrive and push in.
27. Take 2 (index 1). Everything to its left is sorted so far.
28. 2 < 4: swap them. j = 0.
29. 2 reached the front. It is in place among the first 2.
30. Take 5 (index 2). Everything to its left is sorted so far.
31. 4 ≤ 5, so stop. 5 is in place among the first 3.
32. Take 1 (index 3). Everything to its left is sorted so far.
33. 1 < 5: swap them. j = 2.
34. 1 < 4: swap them. j = 1.
35. 1 < 2: swap them. j = 0.
36. 1 reached the front. It is in place among the first 4.
37. Take 3 (index 4). Everything to its left is sorted so far.
38. 3 < 5: swap them. j = 3.
39. 3 < 4: swap them. j = 2.
40. 2 ≤ 3, so stop. 3 is in place among the first 5.
41. Six swaps. That is exactly the number of pairs that were in the wrong order. We call such a pair an inversion.
42. Every swap fixes exactly one inversion. So insertion sort costs about one swap per inversion.

### Nearly sorted? Insertion sort flies

43. This array has just one inversion: 3 and 2. Watch how little work insertion sort does.
44. Take 3 (index 1). Everything to its left is sorted so far.
45. 1 ≤ 3, so stop. 3 is in place among the first 2.
46. Take 2 (index 2). Everything to its left is sorted so far.
47. 2 < 3: swap them. j = 1.
48. 1 ≤ 2, so stop. 2 is in place among the first 3.
49. Take 4 (index 3). Everything to its left is sorted so far.
50. 3 ≤ 4, so stop. 4 is in place among the first 4.
51. One swap, and only a few compares. On a sorted array it is N minus 1 compares and no swaps: O of N.
52. Insertion sort is adaptive. In the worst case, a reversed array, it is still about N squared over 2.

### Stability

53. Now stability. These cards have two threes: 3 a came first, then 3 b.
54. A sort is stable if equal keys keep the order they came in. That matters when you sort by one field after another, like by name and then by city.
55. Watch what selection sort does with them.
56. Find the smallest of a[0..3]. Start with min = 0 (3a).
57. a[1] = 1 is smaller. min = 1.
58. Scanned to the end. Swap the minimum 1 into index 0 (3a goes to index 1).
59. Find the smallest of a[1..3]. Start with min = 1 (3a).
60. a[3] = 2 is smaller. min = 3.
61. Scanned to the end. Swap the minimum 2 into index 1 (3a goes to index 3).
62. Find the smallest of a[2..3]. Start with min = 2 (3b).
63. 3b was already the smallest. It stays at index 2 and is final.
64. Only one element is left, so it must be the largest. Sorted.
65. 3 b now comes before 3 a. One long swap carried 3 a over 3 b. Selection sort is not stable.
66. Insertion sort only ever swaps neighbours, and it stops at an equal key. So it is stable. Bubble sort is stable too.
67. Try both on the tagged array in the playground.

### Shell sort

68. Insertion sort is slow on big messy arrays because each swap moves an element only one step.
69. Shell sort fixes that. First it sorts elements that are h apart, so one swap can move an element h steps at once.
70. Then it makes h smaller, and ends with h equal to 1, a normal insertion sort. By then the array is almost sorted.
71. An array is h-sorted if every element is no bigger than the one h places to its right.
72. n = 8, so the gaps are 4, 1. Start with h = 4.
73. h-sort with h = 4: insertion sort on elements 4 apart.
74. 6 > 5, 4 apart: swap them. One swap moves an element a long way.
75. 8 > 3, 4 apart: swap them. One swap moves an element a long way.
76. 1 ≤ 7 (4 apart): in order.
77. 4 > 2, 4 apart: swap them. One swap moves an element a long way.
78. The array is now 4-sorted: every element is ≤ the one 4 to its right. h = 4 / 3 = 1.
79. Last pass, h = 1: an ordinary insertion sort, on an almost sorted array.
80. 3 < 5: swap them.
81. 1 < 5: swap them.
82. 1 < 3: swap them.
83. 2 < 5: swap them.
84. 2 < 3: swap them.
85. 7 < 8: swap them.
86. 4 < 8: swap them.
87. 4 < 7: swap them.
88. 4 < 6: swap them.
89. 4 < 5: swap them.
90. h = 1 / 3 = 0, so we are done. Sorted.
91. The first pass with h equal to 4 needed only four compares, and it moved the small values far to the left in one swap each.

### Choosing the gaps

92. Which gaps? A simple good choice is 3 h plus 1: 1, 4, 13, 40, 121, and so on. We start with the biggest gap below N over 3.
93. With these gaps, the worst case is about N to the power 1.5. That is much better than N squared, and it needs no extra memory.
94. Shell sort is not stable: the long jumps can carry an element past an equal one.

### Summary

95. Let us sum up.
96. Selection sort: always N squared over 2 compares, but the fewest swaps. Not stable, not adaptive.
97. Insertion sort: one swap per inversion. Stable, and very fast on nearly sorted data.
98. Shell sort: insertion sort with big gaps first. About N to the 1.5, in place, not stable.
99. Next week we break the N squared barrier for good, with merge sort. Well done.
