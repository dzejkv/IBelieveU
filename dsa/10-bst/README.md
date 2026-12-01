# Week 10: Binary Search Trees (Part I)

A binary search tree as a symbol table in C++: symmetric order, search and insert, minimum and maximum,
size and rank, delete the minimum, Hibbard deletion and the three depth-first traversals. The interactive
lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`.

## What's here
| File | What it is |
|---|---|
| `BST.h` | `BST<Key, Value>`: `put`, `get` (returns `std::optional`), `contains`, `min`, `max`, `rank`, `delete_min`, `remove` (Hibbard), `size`, `height`, `inorder`/`preorder`/`postorder`. Every node stores its subtree size. |
| `test.cpp` | Plain `assert` tests: the empty tree, the lesson's tree (search, rank, traversals, all three deletion cases), 100 random runs of puts, removes and delete-mins against `std::map` with order and sizes checked after every step, and sorted input giving height N − 1. Clean under ASan/UBSan, so no node leaks. |
| `demo.cpp` | A small library catalogue (call number → title), the three traversals, and random against sorted insertion order on 20,000 keys. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/tree-engine.js` and are drawn by `assets/tree-view.js`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Symmetric order:** at every node, smaller keys in the left subtree, larger keys in the right subtree.
- **Size / rank:** nodes in a subtree / number of keys smaller than a given key.
- **Hibbard deletion:** a leaf is unlinked, a node with one child is replaced by that child, a node with two children is replaced by its successor (the minimum of its right subtree).
- **Inorder / preorder / postorder:** node between, before or after its two subtrees. Inorder gives sorted keys.

## Design choices (be ready to explain these)
- **Why does `get` return `std::optional`?** A default value like 0 for a missing key looks the same as a stored 0. An empty optional cannot be confused with a real value.
- **Why recursive `put` and `remove`?** Each call returns the new root of its subtree, and the caller stores it as its child. That one pattern handles the root, left and right links alike, and fixes the sizes on the way back up.
- **Why does Hibbard deletion relink the successor node instead of copying its key?** No key or value is copied, so it works for types that are expensive or impossible to copy. `unlink_min` detaches the successor without freeing it.
- **Why raw pointers?** So freeing the tree is visible: the destructor is a postorder walk, children before the node that points to them. Copying is disabled (`= delete`), as in Week 2, so two trees never share nodes.
- **Why do `min`, `max` and `delete_min` throw on an empty tree?** Following a null root would crash. A clear error is easier to debug.

## What I learned
- The insertion order decides the shape, and the shape decides the speed.
- On my laptop 20,000 sorted keys built a tree of height 19,999 in about 1.5 seconds; the same keys shuffled gave height 34 in about 2 milliseconds.
- Storing the size in each node turns rank from "count everything smaller" into one walk down the tree.

> This code is for learning. It is not graded coursework. Check the course AI policy before using any of it for a lab.
