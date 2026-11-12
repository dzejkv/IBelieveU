// Plain asserts, no test library needed. Covers the edge cases where stack and queue bugs hide:
// empty, one element, the resize boundaries and the wrap-around.
#include <cassert>
#include <string>
#include "Stack.h"
#include "ArrayStack.h"
#include "Queue.h"
#include "CircularQueue.h"

template <typename Container, typename Call>
bool throws(Container& c, Call call) {
    try { call(c); } catch (const std::exception&) { return true; }
    return false;
}

int main() {
    // ---- linked stack ----
    Stack<int> s;
    assert(s.is_empty() && s.size() == 0);
    assert(throws(s, [](auto& x) { x.pop(); }));   // underflow
    assert(throws(s, [](auto& x) { x.peek(); }));
    s.push(1);
    s.push(2);
    s.push(3);
    assert(s.peek() == 3 && s.size() == 3);         // peek doesn't remove
    assert(s.pop() == 3 && s.pop() == 2 && s.pop() == 1);  // LIFO
    assert(s.is_empty());
    s.push(7);                                       // still usable after emptying
    assert(s.pop() == 7);

    Stack<std::string> words;                        // pop returns a copy, safe after the node is freed
    words.push("hello");
    std::string w = words.pop();
    assert(w == "hello");

    // ---- array stack: resizing ----
    ArrayStack<int> a;                               // capacity 2
    assert(throws(a, [](auto& x) { x.pop(); }));
    for (int i = 1; i <= 5; ++i) a.push(i);
    assert(a.get_capacity() == 8 && a.size() == 5);  // 2 -> 4 -> 8
    assert(a.peek() == 5);
    a.pop(); a.pop();                                // 3 of 8: no shrink yet
    assert(a.get_capacity() == 8);
    a.pop();                                         // 2 of 8 = a quarter: halve
    assert(a.get_capacity() == 4 && a.peek() == 2);
    assert(a.pop() == 2 && a.pop() == 1 && a.is_empty());

    ArrayStack<int> edge;                            // push/pop on a resize boundary must not resize every time
    for (int i = 0; i < 4; ++i) edge.push(i);        // full at 4
    for (int i = 0; i < 10; ++i) { edge.push(9); assert(edge.get_capacity() == 8); edge.pop(); assert(edge.get_capacity() == 8); }

    // ---- linked queue ----
    Queue<int> q;
    assert(q.is_empty());
    assert(throws(q, [](auto& x) { x.dequeue(); }));
    assert(throws(q, [](auto& x) { x.front(); }));
    q.enqueue(1);                                    // first node is head and tail
    assert(q.front() == 1 && q.size() == 1);
    assert(q.dequeue() == 1 && q.is_empty());        // tail must be reset here...
    q.enqueue(2);                                    // ...or this would write through a dangling tail (ASan catches it)
    q.enqueue(3);
    q.enqueue(4);
    assert(q.dequeue() == 2 && q.dequeue() == 3 && q.dequeue() == 4);  // FIFO
    assert(q.is_empty());

    // ---- circular queue ----
    CircularQueue<int> r(3);
    assert(throws(r, [](auto& x) { x.dequeue(); }));
    r.enqueue(1); r.enqueue(2); r.enqueue(3);
    assert(r.is_full());
    assert(throws(r, [](auto& x) { x.enqueue(4); }));  // overflow
    assert(r.dequeue() == 1);
    r.enqueue(4);                                    // wraps to slot 0
    assert(r.dequeue() == 2 && r.dequeue() == 3 && r.dequeue() == 4);
    assert(r.is_empty());
    for (int i = 0; i < 10; ++i) { r.enqueue(i); assert(r.dequeue() == i); }  // go round many times

    return 0;
}
