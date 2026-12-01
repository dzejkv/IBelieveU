// A priority queue as a binary max-heap: a complete binary tree stored in an array, where every key is
// >= the keys of its children, so the largest key sits at the root. Plus heap sort, which uses the same sink().
// Positions start at 1 (pq[0] is unused), so the parent of k is k / 2 and its children are 2k and 2k + 1.
#ifndef BINARY_HEAP_H
#define BINARY_HEAP_H

#include <functional>
#include <stdexcept>
#include <utility>
#include <vector>

// Less decides the priority: std::less gives a max-heap (largest first), std::greater a min-heap (smallest first).
template <typename T, typename Less = std::less<T>>
class BinaryHeap {
public:
    BinaryHeap() : pq(1) {}  // pq[0] is a placeholder, never read

    bool empty() const { return size() == 0; }
    int size() const { return (int)pq.size() - 1; }

    // The largest key, without removing it. O(1): it is always at the root.
    const T& max() const {
        if (empty()) throw std::out_of_range("max: empty heap");
        return pq[1];
    }

    // Add the key at the end (the left-most free spot of the last level), then let it swim up. O(log N).
    void insert(const T& key) {
        pq.push_back(key);  // std::vector doubles its storage when full, so no resize code here
        swim(size());
    }

    // Swap the root with the last key, remove the last key, then let the new root sink. O(log N).
    T del_max() {
        if (empty()) throw std::out_of_range("del_max: empty heap");
        T top = pq[1];
        std::swap(pq[1], pq[size()]);
        pq.pop_back();
        if (!empty()) sink(1);
        return top;
    }

    // True if every key is >= its children (the heap rule). Used by the tests.
    bool is_heap() const {
        for (int k = 2; k <= size(); ++k)
            if (less(k / 2, k)) return false;
        return true;
    }

private:
    std::vector<T> pq;
    Less cmp;

    bool less(int i, int j) const { return cmp(pq[i], pq[j]); }

    // Promotion: while the key at k is bigger than its parent, swap them and go up a level.
    void swim(int k) {
        while (k > 1 && less(k / 2, k)) {
            std::swap(pq[k / 2], pq[k]);
            k = k / 2;
        }
    }

    // Demotion: while the key at k is smaller than its larger child, swap it with that child.
    void sink(int k) {
        int n = size();
        while (2 * k <= n) {
            int j = 2 * k;                       // left child
            if (j < n && less(j, j + 1)) ++j;    // the right child is bigger
            if (!less(k, j)) break;              // k is not smaller than its larger child: done
            std::swap(pq[k], pq[j]);
            k = j;
        }
    }
};

// ---------- heap sort, in place ----------
// The same sink as above, but on a[0..n-1] seen as positions 1..n (position k is a[k - 1]),
// and only on the first n positions: the keys after n are already sorted. Counts compares in *compares.
template <typename T>
void sink_in(std::vector<T>& a, int k, int n, long long* compares = nullptr) {
    auto less = [&](int i, int j) { if (compares) ++*compares; return a[i - 1] < a[j - 1]; };
    while (2 * k <= n) {
        int j = 2 * k;
        if (j < n && less(j, j + 1)) ++j;
        if (!less(k, j)) break;
        std::swap(a[k - 1], a[j - 1]);
        k = j;
    }
}

// Bottom-up heap construction: positions after n / 2 are leaves (already heaps), so sink n/2 down to 1.
// Fewer than 2N compares: O(N).
template <typename T>
void build_heap(std::vector<T>& a, long long* compares = nullptr) {
    int n = (int)a.size();
    for (int k = n / 2; k >= 1; --k) sink_in(a, k, n, compares);
}

// Heap sort: build a max-heap, then n - 1 times swap the root (the largest) with the last key of the heap,
// shrink the heap by one and sink the new root. O(N log N) in the worst case, O(1) extra memory, not stable.
template <typename T>
void heap_sort(std::vector<T>& a, long long* compares = nullptr) {
    build_heap(a, compares);
    for (int n = (int)a.size(); n > 1; --n) {
        std::swap(a[0], a[n - 1]);           // the largest key goes to its final place
        sink_in(a, 1, n - 1, compares);
    }
}

#endif
