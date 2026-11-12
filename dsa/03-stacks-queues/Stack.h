// A stack built on a singly linked list. The top of the stack is the head of the list,
// so push is add_to_front and pop is remove_from_front: both O(1).
#ifndef STACK_H
#define STACK_H

#include <stdexcept>

template <typename Data>
class Stack {
    struct Node {
        Data data;
        Node* next = nullptr;
    };

    Node* top = nullptr;  // the head of the list is the top of the stack
    int count = 0;

public:
    Stack() = default;
    ~Stack() { while (top) pop(); }

    // shortcut: copying is disabled to avoid a double free; add a deep copy (Rule of Five) when needed.
    Stack(const Stack&) = delete;
    Stack& operator=(const Stack&) = delete;

    // O(1): exactly add_to_front. The new node points at the old top, THEN top moves.
    void push(const Data& value) {
        Node* node = new Node{value, top};
        top = node;
        ++count;
    }

    // O(1): exactly remove_from_front, but we copy the data out BEFORE deleting the node.
    // That's why pop returns by value: a reference would point into freed memory.
    Data pop() {
        if (!top) throw std::underflow_error("pop on an empty stack");
        Node* old = top;
        Data value = old->data;
        top = old->next;
        delete old;
        --count;
        return value;
    }

    // O(1): look at the top without removing it.
    const Data& peek() const {
        if (!top) throw std::underflow_error("peek on an empty stack");
        return top->data;
    }

    bool is_empty() const { return top == nullptr; }
    int size() const { return count; }
};

#endif
