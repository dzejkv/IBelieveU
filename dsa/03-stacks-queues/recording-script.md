# Recording script: Stacks and Queues

Two recordings, both read in your own calm voice. The text below is copied from
`lesson.js` (Part A) and `video-script.md` (Part B). If either changes, the changed
lines need recording again.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "(3)" = "three", "3 → 7 → 1" = "three, seven, one", "old.data" = "old dot data", "%" = "modulo", "nullptr" = "null pointer" or "null-p-t-r", "O of N" as written.

---

## Part A: Jenny lesson narration (one memo, about 6–7 minutes)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### What a stack is

1. Hi, I'm Jenny. Today you'll learn stacks and queues: two structures you can only use at their ends.
2. A stack is like a pile of plates. You put new plates on top, and you take plates off the top.
3. So the last thing in is the first thing out. We call that LIFO.
4. This stack is just last week's linked list. Its head is called top.
5. We pushed 3, then 7, then 1. So 1 is on top and comes out first.

### Push

6. Push is exactly add to front from last week. Let us push 9.
7. Create a new node holding 9.
8. Point the new node at the current top (1). Connect it first, so nothing is lost.
9. Move top to the new node. 9 is now on top.
10. Two pointer changes, however tall the stack is. Push is O of 1.

### Pop

11. Pop takes the top node off. Watch the order: we copy the data out before the node is deleted.
12. Keep a pointer called old on the top node (1).
13. Copy 1 out of the node now. In a moment the node will be deleted.
14. Move top down to 7.
15. Delete the old node to free its memory.
16. Return the copy: 1. Last in, first out.
17. That is why pop returns a copy, by value. A reference would point into memory we just freed.
18. Pop is remove from front, so it is O of 1 too.

### Peek, underflow and overflow

19. Peek looks at the top without taking it off.
20. The top is 1. Peek returns it and leaves the stack unchanged.
21. Popping or peeking an empty stack is called underflow. Our code throws an error instead of reading garbage.
22. A stack with a fixed size has the opposite problem when it is full: overflow.

### Where stacks show up

23. Stacks are everywhere.
24. When your program calls a function, it is pushed onto the call stack. When it returns, it is popped.
25. Undo, and the browser back button, pop your most recent action.
26. Depth first search and backtracking push each choice, and pop to go back.
27. Bracket matching: push every opening bracket, and pop one for each closing bracket. They must match.
28. Even the pegs in the Towers of Hanoi are stacks. Moving n disks takes 2 to the power n, minus 1, moves.
29. For three disks, that is 2 times 2 times 2, minus 1: seven moves.

### A stack in a resizing array

30. A stack can also live in an array. The top is the last used slot.
31. This array has room for two, and it is full. Let us push 1.
32. An array cannot grow in place, because the memory right after it may already be in use.
33. The array is full: 2 of 2. An array can't grow in place.
34. Make a new array twice as big (4) and copy all 2 elements across. That copy is O(N), but it is rare.
35. Write 1 into slot 2.
36. count is now 3. The top is slot 2.
37. Copying is O of N, but doubling makes it rare. On average, each push is O of 1. We call that amortized O of 1.

### Shrinking at a quarter

38. When a stack empties out, we shrink the array, but only when it is a quarter full.
39. This array has 8 slots and 3 are used. Let us pop.
40. Step count down to 2. Slot 2 holds the top.
41. Copy 1 out. The slot is free now.
42. Only 2 of 8 slots are used: a quarter. Halve the array to 4 and copy the rest across.
43. Return 1.
44. Why a quarter and not a half? At half, one push would double the array and the next pop would halve it again.
45. Every single operation would copy everything. That is called thrashing.

### What a queue is

46. A queue is the opposite. Think of a line at a shop: you join at the back and leave from the front.
47. The first one in is the first one out. We call that FIFO.
48. As a linked list, a queue keeps two pointers: head at the front, and tail at the back.

### Enqueue

49. To enqueue, we link the new node after the tail. Let us add 4.
50. Create a new node holding 4.
51. Link the old tail (1) to the new node. No walking: tail takes us straight there.
52. Move tail to the new node. 4 is now at the back.
53. Without a tail pointer, we would walk the whole list to find the end: O of N. With it, enqueue is O of 1.

### Dequeue

54. Dequeue removes from the head, just like pop.
55. Keep a pointer called old on the head node (3).
56. Copy 3 out before the node is deleted.
57. Move head to 7.
58. head is not null, so tail stays where it is.
59. Delete the old node to free its memory.
60. Return 3. First in, first out.
61. Copy the value, move head, delete the old node. O of 1.

### The classic bug: the last node

62. Now the edge case that catches almost everyone: dequeuing the last node.
63. With one node, head and tail point at the same node.
64. Keep a pointer called old on the head node (4).
65. Copy 4 out before the node is deleted.
66. Move head to nullptr.
67. The queue is now empty, so tail must become nullptr too. Otherwise it points at a deleted node.
68. Delete the old node to free its memory.
69. Return 4. First in, first out.
70. head became null, so tail had to become null too.
71. Forget that one line, and tail points at freed memory. The next enqueue writes into it.

### A queue in a circular array

