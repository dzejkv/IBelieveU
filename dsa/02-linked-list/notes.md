# Linked List: one-page cheat sheet

## Definitions
- **Linked list:** a linear data structure of nodes that are **not** stored next to each other in memory.
- **Node:** `data` plus `next` (a pointer to the next node).
- **Head:** the first node. **Tail:** the last node, with `next == nullptr`.
- **Array:** fixed size, contiguous memory, `a[i]` is at `start + i × size`, which is why access is O(1).

## Big-O: array vs singly linked list
| Operation | Array / `vector` | Singly linked list |
|---|---|---|
| Read/write element *i* | **O(1)** | O(N) |
| Insert/remove at front | O(N) (shifting) | **O(1)** |
| Insert/remove at back | O(1) usually | O(N) (walk, no tail pointer) |
| Insert after a node you hold | O(N) | **O(1)** |
| Memory per `int` (64-bit) | 4 B | 16 B (4 data + 8 pointer, padded) |

## Key rules
- **Insert X after P:** `X->next = P->next;` **then** `P->next = X;`
- **Remove front:** temp = head → head = head->next → delete temp.
- **Remove back:** walk while `current->next->next != nullptr`.
- **Reverse:** save next → flip arrow → step forward. At the end, head = prev.
- **Types:** singly (next only) · doubly (next + prev, O(1) at both ends) · circular (last points to first, no nullptr) · XOR (one field = prev ⊕ next).

## Common mistakes
1. Updating `head` before linking the new node, which **loses the whole list**.
2. Deleting a node before moving `head`, which means you **read freed memory**.
3. Moving `head` without a temp pointer, which **leaks** the old node.
4. Forgetting the **empty** and **one-element** cases in `remove_from_back`.
5. Looping `for i: get(i)`. Each `get` walks from the head, so the loop is **O(N²)**.
6. On a circular list, waiting for `nullptr`, which never comes. Stop when you're back at the start instead.

## 3 practice questions
1. Write the two lines that insert node `X` between `B` and `C` (you're holding `B`). What happens if you swap them?
2. Why is `remove_from_back` O(N) on a singly linked list but O(1) on a doubly linked list?
3. Trace `reverse()` on `1 → 2 → 3`. What are `prev`, `current` and `next` after each loop step?

<details><summary>Answers</summary>

1. `X->next = B->next; B->next = X;`. Swapping them makes `X->next` point at `X` itself, and `C` and everything after it is lost.
2. You must change the node *before* the last one. A singly linked node can't look back, so you walk from the head. A doubly linked list has `tail->prev`.
3. Step 1: prev=1, current=2 (1→nullptr). Step 2: prev=2, current=3 (2→1). Step 3: prev=3, current=nullptr (3→2). Then head = 3, giving `3 → 2 → 1`.
</details>
