# Stacks and Queues: one-page cheat sheet

## Definitions
- **Stack:** LIFO (last in, first out). Works only at the **top**: `push`, `pop`, `peek`.
- **Queue:** FIFO (first in, first out). `enqueue` at the **tail** (back), `dequeue` at the **head** (front).
- **Underflow:** pop/peek/dequeue on an empty structure. **Overflow:** adding to a full fixed-size one.
- **Amortized O(1):** an occasional O(N) step spread over many O(1) steps averages O(1) each.
- **Priority queue:** the most important element leaves first, not the oldest (built with a heap, Week 9).
- **Deque:** double-ended queue, add/remove at both ends (doubly linked list, all O(1)).

## Big-O
| Operation | Linked list | Array |
|---|---|---|
| Stack push / pop / peek | **O(1)** (top = head) | **O(1) amortized** (double when full, halve at ¼) |
| Queue enqueue | **O(1)** with a tail pointer (O(N) without) | **O(1)** circular buffer |
| Queue dequeue | **O(1)** | O(N) if you shift · **O(1)** circular |

## Key rules
- **Stack on a linked list:** top = head, `push` = `add_to_front`, `pop` = `remove_from_front`.
- **Pop:** `old = top` → **copy `old->data`** → `top = old->next` → `delete old` → return the copy (by value).
- **Resizing array:** full → `resize(2 × capacity)`. After pop, if `count == capacity / 4` → `resize(capacity / 2)`. Halving at ½ **thrashes**.
- **Linked queue:** the first node is **both head and tail**. When dequeue empties it: `if (!head) tail = nullptr;`
- **Circular buffer:** `rear = (front + count) % capacity`, `front = (front + 1) % capacity`.
- **Queue from two stacks:** enqueue = `in.push(x)`. Dequeue: if `out` is empty, move everything from `in` to `out` (this reverses the order), then `out.pop()`. O(1) amortized.
- **Uses:** call stack, undo/back button, DFS/backtracking, bracket matching (stack) · printer jobs, BFS, buffers (queue).
- **Towers of Hanoi:** the three pegs are stacks; n disks take **2ⁿ − 1** moves.

## Common mistakes
1. Deleting the node **before** copying its data out in `pop` (reads freed memory).
2. Returning a **reference** from `pop`: it points into the node you just deleted.
3. Forgetting `tail = nullptr` when the last node is dequeued: the next enqueue writes through a **dangling tail**.
4. Enqueueing at the head and dequeuing at the tail of a singly list: removing the tail is O(N).
5. Shrinking the array at **half** full: push/pop at the boundary resizes every time.
6. Circular buffer without `%`: the rear runs off the end of the array.

## 3 practice questions
1. Push 4, 8, 15, pop, push 16, pop, pop. What is left, and what came out, in order?
2. A circular queue has capacity 6, `front = 4`, `count = 3`. Which slots hold the elements, and where does the next enqueue go?
3. Why is pushing onto a resizing array O(1) *amortized* rather than O(1) every time?

<details><summary>Answers</summary>

1. Out: 15, 16, 8. Left: 4.
2. Slots 4, 5, 0. Next: `(4 + 3) % 6 = 1`.
3. A push into a full array copies all N elements (O(N)). Doubling means the next N pushes are cheap, so the copy cost spread over them is about 1 extra step each: O(1) on average.
</details>
