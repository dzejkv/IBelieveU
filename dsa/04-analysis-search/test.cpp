// Plain asserts, no test library needed. Covers the edges where search and sort bugs hide:
// empty, one element, first and last, not found, duplicates, already sorted and reversed input.
#include <algorithm>
#include <cassert>
#include <random>
#include <string>
#include <vector>
#include "Search.h"
#include "BubbleSort.h"

int main() {
    // ---- linear search ----
    std::vector<int> empty;
    assert(linear_search(empty, 1) == -1);
    std::vector<int> u = {7, 3, 9, 3};
    assert(linear_search(u, 7) == 0);                // first
    assert(linear_search(u, 3) == 1);                // first match wins
    assert(linear_search(u, 4) == -1);               // not there

    // ---- binary search ----
    assert(binary_search(empty, 1) == -1);
    std::vector<int> one = {5};
    assert(binary_search(one, 5) == 0 && binary_search(one, 4) == -1 && binary_search(one, 6) == -1);
    std::vector<int> s = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    for (int i = 0; i < (int)s.size(); ++i) assert(binary_search(s, s[i]) == i);  // every element, incl. both ends
    assert(binary_search(s, 1) == -1);               // smaller than everything
    assert(binary_search(s, 100) == -1);             // bigger than everything
    assert(binary_search(s, 13) == -1);              // in a gap
    std::vector<std::string> words = {"ant", "bee", "cat", "dog"};
    assert(binary_search(words, std::string("cat")) == 2);

    // ---- bubble sort ----
    bubble_sort(empty);
    assert(empty.empty());
    bubble_sort(one);
    assert(one[0] == 5);
    std::vector<int> b = {5, 1, 4, 2, 8};
    bubble_sort(b);
    assert((b == std::vector<int>{1, 2, 4, 5, 8}));
    std::vector<int> rev = {6, 5, 4, 3, 2, 1};
    bubble_sort(rev);
    assert(std::is_sorted(rev.begin(), rev.end()));
    std::vector<int> dup = {3, 1, 3, 1, 2};
    bubble_sort(dup);
    assert((dup == std::vector<int>{1, 1, 2, 3, 3}));

    std::mt19937 rng(7);                             // compare with the standard library on random input
    for (int round = 0; round < 50; ++round) {
        std::vector<int> v(rng() % 40);
        for (int& x : v) x = (int)(rng() % 20);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        bubble_sort(v);
        assert(v == expected);
        for (int x : expected) assert(binary_search(v, x) >= 0 && v[binary_search(v, x)] == x);
    }
    return 0;
}
