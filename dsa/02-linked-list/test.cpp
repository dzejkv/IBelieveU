// Plain asserts, no test library needed. Covers the edge cases where linked list bugs hide.
#include <cassert>
#include <string>
#include "LinkedList.h"

int main() {
    // empty list
    LinkedList<int> empty;
    assert(empty.size() == 0 && empty.is_empty());
    bool threw = false;
    try { empty.remove_from_front(); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);
    empty.reverse();  // reversing nothing must not crash
    assert(empty.is_empty());

    // one element
    LinkedList<int> one;
    one.add_to_back(5);
    assert(one.get(0) == 5);
    one.remove_from_back();  // the special "only node" case
    assert(one.is_empty());

    // normal use
    LinkedList<int> list;
    list.add_to_back(1);
    list.add_to_back(2);
    list.add_to_back(3);
    list.add_to_front(0);  // 0 1 2 3
    assert(list.size() == 4 && list.get(0) == 0 && list.get(3) == 3);
    list.get(1) = 42;      // get() returns a reference, so we can write through it
    assert(list.get(1) == 42);
    list.reverse();        // 3 2 42 0
    assert(list.get(0) == 3 && list.get(3) == 0);
    list.remove_from_back();
    list.remove_from_front();  // 2 42
    assert(list.size() == 2 && list.get(0) == 2 && list.get(1) == 42);

    threw = false;
    try { list.get(2); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);

    // the template works for other types too
    LinkedList<std::string> words;
    words.add_to_front("world");
    words.add_to_front("hello");
    assert(words.get(0) == "hello");

    std::cout << "All tests passed\n";
}
