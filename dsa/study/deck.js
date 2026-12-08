// DSA study deck: flashcards, drills and extra test questions for study/?course=dsa (format in assets/study.js).
// Drill answers come from the same engines the lessons animate, so they match the C++ step for step.
import * as Sort from '../../assets/sort-engine.js';
import * as Tree from '../../assets/tree-engine.js';
import * as SQ from '../../assets/stack-queue-engine.js';
import * as LL from '../../assets/linked-list-engine.js';
import { pick, int, shuffle } from '../../assets/study-engine.js';

const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const distinct = (r, n, lo = 1, hi = 99) => shuffle(range(lo, hi), r).slice(0, n);
const list = a => a.join(' ');
const sortRun = (op, a, args = []) => Sort.run(op, Sort.create(a), args);
// The array right after the k-th step recorded on `line` (or the sorted result if the sort stopped earlier).
const afterLine = (op, a, line, k) => { const res = sortRun(op, a); return (res.steps.filter(s => s.line === line)[k - 1] || res).state.a; };
const ord = k => ['first', 'second', 'third', 'fourth', 'fifth'][k - 1];
const typed = (prompt, answer, why, extra = {}) => ({ prompt, answer: String(answer), placeholder: 'e.g. 3 5 6', why, ...extra });
const choice = (prompt, right, wrong, r, why) => { const options = shuffle([right, ...wrong], r); return { prompt, options, answer: options.indexOf(right), why }; };
const ORDERS = ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)', 'O(N²)', 'O(N³)', 'O(2ᴺ)'];
const orderChoice = (prompt, right, r, why, code) => {
  const options = shuffle([right, ...shuffle(ORDERS.filter(o => o !== right), r).slice(0, 3)], r);
  return { prompt, code, options, answer: options.indexOf(right), why };
};
const heapOf = (r, n) => Tree.run('buildHeap', Tree.create({ kind: 'heap', values: distinct(r, n) })).state;
const heapArr = s => s.pq.slice(1, s.n + 1);
const bstOf = keys => Tree.create({ keys });
const preorder = s => Tree.run('preorder', s).steps.at(-1).roles.out;

