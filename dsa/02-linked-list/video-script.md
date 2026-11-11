# Video script: "Linked Lists in 6 Minutes (C++)"
**Channel:** I Believe U, CS basics made visual · **Length:** about 6 minutes (~850 words at a calm pace) · **Format:** faceless, voiceover plus screen recording

**Before recording**
- Open [visual.html](visual.html) in Chrome at full screen. Zoom so the nodes are big, and hide the bookmarks bar.
- Open this folder in CLion, or a terminal with a large font (at least 20 pt).
- Record at 1920×1080 with QuickTime (File → New Screen Recording) or OBS.
- Each visual button animates, then waits. Click, let the animation finish, then read the next line.

---

## 1. Hook (0:00–0:40)
| Voiceover | Shot |
|---|---|
| "Your array has a million elements. You want to add one more… at the front. To do that, every single element has to move one step to the right. A million moves, for one insert." | `visual.html`, **Array** tab: click **Insert at front**. All the boxes shift right one by one. |
| "There's a data structure that does the same insert in one step, no matter how big it gets. It's called a linked list, and by the end of this video you'll build one in C++." | Switch to the **Linked list** tab: click **Add to front**. One node appears, one arrow changes. |

## 2. The idea (0:40–1:50)
| Voiceover | Shot |
|---|---|
| "An array keeps its elements side by side in memory. That's great for jumping to any position: element i is always at start plus i times the element size." | **Array** tab: hover over the boxes. Show the address labels. |
| "A linked list gives that up. Each element lives in its own little box called a node, anywhere in memory. A node holds two things: the data, and an arrow, which is a pointer, to the next node." | **Linked list** tab: zoom in on one node. Point at the data half and the pointer half. |
| "The first node is the head. The last node points to nothing: nullptr. That's how we know the list ends. And the list itself? It's just a pointer to the head. That's it." | Point at the `head` label, then at `nullptr` at the end. |

## 3. The operations (1:50–3:40)
| Voiceover | Shot |
|---|---|
| "Adding to the front takes two steps. First, the new node points at the current head. Then head moves to the new node. Two pointer changes, no matter how long the list is. That's O of 1." | Click **Add to front**. The step labels show "1. new→next = head", then "2. head = new". |
| "Removing from the front: save the head in a temporary pointer, move head one step forward, then delete the old node. Also O of 1." | Click **Remove from front**. The temp label appears, head moves, and the node fades out. |
| "The back is harder. We don't know where the last node is, so we walk there from the head, one arrow at a time. That walk makes it O of N." | Click **Add to back**. A highlight walks node by node, then the new node links in. |
| "Removing from the back is even trickier, because we have to change the node *before* the last one, and a node can't look backwards. So we stop one node early." | Click **Remove from back**. The walk stops at the second-to-last node, the last fades, and the arrow becomes nullptr. |
| "Same thing for reading element i: there's no shortcut. You walk i steps. That's the price for those fast inserts." | Click **Get index 2**. The highlight walks 2 steps. |
| "And the classic interview question: reverse the list. We walk once, and at each node we do three things: remember the next node, flip this arrow backwards, and step forward." | Click **Reverse**. The arrows flip one at a time, with `prev`, `current` and `next` labels moving. |

## 4. Show the code running (3:40–4:50)
| Voiceover | Shot |
|---|---|
| "Here's all of that in C++. The node is just data and a next pointer. The list keeps a head and a count." | CLion: `LinkedList.h`, scroll to `struct Node` and the `head`/`count` lines. |
| "add_to_front is literally the two steps we saw: new node pointing at head, then head equals the new node." | Highlight `add_to_front`. |
| "Let's run the demo. Watch the list after every step… seven goes to the front, the back gets removed, and reverse flips everything." | Run `demo`. Let the output show, and pause on each line for a beat. |
| "And the tests: an empty list, a one-element list, and the normal cases. All passing." | Run `tests`. Show "All tests passed". |

## 5. The common mistake (4:50–5:40)
| Voiceover | Shot |
|---|---|
| "Now the bug almost everyone writes once. Inserting a node between B and C. What if you set B's arrow first?" | `visual.html`: click **Mistake: wrong order**. B's arrow jumps to the new node first. |
| "B now points to the new node… and C? Nothing points to C anymore. C and everything after it is gone. Lost in memory, and leaked." | The nodes after B turn grey and float away, with a "LOST" label. |
| "The fix: always connect the new node to the rest of the list first, then point B at it. New node first, old link second." | Click **Correct order**. The new node's arrow goes to C, then B's arrow goes to the new node. |

## 6. Recap (5:40–6:10)
| Voiceover | Shot |
|---|---|
| "So: a linked list is nodes and arrows. The front is fast, O of 1. The back and random access are slow, O of N, unless you add a tail pointer. And always update pointers in the right order." | `visual.html` **Summary** card with the Big-O table. |
| "The code and a one-page cheat sheet are linked below. Next time, we build stacks and queues on top of this exact list. I believe you can do it." | End card: "I Believe U, CS basics, made visual". |

---

**Description template**
> Linked lists explained visually, then built in C++: add/remove at the front and back, get, reverse, and the most common pointer bug.
> Code + cheat sheet: [GitHub link]
> 0:00 Hook · 0:40 The idea · 1:50 Operations · 3:40 Code · 4:50 Common mistake · 5:40 Recap
