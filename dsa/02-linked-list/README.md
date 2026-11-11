# 02 · Linked List (C++)

A singly linked list built from scratch in C++, written for FENMS 0121 Data Structures & Algorithms (Week 2).
Part of **I Believe U**: CS basics, made visual.

## What it is
A **linked list** stores each element in its own **node**. A node holds two things: the **data** and a **pointer to the next node**.
The nodes are scattered around memory, and the only thing holding the list together is that each node knows where the next one is.

```
head → [7 | •] → [3 | •] → [2 | •] → nullptr
```

## Files
| File | What it does |
|---|---|
| [LinkedList.h](LinkedList.h) | The list itself (a template, so it works for `int`, `std::string`, …) |
| [demo.cpp](demo.cpp) | Prints the list after every operation (this is what the video shows) |
| [test.cpp](test.cpp) | Checks with `assert`, including empty and one-element lists |
| [CMakeLists.txt](CMakeLists.txt) | Lets CLion build it: open this folder in CLion |
| [visual.html](visual.html) | Animated list to screen-record. Open it in a browser |
| [index.html](index.html) | The lesson web page: video, clickable chapters, notes, downloads |
| notes.pdf / notes.docx | Made from `notes.md` by `../make-notes.sh`. Don't edit these by hand |

## The lesson page
- After uploading the video, set `YOUTUBE_ID` at the bottom of `index.html` (the part after `watch?v=`). The chapters become clickable.
- Replace the planned chapter times with the real ones, and set `CHAPTERS_ARE_PLANNED = false`.
- Notion: import `notes.md` into Notion (**Import → Markdown**), click **Share → Publish**, and paste the link into `NOTION_URL`.
- After changing `notes.md`, rebuild the PDF and Word files from the project folder: `./dsa/make-notes.sh dsa/02-linked-list`
- The page loads `notes.md`, so it only works through a web server (GitHub Pages, or `python3 -m http.server`), not by double-clicking.

## How to run
In a terminal, inside this folder:
```bash
clang++ -std=c++20 test.cpp -o tests && ./tests
```
```bash
clang++ -std=c++20 demo.cpp -o demo && ./demo
```
Or in CLion: **File → Open** this folder, then pick `demo` or `tests` in the run menu.

Expected demo output:
```
Add 3, 2, 1 to the back:     3 -> 2 -> 1 -> nullptr
Add 7 to the front:          7 -> 3 -> 2 -> 1 -> nullptr
Remove from the back:        7 -> 3 -> 2 -> nullptr
Element at index 1: 3, size: 3
Reverse:                     2 -> 3 -> 7 -> nullptr
Remove from front twice:     7 -> nullptr
```

## Key definitions
- **Node:** one element plus a pointer to the next node.
- **Head:** the first node. The list itself is just a pointer to it.
- **Tail:** the last node. Its `next` is `nullptr`, which marks the end.
- **Singly linked:** each node only knows the *next* node, so you can't walk backwards.
- **Template:** `template <typename Data>` lets one class hold any type.

## How each operation works
| Operation | Cost | How |
|---|---|---|
| `add_to_front` | O(1) | new node points at the old head, *then* head moves to the new node |
| `remove_from_front` | O(1) | save head in a temp, move head forward, delete the temp |
| `add_to_back` | O(N) | walk until `next == nullptr`, link the new node there |
| `remove_from_back` | O(N) | stop at the **second-to-last** node, delete the last, set `next = nullptr` |
| `get(i)` | O(N) | walk *i* steps from the head (no random access) |
| `reverse` | O(N) | for each node: save `next`, flip the arrow to `prev`, step forward |
| `size` | O(1) | a counter that every add/remove updates |

## Design choices (and why)
- **No tail pointer.** It keeps the code small and matches the course's Week 2 list. The cost is that `add_to_back` is O(N). The Week 3 queue adds a tail pointer to fix exactly that.
- **Copying is turned off** (`= delete`). The list owns its nodes, so a default copy would share them and both lists would delete them (a double free). The course's full version adds a deep copy and move semantics (the Rule of Five). That's the next step up.
- **Errors throw `std::out_of_range`** instead of crashing. This is the "robustness" quality from Week 1.

## What I learned
- The **order of pointer updates** decides whether your list survives. Updating head first loses the rest of the list.
- Every `new` needs a `delete`. The destructor removes nodes one by one so nothing leaks.
- Most linked list bugs hide in the **empty** and **one-element** cases, so the tests check those first.
- Linked lists beat arrays at the front (O(1) vs O(N) shifting), but lose at random access (O(N) vs O(1)), memory (16 bytes vs 4 per `int`), and cache friendliness.
