// Merge sort: split the array in half, sort each half, merge the two sorted halves.
// O(N log N) compares on every input, stable, but needs an extra array (aux) of N elements.
#ifndef MERGE_SORT_H
#define MERGE_SORT_H

#include <algorithm>
#include <vector>

// Merges the sorted runs a[lo..mid] and a[mid+1..hi] into one sorted run a[lo..hi].
// At most hi - lo compares. Taking from the left on a tie keeps equal keys in order (stable).
template <typename T>
void merge(std::vector<T>& a, std::vector<T>& aux, int lo, int mid, int hi) {
    for (int k = lo; k <= hi; ++k) aux[k] = a[k];  // copy a[lo..hi] into aux
    int i = lo, j = mid + 1;
    for (int k = lo; k <= hi; ++k) {
        if (i > mid)              a[k] = aux[j++];  // left half used up
        else if (j > hi)          a[k] = aux[i++];  // right half used up
        else if (aux[j] < aux[i]) a[k] = aux[j++];  // right is smaller
        else                      a[k] = aux[i++];  // left is smaller, or equal: left first
    }
}

// Top-down: sort a[lo..hi] by sorting each half recursively, then merging them.
template <typename T>
void merge_sort(std::vector<T>& a, std::vector<T>& aux, int lo, int hi) {
    if (hi <= lo) return;  // 0 or 1 element: already sorted
    int mid = lo + (hi - lo) / 2;
    merge_sort(a, aux, lo, mid);
    merge_sort(a, aux, mid + 1, hi);
    merge(a, aux, lo, mid, hi);
}

// aux is made once here and shared by every merge, instead of a new array per call.
template <typename T>
void merge_sort(std::vector<T>& a) {
    std::vector<T> aux(a.size());
    merge_sort(a, aux, 0, (int)a.size() - 1);
}

// Bottom-up: no recursion. Merge runs of 1 into runs of 2, then 4, 8, ... until one run is left.
template <typename T>
void merge_sort_bottom_up(std::vector<T>& a) {
    int n = (int)a.size();
    std::vector<T> aux(n);
    for (int len = 1; len < n; len *= 2) {
        for (int lo = 0; lo < n - len; lo += 2 * len) {
            merge(a, aux, lo, lo + len - 1, std::min(lo + 2 * len - 1, n - 1));
        }
    }
}

#endif
