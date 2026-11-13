// Quick sort: pick a pivot, partition the array so smaller values are on its left and bigger on its
// right, then sort the two sides. In place, ~1.39 N log N compares on average, not stable.
#ifndef QUICK_SORT_H
#define QUICK_SORT_H

#include <algorithm>
#include <random>
#include <utility>
#include <vector>

// Partitions a[lo..hi] around pivot = a[lo] and returns the pivot's final index p:
// afterwards a[lo..p-1] <= a[p] <= a[p+1..hi]. Both scans stop on keys EQUAL to the pivot,
// which keeps the two sides balanced when there are many duplicates.
template <typename T>
int partition(std::vector<T>& a, int lo, int hi) {
    T pivot = a[lo];
    int i = lo + 1, j = hi;
    while (true) {
        while (i <= hi && a[i] < pivot) ++i;  // find a value that belongs on the right
        while (pivot < a[j]) --j;             // find a value that belongs on the left (stops at lo at the latest)
        if (i >= j) break;                    // the pointers crossed: every value is on its side
        std::swap(a[i], a[j]); ++i; --j;
    }
    std::swap(a[lo], a[j]);  // pivot into its final place
    return j;
}

template <typename T>
void quick_sort(std::vector<T>& a, int lo, int hi) {
    if (hi <= lo) return;
    int p = partition(a, lo, hi);  // a[p] is final
    quick_sort(a, lo, p - 1);
    quick_sort(a, p + 1, hi);
}

// The shuffle makes the bad case (e.g. already sorted input, pivot always the smallest) astronomically unlikely.
template <typename T>
void quick_sort(std::vector<T>& a) {
    static std::mt19937 rng(std::random_device{}());
    std::shuffle(a.begin(), a.end(), rng);
    quick_sort(a, 0, (int)a.size() - 1);
}

// 3-way partitioning (Dijkstra's Dutch national flag): one pass splits a[lo..hi] into
// < pivot | == pivot | > pivot. The equal block is final, so many duplicates make the sort fast.
template <typename T>
void quick_sort_3way(std::vector<T>& a, int lo, int hi) {
    if (hi <= lo) return;
    T pivot = a[lo];
    int lt = lo, i = lo + 1, gt = hi;
    while (i <= gt) {
        if (a[i] < pivot) { std::swap(a[lt], a[i]); ++lt; ++i; }
        else if (pivot < a[i]) { std::swap(a[i], a[gt]); --gt; }  // i stays: the value from gt is unchecked
        else ++i;
    }
    quick_sort_3way(a, lo, lt - 1);  // now a[lo..lt-1] < pivot = a[lt..gt] < a[gt+1..hi]
    quick_sort_3way(a, gt + 1, hi);
}

template <typename T>
void quick_sort_3way(std::vector<T>& a) {
    static std::mt19937 rng(std::random_device{}());
    std::shuffle(a.begin(), a.end(), rng);
    quick_sort_3way(a, 0, (int)a.size() - 1);
}

#endif
