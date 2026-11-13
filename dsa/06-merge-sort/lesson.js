// The narrated Week 6 lesson: merge sort (merge, top-down, bottom-up), its cost, and the N log N lower bound.
// Same schema as dsa/05-elementary-sorts/lesson.js. Merge ops show a second row: aux.
import * as engine from '../../assets/sort-engine.js';

const eight = { kind: 'array', values: [5, '2a', 4, 7, 1, 3, '2b', 6] };
const halves = { kind: 'array', values: [2, 5, 7, 1, 3, 8] };

export default {
  id: 'dsa-06-merge-sort',
  course: 'dsa',
  week: 6,
  title: 'Merge Sort',
  difficulty: 'Intermediate',
  minutes: 14,
  engine,
  sourceFile: 'MergeSort.h',
  objectives: [
    'Explain divide and conquer: split, solve the halves, combine.',
    'Trace merge on two sorted halves with the aux array and the pointers i, j and k.',
    'Trace top-down and bottom-up merge sort.',
    'Explain why merge sort makes about N log N compares and needs N extra memory.',
    'Explain why no compare-based sort can beat ~N log N compares in the worst case.',
  ],
  segments: [
    {
      id: 'idea', title: 'Divide and conquer', setup: eight,
      say: [
        "Hi, I'm Jenny. Last week's sorts all took about N squared compares on random data. Today we beat that.",
        'The idea is called divide and conquer. Split the array into two halves. Sort each half. Then combine the two sorted halves into one.',
        'Combining two sorted halves is called merging, and it is the heart of merge sort. So let us learn to merge first.',
      ],
      beginner: ['Sorting each half is the same problem, just smaller. So merge sort calls itself: it is recursive.'],
      outcome: 'Divide and conquer: split in half, sort both halves (recursively), merge them.',
    },
    {
      id: 'merge', title: 'Merging two sorted halves', setup: halves,
      say: [
        'Here the left half, 2, 5, 7, is sorted, and so is the right half, 1, 3, 8.',
        'First we copy everything into a second array called aux. Then we compare the front of each half and write the smaller one back.',
      ],
      beginner: ['i walks along the left half in aux, j along the right half, and k along a, where the next value goes.'],
      run: { op: 'merge', args: [0, 2, 5] },
      after: [
        'Every element was copied once and written back once, with at most N minus 1 compares. Merging is linear: O of N.',
        'But it needed the aux array: N extra slots of memory. Merge sort does not sort in place.',
      ],
      code: { fn: 'void merge(' },
      outcome: 'Merge: copy to aux, then repeatedly take the smaller front element. O(N) time, N extra memory.',
    },
    {
      id: 'stable-merge', title: 'Ties go left', setup: { kind: 'array', values: ['3a', 5, '3b', 6] },
      say: [
        'What if the two fronts are equal? Here 3 a is on the left and 3 b on the right.',
        'Look at the last line of merge: when they are equal, we take the left one. Let us watch.',
      ],
      run: { op: 'merge', args: [0, 1, 3] },
      after: ['3 a stayed before 3 b. Because ties always go left, merge sort is stable.'],
      code: { fn: 'void merge(' },
      outcome: 'On a tie, take from the left half: that makes merge sort stable.',
    },
    {
      id: 'top-down', title: 'Top-down merge sort', setup: eight,
      say: [
        'Now the whole sort. Split until each piece has one element: one element is always sorted.',
        'Then merge the pieces back together, two at a time, on the way back up.',
      ],
      beginner: ['Greyed-out bars are outside the part we are working on right now.'],
      run: { op: 'mergeSort' },
      after: [
        'Seventeen compares for 8 elements. And look: 2 a is still before 2 b.',
        'There are 3 levels of splitting, because 8 halves to 1 in three steps. Each level merges all 8 elements.',
      ],
      code: { fn: 'void merge_sort(std::vector<T>& a, std::vector<T>& aux, int lo, int hi)' },
      outcome: 'Top-down: split to single elements, merge back up. log₂ N levels.',
    },
    {
      id: 'cost', title: 'Why N log N?', setup: { kind: 'growth', n: 16 },
      say: [
        'So the cost is easy to see. There are log 2 of N levels, and each level merges N elements in total.',
        'That is at most N log N compares, and at least half of that, on any input. No bad case.',
        'For a million elements: N squared is a trillion. N log N is about 20 million. That is the difference between days and a fraction of a second.',
        'The price is memory: the aux array holds N extra elements.',
      ],
      outcome: 'log₂ N levels × N per level: ½N log N to N log N compares, always. Extra space N.',
    },
    {
      id: 'bottom-up', title: 'Bottom-up merge sort', setup: { kind: 'array', values: [5, 2, 4, 7, 1, 3, 2, 6] },
      say: [
        'You can also do it without recursion. Start with runs of length 1 and merge them in pairs into runs of 2.',
        'Then merge runs of 2 into runs of 4, then 8, until one run is left.',
      ],
      run: { op: 'mergeSortBU' },
      after: ['Three passes, the same seventeen compares. Bottom-up merge sort is short, and it needs no call stack.'],
      code: { fn: 'void merge_sort_bottom_up' },
      outcome: 'Bottom-up: merge runs of 1, 2, 4, 8… About log₂ N passes, no recursion.',
    },
    {
      id: 'lower-bound', title: 'Can any sort do better?', setup: { kind: 'growth', n: 16 },
      say: [
        'Could a cleverer sort use fewer compares? Not if it only compares.',
        'There are N factorial possible orders of the input, and each compare is a yes or no question that can at best cut them in half.',
        'To tell N factorial orders apart, you need at least log 2 of N factorial questions. That is about N log N.',
        'So merge sort is optimal in compares. In week 8 we will cheat: sorts that never compare keys at all.',
      ],
      beginner: ['N factorial means 1 times 2 times 3, all the way to N. For 4 elements, that is 24 possible orders.'],
      outcome: 'Any compare-based sort needs ≥ log₂(N!) ~ N log N compares in the worst case. Merge sort is optimal.',
    },
    {
      id: 'practice', title: 'Merge sort in practice', setup: eight,
      say: [
        'Two easy improvements are common.',
        'For tiny subarrays, around 10 elements, insertion sort is faster. So stop splitting early and insertion sort the small pieces.',
        'And if the biggest element of the left half is not bigger than the smallest of the right half, the halves are already in order. Skip the merge.',
        'Merge sort is also the natural way to sort a linked list, and data too big to fit in memory.',
      ],
      outcome: 'Cutoff to insertion sort for small pieces; skip merge if a[mid] ≤ a[mid+1].',
    },
    {
      id: 'summary', title: 'Summary', setup: eight,
      say: [
        'Let us sum up.',
        'Merge sort splits the array in half, sorts both halves, and merges them through an aux array.',
        'It always takes about N log N compares, it is stable, but it needs N extra memory.',
        'And no compare-based sort can do better than N log N in the worst case.',
        'Next week: quick sort, which sorts in place and is usually even faster. Well done.',
      ],
      outcome: 'Merge sort: N log N always, stable, N extra memory. Optimal for compare-based sorting.',
    },
  ],
  quiz: [
    {
      q: 'Merging two sorted halves of 4 elements each takes at most how many compares?',
      options: ['4', '7', '8', '16'],
      answer: 1,
      why: 'Each compare writes one element; the last element is written without a compare: N − 1 = 7.',
    },
    {
      q: 'During merge, aux[i] = 4 (left) and aux[j] = 4 (right). Which one goes into a[k]?',
      options: ['aux[i], the left one', 'aux[j], the right one', 'Either: it makes no difference', 'Both, one after the other in one step'],
      answer: 0,
      why: 'Ties go left. That keeps equal keys in input order, which makes merge sort stable.',
    },
    {
      q: 'How many levels of splitting does top-down merge sort have for N = 1024?',
      options: ['10', '32', '512', '1024'],
      answer: 0,
      why: '1024 halves down to 1 in log₂ 1024 = 10 steps.',
    },
    {
      q: 'What does merge sort need that insertion sort does not?',
      options: ['A sorted input', 'An extra array of N elements', 'Distinct keys', 'A linked list'],
      answer: 1,
      why: 'The aux array: merge sort uses N extra memory, insertion sort sorts in place.',
    },
    {
      q: 'Why can no compare-based sort beat ~N log N compares in the worst case?',
      options: ['Computers are too slow', 'It must tell N! possible orders apart with yes/no compares: at least log₂(N!) ≈ N log N', 'Merge sort is the fastest sort ever found', 'Because of the aux array'],
      answer: 1,
      why: 'Each compare at best halves the remaining possible orders. Getting from N! down to 1 takes log₂(N!) compares.',
    },
    {
      q: 'Bottom-up merge sort on 8 elements: which merges happen in the second pass?',
      options: ['merge(0, 0, 1) … merge(6, 6, 7)', 'merge(0, 1, 3) and merge(4, 5, 7)', 'merge(0, 3, 7)', 'merge(0, 1, 2)'],
      answer: 1,
      why: 'Pass 2 has len = 2: runs of 2 are merged into runs of 4, at lo = 0 and lo = 4.',
    },
  ],
  predict: {
    setup: { kind: 'array', values: ['3a', 5, '3b', 6] },
    run: { op: 'merge', args: [0, 1, 3] },
    pauseAtLine: 1,
    question: 'aux[i] is 3a (left half) and aux[j] is 3b (right half). They have equal keys. Which one goes into a[0]?',
    options: ['3a, from the left', '3b, from the right'],
    answer: 0,
    why: 'aux[j] < aux[i] is false for equal keys, so the else branch takes the left one. Ties go left: merge sort is stable.',
  },
  playground: {
    kinds: [
      { label: 'random array', setup: { kind: 'array', values: [7, 3, 9, 1, 5, 8, 2, 6] } },
      { label: 'sorted array', setup: { kind: 'array', values: [1, 2, 3, 4, 5, 6, 7, 8] } },
      { label: 'reversed array', setup: { kind: 'array', values: [8, 7, 6, 5, 4, 3, 2, 1] } },
      { label: 'tagged array', setup: { kind: 'array', values: ['2a', 3, '1a', '2b', '1b', '2c', 4] }, resetText: 'Reset. Equal keys are tagged a, b, c in their starting order.' },
    ],
  },
};
