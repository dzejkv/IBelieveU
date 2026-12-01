# Trees & Binary Heap: one-page cheat sheet

## Definitions
- **Priority queue:** removes the element with the highest priority first (max-PQ), or the lowest (min-PQ). Operations: `insert`, `del_max`, `max`, `size`, `empty`.
- **Tree:** empty, or a **root** node with zero or more **subtrees**. Nodes are joined by **edges**; the value in a node is its **key**.
- **Parent / child / sibling:** an edge joins a parent (above) and a child (below). Every node except the root has exactly one parent. Children of one parent are siblings.
- **Leaf:** a node with no children. **Subtree:** a node and everything below it.
- **Depth (level):** edges from the node up to the root (the root is at depth 0). **Height:** edges on the longest root-to-leaf path.
- **Binary tree:** every node has at most two children (left and right).
- **Complete binary tree:** every level full except maybe the last, which is filled **from the left** with no gaps. Height = **⌊log₂ N⌋**.
- **Binary max-heap:** a complete binary tree where every key is **≥ its children**. So the root is the maximum. (Min-heap: ≤.)

## Heap in an array (positions from 1, `pq[0]` unused)
| | Index |
|---|---|
| Root (the maximum) | `1` |
| Parent of k | `k / 2` (integer division) |
| Children of k | `2k` and `2k + 1` |
| Leaves | positions after `n / 2` |

## Big-O
| Implementation | insert | del_max | max |
|---|---|---|---|
| Unsorted array | 1 | N | N |
| Sorted array | N | 1 | 1 |
| **Binary heap** | **log N** | **log N** | **1** |

Heap sort: **N log N** in the worst case, **O(1)** extra memory, **not stable**, not adaptive. The bottom-up build alone is **O(N)** (fewer than 2N compares).

## Key rules
- **Insert (swim / promotion):** put the key at `pq[++n]`, then `while (k > 1 && pq[k/2] < pq[k])` swap with the parent, `k = k/2`.
- **Delete max (sink / demotion):** save `pq[1]`, swap `pq[1]` with `pq[n]`, `n--`, then sink from 1: pick the **larger** child `j`, stop if `pq[k] >= pq[j]`, else swap and `k = j`.
- **Build:** `for k = n/2 down to 1: sink(k)`.
- **Heap sort:** build, then `while n > 1: swap(pq[1], pq[n--]); sink(1)`.

## Common mistakes
1. Sinking toward the **smaller** child: the new parent is then smaller than its other child.
2. Thinking a heap is sorted: siblings have no order, and depth says nothing across branches.
3. Thinking "complete" means every node has two children (that is a *full* tree).
4. Mixing 0-based and 1-based formulas: from index 0 the children are `2k + 1` and `2k + 2`, the parent `(k − 1) / 2`.
5. Calling `del_max` on an empty heap (my C++ throws; a version without the check reads garbage).
6. Building by inserting one key at a time and calling it O(N): that is up to N log N.

## 3 practice questions
1. Insert 50 into the heap `pq = [–, 44, 30, 40, 12, 25, 37]`. Give the array after each swap.
2. Delete the maximum from `pq = [–, 60, 52, 45, 18, 50, 20]`. Which keys move, and what is the final array?
3. A complete binary tree has 100 nodes. What is its height, and how many of its nodes are leaves?

<details><summary>Answers</summary>

1. 50 goes to position 7 (child of 40 at position 3): swap → `[–, 44, 30, 50, 12, 25, 37, 40]`; parent 44 is smaller: swap → `[–, 50, 30, 44, 12, 25, 37, 40]`. Two swaps.
2. Swap 60 with 20 and remove 60: `[–, 20, 52, 45, 18, 50]`. 20 sinks: larger child 52 → `[–, 52, 20, 45, 18, 50]`; children of position 2 are 18 and 50, larger is 50 → `[–, 52, 50, 45, 18, 20]`.
3. Height ⌊log₂ 100⌋ = 6. Leaves are positions 51 to 100: 50 leaves.
</details>
