// Run this on screen: the two searches side by side, then a doubling experiment that
// measures how bubble sort's running time grows. The numbers are real timings from your machine.
#include <chrono>
#include <iostream>
#include <random>
#include <vector>
#include "Search.h"
#include "BubbleSort.h"

int main() {
    std::vector<int> a = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    std::cout << "Sorted array: ";
    for (int x : a) std::cout << x << ' ';
    std::cout << "\nlinear_search(23) = " << linear_search(a, 23)
              << "\nbinary_search(23) = " << binary_search(a, 23)
              << "\nbinary_search(7)  = " << binary_search(a, 7) << "  (not there)\n";

    std::vector<int> b = {5, 1, 4, 2, 8};
    bubble_sort(b);
    std::cout << "\nbubble_sort {5, 1, 4, 2, 8} -> ";
    for (int x : b) std::cout << x << ' ';

    // Doubling hypothesis: if T(2N) / T(N) is about 4, the running time grows like N².
    std::cout << "\n\nDoubling experiment for bubble sort (random ints):\n";
    std::mt19937 rng(42);
    double previous = 0;
    for (int n = 1000; n <= 16000; n *= 2) {
        std::vector<int> v(n);
        for (int& x : v) x = (int)(rng() % 1000000);
        auto start = std::chrono::steady_clock::now();
        bubble_sort(v);
        double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
        std::cout << "  N = " << n << "\t" << ms << " ms";
        if (previous > 0) std::cout << "\tratio " << ms / previous;
        std::cout << '\n';
        previous = ms;
    }
    std::cout << "A ratio near 4 = 2^2 means the time grows like N^2 (caches make it a bit lower on real machines).\n";
}
