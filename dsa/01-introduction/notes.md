# Introduction: one-page cheat sheet

## Definitions
- **Data structure:** a way of arranging data so it can be found and changed efficiently.
- **Algorithm:** a finite set of clear, simple instructions that solves a problem. *Algorithms + data structures = programs.*
- **Data type:** how the bits are read and how much memory they take (`int`, `double`, `char`, `bool`).
- **Abstract data type (ADT):** *what* you may do (a set of values plus operations), not *how*. Like an interface.
- **Data structure vs ADT:** the data structure is the *how*: the list ADT can be an array or a chain of nodes.

## Classifying data structures
| Pair | Meaning | Examples |
|---|---|---|
| **Linear / nonlinear** | a line vs. branching | arrays, lists, stacks, queues / trees (hierarchy), graphs (network) |
| **Homogeneous / heterogeneous** | one type vs. mixed types | `[1, 4, -2]` / `[1, 3.14, "hi"]` |
| **Static / dynamic** | fixed size vs. grows at run time | plain array / linked list, `std::vector` |

## Rules
- **An algorithm has:** zero or more inputs, at least one output, clear and unambiguous steps, simple steps, and it **ends**.
- **A good algorithm is:** clear, precise, deterministic (same input gives the same result), correct for every valid input, and efficient.
- **A good data structure is:** efficient, robust (bad input gives an error, not a crash), correct, adaptable, reusable (in C++: a template).
- **Time complexity:** how running time grows with N. **Space complexity:** how memory grows with N.
- **O** = upper bound, **Ω** = lower bound, **Θ** = both (tight). They are bounds, not "worst/best/average case" (Week 4).
- **Test the edges:** empty, one element, already sorted, all equal.

## Measured on my laptop (run `demo.cpp` for yours)
| Fibonacci(N) | Recursive calls | Recursive | Iterative |
|---|---|---|---|
| 30 | 2,692,537 | ~8 ms | < 1 µs |
| 40 | 331,160,281 | ~650 ms | < 1 µs |

Recursive: O(φᴺ) ≈ 1.6ᴺ, recomputes the same values. Iterative: O(N) time, O(1) memory.
Storing 10 million ints: `std::vector` ~18 ms, `std::list` ~143 ms (one allocation per node).

## Common mistakes
1. Using "ADT" and "data structure" as if they mean the same thing.
2. Calling a goal ("make dinner") an algorithm: it has no precise steps.
3. Believing one passing test proves the code correct.
4. Reading O, Ω, Θ as worst, best and average case.
5. Comparing algorithms in seconds instead of by how they grow with N.

## 3 practice questions
1. Is a stack an ADT or a data structure? What about a linked list?
2. Classify a `std::vector<int>`: linear or nonlinear, homogeneous or heterogeneous, static or dynamic?
3. Why does `fib_recursive(5)` call `fib_recursive(2)` three times?

<details><summary>Answers</summary>

1. "Stack" (push, pop, peek) is an ADT. A linked list is a data structure, and it can implement the stack ADT.
2. Linear, homogeneous, dynamic.
3. fib(5) → fib(4) + fib(3); fib(4) → fib(3) + fib(2); each fib(3) → fib(2) + fib(1). So fib(2) is reached once from fib(4) and once from each of the two fib(3) calls: three times.
</details>
