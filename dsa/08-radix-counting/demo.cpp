// Run this on screen: counting sort keeping equal grades in order, radix sort pass by pass, and a race
// against Week 7's quick sort. The numbers are real timings from your machine.
#include <chrono>
#include <iostream>
#include <random>
#include <string>
#include <vector>
#include "RadixSort.h"
#include "../07-quick-sort/QuickSort.h"

struct Student {
    std::string name;
    int grade;  // 5..10
};

template <typename Sort>
double time_ms(Sort sort, std::vector<int> v) {
    auto start = std::chrono::steady_clock::now();
    sort(v);
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
}

int main() {
    // students already in alphabetical order; sort by grade and the names stay alphabetical within a grade
    std::vector<Student> students = {{"Adna", 9}, {"Amar", 7}, {"Dino", 10}, {"Ema", 7}, {"Lejla", 9}, {"Tarik", 6}};
    counting_sort(students, 11, [](const Student& s) { return s.grade; });
    std::cout << "By grade (stable): ";
    for (const Student& s : students) std::cout << s.grade << ' ' << s.name << "  ";
    std::cout << "\n\n";

    std::vector<int> a = {170, 45, 75, 90, 802, 24, 2, 66};
    const char* names[] = {"ones", "tens", "hundreds"};
    int pass = 0;
    for (long long exp = 1; 802 / exp > 0; exp *= 10) {
        counting_sort(a, 10, [exp](int x) { return (int)(x / exp % 10); });
        std::cout << "after the " << names[pass++] << " digit: ";
        for (int x : a) std::cout << x << ' ';
        std::cout << '\n';
    }

    const int n = 1000000;
    std::mt19937 rng(42);
    std::vector<int> v(n), small(n);
    for (int& x : v) x = (int)(rng() % 1000000);
    for (int& x : small) x = (int)(rng() % 100);
    std::cout << "\nN = " << n << "          keys 0..999999   keys 0..99\n";
    std::cout << "quick_sort       " << time_ms([](auto& x) { quick_sort(x); }, v) << " ms\t" << time_ms([](auto& x) { quick_sort(x); }, small) << " ms\n";
    std::cout << "radix_sort       " << time_ms([](auto& x) { radix_sort(x); }, v) << " ms\t" << time_ms([](auto& x) { radix_sort(x); }, small) << " ms\n";
    std::cout << "counting_sort    (R too big)\t" << time_ms([](auto& x) { counting_sort(x, 100); }, small) << " ms\n";
}
