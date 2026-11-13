# Week 6: Merge Sort

Divide and conquer: split the array in half, sort both halves, merge them. Top-down (recursive) and
bottom-up (loops only) merge sort in C++, plus why ~N log N compares is the best any compare-based sort can do.
The interactive lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`. (`demo.cpp` borrows Week 5's `insertion_sort` for the race.)

## What's here
| File | What it is |
|---|---|
| `MergeSort.h` | `merge` (two sorted halves through `aux`), top-down `merge_sort`, and `merge_sort_bottom_up`. |
| `test.cpp` | Plain `assert` tests: `merge` alone (incl. a middle range), both sorts on edge cases and 200 random arrays against `std::sort`, stability on tagged input, strings. |
| `demo.cpp` | A merge, a stable sort of cards, and a timing race against insertion sort for N = 5000 … 40000. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/sort-engine.js`; the second row of the picture is `aux`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **Divide and conquer:** split into smaller copies of the problem, solve them, combine the answers.
- **Merge:** combine two sorted runs into one by repeatedly taking the smaller front element. O(N), N extra memory.
- **Lower bound for compare-based sorting:** at least log₂(N!) ~ N log N compares in the worst case.

## Design choices (be ready to explain these)
- **Why copy into `aux` first?** We write the result into `a`, so the inputs must be safe somewhere else while we read them.
- **Why one `aux` for the whole sort?** Allocating inside the recursion would cost a new array per call. The wrapper makes it once.
- **Why `aux[j] < aux[i]` (strict)?** On a tie the `else` takes the left element first: equal keys keep their order, so the sort is stable.
- **Why `if (hi <= lo) return;`?** With `hi < lo`, a one-element range calls itself forever.
- **Why `std::min(lo + 2 * len - 1, n - 1)` in bottom-up?** When N is not a power of 2, the last run is shorter. The tests use odd sizes for this.
- Not added on purpose, to keep the code small: the insertion-sort cutoff for tiny subarrays and the "already in order" check (`a[mid] <= a[mid + 1]`). The lesson explains both.

## What I learned
- Merging is the whole trick; the recursion just arranges for the halves to be sorted.
- log₂ N levels × N work per level = N log N, on every input. No bad case, unlike the Week 5 sorts.
- Faster than N log N is impossible if you only compare, which is why Week 8's sorts don't compare at all.

> This code is for learning. It is not graded coursework. Check the course AI policy before using any of it for a lab; the lab's hybrid sort is yours to write.
