// A queue built on a singly linked list with a tail pointer.
// Dequeue at the head, enqueue at the tail: both O(1). Without tail, enqueue would walk the list: O(N).
#ifndef QUEUE_H
#define QUEUE_H

#include <stdexcept>

template <typename Data>
class Queue {
    struct Node {
        Data data;
        Node* next = nullptr;
    };

    Node* head = nullptr;  // the front: the next one out
    Node* tail = nullptr;  // the back: where new ones join
    int count = 0;

public:
    Queue() = default;
    ~Queue() { while (head) dequeue(); }

    // shortcut: copying is disabled to avoid a double free; add a deep copy (Rule of Five) when needed.
    Queue(const Queue&) = delete;
    Queue& operator=(const Queue&) = delete;

    // O(1): link the old tail to the new node, then move tail.
    // The very first node is both head and tail.
    void enqueue(const Data& value) {
        Node* node = new Node{value, nullptr};
        if (!head) head = node;
        else tail->next = node;
        tail = node;
        ++count;
    }

    // O(1): like remove_from_front. If the queue is now empty, tail must be reset too,
    // or it keeps pointing at the node we just deleted (the classic queue bug).
    Data dequeue() {
        if (!head) throw std::underflow_error("dequeue on an empty queue");
        Node* old = head;
        Data value = old->data;
        head = old->next;
        if (!head) tail = nullptr;
        delete old;
        --count;
        return value;
    }

    const Data& front() const {
        if (!head) throw std::underflow_error("front of an empty queue");
        return head->data;
    }

    bool is_empty() const { return head == nullptr; }
    int size() const { return count; }
};

#endif
