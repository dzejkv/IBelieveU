// A queue in a fixed-size array used as a circle: when the rear runs off the end, it wraps to slot 0.
// Nothing ever shifts, so enqueue and dequeue are O(1).
#ifndef CIRCULAR_QUEUE_H
#define CIRCULAR_QUEUE_H

#include <stdexcept>

template <typename Data>
class CircularQueue {
    Data* data;
    int capacity;
    int front_index = 0;  // where the next dequeue reads
    int count = 0;

public:
    explicit CircularQueue(int fixed_capacity) : data(new Data[fixed_capacity]), capacity(fixed_capacity) {}
    ~CircularQueue() { delete[] data; }

    // shortcut: copying is disabled to avoid a double free; add a deep copy (Rule of Five) when needed.
    CircularQueue(const CircularQueue&) = delete;
    CircularQueue& operator=(const CircularQueue&) = delete;

    // The rear is computed, not stored: (front + count) % capacity wraps around to 0.
    void enqueue(const Data& value) {
        if (count == capacity) throw std::overflow_error("enqueue on a full queue");
        int rear = (front_index + count) % capacity;
        data[rear] = value;
        ++count;
    }

    // Read the front slot, then move front one step forward (also with %).
    Data dequeue() {
        if (count == 0) throw std::underflow_error("dequeue on an empty queue");
        Data value = data[front_index];
        front_index = (front_index + 1) % capacity;
        --count;
        return value;
    }

    const Data& front() const {
        if (count == 0) throw std::underflow_error("front of an empty queue");
        return data[front_index];
    }

    bool is_empty() const { return count == 0; }
    bool is_full() const { return count == capacity; }
    int size() const { return count; }
};

#endif
