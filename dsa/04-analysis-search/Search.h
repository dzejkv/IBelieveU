// Linear search and binary search. Both return the index of target, or -1 if it is not there.
#ifndef SEARCH_H
#define SEARCH_H

#include <vector>

// O(N): look at every element in turn. Works on any array, sorted or not.
template <typename T>
int linear_search(const std::vector<T>& a, const T& target) {
    for (int i = 0; i < (int)a.size(); ++i) {
        if (a[i] == target) return i;
    }
    return -1;
}

// O(log N): the array MUST be sorted. Each comparison throws away half of what is left.
// Only uses <, so it works for any type that can be ordered.
template <typename T>
int binary_search(const std::vector<T>& a, const T& target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;  // not (lo + hi) / 2: that sum can overflow for huge arrays
        if (target < a[mid]) hi = mid - 1;
        else if (a[mid] < target) lo = mid + 1;
        else return mid;
    }
    return -1;
}

#endif
