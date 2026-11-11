// Run this on screen for the video: every step prints the list.
#include "LinkedList.h"

int main() {
    LinkedList<int> list;

    std::cout << "Add 3, 2, 1 to the back:     ";
    list.add_to_back(3);
    list.add_to_back(2);
    list.add_to_back(1);
    list.print();

    std::cout << "Add 7 to the front:          ";
    list.add_to_front(7);
    list.print();

    std::cout << "Remove from the back:        ";
    list.remove_from_back();
    list.print();

    std::cout << "Element at index 1: " << list.get(1) << ", size: " << list.size() << "\n";

    std::cout << "Reverse:                     ";
    list.reverse();
    list.print();

    std::cout << "Remove from front twice:     ";
    list.remove_from_front();
    list.remove_from_front();
    list.print();
}
