// The narrated Week 9 lesson: priority queues, trees, complete binary trees, the binary heap and heap sort.
// Same schema as dsa/08-radix-counting/lesson.js. The heap is drawn twice: as a tree and as the array pq under it.
import * as engine from '../../assets/tree-engine.js';

const heap = { kind: 'heap', values: [41, 35, 29, 12, 33, 8, 17, 5, 10] };
const afterInsert = { kind: 'heap', values: [41, 38, 29, 12, 35, 8, 17, 5, 10, 33] };  // heap after insert(38)
const unsorted = { kind: 'heap', values: [6, 2, 9, 4, 7, 1, 8, 3] };

export default {
  id: 'dsa-09-trees-heap',
  course: 'dsa',
  week: 9,
  title: 'Trees & Binary Heap',
  difficulty: 'Intermediate',
  minutes: 15,
  engine,
  sourceFile: 'BinaryHeap.h',
  objectives: [
    'Explain what a priority queue does, and why a plain queue (sorted or not) is too slow for it.',
    'Use tree words correctly: root, parent, child, sibling, leaf, depth, height, subtree.',
    'Say what makes a binary tree complete, and why its height is ⌊log₂ N⌋.',
    'Find the parent and children of any position in a heap stored in an array.',
    'Trace insert (swim) and delete the maximum (sink), and give their cost.',
    'Trace heap sort, and explain why the bottom-up build is O(N).',
  ],
  segments: [
    {
      id: 'priority', title: 'Serve the most urgent first', setup: heap,
      say: [
        "Hi, I'm Jenny. Today we leave sorting behind and meet our first tree.",
        'Picture a help desk. Tickets arrive all day, but the server that is down gets fixed before the new mouse. That is a priority queue.',
        'It removes the element with the highest priority first, not the one that came first. Often the priority is just the value: bigger means more urgent.',
      ],
      beginner: ['A normal queue is first in, first out. A priority queue is most important out first, whenever it arrived.'],
      outcome: 'A priority queue removes the highest-priority element first. Operations: insert, delete the maximum, find the maximum.',
    },
    {
      id: 'queues-fail', title: 'Why not a queue we already know?', setup: heap,
      say: [
        'Could we use an array? If we keep it unsorted, insert is instant, but finding the maximum means looking at all N elements.',
        'If we keep it sorted, the maximum is at the end, but every insert must shift elements to make room. Again N steps.',
        'We want every operation in about log N steps. For that we need a new shape: a tree.',
      ],
      outcome: 'Unsorted array: insert 1, del-max N. Sorted array: insert N, del-max 1. The goal is log N for both.',
    },
    {
      id: 'tree-words', title: 'Tree words', setup: heap,
      say: [
        'Arrays, lists, stacks and queues are linear: one element after another. A tree is hierarchical, like the folders on your disk.',
        'Each element is a node, and lines between nodes are edges. Watch the labels as Jenny names the parts.',
      ],
      beginner: ['Computer science trees grow upside down: the root is at the top, and the leaves are at the bottom.'],
      run: { op: 'anatomy' },
      after: [
        'Every node except the root has exactly one parent. A node and everything below it is a subtree.',
      ],
      outcome: 'Root, parent, child, sibling, leaf, subtree. Depth: edges up to the root. Height: edges on the longest root-to-leaf path.',
    },
    {
      id: 'complete', title: 'Complete binary trees', setup: heap,
      say: [
        'In a binary tree every node has at most two children, a left one and a right one.',
        'A complete binary tree is full on every level except maybe the last, and the last level is filled from the left, with no gaps.',
        'Each level holds twice as many nodes as the one above. So the height of a complete tree is log₂ N, rounded down.',
        'Nine nodes give height 3. A million nodes give height only 19. That is the secret of the heap.',
      ],
      outcome: 'Complete: every level full except the last, which fills from the left. Height = ⌊log₂ N⌋.',
    },
    {
      id: 'heap-rule', title: 'The heap rule', setup: heap,
      say: [
        'A binary max-heap is a complete binary tree where every key is at least as big as its children.',
        'Follow any path down and the keys never grow. So the biggest key of all is always at the root.',
        'But a heap is only partly sorted. Look at 12 and 33: siblings have no order, and 33 is bigger than 29 on the level above.',
        'A min-heap is the mirror image: every key is at most its children, and the smallest key is at the root.',
      ],
      outcome: 'Max-heap: every key ≥ its children, so the root is the maximum. Siblings are in no particular order.',
    },
    {
      id: 'array', title: 'A tree with no pointers', setup: heap,
      say: [
        'A complete tree needs no pointers. Number the nodes level by level, left to right, starting at 1, and store them in an array called pq.',
        'Then the parent of position k is at k over 2, and its children are at 2k and 2k plus 1. Try it: 12 is at position 4, its parent is at 2, its children at 8 and 9.',
        'We leave pq of 0 empty, so these formulas stay this simple.',
      ],
      beginner: ['The tree and the row of boxes under it are the same heap. The small grey number above each node is its index in the array.'],
      code: { fn: 'BinaryHeap() : pq(1) {}' },
      outcome: 'Store the heap in pq[1..n]. Parent of k: k / 2. Children of k: 2k and 2k + 1. pq[1] is the maximum.',
    },
    {
      id: 'insert', title: 'Insert: swim up', setup: heap,
      say: [
        'To insert, put the new key in the next free spot, at the end of the array. The tree stays complete.',
        'Then let it swim up: while it is bigger than its parent, swap them. This is also called promotion. Let us insert 38.',
      ],
      run: { op: 'insert', args: [38] },
      after: [
        'Two swaps. The key moves along one path, so insert costs at most log N compares.',
      ],
      code: { fn: 'void swim(int k)' },
      outcome: 'Insert: add at the end, then swim up while bigger than the parent. O(log N).',
    },
    {
      id: 'delmax', title: 'Delete the maximum: sink down', setup: afterInsert,
      say: [
        'To remove the maximum, swap the root with the last key, and remove the last position. The old maximum is gone.',
        'Now a small key sits at the root. Let it sink: while it is smaller than a child, swap it with the larger child. This is also called demotion.',
      ],
      beginner: ['Why the larger child? It moves up and becomes the parent of the other child, so it has to be the bigger one.'],
      run: { op: 'delMax' },
      code: { fn: 'void sink(int k)' },
      after: [
        'Again one path. Two compares per level: which child is larger, and is it larger than the key. So delete the maximum is O of log N.',
      ],
      outcome: 'Delete max: swap root with last, remove it, sink the new root, always toward the larger child. O(log N).',
    },
    {
      id: 'cost', title: 'The heap meets the goal', setup: heap,
      say: [
        'Let us compare. Unsorted array: insert 1, delete the maximum N. Sorted array: insert N, delete the maximum 1.',
        'Binary heap: insert log N, delete the maximum log N, and find the maximum in 1 step, because it is always pq of 1.',
        'For a million keys, that is at most about 20 compares for an insert and 40 for a removal.',
        'My C++ also refuses to remove from an empty heap. Reading pq of 1 there would give garbage.',
      ],
      code: { fn: 'T del_max()' },
      outcome: 'Heap: insert O(log N), delete max O(log N), find max O(1).',
    },
    {
      id: 'build', title: 'Build a heap from any array', setup: unsorted,
      say: [
        'Now heap sort. First we turn an unsorted array into a heap. We could insert the keys one by one, but there is a faster way.',
        'Every position after n over 2 is a leaf, and a single leaf is already a heap. So we only sink positions n over 2 down to 1.',
      ],
      run: { op: 'buildHeap' },
      after: [
        'Nine compares for eight keys. Half the nodes are leaves and never move, and few can sink far. The bottom-up build is O of N.',
      ],
      code: { fn: 'void build_heap(std::vector<T>& a' },
      outcome: 'Bottom-up build: sink(k) for k = n/2 down to 1. Fewer than 2N compares: O(N).',
    },
    {
      id: 'heapsort', title: 'Heap sort', setup: unsorted,
      say: [
        'Then the sortdown. Swap the root, the largest key, with the last key of the heap. It is now in its final place.',
        'Make the heap one shorter and sink the new root. Repeat until one key is left. The green boxes are done.',
      ],
      run: { op: 'heapSort' },
      code: { fn: 'void heap_sort(std::vector<T>& a' },
      outcome: 'Heap sort: build a max-heap, then n − 1 times swap the root to the end and sink.',
    },
    {
      id: 'heapsort-cost', title: 'How good is heap sort?', setup: unsorted,
      say: [
        'The sortdown removes the maximum N minus 1 times, at log N each. So heap sort is N log N, even in the worst case. Quick sort only promises that on average.',
        'It sorts in place, with no extra array, unlike merge sort.',
        'But it is not stable: two equal keys can swap places. And it is not adaptive: a sorted array takes just as long.',
        'On my laptop, for a million random keys, heap sort took 77 milliseconds, merge sort 76 and quick sort 75. Close race.',
      ],
      outcome: 'Heap sort: O(N log N) worst case, in place, not stable, not adaptive.',
    },
    {
      id: 'summary', title: 'Summary', setup: heap,
      say: [
        'Let us sum up.',
        'A priority queue serves the biggest key first. A binary heap does it with a complete binary tree where every key is at least its children.',
        'Store it in an array from index 1: parent k over 2, children 2k and 2k plus 1.',
        'Insert swims up, delete the maximum sinks down. Both O of log N. Find the maximum is O of 1.',
        'Heap sort builds a heap in O of N, then sorts in N log N, in place but not stable.',
        'Next week: binary search trees, where every key, not just the biggest, is easy to find.',
      ],
      outcome: 'Heap = complete tree + heap rule, in an array. Swim and sink are O(log N). Heap sort is O(N log N) in place.',
    },
  ],
  quiz: [
    {
      q: 'In a heap stored in pq[1..n], where are the children of the node at position 5?',
      options: ['4 and 6', '10 and 11', '2', '6 and 7'],
      answer: 1,
      why: 'The children of k are at 2k and 2k + 1: 10 and 11. Its parent is at 5 / 2 = 2.',
    },
    {
      q: 'Which tree is complete?',
      options: ['Every node has 0 or 2 children', 'Every level is full except maybe the last, which is filled from the left', 'Every leaf is at the same depth', 'Every node has exactly two children'],
      answer: 1,
      why: 'Complete means no gaps: full levels, and the last level filled from the left. The last node does not have to be a left child.',
    },
    {
      q: 'In a max-heap, which of these must be true?',
      options: ['The left child is smaller than the right child', 'Every key is at least as big as its children, so the maximum is at the root', 'The keys are sorted level by level', 'The smallest key is a leaf on the last level'],
      answer: 1,
      why: 'Only parent ≥ child is guaranteed. Siblings have no order, and the smallest key can be any leaf.',
    },
    {
      q: 'During delete the maximum, the key at the root has children 20 and 31 and is smaller than both. What happens?',
      options: ['It swaps with 20', 'It swaps with 31, the larger child', 'It stays at the root', 'Both children move up'],
      answer: 1,
      why: 'The child that moves up becomes the parent of the other one, so it must be the larger child.',
    },
    {
      q: 'What is the worst-case cost of insert and of delete the maximum in a binary heap of N keys?',
      options: ['O(1) and O(N)', 'O(log N) and O(log N)', 'O(N) and O(1)', 'O(N log N) and O(log N)'],
      answer: 1,
      why: 'Both move one key along one path of a complete tree, which has at most ⌊log₂ N⌋ levels.',
    },
    {
      q: 'Why does the bottom-up heap build start at position n / 2?',
      options: ['It is a guess', 'Every position after n / 2 is a leaf, and a leaf is already a heap', 'The first half is already sorted', 'Positions after n / 2 hold the largest keys'],
      answer: 1,
      why: 'Position k has a child only if 2k ≤ n, so every k > n / 2 is a leaf. Skipping them is part of why the build is O(N).',
    },
  ],
  predict: {
    setup: afterInsert,
    run: { op: 'delMax' },
    pauseAtLine: 1,
    question: 'The root 41 swapped with the last key, 33, and is about to leave. Then 33 sinks. Which child does it swap with first?',
    options: ['38, the larger child', '29, the smaller child', 'Neither: it stays at the root'],
    answer: 0,
    why: '33 is smaller than both children, 38 and 29. It always swaps with the larger one, 38, so the new parent is bigger than its other child.',
  },
  playground: {
    kinds: [
      { label: 'max-heap', setup: { kind: 'heap', values: [9, 7, 8, 3, 5, 6] }, resetText: 'Reset to the heap 9, 7, 8, 3, 5, 6.' },
      { label: 'empty heap', setup: { kind: 'heap', values: [] }, resetText: 'Reset to an empty heap. Insert keys and watch the shape grow.' },
      { label: 'unsorted array', setup: unsorted, resetText: 'Reset to 6, 2, 9, 4, 7, 1, 8, 3. Build a heap or heap sort it.' },
    ],
  },
};
