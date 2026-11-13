// Run this on screen: one partition, then quick sort against merge sort, and the worst case that the
// shuffle prevents. The numbers are real timings from your machine.
#include <chrono>
#include <iostream>
#include <random>
#include <vector>
#include "QuickSort.h"
#include "../06-merge-sort/MergeSort.h"

template <typename Sort>
double time_ms(Sort sort, std::vector<int> v) {
    auto start = std::chrono::steady_clock::now();
    sort(v);
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
}

int main() {
    std::vector<int> a = {5, 8, 2, 9, 1, 7, 3};
    int p = partition(a, 0, (int)a.size() - 1);
    std::cout << "partition {5, 8, 2, 9, 1, 7, 3} around 5 -> ";
    for (int x : a) std::cout << x << ' ';
    std::cout << " (5 is final at index " << p << ")\n\n";

    const int n = 200000;
    std::mt19937 rng(42);
    std::vector<int> random(n), few(n), sorted(20000);
    for (int& x : random) x = (int)(rng() % 1000000);
    for (int& x : few) x = (int)(rng() % 3);  // only the keys 0, 1, 2
    for (int i = 0; i < (int)sorted.size(); ++i) sorted[i] = i;

    std::cout << "N = " << n << "                random      only 3 keys\n";
    std::cout << "merge_sort            " << time_ms([](auto& v) { merge_sort(v); }, random) << " ms\t" << time_ms([](auto& v) { merge_sort(v); }, few) << " ms\n";
    std::cout << "quick_sort            " << time_ms([](auto& v) { quick_sort(v); }, random) << " ms\t" << time_ms([](auto& v) { quick_sort(v); }, few) << " ms\n";
    std::cout << "quick_sort_3way       " << time_ms([](auto& v) { quick_sort_3way(v); }, random) << " ms\t" << time_ms([](auto& v) { quick_sort_3way(v); }, few) << " ms\n";

    std::cout << "\nSorted input, N = " << sorted.size() << ":\n";
    std::cout << "with the shuffle      " << time_ms([](auto& v) { quick_sort(v); }, sorted) << " ms\n";
    std::cout << "without the shuffle   " << time_ms([](auto& v) { quick_sort(v, 0, (int)v.size() - 1); }, sorted)
              << " ms  <- every pivot is the smallest: ~N^2/2 compares\n";
}
