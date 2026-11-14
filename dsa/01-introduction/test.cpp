// Plain asserts: both algorithms must agree, including the boundary cases n = 0 and n = 1.
#include <cassert>
#include "Fibonacci.h"

int main() {
    const std::uint64_t first[] = {0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55};
    for (int n = 0; n <= 10; ++n) {
        std::uint64_t calls = 0;
        assert(fib_recursive(n, calls) == first[n]);
        assert(fib_iterative(n) == first[n]);
    }
    for (int n = 0; n <= 30; ++n) {
        std::uint64_t calls = 0;
        assert(fib_recursive(n, calls) == fib_iterative(n));
        assert(calls == 2 * fib_iterative(n + 1) - 1);  // the recursive version makes 2·fib(n+1) − 1 calls
    }
    assert(fib_iterative(90) == 2880067194370816120ULL);  // still fits in 64 bits
    return 0;
}
