# Week 9: Trees & Binary Heap

Priority queues, tree vocabulary, complete binary trees, the binary max-heap (swim and sink) and heap sort
in C++. The interactive lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`. (`demo.cpp` borrows Week 6's `merge_sort` and Week 7's `quick_sort` for the race.)

## What's here
| File | What it is |
|---|---|
| `BinaryHeap.h` | `BinaryHeap<T, Less>`: `insert`, `del_max`, `max`, `size`, `empty` on a 1-indexed `std::vector` (`pq[0]` unused). `std::greater` makes it a min-heap. Plus in-place `build_heap` and `heap_sort`, which can count compares. |
| `test.cpp` | Plain `assert` tests: 200 random runs against `std::priority_queue` (heap rule checked after every step), a min-heap, empty-heap errors, the lesson's own heap, heap sort against `std::sort`, the build's compares under 2N, and a stability counterexample. |
| `demo.cpp` | A help desk serving tickets by urgency, the bottom-up build with its compare count, and heap sort racing merge and quick sort on a million keys. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/tree-engine.js` and are drawn by `assets/tree-view.js` (the tree and the array `pq` together). |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Priority queue:** remove the largest (or smallest) key first, whatever order the keys arrived in.
- **Complete binary tree:** every level full except maybe the last, which fills from the left. Height ⌊log₂ N⌋.
- **Binary max-heap:** a complete binary tree where every key is ≥ its children. The root is the maximum.
- **Swim / sink:** move a key up while it beats its parent / down while its larger child beats it.
- **Heap sort:** bottom-up build (O(N)), then N − 1 times move the root to the end and sink. O(N log N), in place, not stable.

## Design choices (be ready to explain these)
- **Why start at index 1?** Parent `k / 2` and children `2k`, `2k + 1` are easier to remember than the 0-based `(k − 1) / 2`, `2k + 1`, `2k + 2`. One wasted slot is cheap.
- **Why `std::vector`?** It doubles its storage when full, so there is no hand-written resize, no `new[]`/`delete[]`, and copying and moving work correctly by default.
- **Why does `del_max` throw on an empty heap?** Without the check it would read `pq[1]` of an empty heap. A clear error beats a silent wrong answer.
- **Why a `Less` template parameter?** One class gives both a max-heap (`std::less`) and a min-heap (`std::greater`).
- **Why is heap sort in place here?** `sink_in` works directly on the input vector, treating `a[k − 1]` as position k, so heap sort needs O(1) extra memory instead of copying into a separate heap.

## What I learned
- A complete tree needs no pointers at all: the shape is fixed by N, so positions are enough.
- The heap is only partly sorted, and that is exactly why it can be fast.
- On my laptop heap sort, merge sort and quick sort were within a few milliseconds of each other on a million random keys (77, 76 and 75 ms).

> This code is for learning. It is not graded coursework. Check the course AI policy before using any of it for a lab.
