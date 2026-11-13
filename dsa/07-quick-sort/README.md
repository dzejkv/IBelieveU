# Week 7: Quick Sort

Partition around a pivot, then sort both sides: quick sort in C++, why it is usually the fastest sort,
why we shuffle first, and 3-way partitioning for duplicate keys.
The interactive lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`. (`demo.cpp` borrows Week 6's `merge_sort` for the race.)

## What's here
| File | What it is |
|---|---|
| `QuickSort.h` | `partition` (pivot = `a[lo]`, scans `i` and `j`), `quick_sort` (shuffle, then recurse), and `quick_sort_3way` (Dijkstra's 3-way partition). |
| `test.cpp` | Plain `assert` tests: the partition promise on 300 random arrays, both sorts on edge cases and 300 random arrays (some with only 1–2 distinct keys) against `std::sort`, 100,000 equal keys, strings. |
| `demo.cpp` | One partition, quick sort vs 3-way vs merge sort (random and 3-key input, N = 200,000), and sorted input with and without the shuffle. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/sort-engine.js`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Pivot:** the value partition puts in its final place (here `a[lo]`, after the shuffle).
- **Partition:** rearrange `a[lo..hi]` so that `a[lo..p-1] <= a[p] <= a[p+1..hi]`, and return `p`.
- **3-way partition:** `< pivot | == pivot | > pivot` in one pass; the middle block is final.
- **Quick select:** find the k-th smallest by partitioning and continuing on one side only: linear on average.

## Design choices (be ready to explain these)
- **Why do both scans stop on equal keys?** So an array full of duplicates still splits in the middle. Skipping equal keys sends the pivot to the edge every time: quadratic.
- **Why `i <= hi` in the left scan but no bound in the right scan?** `j` always stops at `lo` at the latest, because `a[lo]` is the pivot and `pivot < pivot` is false. `i` has no such guard on the right.
- **Why shuffle?** With `a[lo]` as the pivot, sorted input makes every partition remove one element (~N²/2 compares, N-deep recursion). After a shuffle that is practically impossible. The animation skips the shuffle so its steps are repeatable.
- **Why is `rng` `static`?** Seeding a generator is slow-ish; one per program is enough.
- **Why is the pivot copied (`T pivot = a[lo]`)?** It is read many times while `a` is being rearranged; `a[lo]` itself only moves in the final swap, but a copy makes that obvious.
- Not here on purpose: the dual-pivot version (that is a lab task) and an insertion-sort cutoff. The lesson explains the cutoff and quick select.

## What I learned
- All the work happens in partition, before the recursion. Merge sort is the mirror image: all the work is in merge, after it.
- An algorithm's worst case can hide in "nice" input like an already sorted array, and randomness is a real engineering tool.
- Duplicate keys need deliberate handling (stop on equal keys, or 3-way partitioning).

> This code is for learning. It is not graded coursework. The dual-pivot lab is yours to write: check the course AI policy before using any of this for a lab.
