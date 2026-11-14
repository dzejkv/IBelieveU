// Run this to see why the choice of algorithm (and data structure) matters, measured on YOUR machine.
#include <chrono>
#include <cstdio>
#include <list>
#include <vector>
#include "Fibonacci.h"

using Clock = std::chrono::steady_clock;
double ms_since(Clock::time_point start) {
    return std::chrono::duration<double, std::milli>(Clock::now() - start).count();
}

int main() {
    std::printf("Fibonacci: same answer, two algorithms\n");
    std::printf("%4s %16s %14s %14s %14s\n", "N", "fib(N)", "calls", "recursive", "iterative");
    for (int n : {20, 25, 30, 35, 40}) {
        std::uint64_t calls = 0;
        auto t = Clock::now();
        std::uint64_t slow = fib_recursive(n, calls);
        double rec = ms_since(t);
        t = Clock::now();
        volatile std::uint64_t fast = fib_iterative(n);  // volatile: stop the compiler skipping the work
        double it = ms_since(t);
        std::printf("%4d %16llu %14llu %11.3f ms %11.3f ms%s\n", n, (unsigned long long)slow,
                    (unsigned long long)calls, rec, it, slow == fast ? "" : "  MISMATCH");
    }

    const int N = 10'000'000;
    std::printf("\nStoring %d ints: array (std::vector) vs linked list (std::list)\n", N);
    auto t = Clock::now();
    std::vector<int> array;
    for (int i = 0; i < N; ++i) array.push_back(i);
    double vec = ms_since(t);
    t = Clock::now();
    std::list<int> list;
    for (int i = 0; i < N; ++i) list.push_back(i);
    double lst = ms_since(t);
    std::printf("vector: %8.1f ms\nlist:   %8.1f ms  (%.1fx slower: one allocation per node)\n", vec, lst, lst / vec);
}
