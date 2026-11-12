// A singly linked list of any type (template), written to be read aloud.
#ifndef LINKED_LIST_H
#define LINKED_LIST_H

#include <iostream>
#include <stdexcept>

template <typename Data>
class LinkedList {
    struct Node {
        Data data;
        Node* next = nullptr;
    };

    Node* head = nullptr;  // the whole list is just a pointer to the first node
    int count = 0;         // kept up to date so size() is O(1)

public:
    LinkedList() = default;
    ~LinkedList() { while (head) remove_from_front(); }  // free every node

    // shortcut: copying is disabled to avoid a double free; add a deep copy (Rule of Five) when needed.
    LinkedList(const LinkedList&) = delete;
    LinkedList& operator=(const LinkedList&) = delete;

    // O(1): new node points at the old head, THEN head moves. Swap these and the list is lost.
    void add_to_front(const Data& value) {
        Node* node = new Node{value, head};
        head = node;
        ++count;
    }

    // O(N): no tail pointer, so walk to the last node first.
    void add_to_back(const Data& value) {
        Node* node = new Node{value, nullptr};
        if (!head) { head = node; ++count; return; }
        Node* current = head;
        while (current->next) current = current->next;
        current->next = node;
        ++count;
    }

    // O(1): keep a temp pointer, move head, then delete. Wrong order = leak or crash.
    void remove_from_front() {
        if (!head) throw std::out_of_range("list is empty");
        Node* old = head;
        head = head->next;
        delete old;
        --count;
    }

    // O(N): we must change the SECOND-to-last node, so stop one node early.
    void remove_from_back() {
        if (!head) throw std::out_of_range("list is empty");
        if (!head->next) { delete head; head = nullptr; --count; return; }
        Node* current = head;
        while (current->next->next) current = current->next;
        delete current->next;
        current->next = nullptr;
        --count;
    }

    // O(N): no random access, so walk i steps from the head.
    Data& get(int index) {
        if (index < 0 || index >= count) throw std::out_of_range("index out of range");
        Node* current = head;
        for (int i = 0; i < index; ++i) current = current->next;
        return current->data;
    }

    // O(N): flip every arrow. Save next BEFORE overwriting it.
    void reverse() {
        Node* prev = nullptr;
        Node* current = head;
        while (current) {
            Node* next = current->next;  // 1. remember the rest of the list
            current->next = prev;        // 2. flip this arrow
            prev = current;              // 3. step forward
            current = next;
        }
        head = prev;
    }

    // O(N): walk to the node BEFORE the position, then link the new node in. New node first!
    void insert_at(int index, const Data& value) {
        if (index < 0 || index > count) throw std::out_of_range("index out of range");
        if (index == 0) { add_to_front(value); return; }
        Node* prev = head;
        for (int i = 0; i < index - 1; ++i) prev = prev->next;
        Node* node = new Node{value, prev->next};  // 1. the new node points at the rest of the list
        prev->next = node;                         // 2. only then does prev point at the new node
        ++count;
    }

    // O(N): unlink and delete the first node holding value. Returns false if it isn't there.
    bool remove_value(const Data& value) {
        if (!head) return false;
        if (head->data == value) { remove_from_front(); return true; }
        Node* prev = head;
        while (prev->next && !(prev->next->data == value)) prev = prev->next;
        if (!prev->next) return false;
        Node* doomed = prev->next;
        prev->next = doomed->next;  // bridge over the node first...
        delete doomed;              // ...then free it
        --count;
        return true;
    }

    // O(N): index of the first node holding value, or -1 if it isn't in the list.
    int find(const Data& value) const {
        int index = 0;
        for (Node* c = head; c; c = c->next, ++index)
            if (c->data == value) return index;
        return -1;
    }

    int size() const { return count; }
    bool is_empty() const { return head == nullptr; }

    void print() const {
        for (Node* c = head; c; c = c->next) std::cout << c->data << " -> ";
        std::cout << "nullptr\n";
    }
};

#endif
