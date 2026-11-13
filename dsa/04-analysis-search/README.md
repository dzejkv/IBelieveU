# Week 4: Analysis of Algorithms, Search & Bubble Sort

How to measure an algorithm (orders of growth, Big-O/Ω/Θ, the doubling experiment), then the first
algorithms to measure: linear search, binary search and bubble sort, in C++.
The interactive lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`.

## What's here
| File | What it is |
|---|---|
| `Search.h` | `linear_search` (O(N), any array) and `binary_search` (O(log N), sorted arrays only). Both return the index or -1. |
| `BubbleSort.h` | Bubble sort with the `swapped` flag: O(N²), but one O(N) pass on sorted input. Stable. |
| `test.cpp` | Plain `assert` tests: empty, one element, both ends, not found, duplicates, sorted and reversed input, 50 random arrays checked against `std::sort`. |
| `demo.cpp` | Both searches side by side, then a doubling experiment that times bubble sort for N = 1000 … 16000 on your machine. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/sort-engine.js`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Order of growth:** how the cost grows with the input size N, keeping only the biggest term: 1, log N, N, N log N, N², N³, 2ᴺ.
- **Big-O / Big-Ω / Big-Θ:** upper bound / lower bound / both. **Tilde (~):** keeps the leading constant (~N²/2).
- **Best / worst / average case:** the luckiest input, the unluckiest, and what random input costs on average.
- **Amortized:** cost averaged over a sequence of operations (Week 3's resizing array: O(1) per push).
- **Doubling hypothesis:** if T(2N) / T(N) ≈ 2ᵇ, the time grows like Nᵇ.

## Design choices (be ready to explain these)
- **Why `mid = lo + (hi - lo) / 2`?** `lo + hi` can overflow an `int` on huge arrays. `hi - lo` can't.
- **Why `while (lo <= hi)`?** With `<`, a range of one element (`lo == hi`) is never checked.
- **Why does `binary_search` only use `<`?** Then it works for any type that can be ordered (the tests use strings too), and it matches how the sorts compare.
- **Why the `swapped` flag?** A pass with no swaps proves the array is sorted, so bubble sort stops: O(N) best case (adaptive).
- **Why `std::vector`?** It knows its own size, so there is no separate `n` to get wrong.
- The doubling experiment prints real timings. On a modern machine caches make the ratio a bit under 4; it is still clearly quadratic, not linear (≈2) or cubic (≈8).

## What I learned
- Counting operations beats timing: it doesn't depend on the computer.
- Binary search is incredibly fast (20 comparisons for a million elements) but only on sorted data, which is why sorting matters.
- Bubble sort is easy to write but N²: fine for 10 elements, hopeless for a million.

> This code is for learning. It is not graded coursework. The binary search lab asks for a different search than the one here, so write that one yourself, and check the course AI policy before using any of this for a lab.
