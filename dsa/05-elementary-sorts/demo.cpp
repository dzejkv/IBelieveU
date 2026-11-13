// Run this on screen: stability with tagged cards, then the three sorts timed on the same random and
// nearly sorted arrays. The numbers are real timings from your machine.
#include <algorithm>
#include <chrono>
#include <iostream>
#include <random>
#include <string>
#include <vector>
#include "ElementarySorts.h"

struct Card {  // sorted by rank only; the suit shows whether equal ranks kept their order
    int rank;
    char suit;
    bool operator<(const Card& other) const { return rank < other.rank; }
};

void print(const std::vector<Card>& cards) {
    for (const Card& c : cards) std::cout << c.rank << c.suit << ' ';
    std::cout << '\n';
}

template <typename Sort>
double time_ms(Sort sort, std::vector<int> v) {
    auto start = std::chrono::steady_clock::now();
    sort(v);
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
}

int main() {
    const std::vector<Card> hand = {{3, 'a'}, {1, 'a'}, {3, 'b'}, {2, 'a'}};
    std::cout << "Cards:            "; print(hand);
    std::vector<Card> s = hand, ins = hand;
    selection_sort(s);
    insertion_sort(ins);
    std::cout << "selection_sort -> "; print(s);
    std::cout << "insertion_sort -> "; print(ins);
    std::cout << "(3a came before 3b. Insertion keeps that order: stable. Selection swapped them: not stable.)\n\n";

    const int n = 20000;
    std::mt19937 rng(42);
    std::vector<int> random(n);
    for (int& x : random) x = (int)(rng() % 1000000);
    std::vector<int> nearly = random;
    std::sort(nearly.begin(), nearly.end());
    for (int k = 0; k < n / 100; ++k) std::swap(nearly[rng() % n], nearly[rng() % n]);  // 1% out of place

    std::cout << "N = " << n << "          random     nearly sorted\n";
    std::cout << "selection_sort  " << time_ms(selection_sort<int>, random) << " ms\t" << time_ms(selection_sort<int>, nearly) << " ms\n";
    std::cout << "insertion_sort  " << time_ms(insertion_sort<int>, random) << " ms\t" << time_ms(insertion_sort<int>, nearly) << " ms\n";
    std::cout << "shell_sort      " << time_ms(shell_sort<int>, random) << " ms\t" << time_ms(shell_sort<int>, nearly) << " ms\n";
}
