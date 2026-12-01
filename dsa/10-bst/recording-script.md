# Recording script: Binary Search Trees (Part I)

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/10-bst`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (126 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Why another structure?

1. Hi, I'm Jenny. Last week the heap made the biggest key easy to reach. This week we make every key easy to reach.
2. A sorted array finds a key fast with binary search, but inserting moves half the array. A linked list inserts fast, but searching walks the whole list.
3. A binary search tree gets the best of both: keys in order, so each compare skips a big part, and linked nodes, so inserting moves nothing.

### Symmetric order

4. Think of a library shelf. Each node holds a key, a call number, and a value, the book title. The tree only ever compares keys.
5. The rule is called symmetric order: for every node, all keys in its left subtree are smaller, and all keys in its right subtree are larger.
6. Every node, not only the root. Look at 35: on its left only 30, on its right only 41.
7. Each key appears at most once. The small grey number next to a node is its size: how many nodes its subtree holds.
8. Left means smaller, right means bigger. Check it at any node you like: it always holds.

### The shape depends on the order

9. The rule does not fix the shape. The keys 1, 2 and 3 alone can make five different BSTs.
10. The shape comes from the order the keys were inserted. This tree was built from 47, 23, 71, 12, 35, 60, 88, 30, 41, 66, in that order.
11. And as we will see at the end, the shape decides how fast the tree is.

### Search: found

12. To search, start at the root and compare. Equal: found. Smaller: it can only be on the left. Larger: only on the right.
13. Let us look for 41.
14. Start at the root, 47.
15. 41 < 47, so it can only be in the left subtree. Go left to 23.
16. 41 > 23, so it can only be in the right subtree. Go right to 35.
17. 41 > 35, so it can only be in the right subtree. Go right to 41.
18. 41 == 41. Found it, after 4 compares.
19. Four compares, one per level. A search makes at most height plus 1 compares.

### Search: not found

20. Now a key that is not there: 38.
21. Start at the root, 47.
22. 38 < 47, so it can only be in the left subtree. Go left to 23.
23. 38 > 23, so it can only be in the right subtree. Go right to 35.
24. 38 > 35, so it can only be in the right subtree. Go right to 41.
25. 38 < 41, so go left. But the left link of 41 is null.
26. 38 is not in the tree. The search ended at a null link after 4 compares.
27. The search fails at the null link, not at 41. A leaf can still hold the key you want, so you only know it is missing when there is no link left to follow.
28. My get returns an optional, so a missing key cannot be confused with a stored value.

### Insert

29. Insert follows the same path as a search. If the key is already there, put only replaces its value.
30. If not, the search ends at a null link, and that is where the new node goes. Let us insert 38.
31. 38 < 47: go left.
32. 38 > 23: go right.
33. 38 > 35: go right.
34. 38 < 41: go left.
35. The left link of 41 is null. That is exactly where 38 belongs.
36. New node 38 hangs on the left of 41. No other node moved.
37. On the way back up, the sizes on the path grow by one: 47 → 11, 23 → 6, 35 → 4, 41 → 2.
38. No other node moved. The tree is one level taller now: its height went from 3 to 4.
39. Why no duplicate keys? Copies would scatter around the tree. If you need them, store a count or a list as the value.

### Minimum and maximum

40. Every step to the left goes to smaller keys. So the smallest key is as far left as we can go.
41. Start at the root, 47.
42. Go left to 23: smaller than everything above it on this path.
43. Go left to 12: smaller than everything above it on this path.
44. 12 has no left child, so it is the smallest key.
45. The maximum is the mirror image: go right as long as you can. Here that is 47, 71, 88.

### Size and rank

46. The rank of a key is how many keys are smaller than it: its index in sorted order. Sorted, our keys are 12, 23, 30, 35, 41, and so on, so 41 has rank 4.
47. We can count that without listing anything, using the stored sizes. Each time we go right, the node and its whole left subtree are smaller, so we add 1 plus the size of the left subtree.
48. r = 0. Start at the root, 47.
49. 41 < 47: go left. 47 and its right side are bigger, so r stays 0.
50. 41 > 23: 23 and its left subtree (1 key) are all smaller. r += 2, so r = 2.
51. 41 > 35: 35 and its left subtree (1 key) are all smaller. r += 2, so r = 4.
52. Found 41. It has no left subtree, so nothing to add. rank = 4.
53. Rank also counts ranges: the number of keys between a and b is rank of b minus rank of a.

### Delete the minimum

54. Deleting is the hardest part, because a node in the middle holds the tree together.
55. Start easy: the minimum. It has no left child, so we replace it with its right child, if it has one.
56. Go left as far as possible: 47 → 23 → 12. 12 is the minimum, so it has no left child.
57. 12 has no right child either, so the link to it simply becomes null.
58. The sizes on the path drop by one: 47 → 9, 23 → 4.
59. Here 12 had no right child. If it had one, that child would simply move up into its place.
60. In C++ we must also free the node ourselves with delete. Java would leave it to the garbage collector.

### Lazy deletion

61. One shortcut is to not remove the node at all, but mark it as deleted. That mark is called a tombstone.
62. The node must stay, because searches below it still need its key to choose left or right. It is easy, but the memory never comes back.

### Hibbard deletion: zero or one child

63. Hibbard deletion has three cases. First find the node, call it t.
64. No children: the link to t just becomes null. Deleting 30 would do that.
65. One child: the child moves up into t's place, with its whole subtree. Let us delete 60.
66. Find 60: 47 → 71 → 60. It has one child.
67. 60 has one child, 66. 66 moves up into its place, with everything below it.
68. The sizes on the path drop by one: 47 → 9, 71 → 3.

### Hibbard deletion: two children

69. Two children is the tricky case. Someone must take t's place, and keep the order on both sides.
70. That is the successor: the smallest key in t's right subtree, the next key after t in sorted order. Let us delete the root, 47.
71. Find 47: it is the root. It has two children.
72. Two children. Its successor is the smallest key on its right: go right to 71, then left as far as possible: 60.
73. 60 is bigger than everything on 47's left and smaller than the rest of its right. First, its right child 66 takes 60's old spot.
74. 60 takes 47's place as the new root. Symmetric order still holds everywhere.
75. 60 is bigger than everything on the left and smaller than everything else on the right, so the order holds. The predecessor, the largest key on the left, would work too.

### Inorder traversal

76. A traversal visits every node once. All three we learn are recursive: do the left subtree, the right subtree, and the node itself, in some order.
77. Inorder does left, then the node, then right.
78. Output 12 (nothing on its left).
79. Output 23 (its left subtree is done).
80. Output 30 (nothing on its left).
81. Output 35 (its left subtree is done).
82. Output 41 (nothing on its left).
83. Output 47 (its left subtree is done).
84. Output 60 (nothing on its left).
85. Output 66 (nothing on its left).
86. Output 71 (its left subtree is done).
87. Output 88 (nothing on its left).
88. Inorder traversal done: 12, 23, 30, 35, 41, 47, 60, 66, 71, 88. Sorted, as always in a BST.
89. Sorted. Inorder on a BST always gives the keys in order.

### Preorder traversal

90. Preorder does the node first, then left, then right.
91. Output 47 (before its children).
92. Output 23 (before its children).
93. Output 12 (a leaf).
94. Output 35 (before its children).
95. Output 30 (a leaf).
96. Output 41 (a leaf).
97. Output 71 (before its children).
98. Output 60 (before its children).
99. Output 66 (a leaf).
100. Output 88 (a leaf).
101. Preorder traversal done: 47, 23, 12, 35, 30, 41, 71, 60, 66, 88.
102. The root comes first. Inserting keys in preorder rebuilds the exact same tree, because each node exists before its children.

### Postorder traversal

103. Postorder does left, then right, then the node last.
104. Output 12 (a leaf).
105. Output 30 (a leaf).
106. Output 41 (a leaf).
107. Output 35 (both subtrees are done).
108. Output 23 (both subtrees are done).
109. Output 66 (a leaf).
110. Output 60 (both subtrees are done).
111. Output 88 (a leaf).
112. Output 71 (both subtrees are done).
113. Output 47 (both subtrees are done).
114. Postorder traversal done: 12, 30, 41, 35, 23, 66, 60, 88, 71, 47.
115. The root comes last. That is how my destructor frees the tree: both children go before the node that points to them.
116. All three go as deep as they can before turning back, so all three are depth-first.

### What it all costs

117. Every operation we saw walks one path from the root, so it costs time proportional to the height.
118. For keys inserted in random order, a search looks at about 1.39 log N nodes. For a million keys, that is only around 26.
119. But insert keys in sorted order and each new key goes to the right of the last. The tree becomes a path, like a linked list.
120. On my laptop, 20 thousand sorted keys made a tree of height 19,999 in about 1.5 seconds. The same keys shuffled gave height 34, built in 2 milliseconds.

### Summary

121. Let us sum up.
122. A binary search tree keeps symmetric order: smaller keys on the left of every node, larger on the right.
123. get goes left or right at each node and fails at a null link, which is exactly where put hangs a new node.
124. Stored sizes give rank: add 1 plus the left size every time you go right.
125. Hibbard deletion: a leaf goes, one child moves up, and two children means the successor takes over.
126. Inorder sorts, preorder copies, postorder frees. Next week: keeping the tree short, whatever the input.
