# Week 1: Introduction

The vocabulary of the course (data type, abstract data type, data structure, algorithm), what makes an
algorithm good, time and space complexity, and a measured example of why the choice matters.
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
| `Fibonacci.h` | Two algorithms for the same answer: `fib_recursive` (about 1.6ᴺ calls) and `fib_iterative` (one loop, O(N)). |
| `test.cpp` | Plain `assert` tests: both agree for n = 0 … 30 (incl. the 0 and 1 edge cases), and the recursive call count is exactly 2·fib(n + 1) − 1. |
| `demo.cpp` | Times both Fibonacci versions, and filling 10 million ints into `std::vector` vs `std::list`, on your machine. |
| `lesson.js`, `index.html` | The narrated lesson. Animations reuse `assets/sort-engine.js` (selection sort, growth bars). |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `recording-script.md` | Jenny's lines to record in your own voice (generated from `lesson.js`). |

## Design choices (be ready to explain these)
- **Why Fibonacci?** It's the smallest program where the method alone changes the cost from milliseconds to hours, with the same answer and the same computer.
- **Why count calls?** Seconds depend on the machine; the number of calls doesn't. `test.cpp` proves the count formula, so the bars in the lesson are exact.
- **Why `std::uint64_t`?** fib(90) is about 2.9 × 10¹⁸, which overflows a 32-bit `int` long before that.
- **Why `volatile` in the demo?** With `-O2` the compiler may skip work whose result is never used, which would make the timing a lie.

## What I learned
- An ADT is the promise, a data structure keeps it.
- A correct algorithm can still be useless if it grows too fast.

> This code is for learning. It is not graded coursework; check the course AI policy before using any of it for a lab.
