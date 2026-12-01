// Run this on screen: a small library catalogue (call number -> title), the three traversals, and what
// insertion order does to the tree: height and build time for random keys against sorted keys.
#include <algorithm>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <vector>
#include "BST.h"

void print(const char* name, const std::vector<int>& keys) {
    std::cout << name;
    for (int k : keys) std::cout << k << ' ';
    std::cout << '\n';
}

// Builds a tree from keys in the given order; prints its height and how long the build took.
void build(const char* name, const std::vector<int>& keys) {
    auto start = std::chrono::steady_clock::now();
    BST<int, int> t;
    for (int k : keys) t.put(k, k);
    double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - start).count();
    std::cout << name << "height " << t.height() << ", built in " << ms << " ms\n";
}

int main() {
    BST<int, std::string> shelf;
    shelf.put(47, "Graphs for Beginners");
    shelf.put(23, "Arrays and You");
    shelf.put(71, "Tries in Practice");
    shelf.put(12, "Bits and Bytes");
    shelf.put(35, "Hashing Made Simple");
    shelf.put(60, "Queues Everywhere");
    shelf.put(88, "Zero to Heaps");
    shelf.put(30, "Counting Things");
    shelf.put(41, "Linked Thinking");
    shelf.put(66, "Recursion, Again");

    std::cout << "get(41): " << shelf.get(41).value_or("(not found)") << '\n';
    std::cout << "get(38): " << shelf.get(38).value_or("(not found)") << '\n';
    std::cout << "min " << shelf.min() << ", max " << shelf.max() << ", rank(41) = " << shelf.rank(41)
              << ", size " << shelf.size() << ", height " << shelf.height() << "\n\n";
    print("inorder:   ", shelf.inorder());
    print("preorder:  ", shelf.preorder());
    print("postorder: ", shelf.postorder());
    shelf.remove(47);
    print("after remove(47), preorder: ", shelf.preorder());

    const int n = 20000;
    std::vector<int> keys(n);
    std::iota(keys.begin(), keys.end(), 0);
    std::cout << "\nN = " << n << " keys (log2 N is about 14.3)\n";
    build("sorted order:  ", keys);
    std::shuffle(keys.begin(), keys.end(), std::mt19937(42));
    build("random order:  ", keys);
}
