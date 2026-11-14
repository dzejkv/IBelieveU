// Two algorithms for the same problem: the n-th Fibonacci number (0, 1, 1, 2, 3, 5, 8, ...).
// Same answer, very different cost. That difference is what this course is about.
#ifndef FIBONACCI_H
#define FIBONACCI_H

#include <cstdint>

// O(φ^N), about 1.6^N: follows the definition directly, so it recomputes the same values again and again.
// calls counts how many times the function runs, to make that cost visible.
std::uint64_t fib_recursive(int n, std::uint64_t& calls) {
    ++calls;
    if (n < 2) return n;
    return fib_recursive(n - 1, calls) + fib_recursive(n - 2, calls);
}

// O(N) time, O(1) memory: walk the sequence once, keeping only the last two values.
std::uint64_t fib_iterative(int n) {
    std::uint64_t previous = 0, current = 1;
    if (n == 0) return 0;
    for (int i = 2; i <= n; ++i) {
        std::uint64_t next = previous + current;
        previous = current;
        current = next;
    }
    return current;
}

#endif
