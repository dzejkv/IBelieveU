# Week 5: Elementary Sorts

Selection sort, insertion sort and Shell sort in C++, plus the two properties every sort is judged on:
**stability** and **adaptivity**. The interactive lesson (Jenny, playground, quiz) is [index.html](index.html),
live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`.

## What's here
| File | What it is |
|---|---|
| `ElementarySorts.h` | `selection_sort`, `insertion_sort` and `shell_sort` (3h + 1 gaps). In place, only `<` and `std::swap`. |
| `test.cpp` | Plain `assert` tests: edge cases and 100 random arrays per sort against `std::sort`; insertion sort stays stable on random tagged input; selection sort's instability shown on four cards. |
| `demo.cpp` | Sorts four cards to show stability, then times all three sorts on the same random and nearly sorted arrays (N = 20000). |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/sort-engine.js` (bubble sort from Week 4 is in the playground too). |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Inversion:** a pair of elements in the wrong order. A sorted array has 0, a reversed one N(N−1)/2.
- **Stable:** equal keys keep their input order. **Adaptive:** nearly sorted input is cheaper.
- **h-sorted:** every element is ≤ the one h places to its right. 1-sorted = sorted.

## Design choices (be ready to explain these)
- **Why `a[j] < a[j - 1]` and not `<=`?** Strict `<` stops at an equal key, which is exactly what makes insertion sort stable.
- **Why `j > 0` first in the `while`?** `&&` checks left to right, so `a[j - 1]` is never read when `j == 0`.
- **Why does selection sort swap even when `min == i`?** Swapping an element with itself is harmless and keeps the loop simple; the swap count is then always exactly N − 1.
- **Why 3h + 1 gaps?** Easy to compute, and proven O(N^1.5) worst case. (Shell's original N/2, N/4… gaps can be as slow as N².)
- **Why does the lesson use tagged values like `3a`?** Sorting by the number only, the letter shows whether equal keys kept their order. `demo.cpp` does the same with playing cards.

## What I learned
- Counting swaps and compares separately explains a lot: selection sort compares a lot but barely moves anything.
- Insertion sort's cost is the number of inversions, which is why it is the best choice for nearly sorted data.
- One idea (moving elements far, early) turns an N² sort into Shell sort, which handles tens of thousands of elements in about a millisecond.

> This code is for learning. It is not graded coursework. Check the course AI policy before using any of it for a lab, and write lab variants (for example on a linked list) yourself.
