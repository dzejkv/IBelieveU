// Run this on screen: a help desk serving the most urgent ticket first, the heap's array after each step,
// and heap sort racing Week 6's merge sort and Week 7's quick sort. The numbers are real timings from your machine.
#include <chrono>
#include <iostream>
#include <random>
#include <string>
#include <vector>
#include "BinaryHeap.h"
#include "../06-merge-sort/MergeSort.h"
#include "../07-quick-sort/QuickSort.h"

struct Ticket {
    int urgency;  // 1 (can wait) .. 9 (on fire)
    std::string what;
    bool operator<(const Ticket& o) const { return urgency < o.urgency; }
};

template <typename Sort>
double time_ms(Sort sort, std::vector<int> v) {
    auto start = std::chrono::steady_clock::now();
    sort(v);
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
}

int main() {
    BinaryHeap<Ticket> desk;
    desk.insert({3, "printer jam"});
    desk.insert({9, "server down"});
    desk.insert({5, "password reset"});
    desk.insert({7, "wifi in lab 2"});
    desk.insert({1, "new mouse"});
    std::cout << "Help desk, most urgent first:\n";
    while (!desk.empty()) {
        Ticket t = desk.del_max();
        std::cout << "  " << t.urgency << "  " << t.what << '\n';
    }

    std::vector<int> a = {6, 2, 9, 4, 7, 1, 8, 3};
    long long compares = 0;
    build_heap(a, &compares);
    std::cout << "\nBottom-up build of 6 2 9 4 7 1 8 3: ";
    for (int x : a) std::cout << x << ' ';
    std::cout << "(" << compares << " compares, fewer than 2N = 16)\n";

    const int n = 1000000;
    std::mt19937 rng(42);
    std::vector<int> v(n);
    for (int& x : v) x = (int)(rng() % 1000000);
    std::cout << "\nN = " << n << " random keys\n";
    std::cout << "heap_sort    " << time_ms([](auto& x) { heap_sort(x); }, v) << " ms\n";
    std::cout << "merge_sort   " << time_ms([](auto& x) { merge_sort(x); }, v) << " ms\n";
    std::cout << "quick_sort   " << time_ms([](auto& x) { quick_sort(x); }, v) << " ms\n";
}
