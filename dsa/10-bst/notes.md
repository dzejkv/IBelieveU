# Binary Search Trees (Part I): one-page cheat sheet

## Definitions
- **Symbol table:** stores key-value pairs and returns the value for a key (a map / dictionary). Each key at most once.
- **Binary search tree (BST):** a binary tree in **symmetric order**: for **every** node, all keys in its left subtree are smaller and all keys in its right subtree are larger.
- **Null link:** a child pointer that points to no node. Searches fail there; inserts hang new nodes there.
- **Size of a node:** nodes in its subtree, including itself (a leaf has size 1). Stored in every node.
- **Rank of a key:** how many keys are smaller than it (its index in sorted order, from 0).
- **Successor:** the next key in sorted order. For a node with a right subtree: the minimum of that subtree.
- **Tombstone (lazy deletion):** a node marked as deleted but left in the tree.

## Big-O (everything walks one path: O(height))
| Operation | Random insert order | Sorted insert order |
|---|---|---|
| get / put / min / max / rank / delete | **~1.39 log₂ N** | **N** |
| Build from N keys | ~1.39 N log₂ N | ~N²/2 |
| Inorder / preorder / postorder | N | N |

## Key rules
- **get:** `key < x.key` → left; `key > x.key` → right; equal → found; null link → not found.
- **put:** same path; equal → replace the value; null link → `new Node(key, value)`. Then sizes on the path `+1`.
- **min:** go left until no left child. **max:** go right.
- **rank:** going **right** at x adds `1 + size(x.left)`; going left adds 0; at the key add `size(key.left)`.
- **delete_min:** replace the minimum by its right child. Sizes on the path `−1`.
- **Hibbard delete(t):** 0 children → link becomes null. 1 child → the child replaces t. 2 children → `x = min(t.right)`, `x.right = delete_min(t.right)`, `x.left = t.left`, x takes t's place.
- **Traversals:** inorder = left, node, right (**sorted**). preorder = node, left, right (**copy**). postorder = left, right, node (**free**). All depth-first.

## Common mistakes
1. Checking symmetric order only between a node and its children, not whole subtrees.
2. Stopping a failed search at the last leaf instead of at the null link.
3. Taking the right child as the successor (it is the leftmost node of the right subtree).
4. Forgetting to update the sizes on the path after put or delete (rank then gives wrong answers).
5. Calling min / max / delete_min on an empty tree (my C++ throws).
6. Inserting sorted data and expecting log N: the tree becomes a path.

## 3 practice questions
1. Insert 52, 18, 77, 9, 33, 64, 91, 25, 40 into an empty BST. Give its height and its preorder.
2. In that tree, what is rank(64)? Show which nodes add to the sum.
3. Delete 52 from that tree with Hibbard deletion. Which key becomes the root, and what is the new preorder?

<details><summary>Answers</summary>

1. Height 3 (52 → 18 → 33 → 25). Preorder: 52, 18, 9, 33, 25, 40, 77, 64, 91.
2. At 52 go right: add 1 + size(18's subtree) = 1 + 5 = 6. At 77 go left: add 0. At 64: no left subtree, add 0. rank(64) = 6 (9, 18, 25, 33, 40, 52).
3. The successor is 64 (go right to 77, then left to 64). Preorder: 64, 18, 9, 33, 25, 40, 77, 91.
</details>
