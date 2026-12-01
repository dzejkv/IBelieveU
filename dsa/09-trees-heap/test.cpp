// Plain asserts, no test library needed. The heap against std::priority_queue on random operations,
// a min-heap, heap sort against std::sort, the bottom-up build's compare count, and the lesson's own examples.
#include <algorithm>
#include <cassert>
#include <queue>
#include <random>
#include <stdexcept>
#include <string>
#include <vector>
#include "BinaryHeap.h"

struct Tagged {
    int key;
    char tag;
    bool operator<(const Tagged& o) const { return key < o.key; }
};

int main() {
    // empty heap refuses max and del_max (instead of reading garbage)
    BinaryHeap<int> empty;
    assert(empty.empty() && empty.size() == 0);
    bool threw = false;
    try { empty.del_max(); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);
    threw = false;
    try { (void)empty.max(); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);

    // random inserts and removals agree with the standard library's priority queue
    std::mt19937 rng(9);
    for (int round = 0; round < 200; ++round) {
        BinaryHeap<int> h;
        std::priority_queue<int> ref;
        for (int op = 0; op < 300; ++op) {
            if (ref.empty() || rng() % 3) {
                int x = (int)(rng() % 100);
                h.insert(x);
                ref.push(x);
            } else {
                assert(h.max() == ref.top());
                assert(h.del_max() == ref.top());
                ref.pop();
            }
            assert(h.size() == (int)ref.size());
            assert(h.is_heap());
        }
    }

    // a min-heap with std::greater serves the smallest first
    BinaryHeap<int, std::greater<int>> mn;
    for (int x : {5, 3, 8, 1, 9, 2}) mn.insert(x);
    std::vector<int> out;
    while (!mn.empty()) out.push_back(mn.del_max());
    assert((out == std::vector<int>{1, 2, 3, 5, 8, 9}));

    // the lesson's heap: inserting 38 swims up two levels, del_max sinks 33 two levels
    BinaryHeap<int> lesson;
    for (int x : {41, 35, 29, 12, 33, 8, 17, 5, 10}) lesson.insert(x);
    assert(lesson.is_heap() && lesson.max() == 41);
    lesson.insert(38);
    assert(lesson.max() == 41 && lesson.del_max() == 41 && lesson.max() == 38);

    // heap sort agrees with std::sort on edge cases and random arrays
    std::vector<std::vector<int>> cases = {{}, {1}, {2, 1}, {1, 2, 3, 4}, {4, 3, 2, 1}, {7, 7, 7}, {6, 2, 9, 4, 7, 1, 8, 3}};
    for (std::vector<int> v : cases) {
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        heap_sort(v);
        assert(v == expected);
    }
    for (int round = 0; round < 300; ++round) {
        std::vector<int> v(rng() % 80);
        for (int& x : v) x = (int)(rng() % 50);
        std::vector<int> expected = v;
        std::sort(expected.begin(), expected.end());
        long long compares = 0;
        std::vector<int> b = v;
        build_heap(b, &compares);
        assert(compares < 2 * (long long)std::max<size_t>(1, v.size()));  // bottom-up build: fewer than 2N compares
        heap_sort(v);
        assert(v == expected);
    }

    // the lesson's array: build gives this exact heap (checked by hand and in the engine tests)
    std::vector<int> a = {6, 2, 9, 4, 7, 1, 8, 3};
    build_heap(a);
    assert((a == std::vector<int>{9, 7, 8, 4, 2, 1, 6, 3}));

    // heap sort is not stable: two equal keys come out swapped
    std::vector<Tagged> t = {{2, 'a'}, {2, 'b'}, {1, 'c'}};
    heap_sort(t);
    assert(t[0].key == 1 && t[1].tag == 'b' && t[2].tag == 'a');
    return 0;
}
