// The narrated Week 1 lesson: the course vocabulary, what an algorithm is, and why the choice matters.
// Same schema as dsa/04-analysis-search/lesson.js and the same engine (assets/sort-engine.js).
import * as engine from '../../assets/sort-engine.js';

const list = { kind: 'array', values: [14, 6, 41, 27, 9] };
// how many calls fib_recursive(n) makes, for n = 0 … 8: 2·fib(n + 1) − 1 (checked in test.cpp)
const fibCalls = { kind: 'array', values: [1, 1, 3, 5, 9, 15, 25, 41, 67] };

export default {
  id: 'dsa-01-introduction',
  course: 'dsa',
  week: 1,
  title: 'Introduction',
  difficulty: 'Beginner',
  minutes: 10,
  engine,
  sourceFile: 'Fibonacci.h',
  objectives: [
    'Tell apart a data type, an abstract data type (ADT) and a data structure.',
    'Classify data structures: linear or nonlinear, homogeneous or heterogeneous, static or dynamic.',
    'Say what makes a set of steps an algorithm, and what makes an algorithm good.',
    'Explain time and space complexity, and why the choice of algorithm can matter more than the computer.',
  ],
  segments: [
    {
      id: 'welcome', title: 'Welcome', setup: list,
      say: [
        "Hi, I'm Jenny. Welcome to Data Structures and Algorithms.",
        'A data structure is a way of arranging data so we can find it and change it efficiently.',
        'An algorithm is the method that works on that data. Put the two together, and you have a program.',
      ],
      outcome: 'Data structures arrange data; algorithms work on it; together they make programs.',
    },
    {
      id: 'adt', title: 'Data type, ADT, data structure', setup: list,
      say: [
        'Three words sound alike, but they are not the same thing.',
        'A data type, like int or double, tells the computer how to read the bits and how much memory they need.',
        'An abstract data type says what you may do: for a list, add an element, remove one, read position i. It does not say how.',
        'A data structure is the how: a real implementation of that ADT, like an array or a chain of nodes.',
        'Keeping them apart lets you swap the how without breaking the code that only uses the what.',
      ],
      beginner: ['Think of an ADT as a menu, and the data structure as the kitchen that cooks it.'],
      outcome: 'Data type = how bits are read. ADT = which operations. Data structure = how they are implemented.',
    },
    {
      id: 'classify', title: 'Kinds of data structures', setup: list,
      say: [
        'Data structures come in pairs of opposites.',
        'Linear ones keep elements in a line, like arrays, lists, stacks and queues. Nonlinear ones branch, like trees and graphs.',
        'Homogeneous ones hold one type only. C++ likes those: equal-sized slots let it find slot i with one multiplication.',
        'Static ones have a fixed size. Dynamic ones grow and shrink while the program runs, like a linked list or a vector.',
      ],
      outcome: 'Linear or nonlinear, homogeneous or heterogeneous, static or dynamic.',
    },
    {
      id: 'algorithm', title: 'What counts as an algorithm', setup: list,
      say: [
        'An algorithm is a finite set of clear instructions that solves a problem.',
        'It takes zero or more inputs, gives at least one output, every step is unambiguous and simple, and it always ends.',
        '"Make dinner" is not an algorithm. It is a goal. Two people would do completely different things.',
        'A recipe is an algorithm: exact ingredients, exact steps, and it finishes with a meal.',
      ],
      beginner: ['The word comes from al-Khwarizmi, a ninth century mathematician from Baghdad.'],
      outcome: 'Inputs, at least one output, clear simple steps, and it ends.',
    },
    {
      id: 'selection', title: 'A first real algorithm', setup: list,
      say: [
        'Here is a real one. To sort this array, find the smallest element and swap it to the front. Then repeat on the rest.',
        'Watch the comparisons. Every step is a compare or a swap, so a computer can do it.',
      ],
      run: { op: 'selectionSort' },
      after: [
        'Clear input, clear output, simple steps, and it ends after one pass per element. That is selection sort.',
        'You will study it properly in week 5.',
      ],
      outcome: 'Selection sort meets every rule of an algorithm.',
    },
    {
      id: 'good', title: 'What makes an algorithm good', setup: list,
      say: [
        'Being an algorithm is not enough. A good one is clear, precise, deterministic and correct for every valid input.',
        'Passing one test only proves it works for that one input.',
        'So always test the edges: an empty array, one element, an array that is already sorted, and all elements equal.',
      ],
      outcome: 'Good = clear, precise, deterministic, correct. Test the boundary cases.',
    },
    {
      id: 'complexity', title: 'Time and space complexity', setup: { kind: 'growth', n: 16 },
      say: [
        'How do we compare two correct algorithms? Not in seconds, because seconds depend on the computer.',
        'Time complexity says how the running time grows as the input size N grows. Space complexity does the same for memory.',
        'These bars show common growth rates for N equal to 16. The difference gets huge quickly.',
        'Big O is an upper bound, Big Omega a lower bound, and Big Theta both at once. Week 4 covers them in full.',
      ],
      outcome: 'Complexity = how time or memory grows with N. O, Ω, Θ are bounds.',
    },
    {
      id: 'fibonacci', title: 'Why the choice matters', setup: fibCalls,
      say: [
        'Fibonacci numbers start 0, 1, and each next one is the sum of the two before it.',
        'The recursive version follows that definition directly. Each bar here is n, and its height is how many calls it makes.',
        'Each step up multiplies the work by about 1.6, because it computes the same values again and again.',
        'The iterative version walks the sequence once and keeps only the last two numbers. That is O of N.',
        'On my laptop, for n equal to 40, the recursive one took about 650 milliseconds. The iterative one took under a microsecond.',
      ],
      code: { fn: 'std::uint64_t fib_recursive' },
      outcome: 'Same answer, same computer: the method made the difference.',
    },
    {
      id: 'iterative', title: 'The fast version', setup: fibCalls,
      say: [
        'Here is the fast version. One loop, two variables, nothing computed twice.',
        'Run the demo to measure both on your own computer. Your times will differ, but the shape will not.',
      ],
      code: { fn: 'std::uint64_t fib_iterative' },
      outcome: 'fib_iterative: O(N) time, O(1) memory.',
    },
    {
      id: 'summary', title: 'Summary and what comes next', setup: list,
      say: [
        'Let us sum up.',
        'A data type reads bits, an ADT lists operations, and a data structure implements them.',
        'An algorithm has inputs, an output, clear simple steps, and an end.',
        'And the choice of structure and algorithm can matter more than the computer itself.',
        'This semester: lists, stacks and queues, then searching and sorting, then trees and graphs. Next week, linked lists. See you there.',
      ],
      outcome: 'Vocabulary, algorithms, complexity; next: linked lists.',
    },
  ],
  quiz: [
    {
      q: 'Which of these is an abstract data type, not a data structure?',
      options: ['An array', 'A chain of linked nodes', 'A list: add, remove, read position i', 'int'],
      answer: 2,
      why: 'An ADT only lists the operations. An array or a chain of nodes is a data structure that implements it; int is a data type.',
    },
    {
      q: 'Why is "Make dinner for your family" not an algorithm?',
      options: ['It has no output', 'Its steps are not clear or precise', 'It never ends', 'It has no input'],
      answer: 1,
      why: 'It is a goal, not a method. Two people would follow it completely differently.',
    },
    {
      q: 'A tree is…',
      options: ['linear and static', 'nonlinear: one parent, several children', 'nonlinear: any element can link to any other', 'heterogeneous by definition'],
      answer: 1,
      why: 'A tree is a hierarchy. "Any element links to any other" describes a graph.',
    },
    {
      q: 'Your function passed one test. What does that prove?',
      options: ['It is correct', 'It works for that one input', 'It is O(1)', 'Nothing at all'],
      answer: 1,
      why: 'One test shows one input works. Test the boundary cases too: empty, one element, sorted, all equal.',
    },
    {
      q: 'Why is the recursive Fibonacci so slow?',
      options: ['Recursion is always slow in C++', 'It computes the same values again and again', 'The numbers get too big', 'It uses an array'],
      answer: 1,
      why: 'fib(n) calls fib(n - 1) and fib(n - 2), which call the same smaller values many times over. The iterative version computes each value once.',
    },
  ],
  predict: {
    setup: list,
    run: { op: 'selectionSort' },
    pauseAtLine: 4,
    question: 'The first scan is done: the smallest value, 6, is at index 1. What happens next?',
    options: ['Swap a[0] and a[1], so 6 moves to the front', 'Scan the whole array again from index 0'],
    answer: 0,
    why: 'Selection sort swaps the smallest into place, then never touches index 0 again. The next scan starts at index 1.',
  },
  playground: {
    kinds: [
      { label: 'small array', setup: list },
      { label: 'sorted array', setup: { kind: 'array', values: [3, 8, 12, 19, 25, 31] } },
      { label: 'all equal', setup: { kind: 'array', values: [5, 5, 5, 5, 5] } },
    ],
  },
};
