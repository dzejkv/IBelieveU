// Run this on screen for the video: each structure prints what goes in and what comes out.
#include <iostream>
#include <string>
#include "Stack.h"
#include "ArrayStack.h"
#include "Queue.h"
#include "CircularQueue.h"

int main() {
    std::cout << "Stack (linked): push 1, 2, 3, then pop until empty: ";
    Stack<int> stack;
    for (int i = 1; i <= 3; ++i) stack.push(i);
    while (!stack.is_empty()) std::cout << stack.pop() << ' ';
    std::cout << " <- last in, first out\n";

    std::cout << "Queue (linked): enqueue 1, 2, 3, then dequeue:     ";
    Queue<int> queue;
    for (int i = 1; i <= 3; ++i) queue.enqueue(i);
    while (!queue.is_empty()) std::cout << queue.dequeue() << ' ';
    std::cout << " <- first in, first out\n";

    std::cout << "\nArray stack capacity while pushing 1..9: ";
    ArrayStack<int> grow;
    for (int i = 1; i <= 9; ++i) { grow.push(i); std::cout << grow.get_capacity() << ' '; }
    std::cout << "\nand while popping them again:            ";
    while (!grow.is_empty()) { grow.pop(); std::cout << grow.get_capacity() << ' '; }
    std::cout << '\n';

    std::cout << "\nCircular queue of 4: enqueue 1..4, dequeue 2, enqueue 5 and 6 (they wrap to slots 0 and 1)\n";
    CircularQueue<int> ring(4);
    for (int i = 1; i <= 4; ++i) ring.enqueue(i);
    ring.dequeue();
    ring.dequeue();
    ring.enqueue(5);
    ring.enqueue(6);
    std::cout << "out comes: ";
    while (!ring.is_empty()) std::cout << ring.dequeue() << ' ';
    std::cout << '\n';

    std::cout << "\nUndo with a stack: type, type, type, undo -> ";
    Stack<std::string> undo;
    undo.push("I");
    undo.push("I Believe");
    undo.push("I Believe U!!");
    undo.pop();
    std::cout << '"' << undo.peek() << "\"\n";
}
