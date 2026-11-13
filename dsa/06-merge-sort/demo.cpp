// Run this on screen: a merge of two sorted halves, merge sort keeping equal keys in order, then a doubling
// experiment against Week 5's insertion sort. The numbers are real timings from your machine.
#include <chrono>
#include <iostream>
#include <random>
#include <vector>
#include "MergeSort.h"
#include "../05-elementary-sorts/ElementarySorts.h"

struct Card {  // sorted by rank only; the suit shows whether equal ranks kept their order
    int rank;
    char suit;
    bool operator<(const Card& other) const { return rank < other.rank; }
};

template <typename Sort>
double time_ms(Sort sort, std::vector<int> v) {
    auto start = std::chrono::steady_clock::now();
    sort(v);
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
}

int main() {
    std::vector<int> halves = {2, 5, 7, 1, 3, 8}, aux(6);
    merge(halves, aux, 0, 2, 5);
    std::cout << "merge {2, 5, 7} and {1, 3, 8} -> ";
    for (int x : halves) std::cout << x << ' ';

    std::vector<Card> cards = {{5, 'a'}, {2, 'a'}, {4, 'a'}, {7, 'a'}, {1, 'a'}, {3, 'a'}, {2, 'b'}, {6, 'a'}};
    merge_sort(cards);
    std::cout << "\nmerge_sort cards -> ";
    for (const Card& c : cards) std::cout << c.rank << c.suit << ' ';
    std::cout << " (2a still before 2b: stable)\n\n";

    std::mt19937 rng(42);
    std::cout << "N\tinsertion\tmerge (top-down)\tmerge (bottom-up)\n";
    for (int n = 5000; n <= 40000; n *= 2) {
        std::vector<int> v(n);
        for (int& x : v) x = (int)(rng() % 1000000);
        std::cout << n << '\t' << time_ms([](auto& x) { insertion_sort(x); }, v) << " ms\t"
                  << time_ms([](auto& x) { merge_sort(x); }, v) << " ms\t\t"
                  << time_ms([](auto& x) { merge_sort_bottom_up(x); }, v) << " ms\n";
    }
    std::cout << "Each time N doubles, insertion sort should take about 4x longer (N^2) and merge sort about 2x (N log N).\n"
              << "Times under a few ms are noisy: run it twice.\n";
}
