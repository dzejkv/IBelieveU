# Recording script: Merge Sort

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/06-merge-sort`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (80 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Divide and conquer

1. Hi, I'm Jenny. Last week's sorts all took about N squared compares on random data. Today we beat that.
2. The idea is called divide and conquer. Split the array into two halves. Sort each half. Then combine the two sorted halves into one.
3. Combining two sorted halves is called merging, and it is the heart of merge sort. So let us learn to merge first.
4. Sorting each half is the same problem, just smaller. So merge sort calls itself: it is recursive.

### Merging two sorted halves

5. Here the left half, 2, 5, 7, is sorted, and so is the right half, 1, 3, 8.
6. First we copy everything into a second array called aux. Then we compare the front of each half and write the smaller one back.
7. i walks along the left half in aux, j along the right half, and k along a, where the next value goes.
8. Copy a[0..5] into aux. Left half: 2, 5, 7. Right half: 1, 3, 8.
9. i points at the start of the left half, j at the start of the right half.
10. 1 < 2: the right one is smaller. a[0] = 1.
11. 2 < 3: the left one is smaller. a[1] = 2.
12. 3 < 5: the right one is smaller. a[2] = 3.
13. 5 < 8: the left one is smaller. a[3] = 5.
14. 7 < 8: the left one is smaller. a[4] = 7.
15. The left half is used up, so take 8 from the right.
16. Done: a[0..5] is one sorted run of 6.
17. Every element was copied once and written back once, with at most N minus 1 compares. Merging is linear: O of N.
18. But it needed the aux array: N extra slots of memory. Merge sort does not sort in place.

### Ties go left

19. What if the two fronts are equal? Here 3 a is on the left and 3 b on the right.
20. Look at the last line of merge: when they are equal, we take the left one. Let us watch.
21. Copy a[0..3] into aux. Left half: 3a, 5. Right half: 3b, 6.
22. i points at the start of the left half, j at the start of the right half.
23. 3a and 3b are equal: take the left one first, so the sort stays stable. a[0] = 3a.
24. 3b < 5: the right one is smaller. a[1] = 3b.
25. 5 < 6: the left one is smaller. a[2] = 5.
26. The left half is used up, so take 6 from the right.
27. Done: a[0..3] is one sorted run of 4.
28. 3 a stayed before 3 b. Because ties always go left, merge sort is stable.

### Top-down merge sort

29. Now the whole sort. Split until each piece has one element: one element is always sorted.
30. Then merge the pieces back together, two at a time, on the way back up.
31. Greyed-out bars are outside the part we are working on right now.
32. Split a[0..7] in half at mid = 3: sort a[0..3], then a[4..7].
33. Split a[0..3] in half at mid = 1: sort a[0..1], then a[2..3].
34. Split a[0..1] in half at mid = 0: sort a[0..0], then a[1..1].
35. Merge a[0..0] and a[1..1] into 2a, 5 (1 compare).
36. Split a[2..3] in half at mid = 2: sort a[2..2], then a[3..3].
37. Merge a[2..2] and a[3..3] into 4, 7 (1 compare).
38. Merge a[0..1] and a[2..3] into 2a, 4, 5, 7 (3 compares).
39. Split a[4..7] in half at mid = 5: sort a[4..5], then a[6..7].
40. Split a[4..5] in half at mid = 4: sort a[4..4], then a[5..5].
41. Merge a[4..4] and a[5..5] into 1, 3 (1 compare).
42. Split a[6..7] in half at mid = 6: sort a[6..6], then a[7..7].
43. Merge a[6..6] and a[7..7] into 2b, 6 (1 compare).
44. Merge a[4..5] and a[6..7] into 1, 2b, 3, 6 (3 compares).
45. Merge a[0..3] and a[4..7] into 1, 2a, 2b, 3, 4, 5, 6, 7 (7 compares).
46. Sorted, with 17 compares.
47. Seventeen compares for 8 elements. And look: 2 a is still before 2 b.
48. There are 3 levels of splitting, because 8 halves to 1 in three steps. Each level merges all 8 elements.

### Why N log N?

49. So the cost is easy to see. There are log 2 of N levels, and each level merges N elements in total.
50. That is at most N log N compares, and at least half of that, on any input. No bad case.
51. For a million elements: N squared is a trillion. N log N is about 20 million. That is the difference between days and a fraction of a second.
52. The price is memory: the aux array holds N extra elements.

### Bottom-up merge sort

53. You can also do it without recursion. Start with runs of length 1 and merge them in pairs into runs of 2.
54. Then merge runs of 2 into runs of 4, then 8, until one run is left.
55. Pass with len = 1: merge neighbouring runs of 1 into runs of 2.
56. merge(0, 0, 1) gives 2, 5.
57. merge(2, 2, 3) gives 4, 7.
58. merge(4, 4, 5) gives 1, 3.
59. merge(6, 6, 7) gives 2, 6.
60. Pass with len = 2: merge neighbouring runs of 2 into runs of 4.
61. merge(0, 1, 3) gives 2, 4, 5, 7.
62. merge(4, 5, 7) gives 1, 2, 3, 6.
63. Pass with len = 4: merge neighbouring runs of 4 into runs of 8.
64. merge(0, 3, 7) gives 1, 2, 2, 3, 4, 5, 6, 7.
65. len reached 8, which is not less than n = 8. Sorted.
66. Three passes, the same seventeen compares. Bottom-up merge sort is short, and it needs no call stack.

### Can any sort do better?

67. Could a cleverer sort use fewer compares? Not if it only compares.
68. There are N factorial possible orders of the input, and each compare is a yes or no question that can at best cut them in half.
69. To tell N factorial orders apart, you need at least log 2 of N factorial questions. That is about N log N.
70. So merge sort is optimal in compares. In week 8 we will cheat: sorts that never compare keys at all.
71. N factorial means 1 times 2 times 3, all the way to N. For 4 elements, that is 24 possible orders.

### Merge sort in practice

72. Two easy improvements are common.
73. For tiny subarrays, around 10 elements, insertion sort is faster. So stop splitting early and insertion sort the small pieces.
74. And if the biggest element of the left half is not bigger than the smallest of the right half, the halves are already in order. Skip the merge.
75. Merge sort is also the natural way to sort a linked list, and data too big to fit in memory.

### Summary

76. Let us sum up.
77. Merge sort splits the array in half, sorts both halves, and merges them through an aux array.
78. It always takes about N log N compares, it is stable, but it needs N extra memory.
79. And no compare-based sort can do better than N log N in the worst case.
80. Next week: quick sort, which sorts in place and is usually even faster. Well done.
