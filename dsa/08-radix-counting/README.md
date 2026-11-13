# Week 8: Radix & Counting Sort

Sorting without comparing keys: counting sort (key-indexed counting) and LSD radix sort in C++,
and why they can beat the N log N limit from Week 6. The interactive lesson (Jenny, playground, quiz)
is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 -O2 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`. (`demo.cpp` borrows Week 7's `quick_sort` for the race.)

## What's here
| File | What it is |
|---|---|
| `RadixSort.h` | `counting_sort(a, R, key)` for any records with small integer keys, `counting_sort(a, R)` for plain ints, and `radix_sort` (LSD, base 10) for non-negative ints. |
| `test.cpp` | Plain `assert` tests: edge cases, 300 random arrays (1-, 3- and up-to-10-digit keys) against `std::sort`, stability on 200 records, refusing bad keys, and `INT_MAX` (the digit loop must not overflow). |
| `demo.cpp` | Students sorted by grade (names stay alphabetical within a grade), radix sort pass by pass, and a race against quick sort on a million keys. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/sort-engine.js`; the extra rows are `aux` (or the current `digit`) and `count`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Key definitions
- **R:** the number of possible key values (10 for one decimal digit).
- **Key-indexed counting / counting sort:** count each key, add the counts up, place each element at `--count[key]` walking from the right, copy back. O(N + R).
- **LSD radix sort:** one stable counting sort per digit, least significant digit first. O(d · (N + R)) for d-digit keys.
- **MSD radix sort:** most significant digit first, recursing on each group; suits variable-length strings (explained, not coded).

## Design choices (be ready to explain these)
- **Why the right-to-left walk?** After step 2, `count[k]` is one past the end of key k's block, so `--count[k]` fills the block from the back. Walking from the right puts the last equal key in the last slot: stable.
- **Why a `key` function?** Real data are records (a student and a grade). The same code then sorts ints, records, or one digit of an int (radix sort passes `(x / exp) % 10`).
- **Why `long long exp`?** For keys near `INT_MAX`, `exp` reaches 10¹⁰, which does not fit in an `int`. The test sorts `INT_MAX` to prove it.
- **Why the checks and exceptions?** A key outside 0..R−1 would write outside `count`. Counting sort throws `std::out_of_range`, radix sort refuses negatives (they would need their own handling).
- **Why base 10?** Easy to follow by hand. Real implementations use base 256 (one byte per pass): fewer passes, a bigger count array.

## What I learned
- The N log N limit is about comparing. Using keys as indexes is a different game.
- Stability is not a nice-to-have here: LSD radix sort is only correct because every pass is stable.
- The best sort depends on the keys: radix sort sorted a million ints several times faster than quick sort on my machine.

> This code is for learning. It is not graded coursework. Check the course AI policy before using any of it for a lab.
