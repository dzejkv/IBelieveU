// The narrated Week 8 lesson: counting sort (key-indexed counting) and LSD radix sort.
// Same schema as dsa/07-quick-sort/lesson.js. Counting/radix sort add a count row (and radix an extra digit row).
import * as engine from '../../assets/sort-engine.js';

const grades = { kind: 'array', values: ['2a', '0a', '3a', '1a', '2b', '0b', '1b'] };
const numbers = { kind: 'array', values: [170, 45, 75, 90, 802, 24, 2, 66] };

export default {
  id: 'dsa-08-radix-counting',
  course: 'dsa',
  week: 8,
  title: 'Radix & Counting Sort',
  difficulty: 'Intermediate',
  minutes: 13,
  engine,
  sourceFile: 'RadixSort.h',
  objectives: [
    'Explain why sorting without compares can beat the N log N lower bound.',
    'Trace counting sort: count, add up, place from the right, copy back.',
    'Explain why counting sort is stable, and why that matters.',
    'Trace LSD radix sort digit by digit, and give its cost d · (N + R).',
    'Choose between counting, radix, merge and quick sort for a given input.',
  ],
  segments: [
    {
      id: 'no-compares', title: 'Sorting without comparing', setup: grades,
      say: [
        "Hi, I'm Jenny. Two weeks ago we proved that a sort that compares keys needs about N log N compares.",
        'Today we cheat. If the keys are small whole numbers, we never compare them. We use them as array indexes instead.',
        'These keys are 0 to 3, like grades. The letters only show the order the values arrived in.',
      ],
      beginner: ['The N log N limit is only for sorts that learn about the keys by comparing them. These sorts learn more from each key.'],
      outcome: 'The N log N bound is for compare-based sorts. Small integer keys can be used as indexes instead.',
    },
    {
      id: 'counting', title: 'Counting sort', setup: grades,
      say: [
        'Counting sort has four steps. First, count how many times each key appears.',
        'Second, add the counts up from the left. Then count of k says where the block of key k ends.',
        'Third, walk the array from the right, and drop each value at the end of its block. Fourth, copy back.',
      ],
      beginner: ['Watch the count row: each placement takes one off its key, so the next equal key goes one slot earlier.'],
      run: { op: 'countingSort' },
      after: [
        'Zero compares. Two passes over the N values, and one over the R possible keys. So counting sort is O of N plus R.',
        'And look: 0 a is still before 0 b, and 2 a before 2 b. Counting sort is stable.',
      ],
      code: { fn: 'void counting_sort(std::vector<T>& a, int R, Key key)' },
      outcome: 'Counting sort: count, add up, place from the right, copy back. O(N + R), no compares, stable.',
    },
    {
      id: 'stable', title: 'Why place from the right?', setup: grades,
      say: [
        'Why walk from the right? After adding up, count of k points just past the end of the block for key k.',
        'The last value with that key should take the last slot of the block. Walking from the right, it is the first one we meet.',
        'So equal keys fill their block back to front, in their original order. That is what makes counting sort stable.',
      ],
      code: { fn: 'for (int i = n - 1; i >= 0; --i)' },
      outcome: 'Placing from the right with --count[key] keeps equal keys in order: stable.',
    },
    {
      id: 'limits', title: 'When counting sort is a bad idea', setup: grades,
      say: [
        'The catch is R, the number of possible keys. The count array has R slots.',
        'Grades from 0 to 10: perfect. But to sort phone numbers directly, R would be ten billion. That is far too much memory.',
        'Counting sort only pays off when R is not much bigger than N.',
      ],
      outcome: 'Good when R is small (≲ N). Huge key ranges need too much memory.',
    },
    {
      id: 'radix', title: 'LSD radix sort', setup: numbers,
      say: [
        'Radix sort fixes that. Instead of sorting by the whole key at once, it sorts by one digit at a time. Each digit has only 10 possible values.',
        'LSD means least significant digit first: we start with the last digit, the ones, then the tens, then the hundreds.',
        'Each pass is a counting sort with R equal to 10.',
      ],
      beginner: ['The extra row shows the digit we are sorting by in this pass. The count row shows how many of each digit there are.'],
      run: { op: 'radixSort' },
      after: [
        'Three passes for three digit keys, and not a single compare.',
        'After the tens pass, look at 802 and 2. Both have tens digit 0, and they stayed in the order the ones pass left them.',
      ],
      code: { fn: 'inline void radix_sort' },
      outcome: 'LSD radix sort: a stable counting sort per digit, last digit first. d passes.',
    },
    {
      id: 'why-stable', title: 'Why each pass must be stable', setup: numbers,
      say: [
        'This is the key idea. When the hundreds pass sees two keys with the same hundreds digit, it must keep them as the earlier passes left them.',
        'Those passes already sorted them by their tens and ones. A stable sort keeps that work. An unstable one would scramble it.',
        'So LSD radix sort only works because counting sort is stable.',
      ],
      outcome: 'Each digit pass must be stable, or it undoes the passes before it.',
    },
    {
      id: 'radix-cost', title: 'How fast is radix sort?', setup: numbers,
      say: [
        'Each pass costs N plus R, and there are d passes, one per digit. So radix sort is O of d times N plus R.',
        'For keys with a fixed number of digits, d is a constant, so that is linear in N.',
        'The same idea sorts fixed-length strings, like licence plates or dates, one character at a time.',
        'For strings of different lengths there is MSD radix sort, which starts with the first character instead.',
      ],
      outcome: 'O(d · (N + R)): linear for fixed-width keys. Works on fixed-length strings too; MSD for variable length.',
    },
    {
      id: 'choose', title: 'Which sort should I use?', setup: numbers,
      say: [
        'To finish weeks 4 to 8, here is how to choose.',
        'Small or nearly sorted array: insertion sort. You need stability or a guaranteed N log N: merge sort.',
        'General purpose, in place, fastest on average: quick sort, with a shuffle, and 3-way partitioning if there are many duplicates.',
        'Small integer keys: counting sort. Fixed-width integer or string keys: radix sort.',
      ],
      outcome: 'Small/nearly sorted → insertion. Stable/guaranteed → merge. General → quick. Small int keys → counting. Fixed-width keys → radix.',
    },
    {
      id: 'summary', title: 'Summary', setup: numbers,
      say: [
        'Let us sum up.',
        'Counting sort uses keys as indexes: count, add up, place from the right. O of N plus R, stable, no compares.',
        'LSD radix sort runs a stable counting sort once per digit, from the last digit to the first. O of d times N plus R.',
        'Neither one compares keys, which is how they beat N log N.',
        'Next week: trees and the binary heap. Good luck with the assignment, and well done.',
      ],
      outcome: 'Counting O(N + R), radix O(d(N + R)); both stable, no compares, beat N log N on the right keys.',
    },
  ],
  quiz: [
    {
      q: 'Why can counting sort beat the ~N log N lower bound?',
      options: ['It uses a faster computer', 'The bound only applies to sorts that compare keys; counting sort uses keys as indexes', 'It is not really a sort', 'The bound is only for merge sort'],
      answer: 1,
      why: 'The lower bound counts yes/no compares. Counting sort never compares, so the bound does not apply.',
    },
    {
      q: 'After step 2 of counting sort, count = [2, 4, 6, 7]. What does count[1] = 4 mean?',
      options: ['Key 1 appears 4 times', '4 keys are ≤ 1, so the block of 1s ends just before index 4', 'Key 4 appears once', 'The array has 4 elements'],
      answer: 1,
      why: 'After adding up, count[k] is how many keys are ≤ k: the block for key k ends at index count[k] − 1.',
    },
    {
      q: 'Why does counting sort place elements walking from the right end?',
      options: ['It is faster', 'So equal keys fill their block back to front and keep their original order (stable)', 'To avoid negative indexes', 'It does not matter'],
      answer: 1,
      why: 'With --count[key], the last equal key gets the last slot. Walking from the right keeps them in order.',
    },
    {
      q: 'LSD radix sort on 3-digit numbers sorts by which digit first?',
      options: ['Hundreds', 'Tens', 'Ones', 'The largest digit'],
      answer: 2,
      why: 'Least significant digit first: ones, then tens, then hundreds.',
    },
    {
      q: 'What breaks if each digit pass of LSD radix sort is NOT stable?',
      options: ['Nothing', 'Later passes scramble the order the earlier passes created, so the result is not sorted', 'It needs more memory', 'It becomes N²'],
      answer: 1,
      why: 'Keys with the same digit must keep the order from the previous passes, or that work is lost.',
    },
    {
      q: 'You must sort 10 million 32-bit integers. Which is a reasonable choice, and why not counting sort?',
      options: ['Counting sort: R is small', 'Radix sort: counting sort would need a count array of about 4 billion slots', 'Bubble sort', 'Binary search'],
      answer: 1,
      why: 'R = 2³² is far too big for one count array, but a few digit passes with small R work well.',
    },
  ],
  predict: {
    setup: grades,
    run: { op: 'countingSort' },
    pauseAtLine: 1,
    question: 'count is now [2, 4, 6, 7]. Walking from the right, the first value is a[6] = 1b, with key 1. Where does it go?',
    options: ['aux[3]', 'aux[4]', 'aux[1]'],
    answer: 0,
    why: 'count[1] is 4: the block of 1s ends just before index 4. --count[1] makes it 3, so 1b goes to aux[3], the last slot of its block.',
  },
  playground: {
    kinds: [
      { label: 'tagged small keys', setup: grades, resetText: 'Reset. Equal keys are tagged a, b in their starting order.' },
      { label: 'three-digit numbers', setup: numbers },
      { label: 'random digits', setup: { kind: 'array', values: [3, 1, 4, 1, 5, 9, 2, 6] } },
    ],
  },
};
