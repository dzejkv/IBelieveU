// Sorting without comparing keys: counting sort for small integer keys, and LSD radix sort,
// which runs a stable counting sort once per digit. Both beat the N log N limit for compare-based
// sorts, because they use the keys as array indexes instead of comparing them.
#ifndef RADIX_SORT_H
#define RADIX_SORT_H

#include <algorithm>
#include <stdexcept>
#include <vector>

// Sorts a by key(x), where every key is a whole number from 0 to R - 1. O(N + R) time, O(N + R) space.
// Stable: placing from the right end keeps equal keys in their original order.
template <typename T, typename Key>
void counting_sort(std::vector<T>& a, int R, Key key) {
    int n = (int)a.size();
    std::vector<int> count(R, 0);
    std::vector<T> aux(n);
    for (const T& x : a) ++count[key(x)];                  // 1. count each key
    for (int k = 1; k < R; ++k) count[k] += count[k - 1];  // 2. count[k] = how many keys are <= k
    for (int i = n - 1; i >= 0; --i) {                     // 3. place from the right
        aux[--count[key(a[i])]] = a[i];
    }
    a = aux;                                               // copy aux back into a
}

// Plain integers 0..R-1: the value is its own key.
inline void counting_sort(std::vector<int>& a, int R) {
    for (int x : a)
        if (x < 0 || x >= R) throw std::out_of_range("counting_sort: key outside 0..R-1");
    counting_sort(a, R, [](int x) { return x; });
}

// LSD (least significant digit first) radix sort for non-negative ints, base 10.
// d passes of counting sort, one per digit: O(d * (N + 10)). Works only because each pass is stable.
inline void radix_sort(std::vector<int>& a) {
    if (a.empty()) return;
    if (*std::min_element(a.begin(), a.end()) < 0) throw std::invalid_argument("radix_sort: negative key");
    int max = *std::max_element(a.begin(), a.end());
    for (long long exp = 1; max / exp > 0; exp *= 10) {
        counting_sort(a, 10, [exp](int x) { return (int)(x / exp % 10); });
    }
}

#endif
