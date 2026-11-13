// Plain asserts, no test library needed. Checks the partition promise directly, then both quick sorts on
// the edge cases (incl. all equal keys, where a bad partition goes quadratic) and random arrays vs std::sort.
#include <algorithm>
#include <cassert>
#include <random>
#include <string>
#include <vector>
#include "QuickSort.h"

template <typename Sort>
void check(Sort sort) {
    std::vector<std::vector<int>> cases = {{}, {1}, {2, 1}, {1, 2, 3, 4}, {4, 3, 2, 1}, {2, 2, 2, 2, 2}, {5, 1, 4, 2, 8, 0, 7}};
    for (std::vector<int> v : cases) {
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
    std::mt19937 rng(7);
    for (int round = 0; round < 300; ++round) {
        std::vector<int> v(rng() % 80);
        int keys = 1 + (int)(rng() % 30);  // sometimes only 1 or 2 distinct keys
        for (int& x : v) x = (int)(rng() % keys);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
    std::vector<int> big(100000, 7);  // all equal: must not go quadratic or overflow the call stack
    sort(big);
    assert(std::all_of(big.begin(), big.end(), [](int x) { return x == 7; }));
}

int main() {
    // partition: the pivot ends at p, nothing bigger on its left, nothing smaller on its right
    std::mt19937 rng(3);
    for (int round = 0; round < 300; ++round) {
        std::vector<int> v(1 + rng() % 40);
        for (int& x : v) x = (int)(rng() % 10);
        std::vector<int> before = v;
        int pivot = v[0];
        int p = partition(v, 0, (int)v.size() - 1);
        assert(v[p] == pivot);
        for (int k = 0; k < p; ++k) assert(!(pivot < v[k]));
        for (int k = p + 1; k < (int)v.size(); ++k) assert(!(v[k] < pivot));
        std::sort(before.begin(), before.end());
        std::vector<int> after = v;
        std::sort(after.begin(), after.end());
        assert(before == after);  // same values, only moved
    }
    std::vector<int> a = {5, 8, 2, 9, 1, 7, 3};
    assert(partition(a, 0, 6) == 3 && a[3] == 5);

    check([](auto& v) { quick_sort(v); });
    check([](auto& v) { quick_sort_3way(v); });

    std::vector<std::string> words = {"pear", "apple", "fig", "kiwi", "apple"};
    quick_sort(words);
    assert((words == std::vector<std::string>{"apple", "apple", "fig", "kiwi", "pear"}));
    return 0;
}
