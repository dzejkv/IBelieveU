// A stack stored in a resizing array: double when full, halve when only a quarter full.
// Each push or pop is O(1) amortized: the rare O(N) copy averages out over many cheap operations.
#ifndef ARRAY_STACK_H
#define ARRAY_STACK_H

#include <stdexcept>

template <typename Data>
class ArrayStack {
    Data* data;
    int capacity;
    int count = 0;  // also the index of the next free slot; the top is data[count - 1]

    // O(N): an array can't grow in place, so make a new one and copy everything across.
    void resize(int new_capacity) {
        Data* bigger = new Data[new_capacity];
        for (int i = 0; i < count; ++i) bigger[i] = data[i];
        delete[] data;
        data = bigger;
        capacity = new_capacity;
    }

public:
    explicit ArrayStack(int initial_capacity = 2) : data(new Data[initial_capacity]), capacity(initial_capacity) {}
    ~ArrayStack() { delete[] data; }

    // shortcut: copying is disabled to avoid a double free; add a deep copy (Rule of Five) when needed.
    ArrayStack(const ArrayStack&) = delete;
    ArrayStack& operator=(const ArrayStack&) = delete;

    // Full? Double first. Then write into the next free slot.
    void push(const Data& value) {
        if (count == capacity) resize(2 * capacity);
        data[count] = value;
        ++count;
    }

    // Halve at a quarter full, not at half: at half, push/pop/push/pop on the boundary
    // would resize (and copy everything) on every single call.
    Data pop() {
        if (count == 0) throw std::underflow_error("pop on an empty stack");
        --count;
        Data value = data[count];
        if (count > 0 && count == capacity / 4) resize(capacity / 2);
        return value;
    }

    const Data& peek() const {
        if (count == 0) throw std::underflow_error("peek on an empty stack");
        return data[count - 1];
    }

    bool is_empty() const { return count == 0; }
    int size() const { return count; }
    int get_capacity() const { return capacity; }
};

#endif
