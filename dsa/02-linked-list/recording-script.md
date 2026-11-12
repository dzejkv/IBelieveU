# Recording script: Linked Lists

Two recordings, both read in your own calm voice. The text below is copied from
`lesson.js` (Part A) and `video-script.md` (Part B). If either changes, the changed
lines need recording again.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "(3)" = "three", "3 → 7 → 1" = "three, seven, one", "current.next" = "current dot next", "nullptr" = "null pointer" or "null-p-t-r", "O of N" as written.

---

## Part A: JARVIS lesson narration (one memo, about 4–5 minutes)
Each line becomes one clip that plays in sync with the animation.

### What a linked list is

1. Hi, I'm JARVIS. Today you'll learn how a linked list works.
2. An array keeps its elements side by side in memory. A linked list does not.
3. Each element lives in its own node, somewhere in memory, and the nodes are chained together.

### Nodes and pointers

4. Each node holds two things: the data, and a pointer to the next node.
5. The arrows you see are those pointers.
6. The last node points to nullptr. That is how we know the list has ended.

### The head pointer

7. The list itself is a single pointer called head. It points at the first node.
8. Everything else is reached by following arrows from there.
9. Lose the head, and you lose the whole list.

### Traversal

10. To visit every element, start at head and follow the arrows until you reach nullptr.
11. Start at the head (3).
12. Visit 3. So far: 3.
13. Follow the arrow to 7.
14. Visit 7. So far: 3 → 7.
15. Follow the arrow to 1.
16. Visit 1. So far: 3 → 7 → 1.
17. The arrow points to nullptr.
18. Done. Visited 3 nodes.
19. Every node was visited exactly once, so traversal takes O of N time.

### Insert at the front

20. Inserting at the front is the fastest operation. Let us add 9.
21. Create a new node holding 9. It isn't connected to anything yet.
22. Point the new node at the current head (3). Connect it to the list first.
23. Move head to the new node. 9 is now the first element.
24. Just two pointer changes, however long the list is. That is O of 1.

### Insert in the middle

25. Now let us put 5 at index 2, between 7 and 1. Watch the order of the pointer changes.
26. We need the node just BEFORE position 2. Start at the head (3).
27. Step forward: prev is now 7.
28. Create a new node holding 5.
29. Point the new node at 1 first, so the rest of the list stays reachable.
30. Now point 7 at the new node. 5 is at index 2.
31. The new node was connected to the rest of the list before the old link changed.
32. Do it the other way round and the node holding 1 would be lost, along with everything after it.

### Insert at the end

33. Inserting at the end means walking to the last node first, because this list keeps no tail pointer.
34. Create a new node holding 4.
35. Start at the head (3).
36. current.next isn't null, so step forward to 7.
37. current.next isn't null, so step forward to 1.
38. current.next is null, so this is the last node. Link it to the new node.
39. The walk is what makes this O of N.

### Deletion

40. To delete a value we need the node before it, so we always look one node ahead. Let us delete 7.
41. Start at the head (3). We look one node ahead, because we'll need the node BEFORE 7.
42. Found it. Point 3 past the node holding 7, bridging over it.
43. Delete the unlinked node to free its memory.
44. We bridged over 7 and then freed its memory. Forgetting the delete would leak memory.

### Searching

45. Searching means comparing nodes one by one, starting at head. Let us look for 1.
46. Start at the head with index 0.
47. 3 isn't 1.
48. Move to the next node (index 1).
49. 7 isn't 1.
50. Move to the next node (index 2).
51. 1 matches. Found at index 2.
52. There is no shortcut, because a linked list has no random access. Search is O of N.

### Time and space complexity

53. Let us sum up.
54. Working at the front is O of 1.
55. Anything that has to walk the list, like the end, the middle, deletion and search, is O of N.
56. Each node also stores a pointer, so a linked list uses more memory than an array for the same data.
57. In return, it grows one node at a time and never shifts elements around. Well done.

---

## Part B: YouTube video voiceover (one memo per section is easiest, about 6 minutes)
Same rule: pause 2 seconds between paragraphs. The shot list is in `video-script.md`.

### 1. Hook (0:00–0:40)

- Your array has a million elements. You want to add one more… at the front. To do that, every single element has to move one step to the right. A million moves, for one insert.
- There's a data structure that does the same insert in one step, no matter how big it gets. It's called a linked list, and by the end of this video you'll build one in C++.

### 2. The idea (0:40–1:50)

- An array keeps its elements side by side in memory. That's great for jumping to any position: element i is always at start plus i times the element size.
- A linked list gives that up. Each element lives in its own little box called a node, anywhere in memory. A node holds two things: the data, and an arrow, which is a pointer, to the next node.
- The first node is the head. The last node points to nothing: nullptr. That's how we know the list ends. And the list itself? It's just a pointer to the head. That's it.

### 3. The operations (1:50–3:40)

- Adding to the front takes two steps. First, the new node points at the current head. Then head moves to the new node. Two pointer changes, no matter how long the list is. That's O of 1.
- Removing from the front: save the head in a temporary pointer, move head one step forward, then delete the old node. Also O of 1.
- The back is harder. We don't know where the last node is, so we walk there from the head, one arrow at a time. That walk makes it O of N.
- Removing from the back is even trickier, because we have to change the node before the last one, and a node can't look backwards. So we stop one node early.
- Same thing for reading element i: there's no shortcut. You walk i steps. That's the price for those fast inserts.
- And the classic interview question: reverse the list. We walk once, and at each node we do three things: remember the next node, flip this arrow backwards, and step forward.

### 4. Show the code running (3:40–4:50)

- Here's all of that in C++. The node is just data and a next pointer. The list keeps a head and a count.
- add_to_front is literally the two steps we saw: new node pointing at head, then head equals the new node.
- Let's run the demo. Watch the list after every step… seven goes to the front, the back gets removed, and reverse flips everything.
- And the tests: an empty list, a one-element list, and the normal cases. All passing.

### 5. The common mistake (4:50–5:40)

- Now the bug almost everyone writes once. Inserting a node between B and C. What if you set B's arrow first?
- B now points to the new node… and C? Nothing points to C anymore. C and everything after it is gone. Lost in memory, and leaked.
- The fix: always connect the new node to the rest of the list first, then point B at it. New node first, old link second.

### 6. Recap (5:40–6:10)

- So: a linked list is nodes and arrows. The front is fast, O of 1. The back and random access are slow, O of N, unless you add a tail pointer. And always update pointers in the right order.
- The code and a one-page cheat sheet are linked below. Next time, we build stacks and queues on top of this exact list. I believe you can do it.