72. A queue in a plain array has a problem: removing from the front would shift everything left. That is O of N.
73. Instead, we let front move forward, and treat the array as a circle.
74. Here front is at slot 2, and three slots are used. Let us enqueue 4.
75. The percent sign is the modulo operator: the remainder after dividing. 5 modulo 5 is 0.
76. rear = (2 + 3) % 5 = 0. We ran past the end, so it wrapped around to the start.
77. Write 4 into slot 0.
78. count is now 4.
79. The rear wrapped around to slot 0. Nothing ever shifts, so enqueue and dequeue are both O of 1.

### A queue made of two stacks

80. One more idea: you can build a queue out of two stacks, called in and out.
81. Enqueue always pushes onto in. Here 3, then 7, then 1 arrived, so 3 is the oldest.
82. To dequeue we need 3, but it is at the bottom of in. Watch what happens.
83. Remember, a stack only lets us take from the top. We cannot reach the bottom directly.
84. out is empty. The oldest item (3) is at the bottom of in, where we can't reach it.
85. Pop 1 from in and push it onto out.
86. Pop 7 from in and push it onto out.
87. Pop 3 from in and push it onto out. in is empty now, and the order is reversed: the oldest item is on top of out.
88. Pop 3 from out and return it. First in, first out.
89. Moving everything from in to out reversed the order, so the oldest item ended up on top of out.
90. The next dequeues just pop from out. We only move items again once out is empty.
91. Each item is moved at most once, so dequeue is O of 1 amortized, like the resizing array.
92. Now try the opposite on your own: a stack built from two queues. The same reversing idea is the key.

### Priority queues and deques

93. Two relatives you will meet again.
94. A priority queue lets the most important item out first, not the oldest. We will build one with a heap in week 9.
95. A deque, a double ended queue, lets you add and remove at both ends. A doubly linked list does that in O of 1.
96. With a deque you can check a palindrome: compare the two ends, remove them, and repeat until you meet in the middle.

### Summary

97. Let us sum up.
98. A stack is last in, first out. Push, pop and peek all work at the top.
99. A queue is first in, first out. Enqueue at the tail, dequeue at the head.
100. On a linked list, every one of these is O of 1. In an array, the stack resizes and the queue goes in a circle.
101. And remember the two classic bugs: copy the data before you delete, and reset tail when the queue empties. Well done.

---

## Part B: YouTube video voiceover (one memo per section is easiest, about 6 minutes)
Same rule: pause 2 seconds between paragraphs. The shot list is in `video-script.md`.

### 1. Hook (0:00–0:40)

- You type a sentence, delete a word, and press Ctrl Z. The word comes back. Not the first thing you ever typed: the last thing you did. How does your computer know?
- It keeps your actions in a stack. And the line of documents waiting at a printer? That's a queue. Two tiny structures, and by the end of this video you'll build both in C++.

### 2. Stacks (0:40–2:10)

- A stack is a pile of plates. You add on top and take from the top. Last in, first out: LIFO.
- Here's the trick: a stack is just last week's linked list. Its head is called top. Push is add to front: the new node points at the old top, then top moves. O of 1.
- Pop is remove from front. Watch the order: keep a pointer to the old top, copy the data out, move top down, and only then delete the node. Also O of 1.
- Popping an empty stack is called underflow. A full stack with a fixed size has overflow.
- A stack can also live in an array. When it's full, we make a new one twice as big and copy everything. That copy is slow, but so rare that each push is O of 1 on average: amortized.
- And we shrink at a quarter full, not half. Otherwise one push and one pop would resize back and forth forever.

### 3. Queues (2:10–3:40)

- A queue is a line at a shop. Join at the back, leave from the front. First in, first out: FIFO.
- On a linked list we keep two pointers. Enqueue links the new node after the tail, then moves tail. Without tail we'd walk the whole list. With it, O of 1.
- Dequeue is just like pop: copy, move head, delete.
- In an array, removing from the front would shift everything left. So instead, front moves, and the array wraps around like a circle, using the modulo operator.

### 4. Show the code running (3:40–4:50)

- Here it is in C++. Push is two lines. Pop copies the value into a local variable before the delete, and returns it by value.
- The array stack doubles when full and halves at a quarter. The circular queue computes rear with percent capacity.
- Run the demo: the stack gives 3, 2, 1. The queue gives 1, 2, 3. Watch the capacity grow 2, 4, 8, 16 and shrink again.
- And the tests: empty, one element, the resize boundaries and the wrap-around, all under the address sanitizer. All passing.

### 5. The common mistake (4:50–5:45)

- Now the bug almost everyone writes once. A queue with one node: head and tail both point at it. We dequeue it.
- Head moves to null. But tail? It still points at the node we just deleted. The next enqueue writes into freed memory.
- The fix is one line: if head is null, set tail to null too.

### 6. Recap (5:45–6:15)

- So: a stack is last in, first out, and a queue is first in, first out. On a linked list everything is O of 1. In an array, the stack doubles and the queue goes in a circle. Copy before you delete, and reset tail when the queue empties.
- The code and a one-page cheat sheet are linked below. Next time: how fast is fast? We start analysing algorithms. I believe you can do it.
