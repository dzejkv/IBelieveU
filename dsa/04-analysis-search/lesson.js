// The narrated Week 4 lesson: analysis of algorithms, linear and binary search, bubble sort.
// Same schema as dsa/03-stacks-queues/lesson.js. setup is { kind, values } or { kind: 'growth', n }
// (see create() in assets/sort-engine.js).
import * as engine from '../../assets/sort-engine.js';

const sorted = { kind: 'array', values: [2, 5, 8, 12, 16, 23, 38, 56] };
const unsorted = { kind: 'array', values: [7, 3, 9, 1, 5, 8] };
const bubble = { kind: 'array', values: [5, 1, 4, 2, 8] };

export default {
  id: 'dsa-04-analysis-search',
  course: 'dsa',
  week: 4,
  title: 'Analysis of Algorithms, Search & Bubble Sort',
  difficulty: 'Beginner',
  minutes: 16,
  engine,
  sourceFile: 'Search.h',
  objectives: [
    'Count the basic operations of an algorithm as a function of the input size N.',
    'Recognise the common orders of growth: 1, log N, N, N log N, N² and 2ᴺ.',
    'Explain Big-O, Big-Omega and Big-Theta, and best, worst and average case.',
    'Trace linear search and binary search, and say why binary search is O(log N).',
    'Trace bubble sort, and explain why it is O(N²) but O(N) on sorted input.',
  ],
  segments: [
    {
      id: 'why', title: 'How fast is fast?', setup: { kind: 'growth', n: 8 },
      say: [
        "Hi, I'm Jenny. This week's question is simple: how fast is an algorithm?",
        'Seconds are a bad answer. They change with the computer, the compiler and what else is running.',
        'So instead, we count the basic operations, like comparisons, as a function of the input size. We call the size N.',
      ],
      beginner: ['A basic operation is one small step that takes about the same time every time, like comparing two numbers.'],
      outcome: 'Measure cost by counting basic operations as a function of N, not seconds.',
    },
    {
      id: 'growth', title: 'Orders of growth', setup: { kind: 'growth', n: 8 },
      say: [
        'Almost every algorithm you will meet grows like one of these.',
        'Constant, 1: the same cost whatever N is. Logarithmic, log N: it grows very slowly.',
        'Linear, N. Linearithmic, N log N: the fast sorts. And quadratic, N squared: two nested loops.',
        'There is also exponential, 2 to the N. That one is too tall to draw. It doubles every time N grows by one.',
      ],
      beginner: ['log N means: how many times can you halve N until you reach 1? For 8 that is 3: 8, 4, 2, 1.'],
      outcome: '1 < log N < N < N log N < N² < 2ᴺ.',
    },
    {
      id: 'doubling', title: 'Doubling N', setup: { kind: 'growth', n: 16 },
      say: [
        'Now N doubled, from 8 to 16. Look at what happened to each bar.',
        'log N went up by just one. N doubled. And N squared went up four times.',
        'That gives us an experiment you can run: time the program for N, then for 2 N.',
        'If the ratio is about 2, it is linear. About 4, quadratic. About 8, cubic. This is the doubling hypothesis.',
      ],
      code: { fn: 'for (int n = 1000', file: 'demo.cpp' },
      outcome: 'Doubling test: T(2N)/T(N) ≈ 2ᵇ means the time grows like Nᵇ.',
    },
    {
      id: 'notation', title: 'Big-O, Omega and Theta', setup: { kind: 'growth', n: 16 },
      say: [
        'To write growth down, we keep only the biggest term and drop the constants.',
        'So 3 N squared plus 5 N plus 7 is just order N squared. For large N, the N squared part wins.',
        'Big-O is an upper bound: it never grows faster than this. Big-Omega is a lower bound: at least this.',
        'Big-Theta means both at once: it grows exactly like this.',
        'The tilde notation keeps the constant: tilde N squared over 2. Use it to compare two algorithms of the same order.',
      ],
      beginner: ['Think of Big-O as a speed limit: the algorithm never goes over it. Theta says it drives at that speed.'],
      outcome: 'Drop constants and lower terms. O = upper bound, Ω = lower bound, Θ = both. ~ keeps the constant.',
    },
    {
      id: 'cases', title: 'Best, worst and average case', setup: unsorted,
      say: [
        'The same algorithm can be fast on one input and slow on another.',
        'The best case is the luckiest input, the worst case is the unluckiest, and the average case is what you expect from random input.',
        'Usually we quote the worst case. It is a promise that holds for every input.',
        'One more idea from last week: amortized cost. The resizing array copied everything now and then, but averaged out to O of 1 per push.',
      ],
      outcome: 'Best/worst/average depend on the input; worst case is a guarantee. Amortized = averaged over a sequence.',
    },
    {
      id: 'linear', title: 'Linear search', setup: unsorted,
      say: ['Our first algorithm finds a value in an array. The simplest way is to check every element, left to right. Let us look for 5.'],
      run: { op: 'linearSearch', args: [5] },
      after: [
        'Five comparisons. If 5 had been first, one comparison: that is the best case.',
        'If it is not there at all, we check all N. So linear search is O of N, and it works on any array.',
      ],
      code: { fn: 'int linear_search' },
      outcome: 'Linear search: check each element. Best 1, worst N comparisons: O(N).',
    },
    {
      id: 'binary', title: 'Binary search', setup: sorted,
      say: [
        'If the array is sorted, we can do much better. Think of looking up a word in a dictionary.',
        'Open it in the middle. If your word comes earlier, throw away the right half. If later, the left half. Let us find 23.',
      ],
      beginner: ['lo and hi mark the part of the array where the value could still be. Everything outside is greyed out.'],
      run: { op: 'binarySearch', args: [23] },
      after: ['Two comparisons instead of six. Each one cut the search in half.'],
      code: { fn: 'int binary_search' },
      outcome: 'Binary search halves the range each step, but only on a sorted array.',
    },
    {
      id: 'binary-miss', title: 'When the value is not there', setup: sorted,
      say: ['Now a value that is missing: 13. Watch lo and hi close in on each other.'],
      run: { op: 'binarySearch', args: [13] },
      after: [
        'lo passed hi, so nothing was left, and we return minus 1.',
        'For a million elements, binary search needs at most about 20 comparisons. Linear search could need a million.',
        'That is O of log N against O of N.',
      ],
      code: { fn: 'int binary_search' },
      outcome: 'Not found when lo > hi. At most ~log₂ N + 1 comparisons: O(log N).',
    },
    {
      id: 'mid', title: 'Two classic binary search bugs', setup: sorted,
      say: [
        'Two bugs to avoid.',
        'First: computing mid as lo plus hi, over 2. For a huge array, lo plus hi can overflow an int. lo plus hi minus lo, over 2, never does.',
        'Second: the loop must run while lo is less than or equal to hi. With just less than, a one element range is never checked.',
      ],
      code: { fn: 'int binary_search' },
      outcome: 'mid = lo + (hi - lo) / 2, and loop while lo <= hi.',
    },
    {
      id: 'bubble', title: 'Bubble sort', setup: bubble,
      say: [
        'Searching is fast when the data is sorted. So how do we sort?',
        'Bubble sort is the simplest idea: walk along the array, compare each pair of neighbours, and swap them if they are in the wrong order.',
        'After one pass, the biggest value has bubbled all the way to the end.',
      ],
      beginner: ['Green bars at the right are already in their final place. Each pass can stop one element earlier.'],
      run: { op: 'bubbleSort' },
      after: [
        'The third pass had no swaps at all, so we stopped early.',
        'In the worst case, a reversed array, the passes compare N minus 1 pairs, then N minus 2, and so on.',
        'That adds up to about N squared over 2. So bubble sort is O of N squared.',
      ],
      code: { fn: 'void bubble_sort', file: 'BubbleSort.h' },
      outcome: 'Bubble sort: swap out-of-order neighbours; each pass fixes the largest. ~N²/2 compares: O(N²).',
    },
    {
      id: 'adaptive', title: 'Already sorted? One pass', setup: { kind: 'array', values: [1, 2, 3, 4, 5] },
      say: ['Here is why the swapped flag matters. This array is already sorted.'],
      run: { op: 'bubbleSort' },
      after: [
        'One pass, N minus 1 comparisons, no swaps, done. The best case is O of N.',
        'Bubble sort is also stable: it never swaps equal neighbours, so equal values keep their order. More on that next week.',
      ],
      code: { fn: 'if (!swapped)', file: 'BubbleSort.h' },
      outcome: 'With the swapped flag, sorted input takes one pass: best case O(N). Bubble sort is stable.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'growth', n: 16 },
      say: [
        'Let us sum up.',
        'We measure algorithms by counting operations as N grows, and we keep only the biggest term.',
        'Linear search is O of N and works on anything. Binary search is O of log N, but needs sorted data.',
        'Bubble sort is O of N squared, and O of N if the data is already sorted.',
        'Next week: three better elementary sorts, selection, insertion and Shell sort. Well done.',
      ],
      outcome: 'Count operations; keep the top term. Linear O(N), binary O(log N), bubble O(N²).',
    },
  ],
  quiz: [
    {
      q: 'An algorithm does 4N² + 100N + 50 comparisons. What is its order of growth?',
      options: ['O(N)', 'O(N²)', 'O(4N²)', 'O(100N)'],
      answer: 1,
      why: 'Drop the constants and the smaller terms: for large N the N² term wins.',
    },
    {
      q: 'A program takes 2 s for N = 1000 and 16 s for N = 2000. What is the likely order of growth?',
      options: ['N', 'N log N', 'N²', 'N³'],
      answer: 3,
      why: 'The ratio is 16 / 2 = 8 = 2³, so by the doubling hypothesis it grows like N³.',
    },
    {
      q: 'Which statement is true?',
      options: ['O is a lower bound', 'Θ means the bound holds from above and below', 'Ω means the worst case', 'O always means the average case'],
      answer: 1,
      why: 'O bounds from above, Ω from below; Θ is both. None of them names a case by itself.',
    },
    {
      q: 'Binary search on a sorted array of 1,000,000 elements needs at most about how many comparisons?',
      options: ['20', '1000', '500,000', '1,000,000'],
      answer: 0,
      why: 'Each comparison halves the range: 2²⁰ is about a million, so about 20.',
    },
    {
      q: 'Why is mid computed as lo + (hi - lo) / 2?',
      options: ['It is faster', 'lo + hi can overflow an int for very large arrays', 'It rounds up instead of down', 'Binary search needs an odd number'],
      answer: 1,
      why: 'hi - lo is always small enough, so the sum never overflows.',
    },
    {
      q: 'Bubble sort with the swapped flag gets an already sorted array of N elements. How many comparisons?',
      options: ['0', 'N - 1', 'N²/2', 'N log N'],
      answer: 1,
      why: 'One pass compares each neighbour pair once, finds no swaps, and stops.',
    },
  ],
  predict: {
    setup: sorted,
    run: { op: 'binarySearch', args: [23] },
    pauseAtLine: 2,
    question: 'We are looking for 23. mid is 3 and a[mid] is 12. What happens next?',
    options: ['lo = mid + 1', 'hi = mid - 1', 'return mid'],
    answer: 0,
    why: '23 is bigger than 12, so it can only be to the right of mid. The left half, including mid, is thrown away.',
  },
  playground: {
    kinds: [
      { label: 'random array', setup: { kind: 'array', values: [7, 3, 9, 1, 5, 8, 2] } },
      { label: 'sorted array', setup: sorted },
      { label: 'reversed array', setup: { kind: 'array', values: [8, 7, 6, 5, 4, 3, 2, 1] } },
    ],
  },
};
