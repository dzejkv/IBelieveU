# Recording script: Quick Sort

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/07-quick-sort`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (74 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### The idea

1. Hi, I'm Jenny. Today, quick sort: in practice, the fastest general purpose sort.
2. Like merge sort it divides and conquers, but the other way round. Merge sort splits first and does the work when merging.
3. Quick sort does the work first. It picks one value, the pivot, and moves smaller values to its left and bigger ones to its right. That is called partitioning.
4. Then the pivot is in its final place, and we sort the left and right parts the same way.

### Partitioning

5. Our pivot is the first value, 5. i scans from the left for a value that belongs on the right. j scans from the right for a value that belongs on the left.
6. When both stop, we swap the two values. When the pointers cross, we are done.
7. Belongs on the right means: not smaller than the pivot. Belongs on the left means: not bigger than the pivot.
8. The pivot is 5. i starts just after it, j at the end. Smaller values go left, bigger values right.
9. i stops at 8: it is not smaller than 5, so it belongs on the right.
10. j stops at 3: it is not bigger than 5, so it belongs on the left.
11. Swap 8 and 3, so each is on its correct side. Move both pointers on.
12. i stops at 9: it is not smaller than 5, so it belongs on the right.
13. j stops at 1: it is not bigger than 5, so it belongs on the left.
14. Swap 9 and 1, so each is on its correct side. Move both pointers on.
15. i stops at 9: it is not smaller than 5, so it belongs on the right.
16. j stops at 1: it is not bigger than 5, so it belongs on the left.
17. i (4) and j (3) have crossed, so every value is on the correct side.
18. Swap the pivot 5 into a[3]. Smaller values are on its left, bigger on its right.
19. Return 3. a[3] = 5 is in its final sorted place and never moves again.
20. 5 is now in its final place: index 3. Everything on its left is smaller, everything on its right is bigger.
21. i and j each moved across the array once, so partitioning is O of N. And it needed no extra array: it works in place.

### Why stop on equal keys?

22. Notice both scans also stop on values equal to the pivot, and swap them.
23. That sounds like wasted work. But think of an array where every value is the same.
24. If equal values never stopped the scans, i would run all the way to the end, and the pivot would land at the very edge. Every partition would be lopsided: N squared.
25. Stopping on equal keys puts the pivot in the middle instead, so the two parts stay balanced.

### Quick sort

26. Now the whole sort. Each step below is one complete partition. Green values are final.
27. The C++ shuffles the array first. The animation skips the shuffle, so every run shows the same steps.
28. Partition a[0..7] around 5: it lands at index 3, with 3 smaller and 4 bigger.
29. Partition a[0..2] around 1: it lands at index 0, with 0 smaller and 2 bigger.
30. Partition a[1..2] around 3: it lands at index 2, with 1 smaller and 0 bigger.
31. Partition a[4..7] around 9: it lands at index 7, with 3 smaller and 0 bigger.
32. Partition a[4..6] around 6: it lands at index 4, with 0 smaller and 2 bigger.
33. Partition a[5..6] around 7: it lands at index 5, with 0 smaller and 1 bigger.
34. Every element has been a pivot or is alone, so all are final. Sorted.
35. Every pivot ended in its final place, and the parts shrank until they had one element or none.
36. Unlike merge sort, nothing happens after the recursive calls: no merging, no aux array.

### How fast on average?

37. The best pivot is the median: it splits the array exactly in half, and we get log N levels, like merge sort.
38. A random pivot is usually good enough. On average quick sort makes about 1.39 N log N compares.
39. That is a few more compares than merge sort, but it moves less data and needs no aux array, so in practice it is usually faster.

### The worst case, and the shuffle

40. But watch what happens on an array that is already sorted.
41. The C++ shuffles the array first. The animation skips the shuffle, so every run shows the same steps.
42. Partition a[0..5] around 1: it lands at index 0, with 0 smaller and 5 bigger.
43. Partition a[1..5] around 2: it lands at index 1, with 0 smaller and 4 bigger.
44. Partition a[2..5] around 3: it lands at index 2, with 0 smaller and 3 bigger.
45. Partition a[3..5] around 4: it lands at index 3, with 0 smaller and 2 bigger.
46. Partition a[4..5] around 5: it lands at index 4, with 0 smaller and 1 bigger.
47. Every element has been a pivot or is alone, so all are final. Sorted.
48. Every pivot was the smallest value, so every partition removed just one element. That is N levels, and about N squared over 2 compares.
49. The fix is simple: shuffle the array first. Then a bad run is about as likely as being struck by lightning.
50. That is why the C++ starts with a shuffle. The animation skips it, so you can follow the steps.

### 3-way partitioning

51. With many duplicates we can do even better. This array has four 3s.
52. Dijkstra's 3-way partition splits it into three parts: smaller than the pivot, equal to it, and bigger.
53. lt marks the end of the smaller part, gt the start of the bigger part, and i scans the middle.
54. The pivot is 3. lt and i start at the front, gt at the end.
55. 5 > 3: swap it to the right end. i stays, to check what came back.
56. 3 equals the pivot: leave it in the middle.
57. 3 equals the pivot: leave it in the middle.
58. 1 < 3: swap it to the left part, next to the pivots.
59. 3 equals the pivot: leave it in the middle.
60. 6 > 3: swap it to the right end. i stays, to check what came back.
61. 2 < 3: swap it to the left part, next to the pivots.
62. Done: a[2..5] all equal 3 and are final.
63. All four 3s are now final in one pass. The recursion only continues on the smaller and bigger parts.
64. If there are only a few different keys, 3-way quick sort runs in linear time.

### Quick sort in practice

65. A few practical points.
66. Quick sort is not stable: the long swaps in partition can carry a value past an equal one.
67. Like merge sort, it gets faster if tiny subarrays are left to insertion sort.
68. And partition alone can find the k-th smallest value without sorting everything: partition, then continue only on the side where k is. That is called quick select, and it is linear on average.
69. For example, the median of a million values, without sorting them all.

### Summary

70. Let us sum up.
71. Quick sort partitions around a pivot, which lands in its final place, then sorts both sides.
72. On average it takes about 1.39 N log N compares, in place, and it is usually the fastest sort in practice.
73. Shuffle first to avoid the N squared worst case, and use 3-way partitioning when there are many duplicates.
74. Next week: radix and counting sort, which never compare keys at all. Well done.
