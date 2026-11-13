// Plain asserts, no test library needed. Every sort is checked on the edge cases (empty, one element,
// sorted, reversed, all equal, duplicates), on random arrays against std::sort, and for stability.
#include <algorithm>
#include <cassert>
#include <random>
#include <string>
#include <vector>
#include "ElementarySorts.h"

struct Item {  // compared by key only; tag records the original order
    int key;
    int tag;
    bool operator<(const Item& other) const { return key < other.key; }
};

template <typename Sort>
void check(Sort sort) {
    std::vector<std::vector<int>> cases = {{}, {1}, {1, 2, 3, 4}, {4, 3, 2, 1}, {2, 2, 2}, {3, 1, 3, 1, 2}, {5, 1, 4, 2, 8, 0, 7}};
    for (std::vector<int> v : cases) {
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
    std::mt19937 rng(7);
    for (int round = 0; round < 100; ++round) {
        std::vector<int> v(rng() % 60);
        for (int& x : v) x = (int)(rng() % 25);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        sort(v);
        assert(v == expected);
    }
}

bool keeps_equal_keys_in_order(const std::vector<Item>& v) {
    for (int i = 1; i < (int)v.size(); ++i)
        if (v[i - 1].key == v[i].key && v[i - 1].tag > v[i].tag) return false;
    return true;
}

int main() {
    check(selection_sort<int>);
    check(insertion_sort<int>);
    check(shell_sort<int>);

    std::vector<std::string> words = {"pear", "apple", "fig", "apple"};
    shell_sort(words);
    assert((words == std::vector<std::string>{"apple", "apple", "fig", "pear"}));

    // stability: insertion sort keeps equal keys in their original order on every input
    std::mt19937 rng(3);
    for (int round = 0; round < 100; ++round) {
        std::vector<Item> v(rng() % 30);
        for (int i = 0; i < (int)v.size(); ++i) v[i] = {(int)(rng() % 5), i};
        insertion_sort(v);
        assert(keeps_equal_keys_in_order(v));
    }
    // ...selection sort does not: 3a jumps over 3b
    std::vector<Item> cards = {{3, 0}, {1, 1}, {3, 2}, {2, 3}};
    selection_sort(cards);
    assert(cards[2].tag == 2 && cards[3].tag == 0);
    return 0;
}
