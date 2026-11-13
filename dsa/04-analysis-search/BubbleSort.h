// Bubble sort: compare neighbours and swap them if they are out of order.
// After each pass the biggest remaining element has "bubbled" to the end.
#ifndef BUBBLE_SORT_H
#define BUBBLE_SORT_H

#include <utility>
#include <vector>

// O(N²) worst and average case, O(1) extra space. Stable: equal neighbours are never swapped.
// The swapped flag makes it adaptive: an already sorted array takes one pass, O(N).
template <typename T>
void bubble_sort(std::vector<T>& a) {
    for (int end = (int)a.size() - 1; end > 0; --end) {
        bool swapped = false;
        for (int j = 0; j < end; ++j) {
            if (a[j + 1] < a[j]) {
                std::swap(a[j], a[j + 1]); swapped = true;
            }
        }
        if (!swapped) return;  // no swaps in a whole pass: already sorted
    }
}

#endif
