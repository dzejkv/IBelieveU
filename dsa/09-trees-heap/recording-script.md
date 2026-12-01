# Recording script: Trees & Binary Heap

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/09-trees-heap`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (95 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Serve the most urgent first

1. Hi, I'm Jenny. Today we leave sorting behind and meet our first tree.
2. Picture a help desk. Tickets arrive all day, but the server that is down gets fixed before the new mouse. That is a priority queue.
3. It removes the element with the highest priority first, not the one that came first. Often the priority is just the value: bigger means more urgent.
4. A normal queue is first in, first out. A priority queue is most important out first, whenever it arrived.

### Why not a queue we already know?

5. Could we use an array? If we keep it unsorted, insert is instant, but finding the maximum means looking at all N elements.
6. If we keep it sorted, the maximum is at the end, but every insert must shift elements to make room. Again N steps.
7. We want every operation in about log N steps. For that we need a new shape: a tree.

### Tree words

8. Arrays, lists, stacks and queues are linear: one element after another. A tree is hierarchical, like the folders on your disk.
9. Each element is a node, and lines between nodes are edges. Watch the labels as Jenny names the parts.
10. Computer science trees grow upside down: the root is at the top, and the leaves are at the bottom.
11. The root is 41, at position 1. It is the only node with no parent.
12. Its children are at positions 2 and 3: 35 and 29. Nodes with the same parent are siblings.
13. Going up works too: 12 is at position 4, so its parent is at 4 / 2 = 2, which holds 35.
14. Positions after n / 2 = 4 have no children: they are the leaves (33, 8, 17, 5, 10).
15. 10 at position 9 is at depth 3: 3 edges up to the root. Nothing is deeper, so the height is 3, which is log₂ 9 rounded down.
16. Every node except the root has exactly one parent. A node and everything below it is a subtree.

### Complete binary trees

17. In a binary tree every node has at most two children, a left one and a right one.
18. A complete binary tree is full on every level except maybe the last, and the last level is filled from the left, with no gaps.
19. Each level holds twice as many nodes as the one above. So the height of a complete tree is log₂ N, rounded down.
20. Nine nodes give height 3. A million nodes give height only 19. That is the secret of the heap.

### The heap rule

21. A binary max-heap is a complete binary tree where every key is at least as big as its children.
22. Follow any path down and the keys never grow. So the biggest key of all is always at the root.
23. But a heap is only partly sorted. Look at 12 and 33: siblings have no order, and 33 is bigger than 29 on the level above.
24. A min-heap is the mirror image: every key is at most its children, and the smallest key is at the root.

### A tree with no pointers

25. A complete tree needs no pointers. Number the nodes level by level, left to right, starting at 1, and store them in an array called pq.
26. Then the parent of position k is at k over 2, and its children are at 2k and 2k plus 1. Try it: 12 is at position 4, its parent is at 2, its children at 8 and 9.
27. We leave pq of 0 empty, so these formulas stay this simple.
28. The tree and the row of boxes under it are the same heap. The small grey number above each node is its index in the array.

### Insert: swim up

29. To insert, put the new key in the next free spot, at the end of the array. The tree stays complete.
30. Then let it swim up: while it is bigger than its parent, swap them. This is also called promotion. Let us insert 38.
31. 38 goes into the left-most free spot of the last level: position 10, below 33.
32. 38 is bigger than its parent 33 at position 5.
33. Swap them. 38 is now at position 5, and 33 moves down to 10.
34. 38 is bigger than its parent 35 at position 2.
35. Swap them. 38 is now at position 2, and 35 moves down to 5.
36. Its parent 41 is not smaller, so 38 stops at position 2. The heap rule holds again.
37. Two swaps. The key moves along one path, so insert costs at most log N compares.

### Delete the maximum: sink down

38. To remove the maximum, swap the root with the last key, and remove the last position. The old maximum is gone.
39. Now a small key sits at the root. Let it sink: while it is smaller than a child, swap it with the larger child. This is also called demotion.
40. Why the larger child? It moves up and becomes the parent of the other child, so it has to be the bigger one.
41. The maximum is 41, at the root.
42. Swap it with the last key, 33. 41 is now at position 10, the end of the heap.
43. Remove the last position. 41 has left, and 33 sits at the root, where it does not belong.
44. 33 has children 38 and 29. The larger is 38, and it is bigger than 33.
45. Swap them: 38 moves up, 33 moves down to position 2.
46. 33 has children 12 and 35. The larger is 35, and it is bigger than 33.
47. Swap them: 35 moves up, 33 moves down to position 5.
48. 33 reached a leaf (position 5 has no children), so it stops.
49. Return 41. The new maximum is 38.
50. Again one path. Two compares per level: which child is larger, and is it larger than the key. So delete the maximum is O of log N.

### The heap meets the goal

51. Let us compare. Unsorted array: insert 1, delete the maximum N. Sorted array: insert N, delete the maximum 1.
52. Binary heap: insert log N, delete the maximum log N, and find the maximum in 1 step, because it is always pq of 1.
53. For a million keys, that is at most about 20 compares for an insert and 40 for a removal.
54. My C++ also refuses to remove from an empty heap. Reading pq of 1 there would give garbage.

### Build a heap from any array

55. Now heap sort. First we turn an unsorted array into a heap. We could insert the keys one by one, but there is a faster way.
56. Every position after n over 2 is a leaf, and a single leaf is already a heap. So we only sink positions n over 2 down to 1.
57. Positions 5 to 8 are leaves, and a leaf is already a heap. Start at n / 2 = 4.
58. sink(4): 4 sinks below anything bigger in its subtree.
59. No swap needed. The subtree under position 4 is now a heap: 4, 3.
60. sink(3): 9 sinks below anything bigger in its subtree.
61. No swap needed. The subtree under position 3 is now a heap: 9, 1, 8.
62. sink(2): 2 sinks below anything bigger in its subtree.
63. 1 swap. The subtree under position 2 is now a heap: 7, 4, 3, 2.
64. sink(1): 6 sinks below anything bigger in its subtree.
65. 2 swaps. The subtree under position 1 is now a heap: 9, 7, 4, 3, 2, 8, 1, 6.
66. Done, with 9 compares (fewer than 2N = 16). The maximum, 9, is at the root.
67. Nine compares for eight keys. Half the nodes are leaves and never move, and few can sink far. The bottom-up build is O of N.

### Heap sort

68. Then the sortdown. Swap the root, the largest key, with the last key of the heap. It is now in its final place.
69. Make the heap one shorter and sink the new root. Repeat until one key is left. The green boxes are done.
70. First build a max-heap bottom-up (9 compares): 9, 7, 8, 4, 2, 1, 6, 3. The largest key, 9, is at the root.
71. Swap the root 9 with the last key of the heap. 9 is in its final place, and the heap is one shorter.
72. sink(1): the heap is 8, 7, 6, 4, 2, 1, 3, and its maximum is 8.
73. Swap the root 8 with the last key of the heap. 8 is in its final place, and the heap is one shorter.
74. sink(1): the heap is 7, 4, 6, 3, 2, 1, and its maximum is 7.
75. Swap the root 7 with the last key of the heap. 7 is in its final place, and the heap is one shorter.
76. sink(1): the heap is 6, 4, 1, 3, 2, and its maximum is 6.
77. Swap the root 6 with the last key of the heap. 6 is in its final place, and the heap is one shorter.
78. sink(1): the heap is 4, 3, 1, 2, and its maximum is 4.
79. Swap the root 4 with the last key of the heap. 4 is in its final place, and the heap is one shorter.
80. sink(1): the heap is 3, 2, 1, and its maximum is 3.
81. Swap the root 3 with the last key of the heap. 3 is in its final place, and the heap is one shorter.
82. sink(1): the heap is 2, 1, and its maximum is 2.
83. Swap the root 2 with the last key of the heap. 2 is in its final place, and the heap is one shorter.
84. sink(1): the heap is 1, and its maximum is 1.
85. Sorted: 1, 2, 3, 4, 6, 7, 8, 9, with 25 compares.

### How good is heap sort?

86. The sortdown removes the maximum N minus 1 times, at log N each. So heap sort is N log N, even in the worst case. Quick sort only promises that on average.
87. It sorts in place, with no extra array, unlike merge sort.
88. But it is not stable: two equal keys can swap places. And it is not adaptive: a sorted array takes just as long.
89. On my laptop, for a million random keys, heap sort took 77 milliseconds, merge sort 76 and quick sort 75. Close race.

### Summary

90. Let us sum up.
91. A priority queue serves the biggest key first. A binary heap does it with a complete binary tree where every key is at least its children.
92. Store it in an array from index 1: parent k over 2, children 2k and 2k plus 1.
93. Insert swims up, delete the maximum sinks down. Both O of log N. Find the maximum is O of 1.
94. Heap sort builds a heap in O of N, then sorts in N log N, in place but not stable.
95. Next week: binary search trees, where every key, not just the biggest, is easy to find.
