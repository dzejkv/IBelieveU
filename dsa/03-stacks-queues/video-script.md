# Video script: "Stacks and Queues in 6 Minutes (C++)"
**Channel:** I Believe U, CS basics made visual · **Length:** about 6 minutes (~850 words at a calm pace) · **Format:** faceless, voiceover plus screen recording

**Before recording**
- Serve the folder (`python3 -m http.server 8000` from the repo root) and open `localhost:8000/dsa/03-stacks-queues/` in Chrome at full screen. Hide the bookmarks bar.
- Everything is filmed in the **Playground** section: pick a structure in **Structure**, type a value, click an operation. Slow the speed slider to 0.75×.
- Open this folder in CLion, or a terminal with a large font (at least 20 pt).
- Record at 1920×1080 with QuickTime (File → New Screen Recording) or OBS.

---

## 1. Hook (0:00–0:40)
| Voiceover | Shot |
|---|---|
| "You type a sentence, delete a word, and press Ctrl Z. The word comes back. Not the first thing you ever typed: the last thing you did. How does your computer know?" | A text editor: type "I Believe U!!", delete "!!", press Ctrl Z. |
| "It keeps your actions in a stack. And the line of documents waiting at a printer? That's a queue. Two tiny structures, and by the end of this video you'll build both in C++." | Playground, **Stack (linked list)**: click **Push**, then **Pop**. |

## 2. Stacks (0:40–2:10)
| Voiceover | Shot |
|---|---|
| "A stack is a pile of plates. You add on top and take from the top. Last in, first out: LIFO." | Stack (linked list) with 3 → 7 → 1 → … Point at the `top` label. |
| "Here's the trick: a stack is just last week's linked list. Its head is called top. Push is add to front: the new node points at the old top, then top moves. O of 1." | Value 9, click **Push**. Step through with ▶: the two pointer changes. |
| "Pop is remove from front. Watch the order: keep a pointer to the old top, copy the data out, move top down, and only then delete the node. Also O of 1." | Click **Pop**. Pause on the "Copy … out" step. |
| "Popping an empty stack is called underflow. A full stack with a fixed size has overflow." | Click **Pop** until empty, then once more: the underflow message. |
| "A stack can also live in an array. When it's full, we make a new one twice as big and copy everything. That copy is slow, but so rare that each push is O of 1 on average: amortized." | Switch to **Stack (resizing array)**. Push 1, then 4: capacity 2 → 4 → 8. |
| "And we shrink at a quarter full, not half. Otherwise one push and one pop would resize back and forth forever." | Pop down to 2 of 8: the array halves to 4. |

## 3. Queues (2:10–3:40)
| Voiceover | Shot |
|---|---|
| "A queue is a line at a shop. Join at the back, leave from the front. First in, first out: FIFO." | **Queue (linked list)**, 3 → 7 → 1. Point at `head` and `tail`. |
| "On a linked list we keep two pointers. Enqueue links the new node after the tail, then moves tail. Without tail we'd walk the whole list. With it, O of 1." | Value 4, click **Enqueue**. |
| "Dequeue is just like pop: copy, move head, delete." | Click **Dequeue**. |
| "In an array, removing from the front would shift everything left. So instead, front moves, and the array wraps around like a circle, using the modulo operator." | **Queue (circular array)**: Dequeue twice, then Enqueue 4, 8, 9. The rear wraps to slot 0. |

## 4. Show the code running (3:40–4:50)
| Voiceover | Shot |
|---|---|
| "Here it is in C++. Push is two lines. Pop copies the value into a local variable before the delete, and returns it by value." | CLion: `Stack.h`, `push` and `pop`. |
| "The array stack doubles when full and halves at a quarter. The circular queue computes rear with percent capacity." | `ArrayStack.h` `push`/`pop`, then `CircularQueue.h` `enqueue`. |
| "Run the demo: the stack gives 3, 2, 1. The queue gives 1, 2, 3. Watch the capacity grow 2, 4, 8, 16 and shrink again." | Terminal: `./demo`. |
| "And the tests: empty, one element, the resize boundaries and the wrap-around, all under the address sanitizer. All passing." | Terminal: build with `-fsanitize=address,undefined`, run `./tests`. |

## 5. The common mistake (4:50–5:45)
| Voiceover | Shot |
|---|---|
| "Now the bug almost everyone writes once. A queue with one node: head and tail both point at it. We dequeue it." | **Queue (linked list)**: Dequeue until one node is left. |
| "Head moves to null. But tail? It still points at the node we just deleted. The next enqueue writes into freed memory." | Click **Dequeue**; pause on the "head = old.next" step. Point at `tail`. |
| "The fix is one line: if head is null, set tail to null too." | Step on to the `tail = nullptr` line. Then `Queue.h`, that line highlighted. |

## 6. Recap (5:45–6:15)
| Voiceover | Shot |
|---|---|
| "So: a stack is last in, first out, and a queue is first in, first out. On a linked list everything is O of 1. In an array, the stack doubles and the queue goes in a circle. Copy before you delete, and reset tail when the queue empties." | The comparison table on the lesson page. |
| "The code and a one-page cheat sheet are linked below. Next time: how fast is fast? We start analysing algorithms. I believe you can do it." | End card: I Believe U logo. |
