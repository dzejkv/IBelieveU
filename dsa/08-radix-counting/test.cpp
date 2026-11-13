// Plain asserts, no test library needed. Counting sort and radix sort on edge cases and random input
// against std::sort, stability on records, and the bad inputs they must refuse.
#include <algorithm>
#include <cassert>
#include <random>
#include <stdexcept>
#include <vector>
#include "RadixSort.h"

struct Item {
    int key;
    int tag;  // original position
};

int main() {
    std::vector<std::vector<int>> cases = {{}, {0}, {3, 3, 3}, {1, 2, 3}, {3, 2, 1, 0}, {2, 0, 3, 1, 2, 0, 1}};
    for (std::vector<int> v : cases) {
        std::vector<int> expected = v, r = v;
        std::sort(expected.begin(), expected.end());
        counting_sort(v, 4);
        assert(v == expected);
        radix_sort(r);
        assert(r == expected);
    }

    std::mt19937 rng(7);
    for (int round = 0; round < 300; ++round) {
        std::vector<int> v(rng() % 60);
        int range = round % 3 == 0 ? 10 : round % 3 == 1 ? 1000 : 2000000000;  // 1 digit, 3 digits, up to 10 digits
        for (int& x : v) x = (int)(rng() % (unsigned)range);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        std::vector<int> r = v;
        radix_sort(r);
        assert(r == expected);
        if (range == 10) { counting_sort(v, 10); assert(v == expected); }
    }

    // stability: equal keys keep their original order
    std::vector<Item> items(200);
    for (int i = 0; i < 200; ++i) items[i] = {(int)(rng() % 7), i};
    counting_sort(items, 7, [](const Item& it) { return it.key; });
    for (int i = 1; i < 200; ++i) {
        assert(items[i - 1].key <= items[i].key);
        if (items[i - 1].key == items[i].key) assert(items[i - 1].tag < items[i].tag);
    }

    // refuses keys it cannot index
    std::vector<int> bad = {1, 5};
    bool threw = false;
    try { counting_sort(bad, 5); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);
    std::vector<int> negative = {3, -1};
    threw = false;
    try { radix_sort(negative); } catch (const std::invalid_argument&) { threw = true; }
    assert(threw);

    std::vector<int> big = {2147483647, 0, 2147483646};  // the largest int: exp must not overflow
    radix_sort(big);
    assert((big == std::vector<int>{0, 2147483646, 2147483647}));
    return 0;
}
