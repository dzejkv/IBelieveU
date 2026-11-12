# Week 3: Stacks and Queues

Two structures that only let you in and out at their ends, built in C++ on a linked list and on an array.
The interactive lesson (Jenny, playground, quiz) is [index.html](index.html), live at ibelieveu.live.

## Run it
```bash
clang++ -std=c++20 -fsanitize=address,undefined test.cpp -o tests && ./tests
clang++ -std=c++20 demo.cpp -o demo && ./demo
```
Or open the folder in CLion: `CMakeLists.txt` builds `demo` and `tests`.

## What's here
| File | What it is |
|---|---|
| `Stack.h` | Stack on a singly linked list. top = head, push = add_to_front, pop = remove_from_front. All O(1). |
| `ArrayStack.h` | Stack in a resizing array: double when full, halve at a quarter full. O(1) amortized. |
| `Queue.h` | Queue on a linked list with head **and** tail pointers. Enqueue at tail, dequeue at head. O(1). |
| `CircularQueue.h` | Queue in a fixed array used as a circle (`% capacity`). O(1), nothing shifts. |
| (lesson only) | A queue made of two stacks, animated in the lesson and playground. No C++ on purpose: the lab asks for the reverse (a stack from two queues), which you should write yourself. |
| `test.cpp` | Plain `assert` tests: empty, one element, the resize and wrap-around boundaries. |
| `demo.cpp` | Prints what goes in and what comes out, for the video. |
| `lesson.js`, `index.html` | The narrated lesson. Animations come from `assets/stack-queue-engine.js`. |
| `notes.md` (+ `.pdf`, `.docx`) | One-page cheat sheet. |
| `video-script.md`, `recording-script.md` | Video plan, and the lines to record in your own voice. |

## Key definitions
- **LIFO** (stack): last in, first out. **FIFO** (queue): first in, first out.
- **Underflow:** removing from an empty structure. **Overflow:** adding to a full fixed-size one.
- **Amortized O(1):** rare expensive steps (copying the array) averaged over many cheap ones.

## Design choices (be ready to explain these)
- **Why top = head?** The front of a singly linked list is the only end where both adding and removing are O(1). The back would need a walk to remove.
- **Why does `pop` return by value?** The node is deleted inside `pop`. We copy the data out first; a reference would point into freed memory.
- **Why halve at ¼, not ½?** At ½, one push after a halving doubles again, then one pop halves again: every operation copies everything ("thrashing"). At ¼ there is always room both ways.
- **Why does the queue need `tail`?** To enqueue at the back in O(1). And when the last node leaves, `tail` must become `nullptr` too, or it dangles.
- **Why a circular buffer?** A plain array queue would shift every element left on dequeue (O(N)). Moving `front` with `%` avoids that.
- Copying is disabled (`= delete`) in all four classes, as in Week 2. The Rule of Five comes later.

## What I learned
- A stack is just a linked list where you only touch the head; a queue is a linked list where you add at one end and remove at the other.
- The tricky lines are edge cases: copy before delete, and reset `tail` when the queue empties.
- An array can be as fast as a linked list on average, if it grows by doubling.

> This code is for learning. It is not graded coursework; check the course AI policy before using any of it for a lab.
