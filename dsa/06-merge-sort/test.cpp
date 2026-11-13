// Plain asserts, no test library needed. Covers merge on its own, both merge sorts on the edge cases
// and on random arrays against std::sort (including odd sizes), and stability.
#include <algorithm>
#include <cassert>
#include <random>
#include <string>
#include <vector>
#include "MergeSort.h"

struct Item {  // compared by key only; tag records the original order
    int key;
    int tag;
    bool operator<(const Item& other) const { return key < other.key; }
};

template <typename Sort>
void check(Sort sort) {
    std::vector<std::vector<int>> cases = {{}, {1}, {2, 1}, {1, 2, 3, 4}, {4, 3, 2, 1}, {2, 2, 2}, {5, 1, 4, 2, 8, 0, 7}};
    for (std::vector<int> v : cases) {
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
    std::mt19937 rng(7);
    for (int round = 0; round < 200; ++round) {
        std::vector<int> v(rng() % 70);  // odd sizes too: the last run in bottom-up is shorter
        for (int& x : v) x = (int)(rng() % 25);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
    // stability on random tagged input
    for (int round = 0; round < 100; ++round) {
        std::vector<Item> v(rng() % 40);
        for (int i = 0; i < (int)v.size(); ++i) v[i] = {(int)(rng() % 5), i};
        sort(v);
        for (int i = 1; i < (int)v.size(); ++i) {
            assert(!(v[i] < v[i - 1]));
            if (v[i - 1].key == v[i].key) assert(v[i - 1].tag < v[i].tag);
        }
    }
}

int main() {
    // merge on its own: two sorted halves, one half used up early, and a tie
    std::vector<int> a = {2, 5, 7, 1, 3, 8}, aux(6);
    merge(a, aux, 0, 2, 5);
    assert((a == std::vector<int>{1, 2, 3, 5, 7, 8}));
    std::vector<int> b = {1, 2, 3, 4, 5, 6};
    merge(b, aux, 0, 2, 5);
    assert((b == std::vector<int>{1, 2, 3, 4, 5, 6}));
    std::vector<int> part = {9, 4, 6, 1, 2, 0};  // merge only the middle a[1..4]
    merge(part, aux, 1, 2, 4);
    assert((part == std::vector<int>{9, 1, 2, 4, 6, 0}));

    check([](auto& v) { merge_sort(v); });
    check([](auto& v) { merge_sort_bottom_up(v); });

    std::vector<std::string> words = {"pear", "apple", "fig", "kiwi", "apple"};
    merge_sort(words);
    assert((words == std::vector<std::string>{"apple", "apple", "fig", "kiwi", "pear"}));
    return 0;
}