export default {
  cards: [
    // ---------- Week 1: introduction ----------
    { id: 'dsa-01-ds', week: 1, core: true, front: 'What is a **data structure**?', back: 'A way of arranging data in memory so it can be found and changed efficiently (array, linked list, tree…).' },
    { id: 'dsa-01-algo', week: 1, core: true, front: 'What is an **algorithm**, and what must it have?', back: 'A finite list of clear, simple steps that solves a problem. It has zero or more inputs, at least one output, unambiguous steps, and it always **ends**.' },
    { id: 'dsa-01-adt', week: 1, core: true, front: 'What is an **abstract data type (ADT)**?', back: 'A set of values plus the operations allowed on them: **what** you can do, not **how**. Like an interface. Example: the stack ADT (push, pop, peek).' },
    { id: 'dsa-01-adt-vs-ds', week: 1, front: 'ADT vs data structure: what is the difference?', back: 'The ADT is the contract (what); the data structure is one implementation (how). The list ADT can be built from an array or from linked nodes.' },
    { id: 'dsa-01-datatype', week: 1, front: 'What does a **data type** decide?', back: 'How the bits are read and how much memory a value takes: `int`, `double`, `char`, `bool`.' },
    { id: 'dsa-01-linear', week: 1, front: 'Linear vs nonlinear data structures?', back: 'Linear: elements in a line (array, list, stack, queue). Nonlinear: branching (tree = hierarchy, graph = network).' },
    { id: 'dsa-01-homo', week: 1, front: 'Homogeneous vs heterogeneous?', back: 'Homogeneous: every element has the same type (`[1, 4, -2]`). Heterogeneous: mixed types (`[1, 3.14, "hi"]`).' },
    { id: 'dsa-01-static', week: 1, front: 'Static vs dynamic data structures?', back: 'Static: fixed size, chosen up front (plain array). Dynamic: grows and shrinks at run time (linked list, `std::vector`).' },
    { id: 'dsa-01-vector-class', week: 1, front: 'Classify `std::vector<int>` (3 ways).', back: 'Linear, homogeneous, dynamic.' },
    { id: 'dsa-01-good-algo', week: 1, front: 'What makes a **good** algorithm?', back: 'Clear, precise, deterministic (same input → same result), correct for every valid input, and efficient.' },
    { id: 'dsa-01-good-ds', week: 1, front: 'What makes a **good** data structure?', back: 'Efficient, robust (bad input gives an error, not a crash), correct, adaptable and reusable (in C++: a template).' },
    { id: 'dsa-01-time-space', week: 1, core: true, front: 'Time complexity vs space complexity?', back: 'Time: how the number of steps grows with the input size N. Space: how the memory used grows with N.' },
    { id: 'dsa-01-bounds', week: 1, front: 'What do **O**, **Ω** and **Θ** mean?', back: 'O = upper bound (grows no faster), Ω = lower bound (at least), Θ = both (tight). They are bounds, not "worst/best/average case".' },
    { id: 'dsa-01-fib-rec', week: 1, core: true, front: 'Why is recursive Fibonacci so slow? Its order of growth?', back: 'It recomputes the same values again and again: fib(n) calls fib(n−1) and fib(n−2), which overlap. About **O(φᴺ) ≈ 1.6ᴺ**, exponential.' },
    { id: 'dsa-01-fib-calls', week: 1, front: 'How many calls does recursive `fib(n)` make (with fib(0)=0, fib(1)=1)?', back: '**2·fib(n+1) − 1**. For n = 30 that is 2,692,537 calls.' },
    { id: 'dsa-01-fib-iter', week: 1, front: 'Iterative Fibonacci: time and memory?', back: 'O(N) time (one loop), O(1) memory (two variables).' },
    { id: 'dsa-01-vector-list', week: 1, front: 'Why is filling a `std::vector` much faster than a `std::list`?', back: 'The vector stores values next to each other and allocates rarely; the list allocates one node per element and follows pointers (poor cache use).' },
    { id: 'dsa-01-edges', week: 1, front: 'Which edge cases should every test try?', back: 'Empty input, one element, already sorted, reversed, all equal.' },
    { id: 'dsa-01-seconds', week: 1, front: 'Why compare algorithms by growth, not seconds?', back: 'Seconds depend on the machine, compiler and load. The order of growth says how the cost scales with N on any machine.' },
    { id: 'dsa-01-mistake-test', week: 1, front: 'Mistake: "my test passed, so the code is correct."', back: 'One test checks one input. Correctness means every valid input, so test the edge cases too, or prove it.' },
    { id: 'dsa-01-mistake-goal', week: 1, front: 'Is "make dinner" an algorithm?', back: 'No. It is a goal, with no precise, unambiguous steps.' },

    // ---------- Week 2: linked list ----------
    { id: 'dsa-02-ll', week: 2, core: true, front: 'What is a **linked list**?', back: 'A linear data structure of **nodes** that are not stored next to each other; each node holds `data` and a `next` pointer to the following node.' },
    { id: 'dsa-02-head-tail', week: 2, front: 'Head and tail of a singly linked list?', back: 'Head: the first node (the list\'s entry point). Tail: the last node, whose `next` is `nullptr`.' },
    { id: 'dsa-02-array-access', week: 2, front: 'Why is `a[i]` O(1) in an array?', back: 'The array is contiguous, so element i is at address `start + i × size`: one calculation, no walking.' },
    { id: 'dsa-02-get-i', week: 2, core: true, front: 'Big-O: read element i, array vs singly linked list?', back: 'Array **O(1)**. Linked list **O(N)**: walk from the head i times.' },
    { id: 'dsa-02-front', week: 2, core: true, front: 'Big-O: insert/remove at the **front**, array vs linked list?', back: 'Array O(N) (shift everything). Linked list **O(1)** (relink the head).' },
    { id: 'dsa-02-back', week: 2, front: 'Big-O: insert/remove at the **back** of a singly list with no tail pointer?', back: 'O(N): you must walk to the last (or second-to-last) node.' },
    { id: 'dsa-02-after-p', week: 2, front: 'Big-O: insert after a node you already hold?', back: 'Linked list **O(1)** (two pointer changes). Array O(N) (shift).' },
    { id: 'dsa-02-insert-order', week: 2, core: true, front: 'Insert node X after P: which two lines, in which order?', back: '`X->next = P->next;` **then** `P->next = X;`. Swapped, X points at itself and the rest of the list is lost.', code: 'X->next = P->next;\nP->next = X;' },
    { id: 'dsa-02-remove-front', week: 2, front: 'Remove the front node safely: the steps?', back: '`temp = head;` `head = head->next;` `delete temp;`. Move head **before** deleting, and keep a temp so nothing leaks.' },
    { id: 'dsa-02-remove-back', week: 2, front: 'Remove the back node of a singly list: how?', back: 'Handle empty and one-node lists first. Otherwise walk while `current->next->next != nullptr`, delete `current->next`, set `current->next = nullptr`.' },
    { id: 'dsa-02-reverse', week: 2, front: 'Reverse a singly linked list in place: the loop?', back: 'Save `next = cur->next`, flip `cur->next = prev`, step `prev = cur; cur = next`. At the end `head = prev`. O(N) time, O(1) memory.' },
    { id: 'dsa-02-doubly', week: 2, front: 'What does a **doubly** linked list add, and what does it buy?', back: 'A `prev` pointer in every node. With a tail pointer you get O(1) insert/remove at both ends, and you can walk backwards. Costs one more pointer per node.' },
    { id: 'dsa-02-circular', week: 2, front: 'What is a **circular** linked list? Traversal trap?', back: 'The last node points back to the first (no `nullptr`). Stop when you are back at the start, or the loop never ends.' },
    { id: 'dsa-02-xor', week: 2, front: 'What is an XOR linked list?', back: 'A doubly linked list that stores one field `prev ⊕ next` instead of two pointers, saving memory at the cost of trickier code.' },
    { id: 'dsa-02-memory', week: 2, front: 'Memory per `int` element: array vs singly linked list (64-bit)?', back: 'Array 4 bytes. List node about 16 bytes (4 data + 8 pointer, padded to 16).' },
    { id: 'dsa-02-loop-get', week: 2, front: 'Why is `for (i…) list.get(i)` O(N²)?', back: 'Each `get(i)` walks from the head, costing i steps; summed over all i that is ~N²/2. Walk once with a pointer instead: O(N).' },
    { id: 'dsa-02-mistake-head', week: 2, front: 'Mistake: updating `head` before linking the new node.', back: 'The old list is no longer reachable: you **lose the whole list**. Link the new node to the old head first.' },
    { id: 'dsa-02-mistake-freed', week: 2, front: 'Mistake: deleting the front node, then reading `head->next`.', back: 'That reads **freed memory** (undefined behaviour). Move head first, then delete the saved temp.' },
    { id: 'dsa-02-copy', week: 2, front: 'Why is copying disabled (`= delete`) in the lesson\'s list?', back: 'A default copy would copy only the head pointer, so two lists share nodes and both delete them: a double free. The Rule of Five fixes that properly.' },
    { id: 'dsa-02-search', week: 2, front: 'Search for a value in a linked list: cost?', back: 'O(N): walk from the head comparing each node; no binary search, because there is no O(1) jump to the middle.' },
    { id: 'dsa-02-when', week: 2, front: 'When pick a linked list over an array?', back: 'Many inserts/removes at the front or next to nodes you hold, and no need for index access. Otherwise an array/vector is usually faster.' },

    // ---------- Week 3: stacks and queues ----------
    { id: 'dsa-03-stack', week: 3, core: true, front: 'What is a **stack**?', back: 'LIFO (last in, first out). You work only at the **top**: `push`, `pop`, `peek`.' },
    { id: 'dsa-03-queue', week: 3, core: true, front: 'What is a **queue**?', back: 'FIFO (first in, first out). `enqueue` at the tail (back), `dequeue` at the head (front).' },
    { id: 'dsa-03-underflow', week: 3, front: 'Underflow vs overflow?', back: 'Underflow: pop/peek/dequeue on an **empty** structure. Overflow: adding to a **full** fixed-size one.' },
    { id: 'dsa-03-linked-stack', week: 3, front: 'Linked stack: where is the top, and the cost?', back: 'Top = head. push = add to front, pop = remove from front. All **O(1)**.' },
    { id: 'dsa-03-pop-order', week: 3, core: true, front: 'Linked stack `pop`: the safe order of steps?', back: '`old = top` → **copy** `old->data` → `top = old->next` → `delete old` → return the copy **by value**.' },
    { id: 'dsa-03-pop-ref', week: 3, front: 'Mistake: `pop` returning a reference.', back: 'The reference points into the node that was just deleted: a dangling reference. Return by value.' },
    { id: 'dsa-03-resize', week: 3, core: true, front: 'Resizing array stack: when does it grow and shrink?', back: 'Full → double the capacity. After a pop, if size == capacity/4 → halve it. Push/pop are **O(1) amortized**.' },
    { id: 'dsa-03-thrash', week: 3, front: 'Why shrink at ¼ full and not ½?', back: 'At ½, pushing and popping at the boundary would double and halve every time (**thrashing**, O(N) each). At ¼ there is room both ways.' },
    { id: 'dsa-03-amortized', week: 3, front: 'What does **amortized O(1)** mean?', back: 'An occasional O(N) step (copying on resize) spread over the many cheap steps before it averages to O(1) per operation.' },
    { id: 'dsa-03-linked-queue', week: 3, front: 'Linked queue: which end is which, and why?', back: 'Dequeue at the head, enqueue at the tail (keep a tail pointer). Removing at the tail of a singly list would be O(N).' },
    { id: 'dsa-03-tail-null', week: 3, front: 'Linked queue: what must happen when dequeue removes the last node?', back: '`if (!head) tail = nullptr;` Otherwise the next enqueue writes through a **dangling tail**.' },
    { id: 'dsa-03-circ', week: 3, core: true, front: 'Circular buffer queue: the two formulas?', back: 'Enqueue at `rear = (front + count) % capacity`. Dequeue moves `front = (front + 1) % capacity`. Both O(1).' },
    { id: 'dsa-03-array-queue', week: 3, front: 'Array queue that shifts on dequeue: cost?', back: 'Dequeue is O(N) (every element moves left). A circular buffer makes it O(1).' },
    { id: 'dsa-03-two-stacks', week: 3, front: 'Queue from two stacks: how?', back: 'Enqueue = push onto `in`. Dequeue: if `out` is empty, pop everything from `in` onto `out` (this reverses the order), then pop `out`. O(1) amortized.' },
    { id: 'dsa-03-stack-uses', week: 3, front: 'Typical uses of a stack?', back: 'The call stack, undo / back button, depth-first search and backtracking, bracket matching, evaluating expressions.' },
    { id: 'dsa-03-queue-uses', week: 3, front: 'Typical uses of a queue?', back: 'Printer and job queues, breadth-first search, buffers (keyboard, network), scheduling.' },
    { id: 'dsa-03-pq', week: 3, front: 'What is a **priority queue**?', back: 'The element with the highest priority leaves first, not the oldest. Built with a binary heap (Week 9).' },
    { id: 'dsa-03-deque', week: 3, front: 'What is a **deque**?', back: 'Double-ended queue: add and remove at both ends. A doubly linked list (or circular array) makes all four O(1).' },
    { id: 'dsa-03-hanoi', week: 3, front: 'Towers of Hanoi with n disks: how many moves?', back: '**2ⁿ − 1**. The pegs behave like stacks.' },
    { id: 'dsa-03-brackets', week: 3, front: 'How does a stack check brackets like `([]{})`?', back: 'Push every opener. On a closer, the top must be its matching opener (pop it); else unbalanced. At the end the stack must be empty.' },
    { id: 'dsa-03-mistake-shrink', week: 3, front: 'Mistake: a circular buffer without `%`.', back: 'The rear index runs off the end of the array instead of wrapping to slot 0.' },

    // ---------- Week 4: analysis, search, bubble sort ----------
    { id: 'dsa-04-cost', week: 4, front: 'What do we count as the **cost** of an algorithm?', back: 'The number of basic operations (compares, array accesses) as a function of the input size N.' },
    { id: 'dsa-04-order', week: 4, core: true, front: 'How do you get the order of growth of 3N² + 5N + 7?', back: 'Keep the biggest term, drop constants: **N²**.' },
    { id: 'dsa-04-tilde', week: 4, front: 'What does **~f(N)** (tilde) keep that O does not?', back: 'The constant of the leading term: bubble sort does **~N²/2** compares, while O only says O(N²).' },
    { id: 'dsa-04-cases', week: 4, front: 'Best, worst and average case?', back: 'Best: luckiest input. Worst: unluckiest (a guarantee). Average: expected cost on random input.' },
    { id: 'dsa-04-bounds-cases', week: 4, front: 'Mistake: "O means worst case, Ω best case".', back: 'O, Ω, Θ are bounds on a function. You can give an O bound for the best case and a Θ for the worst case.' },
    { id: 'dsa-04-doubling', week: 4, core: true, front: 'The **doubling hypothesis**?', back: 'Time the program for N and 2N. If T(2N)/T(N) ≈ 2ᵇ, the time grows like **Nᵇ**: ratio 2 → N, 4 → N², 8 → N³.' },
    { id: 'dsa-04-growth-list', week: 4, front: 'Common orders of growth, slowest-growing first?', back: '1 < log N < N < N log N < N² < N³ < 2ᴺ.' },
    { id: 'dsa-04-growth-1000', week: 4, front: 'For N = 1000, about how big are log N, N log N, N²?', back: 'log₂ N ≈ 10, N log N ≈ 10,000, N² = 1,000,000.' },
    { id: 'dsa-04-loops', week: 4, core: true, front: 'Spot the order from loops?', back: 'One loop over N → N. A loop that halves → log N. Two nested loops over N → N². A halving loop inside a loop over N → N log N.' },
    { id: 'dsa-04-linear', week: 4, front: 'Linear search: best, worst, needs sorted?', back: 'Best O(1) (first element), worst O(N) (last or missing). Works on any array, sorted or not.' },
    { id: 'dsa-04-binary', week: 4, core: true, front: 'Binary search: the loop?', back: '`lo = 0, hi = n-1`; while `lo <= hi`: `mid = lo + (hi-lo)/2`; target smaller → `hi = mid-1`; bigger → `lo = mid+1`; equal → found. `lo > hi` → not found.' },
    { id: 'dsa-04-binary-cost', week: 4, front: 'Binary search: worst-case compares? Requirement?', back: 'At most **⌊log₂ N⌋ + 1** (about 20 for a million). The array must be **sorted**.' },
    { id: 'dsa-04-mid-overflow', week: 4, front: 'Why `mid = lo + (hi - lo) / 2` and not `(lo + hi) / 2`?', back: '`lo + hi` can overflow `int` on huge arrays; the difference cannot.' },
    { id: 'dsa-04-lo-lt-hi', week: 4, front: 'Mistake: `while (lo < hi)` in binary search.', back: 'A one-element range (lo == hi) is never checked, so a value that is there can be missed.' },
    { id: 'dsa-04-mid-pm', week: 4, front: 'Mistake: `hi = mid` or `lo = mid` in binary search.', back: 'The range may stop shrinking, so the loop can run forever. Use `mid - 1` and `mid + 1`.' },
    { id: 'dsa-04-bubble', week: 4, front: 'Bubble sort: what happens in one pass?', back: 'Compare each pair of neighbours and swap if out of order. After pass k, the **k largest** values are in their final places at the end.' },
    { id: 'dsa-04-bubble-flag', week: 4, front: 'Bubble sort with the "swapped" flag: best and worst?', back: 'Best **O(N)** (sorted input: one pass, no swaps, stop). Worst ~N²/2 compares, O(N²). Stable, in place.' },
    { id: 'dsa-04-bubble-end', week: 4, front: 'Why does bubble sort\'s inner loop stop at `j < end`?', back: 'The tail after `end` is already final; looping to n−1 every pass is correct but wastes compares.' },
    { id: 'dsa-04-amortized', week: 4, front: 'Average case vs amortized?', back: 'Average: expected cost of one operation over random inputs. Amortized: guaranteed average over a **sequence** of operations, whatever the input.' },
    { id: 'dsa-04-exp', week: 4, front: 'Example of an exponential (2ᴺ) algorithm?', back: 'Trying every subset of N items, or naive recursive Fibonacci (~1.6ᴺ).' },

    // ---------- Week 5: elementary sorts ----------
    { id: 'dsa-05-inversion', week: 5, front: 'What is an **inversion**?', back: 'A pair i < j with a[i] > a[j]. Sorted array: 0. Reversed: N(N−1)/2.' },
    { id: 'dsa-05-stable', week: 5, core: true, front: 'What is a **stable** sort?', back: 'Equal keys keep their input order. Sort by name, then stably by city: names stay sorted within each city.' },
    { id: 'dsa-05-adaptive', week: 5, front: 'Adaptive and in place: meanings?', back: 'Adaptive: faster on nearly sorted input. In place: only O(1) extra memory.' },
    { id: 'dsa-05-selection', week: 5, core: true, front: 'Selection sort: the idea?', back: 'For each i, find the minimum of a[i..n−1] and swap it into a[i]. After step i, a[0..i] is **final**.' },
    { id: 'dsa-05-selection-cost', week: 5, front: 'Selection sort: compares, swaps, stable, adaptive?', back: '~N²/2 compares always (even on sorted input), **≤ N − 1 swaps**. Not stable, not adaptive.' },
    { id: 'dsa-05-selection-when', week: 5, front: 'When is selection sort a good choice?', back: 'When swaps (writes) are expensive: it does at most N − 1 of them.' },
    { id: 'dsa-05-insertion', week: 5, core: true, front: 'Insertion sort: the idea?', back: 'For each i, swap a[i] left while it is smaller than its left neighbour. a[0..i] is sorted **so far**, not final.' },
    { id: 'dsa-05-insertion-cost', week: 5, core: true, front: 'Insertion sort: best, average, worst? Stable?', back: 'Best **N − 1** compares (sorted), average ~N²/4, worst ~N²/2 (reversed). Swaps = inversions. Stable and adaptive.' },
    { id: 'dsa-05-insertion-when', week: 5, front: 'When is insertion sort the best choice?', back: 'Small arrays, and arrays that are already nearly sorted (few inversions).' },
    { id: 'dsa-05-insertion-le', week: 5, front: 'Mistake: `a[j] <= a[j-1]` in insertion sort.', back: 'Equal keys jump over each other, so the sort is **no longer stable**. Use strict `<`.' },
    { id: 'dsa-05-insertion-bound', week: 5, front: 'Mistake: `j >= 0` in insertion sort\'s loop.', back: 'It reads `a[-1]`. The bound is `j > 0` (and `j >= h` in Shell sort).' },
    { id: 'dsa-05-hsorted', week: 5, front: 'What does **h-sorted** mean?', back: 'Every a[i] ≤ a[i + h]: the array is h interleaved sorted subsequences.' },
    { id: 'dsa-05-shell', week: 5, core: true, front: 'Shell sort: the idea?', back: 'Insertion sort with a gap h, for shrinking h (3h+1: …, 13, 4, 1). Big gaps move values far in one swap; the final h = 1 pass is a cheap insertion sort.' },
    { id: 'dsa-05-shell-gaps', week: 5, front: 'Shell sort 3h+1: how is the first h chosen?', back: '`h = 1; while (h < n/3) h = 3*h + 1;` then after each pass `h /= 3` until h = 0. Gaps 1, 4, 13, 40, 121, 364…' },
    { id: 'dsa-05-shell-cost', week: 5, front: 'Shell sort (3h+1): worst case, stable?', back: 'O(N^1.5) worst case, in place, **not stable**.' },
    { id: 'dsa-05-shell-last', week: 5, front: 'Mistake: Shell sort that ends with h > 1.', back: 'The array is then only h-sorted, not sorted. The last pass must be h = 1.' },
    { id: 'dsa-05-selection-adaptive', week: 5, front: 'Mistake: "selection sort is fast on sorted input".', back: 'It still scans for the minimum every time: ~N²/2 compares.' },
    { id: 'dsa-05-insertion-n2', week: 5, front: 'Mistake: "insertion sort is always N²".', back: 'On sorted input it does N − 1 compares and no swaps: linear.' },
    { id: 'dsa-05-only-compare', week: 5, front: 'What is an **elementary** sort?', back: 'One that only uses compares (`<`) and swaps, e.g. selection, insertion, bubble, Shell. Cost = compares + swaps.' },
    { id: 'dsa-05-bubble-vs-ins', week: 5, front: 'Bubble vs insertion sort: same swaps?', back: 'Yes, both do exactly one swap per inversion, but insertion sort usually needs fewer compares.' },

    // ---------- Week 6: merge sort ----------
    { id: 'dsa-06-dc', week: 6, front: 'What is **divide and conquer**?', back: 'Split the problem into parts, solve each part recursively, combine the answers.' },
    { id: 'dsa-06-merge', week: 6, core: true, front: '`merge(lo, mid, hi)`: how does it work?', back: 'Copy a[lo..hi] to aux. i = lo, j = mid+1. For each k: left used up → take right; right used up → take left; `aux[j] < aux[i]` → take right; else (incl. equal) → take left.' },
    { id: 'dsa-06-merge-cost', week: 6, front: 'Merging two sorted halves of total size N: compares?', back: 'At most **N − 1**, at least N/2 (when one half runs out early).' },
    { id: 'dsa-06-topdown', week: 6, core: true, front: 'Top-down merge sort: the recursion?', back: '`if (hi <= lo) return; mid = lo + (hi-lo)/2; sort(lo, mid); sort(mid+1, hi); merge(lo, mid, hi);`' },
    { id: 'dsa-06-bottomup', week: 6, front: 'Bottom-up merge sort?', back: 'No recursion: merge runs of 1, then 2, 4, 8… `for (len = 1; len < n; len *= 2) for (lo = 0; lo < n - len; lo += 2*len) merge(lo, lo+len-1, min(lo+2*len-1, n-1));`' },
    { id: 'dsa-06-cost', week: 6, core: true, front: 'Merge sort: compares, extra memory, stable, adaptive?', back: '½N log N to N log N compares in every case, **N extra memory** (aux), **stable**, not adaptive.' },
    { id: 'dsa-06-why-nlogn', week: 6, front: 'Why N log N?', back: 'log₂ N levels of halving, and each level merges N elements in total.' },
    { id: 'dsa-06-lower', week: 6, core: true, front: 'The lower bound for compare-based sorting?', back: 'Any sort that only compares keys needs ≥ log₂(N!) ~ **N log N** compares in the worst case (decision-tree argument). Merge sort is optimal in compares.' },
    { id: 'dsa-06-tree', week: 6, front: 'Where does log₂(N!) come from?', back: 'A decision tree must have at least N! leaves (one per ordering); a binary tree of height h has ≤ 2ʰ leaves, so h ≥ log₂(N!).' },
    { id: 'dsa-06-stable-why', week: 6, front: 'What keeps merge sort stable?', back: 'On equal keys, take from the **left** half first (`aux[j] < aux[i]` is strict).' },
    { id: 'dsa-06-le', week: 6, front: 'Mistake: `aux[j] <= aux[i]` in merge.', back: 'Ties go right, so equal keys swap order: **no longer stable**.' },
    { id: 'dsa-06-base', week: 6, front: 'Mistake: `if (hi < lo) return;` in merge sort.', back: 'A one-element range is split again and again: infinite recursion. Use `hi <= lo`.' },
    { id: 'dsa-06-aux', week: 6, front: 'Mistake: allocating aux inside every recursive call.', back: 'N allocations make it slow. Allocate aux once and pass it down.' },
    { id: 'dsa-06-min', week: 6, front: 'Mistake: bottom-up merge with `hi = lo + 2*len - 1` (no min).', back: 'Runs off the end when N is not a power of 2. Use `min(lo + 2*len - 1, n - 1)`.' },
    { id: 'dsa-06-improve', week: 6, front: 'Two practical improvements to merge sort?', back: 'Use insertion sort for tiny subarrays (~10 elements), and skip the merge when `a[mid] <= a[mid+1]` (already in order).' },
    { id: 'dsa-06-inplace', week: 6, front: 'Is merge sort in place?', back: 'No: the standard version needs an aux array of N elements.' },
    { id: 'dsa-06-scale', week: 6, front: 'N = 1,000,000: N log N vs N²?', back: 'About 20 million vs 10¹² operations. Seconds vs days.' },
    { id: 'dsa-06-used-up', week: 6, front: 'Why does merge check "left used up / right used up" first?', back: 'Without those checks it reads past the end of a half once that half is empty.' },
    { id: 'dsa-06-when', week: 6, front: 'When pick merge sort?', back: 'When you need a guaranteed N log N and stability (e.g. sorting objects), and N extra memory is fine. Also for linked lists and external (disk) sorting.' },
    { id: 'dsa-06-levels', week: 6, front: 'How many merge levels for N = 8? For N = 1024?', back: 'log₂ 8 = 3 levels; log₂ 1024 = 10 levels.' },

    // ---------- Week 7: quick sort ----------
    { id: 'dsa-07-pivot', week: 7, front: 'What is the **pivot** in the lesson\'s quick sort?', back: '`a[lo]`, after the whole array has been shuffled once at the start.' },
    { id: 'dsa-07-partition', week: 7, core: true, front: 'What does `partition(lo, hi)` guarantee?', back: 'It returns p with a[lo..p−1] ≤ a[p] ≤ a[p+1..hi]. **a[p] is in its final place.**' },
    { id: 'dsa-07-partition-code', week: 7, core: true, front: 'Partition: the scans?', back: '`i = lo+1, j = hi`. Loop: `while (i <= hi && a[i] < pivot) i++;` `while (pivot < a[j]) j--;` if `i >= j` break; swap a[i], a[j]; i++, j--. Then `swap(a[lo], a[j])`, return j.' },
    { id: 'dsa-07-equal', week: 7, front: 'Why do both scans **stop on keys equal** to the pivot?', back: 'It splits runs of equal keys evenly. With `<=` an all-equal array becomes quadratic.' },
    { id: 'dsa-07-quick', week: 7, front: 'Quick sort: the recursion?', back: 'Shuffle once. `sort(lo, hi)`: if `hi <= lo` return; `p = partition(lo, hi)`; `sort(lo, p-1)`; `sort(p+1, hi)`.' },
    { id: 'dsa-07-cost', week: 7, core: true, front: 'Quick sort: best, average, worst, memory, stable?', back: 'Best N log N, average **~1.39 N log N**, worst ~N²/2. Extra memory: log N for the recursion. **Not stable.** In place.' },
    { id: 'dsa-07-shuffle', week: 7, core: true, front: 'Why shuffle before quick sort?', back: 'Without it, sorted or reversed input makes every partition lopsided: ~N²/2 compares and an N-deep recursion. The shuffle makes the worst case astronomically unlikely.' },
    { id: 'dsa-07-vs-merge', week: 7, front: 'Merge sort vs quick sort: where is the work?', back: 'Merge sort works **after** the recursion (merge). Quick sort works **before** it (partition).' },
    { id: 'dsa-07-why-fast', week: 7, front: 'Why is quick sort often faster than merge sort in practice?', back: 'Fewer data moves and no aux array: it partitions in place, with tight inner loops that use the cache well.' },
    { id: 'dsa-07-3way', week: 7, core: true, front: '3-way partition (Dijkstra): the rule?', back: '`lt, i = lo+1, gt = hi`. a[i] < pivot → swap a[lt++], a[i++]. a[i] > pivot → swap a[i], a[gt--] (i stays). Equal → i++. Result: `< | = | >`.' },
    { id: 'dsa-07-3way-when', week: 7, front: 'When does 3-way quick sort shine?', back: 'With many duplicate keys: equal keys are finished in one pass. With few distinct keys it is linear.' },
    { id: 'dsa-07-select', week: 7, front: 'What is **quick select**?', back: 'Find the k-th smallest: partition, then continue only in the side that contains index k. Linear on average.' },
    { id: 'dsa-07-mistake-bound', week: 7, front: 'Mistake: no `i <= hi` bound in the left scan.', back: 'When the pivot is the largest value, the scan runs off the end of the array.' },
    { id: 'dsa-07-mistake-rec', week: 7, front: 'Mistake: recursing on `sort(lo, p)`.', back: 'The pivot is included again, possibly forever. Use `sort(lo, p-1)` and `sort(p+1, hi)`.' },
    { id: 'dsa-07-mistake-3way', week: 7, front: 'Mistake: `i++` after swapping with `gt` in 3-way partition.', back: 'The value that came back from `gt` is never checked. i stays put after that swap.' },
    { id: 'dsa-07-stable', week: 7, front: 'Why is quick sort not stable?', back: 'Partition swaps elements over long distances, carrying values past equal keys.' },
    { id: 'dsa-07-shuffle-every', week: 7, front: 'Mistake: shuffling inside every recursive call.', back: 'Wasted work: one shuffle of the whole array at the start is enough.' },
    { id: 'dsa-07-worst-input', week: 7, front: 'Which input is worst for unshuffled quick sort with pivot a[lo]?', back: 'Already sorted (or reversed) input: each partition removes only the pivot.' },
    { id: 'dsa-07-cutoff', week: 7, front: 'A common quick sort speed-up for small subarrays?', back: 'Switch to insertion sort below about 10 elements.' },
    { id: 'dsa-07-final', week: 7, front: 'After one partition, which element is guaranteed final?', back: 'Only the pivot. The two sides are not sorted yet, just on the correct side.' },

    // ---------- Week 8: counting and radix sort ----------
    { id: 'dsa-08-beat', week: 8, core: true, front: 'How can counting/radix sort beat N log N?', back: 'The N log N bound is for sorts that **compare** keys. These use keys as array indexes and never compare.' },
    { id: 'dsa-08-r-d', week: 8, front: 'What are R and d?', back: 'R: the number of possible key values (radix). d: the number of digits or characters per key.' },
    { id: 'dsa-08-counting', week: 8, core: true, front: 'Counting sort: the 4 steps?', back: '1. `count[key(x)]++`. 2. `count[k] += count[k-1]` (cumulative). 3. `for i = n-1 down to 0: aux[--count[key(a[i])]] = a[i]`. 4. Copy aux back.' },
    { id: 'dsa-08-cumulative', week: 8, front: 'After the cumulative step, what does count[k] mean?', back: 'How many keys are ≤ k. So key k\'s block is count[k−1] … count[k] − 1.' },
    { id: 'dsa-08-counting-cost', week: 8, core: true, front: 'Counting sort: time, memory, stable?', back: 'Time **N + R**, extra memory N + R, **stable**, no compares.' },
    { id: 'dsa-08-right-left', week: 8, front: 'Why does step 3 walk from **right to left** with `--count`?', back: 'So equal keys keep their order (stable). Left to right with `--count` reverses equal keys.' },
    { id: 'dsa-08-when-count', week: 8, front: 'When is counting sort a good choice?', back: 'Small integer keys, R not much bigger than N: grades, ages, digits.' },
    { id: 'dsa-08-huge-r', week: 8, front: 'Mistake: counting sort on all 32-bit ints.', back: 'R ≈ 4 billion: the count array alone is enormous. Use radix sort instead.' },
    { id: 'dsa-08-lsd', week: 8, core: true, front: 'LSD radix sort: how?', back: 'A **stable** counting sort on each digit, starting with the **last** (least significant) digit: `for (exp = 1; max/exp > 0; exp *= 10)` sort by `(x/exp) % 10`.' },
    { id: 'dsa-08-lsd-cost', week: 8, front: 'LSD radix sort: time, memory, stable?', back: 'Time **d·(N + R)**, extra memory N + R, stable.' },
    { id: 'dsa-08-why-stable', week: 8, front: 'Why must each radix pass be stable?', back: 'Each pass keeps the order left by the earlier passes for equal digits. An unstable pass undoes them.' },
    { id: 'dsa-08-msd', week: 8, front: 'LSD vs MSD radix sort?', back: 'LSD: last digit first, fixed-length keys. MSD: first digit first, recursing on each bucket; good for variable-length strings.' },
    { id: 'dsa-08-when-radix', week: 8, front: 'When is radix sort a good choice?', back: 'Fixed-width keys: integers, dates, licence plates, phone numbers.' },
    { id: 'dsa-08-first-digit', week: 8, front: 'Mistake: LSD logic but starting at the first digit.', back: 'The result is only sorted by the digit of the last pass.' },
    { id: 'dsa-08-range', week: 8, front: 'Mistake: a key outside 0..R−1 in counting sort.', back: 'It writes outside the count array (undefined behaviour).' },
    { id: 'dsa-08-negative', week: 8, front: 'What about negative numbers in radix sort?', back: 'They need special handling (e.g. offset all keys, or sort negatives separately); `% 10` of a negative is negative.' },
    { id: 'dsa-08-passes', week: 8, front: 'How many passes does LSD radix sort (base 10) make on keys up to 999?', back: 'Three: ones, tens, hundreds.' },
    { id: 'dsa-08-exp-overflow', week: 8, front: 'Mistake: `int exp` for keys near INT_MAX.', back: '`exp * 10` overflows. Use a wider type or stop by counting digits.' },
    { id: 'dsa-08-compare-table', week: 8, front: 'Which sorts are stable: insertion, selection, Shell, merge, quick, heap, counting, radix?', back: 'Stable: insertion, bubble, merge, counting, LSD radix. Not stable: selection, Shell, quick, heap.' },
    { id: 'dsa-08-inplace-table', week: 8, front: 'Which sorts are in place (O(1) or log N extra)?', back: 'Selection, insertion, bubble, Shell, quick (log N stack), heap. Not in place: merge (N), counting and radix (N + R).' },

    // ---------- Week 9: trees and binary heap ----------
    { id: 'dsa-09-pq', week: 9, front: 'Priority queue operations?', back: '`insert`, `del_max` (or `del_min`), `max`, `size`, `empty`. The highest-priority element leaves first.' },
    { id: 'dsa-09-pq-impl', week: 9, core: true, front: 'Priority queue: insert / del_max / max costs for unsorted array, sorted array, binary heap?', back: 'Unsorted: 1 / N / N. Sorted: N / 1 / 1. **Heap: log N / log N / 1.**' },
    { id: 'dsa-09-tree', week: 9, front: 'Recursive definition of a **tree**?', back: 'Empty, or a root node with zero or more subtrees, joined to them by edges.' },
    { id: 'dsa-09-words', week: 9, front: 'Parent, child, sibling, leaf?', back: 'An edge joins a parent (above) and a child (below). Every node but the root has one parent. Children of one parent are siblings. A leaf has no children.' },
    { id: 'dsa-09-depth-height', week: 9, core: true, front: 'Depth vs height?', back: 'Depth of a node: edges up to the root (root = 0). Height of a tree: edges on the longest root-to-leaf path.' },
    { id: 'dsa-09-binary', week: 9, front: 'What is a binary tree?', back: 'Every node has at most two children, called left and right.' },
    { id: 'dsa-09-complete', week: 9, core: true, front: 'What is a **complete** binary tree? Its height?', back: 'Every level is full except possibly the last, which fills **from the left** with no gaps. Height = **⌊log₂ N⌋**.' },
    { id: 'dsa-09-full', week: 9, front: 'Complete vs full binary tree?', back: 'Full: every node has 0 or 2 children. Complete: levels filled left to right. They are different properties.' },
    { id: 'dsa-09-heap', week: 9, core: true, front: 'What is a **binary max-heap**?', back: 'A complete binary tree where every key is **≥ its children**. So the maximum is at the root.' },
    { id: 'dsa-09-index', week: 9, core: true, front: 'Heap in an array from index 1: parent and children of k?', back: 'Parent `k/2` (integer division). Children `2k` and `2k+1`. Root at 1, `pq[0]` unused. Leaves are positions after n/2.' },
    { id: 'dsa-09-index0', week: 9, front: 'Heap from index 0: parent and children of k?', back: 'Children `2k+1` and `2k+2`, parent `(k−1)/2`.' },
    { id: 'dsa-09-swim', week: 9, front: 'Heap insert (swim): how?', back: 'Put the key at `pq[++n]`. While `k > 1 && pq[k/2] < pq[k]`: swap with the parent, `k = k/2`. ≤ 1 + log N compares.' },
    { id: 'dsa-09-sink', week: 9, front: 'Heap del_max (sink): how?', back: 'Save `pq[1]`, swap `pq[1]` with `pq[n]`, `n--`. Sink from 1: pick the **larger** child j; stop if `pq[k] >= pq[j]`; else swap, `k = j`. ≤ 2 log N compares.' },
    { id: 'dsa-09-larger-child', week: 9, front: 'Mistake: sinking toward the smaller child.', back: 'The smaller child becomes the parent of the larger one, breaking heap order.' },
    { id: 'dsa-09-build', week: 9, front: 'Bottom-up heap construction: how and cost?', back: '`for k = n/2 down to 1: sink(k)`. **O(N)**, fewer than 2N compares. (Inserting one at a time is up to N log N.)' },
    { id: 'dsa-09-heapsort', week: 9, core: true, front: 'Heap sort: steps and properties?', back: 'Build a max-heap, then `while n > 1: swap(pq[1], pq[n--]); sink(1)`. **N log N** worst case, **O(1)** extra memory, **not stable**, not adaptive.' },
    { id: 'dsa-09-not-sorted', week: 9, front: 'Mistake: "a heap is a sorted array".', back: 'Only parent ≥ children. Siblings have no order, and keys in different branches are not compared.' },
    { id: 'dsa-09-empty', week: 9, front: 'What should `del_max` do on an empty heap?', back: 'Refuse: the lesson\'s C++ throws. Without the check it reads garbage.' },
    { id: 'dsa-09-minheap', week: 9, front: 'How do you make a min-heap from max-heap code?', back: 'Flip the comparison (the lesson\'s `BinaryHeap` takes a `Less` parameter): every key ≤ its children, minimum at the root.' },
    { id: 'dsa-09-heapsort-vs', week: 9, front: 'Heap sort vs merge sort vs quick sort?', back: 'Heap sort: N log N guaranteed and in place, but not stable and poor cache use. Merge: stable, N extra. Quick: fastest on average, not guaranteed.' },
    { id: 'dsa-09-subtree', week: 9, front: 'What is a subtree?', back: 'A node together with everything below it.' },

    // ---------- Week 10: binary search trees ----------
    { id: 'dsa-10-st', week: 10, front: 'What is a **symbol table**?', back: 'Key-value pairs with lookup by key (a map / dictionary). Each key appears at most once.' },
    { id: 'dsa-10-bst', week: 10, core: true, front: 'What is a **binary search tree**?', back: 'A binary tree in **symmetric order**: for every node, all keys in its left subtree are smaller and all keys in its right subtree are larger.' },
    { id: 'dsa-10-check', week: 10, front: 'Mistake: checking BST order only against a node\'s children.', back: 'Every key in the whole left subtree must be smaller (and the whole right subtree larger), not only the direct children.' },
    { id: 'dsa-10-get', week: 10, front: 'BST `get(key)`: how?', back: 'Start at the root. Smaller → go left; larger → go right; equal → found. Reaching a null link → not found.' },
    { id: 'dsa-10-put', week: 10, core: true, front: 'BST `put(key, value)`: how?', back: 'Follow the get path. Equal key → replace the value. Null link → hang a new node there. Then add 1 to the sizes on the path.' },
    { id: 'dsa-10-minmax', week: 10, front: 'BST min and max?', back: 'Min: go left until there is no left child. Max: go right.' },
    { id: 'dsa-10-size', week: 10, front: 'What is the **size** of a node?', back: 'The number of nodes in its subtree, itself included (a leaf has size 1). Stored in every node and updated on put/delete.' },
    { id: 'dsa-10-rank', week: 10, core: true, front: 'BST `rank(key)`: how?', back: 'Rank = how many keys are smaller. Going right at x adds `1 + size(x.left)`; going left adds 0; at the key add `size(key.left)`.' },
    { id: 'dsa-10-delmin', week: 10, front: 'BST `delete_min`?', back: 'Go left to the minimum and replace it by its **right child** (maybe null). Subtract 1 from the sizes on the path.' },
    { id: 'dsa-10-hibbard', week: 10, core: true, front: 'Hibbard deletion of node t: the three cases?', back: '0 children → its link becomes null. 1 child → the child takes its place. 2 children → x = min(t.right); x.right = delete_min(t.right); x.left = t.left; x takes t\'s place.' },
    { id: 'dsa-10-successor', week: 10, front: 'Successor of a node with a right subtree?', back: 'The **minimum** of its right subtree (leftmost node there), not simply the right child.' },
    { id: 'dsa-10-traversals', week: 10, core: true, front: 'Inorder, preorder, postorder?', back: 'Inorder: left, node, right → **sorted** keys. Preorder: node, left, right → copy/serialize. Postorder: left, right, node → free a tree. All depth-first, O(N).' },
    { id: 'dsa-10-cost', week: 10, core: true, front: 'BST operations: cost with random vs sorted insert order?', back: 'All follow one path: O(height). Random order: ~**1.39 log₂ N**. Sorted order: the tree is a path, **N**.' },
    { id: 'dsa-10-build', week: 10, front: 'Cost to build a BST from N keys?', back: 'Random order ~1.39 N log₂ N compares; sorted order ~N²/2 (like quick sort without the shuffle).' },
    { id: 'dsa-10-null', week: 10, front: 'What is a **null link**, and why does it matter?', back: 'A child pointer to no node. A failed search ends there, and put hangs the new node there.' },
    { id: 'dsa-10-tombstone', week: 10, front: 'What is lazy deletion (a tombstone)?', back: 'Mark the node deleted (e.g. value = null) but leave it in the tree. Simple, but the tree fills with dead nodes.' },
    { id: 'dsa-10-sizes', week: 10, front: 'Mistake: forgetting to update sizes after put/delete.', back: 'rank and select give wrong answers. Every node on the path must recompute `1 + size(left) + size(right)`.' },
    { id: 'dsa-10-empty', week: 10, front: 'min / max / delete_min on an empty BST?', back: 'There is nothing to return: the lesson\'s C++ throws.' },
    { id: 'dsa-10-hibbard-problem', week: 10, front: 'What is the drawback of Hibbard deletion?', back: 'After many random deletes the tree becomes unbalanced (height ~√N), because it always takes the successor from the right.' },
    { id: 'dsa-10-get-optional', week: 10, front: 'Why does the lesson\'s `get` return `std::optional`?', back: 'A missing key is a normal result, not an error: the optional is empty instead of a fake value.' },
    { id: 'dsa-10-vs-heap', week: 10, front: 'Heap vs BST: what does each make fast?', back: 'Heap: just the max (or min). BST: any key, plus ordered operations (min, max, rank, sorted traversal).' },
  ],

  drills: [
    {
      id: 'dsa-fib-calls', week: 1, title: 'Count the calls of recursive Fibonacci',
      make(r) {
        const n = int(r, 3, 12);
        let calls = 0;
        const fib = k => { calls++; return k < 2 ? k : fib(k - 1) + fib(k - 2); };
        fib(n);
        return typed(`How many calls does \`fib_recursive(${n})\` make in total (counting the first call)?`, calls,
          `calls(n) = 1 + calls(n−1) + calls(n−2), which comes to 2·fib(n+1) − 1 = ${calls}.`,
          { code: 'int fib(int n) {\n    if (n < 2) return n;\n    return fib(n - 1) + fib(n - 2);\n}', placeholder: 'A number' });
      },
    },
    {
      id: 'dsa-classify', week: 1, title: 'Classify a data structure',
      make(r) {
        const items = [
          ['a plain C++ array `int a[10]`', 'linear, homogeneous, static'],
          ['a `std::vector<int>`', 'linear, homogeneous, dynamic'],
          ['a linked list of `int`', 'linear, homogeneous, dynamic'],
          ['a family tree', 'nonlinear, homogeneous, dynamic'],
          ['a struct-like record `{1, 3.14, "hi"}` of fixed size', 'linear, heterogeneous, static'],
        ];
        const [what, right] = pick(r, items);
        const all = ['linear, homogeneous, static', 'linear, homogeneous, dynamic', 'nonlinear, homogeneous, dynamic', 'linear, heterogeneous, static', 'nonlinear, heterogeneous, static'];
        return choice(`How do you classify ${what}?`, right, shuffle(all.filter(o => o !== right), r).slice(0, 3), r, `${what}: ${right}.`);
      },
    },
    {
      id: 'dsa-ll-ops', week: 2, title: 'Linked list after a sequence of operations',
      make(r) {
        let s = LL.createList(distinct(r, int(r, 2, 4), 1, 20));
        const start = LL.toArray(s);
        const lines = [];
        for (let k = 0; k < 4; k++) {
          const cur = LL.toArray(s);
          const op = pick(r, ['insertFront', 'insertEnd', 'insertAt', 'deleteValue']);
          let args;
          if (op === 'deleteValue') { args = [pick(r, [...cur, 99])]; lines.push(`remove_value(${args[0]})`); }
          else if (op === 'insertAt') { args = [int(r, 0, cur.length), int(r, 21, 40)]; lines.push(`insert_at(${args[0]}, ${args[1]})`); }
          else { args = [int(r, 21, 40)]; lines.push(`${op === 'insertFront' ? 'add_to_front' : 'add_to_back'}(${args[0]})`); }
          s = LL.run(op, s, args).state;
        }
        const out = LL.toArray(s);
        return typed(`The list starts as ${start.join(' → ')}. What is it after these calls (head first)?`, out.length ? list(out) : 'empty',
          `Applying each call in turn gives ${out.join(' → ') || 'an empty list'}. remove_value of a missing value changes nothing; insert_at(i, x) puts x at index i.`,
          { code: lines.join('\n') });
      },
    },
    {
      id: 'dsa-stack-ops', week: 3, title: 'Stack or queue: what comes out?',
      make(r) {
        const kind = pick(r, ['stack', 'queue']);
        const [add, rem] = kind === 'stack' ? ['push', 'pop'] : ['enqueue', 'dequeue'];
        let s = SQ.create({ kind });
        const lines = [], out = [];
        let next = int(r, 1, 5), size = 0;
        for (let k = 0; k < 8; k++) {
          if (size > 0 && r() < 0.45) { out.push(SQ.toArray(s)[0]); s = SQ.run(rem, s).state; size--; lines.push(`${rem}()`); }
          else { s = SQ.run(add, s, [next]).state; lines.push(`${add}(${next})`); next += int(r, 1, 4); size++; }
        }
        if (!out.length) { out.push(SQ.toArray(s)[0]); s = SQ.run(rem, s).state; lines.push(`${rem}()`); }
        return typed(`Start with an empty ${kind}. Which values come out, in order?`, list(out),
          `${kind === 'stack' ? 'LIFO: each pop takes the newest value.' : 'FIFO: each dequeue takes the oldest value.'} Out: ${out.join(', ')}. Left (next out first): ${SQ.toArray(s).join(', ') || 'nothing'}.`,
          { code: lines.join('\n') });
      },
    },
    {
      id: 'dsa-circular', week: 3, title: 'Circular buffer: where does the next enqueue go?',
      make(r) {
        const cap = int(r, 5, 8), front = int(r, 0, cap - 1), count = int(r, 1, cap - 1);
        const before = SQ.create({ kind: 'circular', values: range(1, count).map(i => i * 10), capacity: cap, front });
        const after = SQ.run('enqueue', before, [99]).state;
        const slot = after.slots.findIndex((v, i) => v !== before.slots[i]);
        return typed(`A circular queue has capacity ${cap}, front = ${front}, count = ${count}. Which slot does the next enqueue write?`, slot,
          `rear = (front + count) % capacity = (${front} + ${count}) % ${cap} = ${slot}.`, { placeholder: 'A slot index' });
      },
    },
    {
      id: 'dsa-binary-mids', week: 4, title: 'Binary search: which indexes are checked?',
      make(r) {
        const a = distinct(r, int(r, 8, 15), 1, 60).sort((x, y) => x - y);
        const target = r() < 0.75 ? pick(r, a) : pick(r, range(1, 60).filter(v => !a.includes(v)));
        const res = sortRun('binarySearch', a, [target]);
        const mids = res.steps.filter(s => s.line === 2).map(s => s.roles.ptr.mid);
        return typed(`Binary search for ${target} in this sorted array (indexes from 0). List every mid index it checks, in order.`, list(mids),
          `mid = lo + (hi − lo) / 2 each time: ${mids.join(', ')}. ${res.message}`,
          { code: a.map((v, i) => `${i}:${v}`).join('  ') });
      },
    },
    {
      id: 'dsa-bigo-snippet', week: 4, title: 'Big-O of a code snippet',
      make(r) {
        const snippets = [
          ['for (int i = 0; i < n; i++)\n    sum += a[i];', 'O(N)', 'One loop over n elements.'],
          ['for (int i = 0; i < n; i++)\n    for (int j = 0; j < n; j++)\n        count++;', 'O(N²)', 'Two nested loops over n: n · n.'],
          ['for (int i = 0; i < n; i++)\n    for (int j = i + 1; j < n; j++)\n        if (a[i] == a[j]) dup++;', 'O(N²)', 'About n²/2 pairs: still quadratic.'],
          ['for (int i = n; i > 1; i /= 2)\n    steps++;', 'O(log N)', 'i halves each time: about log₂ n steps.'],
          ['for (int i = 0; i < n; i++)\n    for (int j = 1; j < n; j *= 2)\n        steps++;', 'O(N log N)', 'n times a doubling loop of log n steps.'],
          ['int x = a[n / 2];', 'O(1)', 'One array access, whatever n is.'],
          ['for (int i = 0; i < n; i++)\n  for (int j = 0; j < n; j++)\n    for (int k = 0; k < n; k++)\n      c[i][j] += a[i][k] * b[k][j];', 'O(N³)', 'Three nested loops over n.'],
          ['int f(int n) {\n    if (n < 2) return n;\n    return f(n - 1) + f(n - 2);\n}', 'O(2ᴺ)', 'Each call makes two more: exponential (about 1.6ᴺ).'],
          ['for (int i = 0; i < 100; i++)\n    sum += a[i];', 'O(1)', 'The loop runs 100 times whatever n is: constant.'],
          ['for (int i = 0; i < n; i++) sum += a[i];\nfor (int j = 0; j < n; j++) sum -= b[j];', 'O(N)', 'Two loops one after the other: n + n = 2n, still linear.'],
        ];
        const [code, right, why] = pick(r, snippets);
        return orderChoice('What is the order of growth of this code, as a function of n?', right, r, why, code);
      },
    },
    {
      id: 'dsa-count-loop', week: 4, title: 'Count exactly how often a loop body runs',
      make(r) {
        const n = int(r, 4, 12);
        const kind = pick(r, ['pairs', 'square', 'half']);
        let count = 0, code;
        if (kind === 'pairs') { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) count++; code = `for (int i = 0; i < ${n}; i++)\n    for (int j = i + 1; j < ${n}; j++)\n        count++;`; }
        else if (kind === 'square') { for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) count++; code = `for (int i = 0; i < ${n}; i++)\n    for (int j = 0; j < i; j++)\n        count++;`; }
        else { for (let i = n * 8; i > 1; i = Math.floor(i / 2)) count++; code = `for (int i = ${n * 8}; i > 1; i /= 2)\n    count++;`; }
        return typed('What is `count` at the end?', count,
          kind === 'half' ? `i halves each time until it reaches 1: ${count} steps (about log₂ ${n * 8}).` : `This is n(n − 1)/2 with n = ${n}: ${count}.`,
          { code, placeholder: 'A number' });
      },
    },
    {
      id: 'dsa-bubble-pass', week: 4, title: 'Bubble sort after k passes',
      make(r) {
        const a = distinct(r, int(r, 6, 8)), k = int(r, 1, 3);
        const res = sortRun('bubbleSort', a);
        const ends = res.steps.filter(s => s.line === 0 || s.line === 5);
        const out = (ends[k - 1] || res).state.a;
        return typed(`Bubble sort (with the swapped flag) on this array. What is the array after the ${ord(k)} pass?`, list(out),
          `Each pass carries the biggest remaining value to the end. After pass ${k}: ${out.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-elem-pass', week: 5, title: 'Selection or insertion sort after k steps',
      make(r) {
        const a = distinct(r, int(r, 6, 8)), k = int(r, 1, 4);
        const sel = r() < 0.5;
        const out = afterLine(sel ? 'selectionSort' : 'insertionSort', a, sel ? 4 : 2, k);
        return typed(`${sel ? 'Selection' : 'Insertion'} sort on this array. What is the array after the ${ord(k)} pass of the outer loop (i = ${sel ? k - 1 : k})?`, list(out),
          sel ? `Each pass swaps the minimum of the rest into a[i]; a[0..${k - 1}] are final: ${out.join(' ')}.`
            : `Each pass slides a[i] left into the sorted part; a[0..${k}] are sorted so far, the rest untouched: ${out.join(' ')}.`,
          { code: list(a) });
      },
    },
    {
      id: 'dsa-shell-pass', week: 5, title: 'Shell sort: the array after the 4-sort',
      make(r) {
        const a = distinct(r, int(r, 8, 12));
        const out = afterLine('shellSort', a, 6, 1);
        return typed(`Shell sort (3h+1) on these ${a.length} values starts with h = 4. What is the array after the h = 4 pass?`, list(out),
          `h-sorting = insertion sort on elements 4 apart. Now every a[i] ≤ a[i+4]: ${out.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-stable-tags', week: 5, title: 'Stable or not? Watch the tagged keys',
      make(r) {
        const sorts = [['insertionSort', 'Insertion sort'], ['selectionSort', 'Selection sort'], ['bubbleSort', 'Bubble sort'], ['mergeSort', 'Merge sort']];
        const [op, name] = pick(r, sorts);
        const n = int(r, 5, 7);
        const keys = range(1, n).map(() => int(r, 1, 4));
        const seen = {};
        const a = keys.map(k => `${k}${'abcdefg'[seen[k] = (seen[k] ?? -1) + 1]}`);
        const out = sortRun(op, a).state.a;
        return typed(`${name} on these tagged keys (the number is the key, the letter shows the input order). What is the result?`, list(out),
          `${out.join(' ')}. ${op === 'selectionSort' ? 'Selection sort can carry a key past an equal one with a long swap (not stable).' : `${name} is stable, so equal keys keep a, b, c order.`}`,
          { code: list(a), placeholder: 'e.g. 1a 2a 2b' });
      },
    },
    {
      id: 'dsa-merge-step', week: 6, title: 'Merge sort after the k-th merge',
      make(r) {
        const a = distinct(r, 8), bu = r() < 0.5;
        if (bu) {
          const res = sortRun('mergeSortBU', a);
          const starts = res.steps.map((s, i) => (s.line === 0 ? i : -1)).filter(i => i >= 0);
          const p = int(r, 1, 2);
          const out = res.steps[starts[p] - 1].state.a;
          return typed(`Bottom-up merge sort on this array. What is the array after the pass with len = ${2 ** (p - 1)}?`, list(out),
            `That pass merges neighbouring runs of ${2 ** (p - 1)} into sorted runs of ${2 ** p}: ${out.join(' ')}.`, { code: list(a) });
        }
        const k = int(r, 1, 5);
        const out = afterLine('mergeSort', a, 5, k);
        return typed(`Top-down merge sort on this array. What is the array right after the ${ord(k)} merge?`, list(out),
          `Merges happen left first: (0,1), (2,3), (0..3), (4,5), (6,7)… After merge ${k}: ${out.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-merge-compares', week: 6, title: 'How many compares does one merge make?',
      make(r) {
        const both = distinct(r, 8);
        const left = both.slice(0, 4).sort((x, y) => x - y), right = both.slice(4).sort((x, y) => x - y);
        const res = sortRun('merge', [...left, ...right]);
        return typed('`merge` combines these two sorted halves. How many key compares does it make?', res.state.stats.compares,
          `Each compare places one element until a half runs out; the rest is copied without compares. Result ${res.state.a.join(' ')} after ${res.state.stats.compares} compares (always between 4 and 7 here).`,
          { code: `left:  ${list(left)}\nright: ${list(right)}`, placeholder: 'A number' });
      },
    },
    {
      id: 'dsa-partition', week: 7, title: 'The array after one partition',
      make(r) {
        const a = distinct(r, int(r, 7, 9));
        const res = sortRun('partition', a);
        const p = res.steps.at(-1).roles.found;
        return typed(`Partition this array around the pivot a[0] = ${a[0]} (the lesson's scans). What is the array afterwards?`, list(res.state.a),
          `i scans right for a value ≥ ${a[0]}, j scans left for one ≤ ${a[0]}, swap, repeat until they cross, then swap the pivot into a[j]. Pivot lands at index ${p}: ${res.state.a.join(' ')}.`,
          { code: list(a) });
      },
    },
    {
      id: 'dsa-partition3', week: 7, title: '3-way partition result',
      make(r) {
        const a = range(1, int(r, 7, 9)).map(() => int(r, 1, 5));
        const res = sortRun('partition3', a);
        return typed(`3-way partition (Dijkstra) of this array around the pivot a[0] = ${a[0]}. What is the array afterwards?`, list(res.state.a),
          `< pivot goes left (swap with lt, both move), > pivot swaps with gt (i stays), equal moves i. ${res.message} Result: ${res.state.a.join(' ')}.`,
          { code: list(a) });
      },
    },
    {
      id: 'dsa-pick-sort', week: 7, title: 'Which sort fits?',
      make(r) {
        const cases = [
          ['Guaranteed N log N **and** stable; extra memory is fine.', 'Merge sort'],
          ['Fastest on average in practice, in place; stability not needed.', 'Quick sort'],
          ['Guaranteed N log N with O(1) extra memory.', 'Heap sort'],
          ['A small array that is already almost sorted.', 'Insertion sort'],
          ['Writes are very expensive; do as few swaps as possible.', 'Selection sort'],
          ['A million exam scores from 0 to 100.', 'Counting sort'],
          ['Many 9-digit student IDs (fixed width).', 'LSD radix sort'],
          ['Huge array with only three distinct key values.', '3-way quick sort'],
        ];
        const [want, right] = pick(r, cases);
        const wrong = shuffle(cases.map(c => c[1]).filter(o => o !== right), r).slice(0, 3);
        return choice(want, right, wrong, r, `${right}.`);
      },
    },
    {
      id: 'dsa-counting', week: 8, title: 'Counting sort: the cumulative counts',
      make(r) {
        const a = range(1, int(r, 7, 10)).map(() => int(r, 0, 5));
        const res = sortRun('countingSort', a);
        const cum = res.steps.find(s => s.line === 1).state.count;
        return typed(`Counting sort on these keys (0 to ${cum.length - 1}). What is the count array after the cumulative step (count[k] = how many keys ≤ k)?`, list(cum),
          `First count each key, then add from the left: ${cum.join(' ')}. Sorted result: ${res.state.a.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-radix', week: 8, title: 'LSD radix sort after k passes',
      make(r) {
        const a = range(1, int(r, 6, 8)).map(() => int(r, 100, 999)), k = int(r, 1, 2);
        const out = afterLine('radixSort', a, 1, k);
        return typed(`LSD radix sort (base 10) on these keys. What is the array after pass ${k} (the ${['ones', 'tens'][k - 1]} digit)?`, list(out),
          `Each pass is a stable sort by one digit, last digit first; ties keep the order from the pass before: ${out.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-heap-op', week: 9, title: 'Heap array after insert or del_max',
      make(r) {
        const h = heapOf(r, int(r, 6, 9));
        const ins = r() < 0.5;
        const v = ins ? pick(r, range(1, 99).filter(x => !h.pq.includes(x))) : null;
        const after = Tree.run(ins ? 'insert' : 'delMax', h, ins ? [v] : []).state;
        return typed(`This max-heap is stored from index 1. What is the array after ${ins ? `insert(${v})` : 'del_max()'}?`, list(heapArr(after)),
          ins ? `Put ${v} at the end, then swim: swap with the parent k/2 while it is smaller. Result: ${heapArr(after).join(' ')}.`
            : `Swap the root with the last key, remove it, then sink from the root toward the larger child. Result: ${heapArr(after).join(' ')}.`,
          { code: list(heapArr(h)) });
      },
    },
    {
      id: 'dsa-heap-build', week: 9, title: 'Bottom-up heap construction',
      make(r) {
        const a = distinct(r, int(r, 6, 9));
        const out = heapArr(Tree.run('buildHeap', Tree.create({ kind: 'heap', values: a })).state);
        return typed('Build a max-heap bottom-up (sink k = n/2 down to 1) from this array (index 1 first). What is the result?', list(out),
          `Sink positions ${Math.floor(a.length / 2)} down to 1, each toward its larger child: ${out.join(' ')}.`, { code: list(a) });
      },
    },
    {
      id: 'dsa-heap-index', week: 9, title: 'Heap index arithmetic',
      make(r) {
        const k = int(r, 2, 30), q = pick(r, ['parent', 'left', 'right']);
        const ans = { parent: Math.floor(k / 2), left: 2 * k, right: 2 * k + 1 }[q];
        return typed(`In a heap stored from index 1, what is the index of the ${q === 'parent' ? 'parent' : `${q} child`} of position ${k}?`, ans,
          q === 'parent' ? `k / 2 with integer division: ${k} / 2 = ${ans}.` : `${q === 'left' ? '2k' : '2k + 1'} = ${ans}.`, { placeholder: 'An index' });
      },
    },
    {
      id: 'dsa-bst-traversal', week: 10, title: 'BST preorder or postorder after puts',
      make(r) {
        const keys = distinct(r, int(r, 6, 9));
        const s = bstOf(keys);
        const q = pick(r, ['preorder', 'postorder']);
        const out = Tree.run(q, s).steps.at(-1).roles.out;
        return typed(`Insert these keys into an empty BST in this order. What is its ${q} traversal?`, list(out),
          `${q === 'preorder' ? 'Node, left, right' : 'Left, right, node'}: ${out.join(' ')}. (Inorder would just be the keys sorted.) Height ${Tree.height(s)}.`,
          { code: list(keys) });
      },
    },
    {
      id: 'dsa-bst-delete', week: 10, title: 'Hibbard deletion',
      make(r) {
        const keys = distinct(r, int(r, 7, 9));
        const s = bstOf(keys);
        const two = Object.values(s.nodes).filter(x => x.left !== null && x.right !== null).map(x => x.key);
        const del = two.length ? pick(r, two) : keys[0];
        const after = Tree.run('remove', s, [del]).state;
        return typed(`Build a BST by inserting these keys in order, then delete ${del} with Hibbard deletion. What is the preorder traversal afterwards?`, list(preorder(after)),
          `${two.length ? `${del} has two children, so its successor (the minimum of its right subtree) takes its place.` : `${del} has at most one child, so that child takes its place.`} Preorder: ${preorder(after).join(' ')}.`,
          { code: list(keys) });
      },
    },
    {
      id: 'dsa-bst-rank', week: 10, title: 'BST rank and height',
      make(r) {
        const keys = distinct(r, int(r, 6, 10));
        const s = bstOf(keys);
        if (r() < 0.5) {
          const k = pick(r, keys), rank = Tree.inorderKeys(s).indexOf(k);
          return typed(`Insert these keys into an empty BST. What is rank(${k})?`, rank,
            `rank = how many keys are smaller than ${k}: ${rank}.`, { code: list(keys), placeholder: 'A number' });
        }
        return typed('Insert these keys into an empty BST. What is its height (edges on the longest root-to-leaf path)?', Tree.height(s),
          `Draw it: the longest path has ${Tree.height(s)} edges. Preorder: ${preorder(s).join(' ')}.`, { code: list(keys), placeholder: 'A number' });
      },
    },
  ],

  questions: [
    // Week 1
    { week: 1, q: 'Which of these is an abstract data type rather than a data structure?', options: ['Stack', 'Singly linked list', 'Resizing array', 'Circular buffer'], answer: 0, why: 'A stack is defined by its operations (push, pop, peek); the others are ways to build things.' },
    { week: 1, q: 'Which property must every algorithm have?', options: ['It always ends', 'It uses recursion', 'It needs at least one input', 'It runs in O(N)'], answer: 0, why: 'An algorithm has zero or more inputs, at least one output, clear steps, and it terminates.' },
    { week: 1, q: 'A tree is…', options: ['nonlinear', 'linear', 'always static', 'always heterogeneous'], answer: 0, why: 'Trees branch (a hierarchy), so they are nonlinear.' },
    { week: 1, q: 'Iterative Fibonacci uses how much extra memory?', options: ['O(1)', 'O(N)', 'O(log N)', 'O(φᴺ)'], answer: 0, why: 'It only keeps the last two values.' },
    { week: 1, q: 'Same input, same output, every time. Which property is that?', options: ['Deterministic', 'Robust', 'Adaptive', 'Stable'], answer: 0, why: 'Deterministic: the result depends only on the input.' },
    // Week 2
    { week: 2, q: 'Without a tail pointer, removing the last node of a singly linked list costs…', options: ['O(N)', 'O(1)', 'O(log N)', 'O(N²)'], answer: 0, why: 'You must walk to the second-to-last node.' },
    { week: 2, q: 'To insert X after P, which line comes first?', options: ['X->next = P->next;', 'P->next = X;', 'delete P;', 'head = X;'], answer: 0, why: 'Link X to the rest first; otherwise the rest of the list is lost.' },
    { week: 2, q: 'In a circular singly linked list, the last node\'s next points to…', options: ['the first node', 'nullptr', 'itself', 'the previous node'], answer: 0, why: 'That is what makes it circular; there is no nullptr to stop at.' },
    { week: 2, q: 'Why can\'t you binary search a linked list efficiently?', options: ['There is no O(1) access to the middle', 'Nodes cannot be compared', 'It is never sorted', 'Pointers are too large'], answer: 0, why: 'Reaching the middle takes O(N) steps, so the halving gains nothing.' },
    { week: 2, q: 'What does a doubly linked list add to each node?', options: ['A prev pointer', 'An index', 'A second data field', 'A size counter'], answer: 0, why: 'prev lets you walk backwards and remove at the tail in O(1).' },
    { week: 2, q: 'Reversing a singly linked list in place takes…', options: ['O(N) time, O(1) extra memory', 'O(N²) time', 'O(N) extra memory', 'O(log N) time'], answer: 0, why: 'One walk, flipping each next pointer with three pointer variables.' },
    // Week 3
    { week: 3, q: 'Push 1, 2, 3, pop, push 4, pop. What is on top now?', options: ['2', '4', '3', '1'], answer: 0, why: 'Pops remove 3 then 4; the stack holds 1, 2 with 2 on top.' },
    { week: 3, q: 'A resizing array stack of capacity 16 holds 5 items; one pop leaves 4. What happens?', options: ['It halves to capacity 8', 'Nothing', 'It doubles to 32', 'It shrinks to 4'], answer: 0, why: 'Size is now capacity/4 = 4, so it halves.' },
    { week: 3, q: 'Which structure does breadth-first search use?', options: ['Queue', 'Stack', 'Heap', 'BST'], answer: 0, why: 'BFS visits nodes in the order they were discovered: FIFO.' },
    { week: 3, q: 'Towers of Hanoi with 5 disks needs how many moves?', options: ['31', '32', '25', '10'], answer: 0, why: '2⁵ − 1 = 31.' },
    // Week 4
    { week: 4, q: 'At most how many compares does binary search need for N = 1000?', options: ['10', '1000', '500', '100'], answer: 0, why: '⌊log₂ 1000⌋ + 1 = 9 + 1 = 10.' },
    { week: 4, q: 'T(N) = 1 s and T(2N) = 4 s. Likely order of growth?', options: ['N²', 'N', 'N log N', 'N³'], answer: 0, why: 'Ratio 4 = 2², so ~N².' },
    { week: 4, q: 'Bubble sort with the swapped flag on an already sorted array costs…', options: ['O(N)', 'O(N²)', 'O(log N)', 'O(1)'], answer: 0, why: 'One pass with no swaps, then it stops.' },
    { week: 4, q: 'Which loop is O(log N)?', options: ['for (i = n; i > 1; i /= 2)', 'for (i = 0; i < n; i += 2)', 'for (i = 0; i < n*n; i++)', 'for (i = 0; i < n; i++) for (j = 0; j < 5; j++)'], answer: 0, why: 'Halving each time gives about log₂ n iterations; the others are linear or quadratic.' },
    // Week 5
    { week: 5, q: 'How many inversions does the array 3 1 2 have?', options: ['2', '1', '3', '0'], answer: 0, why: '(3,1) and (3,2).' },
    { week: 5, q: 'Which elementary sort makes at most N − 1 swaps?', options: ['Selection sort', 'Insertion sort', 'Bubble sort', 'Shell sort'], answer: 0, why: 'One swap per outer step, whatever the input.' },
    { week: 5, q: 'Insertion sort on a reversed array of N elements does about…', options: ['N²/2 compares', 'N compares', 'N²/4 compares', 'N log N compares'], answer: 0, why: 'Reversed is the worst case: every pair is an inversion.' },
    { week: 5, q: 'For n = 20, what is the first gap of 3h+1 Shell sort?', options: ['13', '4', '40', '7'], answer: 0, why: 'h goes 1 → 4 → 13 while h < 20/3 = 6; 13 is not < 6, so start at 13.' },
    // Week 6
    { week: 6, q: 'Merging two sorted halves of 5 elements each makes at most how many compares?', options: ['9', '10', '5', '25'], answer: 0, why: 'At most N − 1 = 9.' },
    { week: 6, q: 'Merge sort\'s extra memory is…', options: ['N', '1', 'log N', 'N²'], answer: 0, why: 'The aux array has N slots.' },
    { week: 6, q: 'Why is log₂(N!) a lower bound for compare-based sorting?', options: ['A decision tree needs N! leaves, so its height is ≥ log₂(N!)', 'Every sort uses recursion', 'Merging costs N per level', 'Arrays have N! elements'], answer: 0, why: 'Each ordering must reach its own leaf.' },
    { week: 6, q: 'Merge sort on already sorted input does about…', options: ['½ N log N compares', 'N compares', 'N² compares', 'N log N swaps and 0 compares'], answer: 0, why: 'Each merge exhausts the left half early: about half the compares. (With the a[mid] ≤ a[mid+1] check it would be linear.)' },
    // Week 7
    { week: 7, q: 'Quick sort\'s extra memory (recursion stack) on average is…', options: ['log N', 'N', '1', 'N log N'], answer: 0, why: 'The recursion depth is about log N for balanced partitions.' },
    { week: 7, q: 'Which input makes 3-way quick sort linear?', options: ['Only a few distinct keys', 'Random distinct keys', 'Reversed distinct keys', 'Any input'], answer: 0, why: 'Equal keys are finished in a single partition.' },
    { week: 7, q: 'Partition 5 3 8 1 9 2 around 5 (lesson scans). Where does 5 end up?', options: ['Index 3', 'Index 2', 'Index 0', 'Index 5'], answer: 0, why: 'Three keys are smaller (3, 1, 2), so 5 lands at index 3.' },
    { week: 7, q: 'Quick select finds the k-th smallest in, on average…', options: ['linear time', 'N log N time', 'log N time', 'N² time'], answer: 0, why: 'Each partition throws away one side: N + N/2 + N/4 + … ≈ 2N.' },
    // Week 8
    { week: 8, q: 'Counting sort of N keys with R possible values costs…', options: ['N + R', 'N log N', 'N · R', 'R log N'], answer: 0, why: 'One pass to count, one over R to sum, one to place.' },
    { week: 8, q: 'LSD radix sort processes digits…', options: ['from the last (least significant) to the first', 'from the first to the last', 'in random order', 'only the first digit'], answer: 0, why: 'Last digit first; the stability of each pass keeps the earlier work.' },
    { week: 8, q: 'Keys 2a 1a 2b 1b sorted by counting sort give…', options: ['1a 1b 2a 2b', '1b 1a 2b 2a', '1a 1b 2b 2a', '1b 1a 2a 2b'], answer: 0, why: 'Counting sort is stable: equal keys keep their input order.' },
    { week: 8, q: 'Radix sort time for N keys of d digits in base R?', options: ['d · (N + R)', 'N log N', 'N + d', 'R^d'], answer: 0, why: 'd stable counting sorts, each N + R.' },
    // Week 9
    { week: 9, q: 'A complete binary tree with 20 nodes has height…', options: ['4', '5', '20', '3'], answer: 0, why: '⌊log₂ 20⌋ = 4.' },
    { week: 9, q: 'In a heap from index 1, the children of position 6 are…', options: ['12 and 13', '13 and 14', '3 and 4', '7 and 8'], answer: 0, why: '2k = 12 and 2k + 1 = 13.' },
    { week: 9, q: 'Building a heap bottom-up from N keys costs…', options: ['O(N)', 'O(N log N)', 'O(log N)', 'O(N²)'], answer: 0, why: 'Most nodes are near the bottom and sink only a little: fewer than 2N compares.' },
    { week: 9, q: 'Is heap sort stable?', options: ['No', 'Yes', 'Only on distinct keys', 'Only with a min-heap'], answer: 0, why: 'Swapping the root with the last element carries keys past equal ones.' },
    // Week 10
    { week: 10, q: 'Which traversal of a BST lists the keys in sorted order?', options: ['Inorder', 'Preorder', 'Postorder', 'Level order'], answer: 0, why: 'Left subtree (smaller), node, right subtree (larger).' },
    { week: 10, q: 'Keys inserted in sorted order 1, 2, …, N make a BST of height…', options: ['N − 1', 'log₂ N', '1', 'N / 2'], answer: 0, why: 'Each new key goes to the right of the last: a path.' },
    { week: 10, q: 'Hibbard deletion of a node with two children replaces it by…', options: ['the minimum of its right subtree', 'its right child', 'its left child', 'the maximum of the whole tree'], answer: 0, why: 'The successor keeps symmetric order.' },
    { week: 10, q: 'Which traversal would you use to free every node of a tree?', options: ['Postorder', 'Preorder', 'Inorder', 'Any; it does not matter'], answer: 0, why: 'Children are freed before their parent, so no pointer is used after delete.' },
  ],
};
