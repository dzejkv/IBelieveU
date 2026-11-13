// Three elementary sorts. All sort in place (O(1) extra space) and only use <,
// so they work for any type that can be ordered.
#ifndef ELEMENTARY_SORTS_H
#define ELEMENTARY_SORTS_H

#include <utility>
#include <vector>

// Selection sort: find the smallest of the rest, swap it into place.
// ~N²/2 compares whatever the input (not adaptive), but only N - 1 swaps. Not stable.
template <typename T>
void selection_sort(std::vector<T>& a) {
    int n = (int)a.size();
    for (int i = 0; i < n - 1; ++i) {
        int min = i;
        for (int j = i + 1; j < n; ++j) {
            if (a[j] < a[min]) min = j;
        }
        std::swap(a[i], a[min]);  // a[i] is now final
    }
}

// Insertion sort: take the next element and swap it left until it is in order.
// One swap per inversion: ~N²/4 on random input, ~N²/2 reversed, N - 1 compares if already sorted.
// Stable: it stops at an equal key instead of jumping over it.
template <typename T>
void insertion_sort(std::vector<T>& a) {
    int n = (int)a.size();
    for (int i = 1; i < n; ++i) {
        int j = i;
        while (j > 0 && a[j] < a[j - 1]) {
            std::swap(a[j], a[j - 1]); --j;
        }
    }
}

// Shell sort: insertion sort on elements h apart, for shrinking gaps h = ..., 40, 13, 4, 1.
// Big gaps move elements far in one swap, so the last pass (h = 1) has little left to do.
// O(N^1.5) worst case with these gaps. Not stable: long jumps can pass equal keys.
template <typename T>
void shell_sort(std::vector<T>& a) {
    int n = (int)a.size();
    int h = 1;
    while (h < n / 3) h = 3 * h + 1;  // 1, 4, 13, 40, 121, ...
    while (h >= 1) {
        for (int i = h; i < n; ++i) {  // insertion sort, gap h
            int j = i;
            while (j >= h && a[j] < a[j - h]) {
                std::swap(a[j], a[j - h]); j -= h;
            }
        }
        h /= 3;
    }
}

#endif
