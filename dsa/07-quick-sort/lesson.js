// The narrated Week 7 lesson: partitioning, quick sort, its average and worst case, the shuffle,
// and 3-way partitioning for duplicate keys. Same schema as dsa/06-merge-sort/lesson.js.
import * as engine from '../../assets/sort-engine.js';

const seven = { kind: 'array', values: [5, 8, 2, 9, 1, 7, 3] };
const eight = { kind: 'array', values: [5, 8, 2, 9, 1, 7, 3, 6] };
const dups = { kind: 'array', values: [3, 5, 3, 1, 3, 6, 2, 3] };

export default {
  id: 'dsa-07-quick-sort',
  course: 'dsa',
  week: 7,
  title: 'Quick Sort',
  difficulty: 'Intermediate',
  minutes: 15,
  engine,
  sourceFile: 'QuickSort.h',
  objectives: [
    'Trace partition with a pivot and the two pointers i and j.',
    'Trace quick sort and explain why the pivot is final after each partition.',
    'Explain the average case (~1.39 N log N), the worst case (~N²/2) and why we shuffle first.',
    'Use 3-way partitioning to handle many duplicate keys.',
    'Compare quick sort with merge sort: memory, stability and speed.',
  ],
  segments: [
    {
      id: 'idea', title: 'The idea', setup: seven,
      say: [
        "Hi, I'm Jenny. Today, quick sort: in practice, the fastest general purpose sort.",
        'Like merge sort it divides and conquers, but the other way round. Merge sort splits first and does the work when merging.',
        'Quick sort does the work first. It picks one value, the pivot, and moves smaller values to its left and bigger ones to its right. That is called partitioning.',
        'Then the pivot is in its final place, and we sort the left and right parts the same way.',
      ],
      outcome: 'Quick sort: partition around a pivot (the pivot is now final), then sort both sides.',
    },
    {
      id: 'partition', title: 'Partitioning', setup: seven,
      say: [
        'Our pivot is the first value, 5. i scans from the left for a value that belongs on the right. j scans from the right for a value that belongs on the left.',
        'When both stop, we swap the two values. When the pointers cross, we are done.',
      ],
      beginner: ['Belongs on the right means: not smaller than the pivot. Belongs on the left means: not bigger than the pivot.'],
      run: { op: 'partition' },
      after: [
        '5 is now in its final place: index 3. Everything on its left is smaller, everything on its right is bigger.',
        'i and j each moved across the array once, so partitioning is O of N. And it needed no extra array: it works in place.',
      ],
      code: { fn: 'int partition' },
      outcome: 'Partition: i finds a value ≥ pivot, j a value ≤ pivot, swap; stop when they cross; swap pivot to j.',
    },
    {
      id: 'equal-keys', title: 'Why stop on equal keys?', setup: dups,
      say: [
        'Notice both scans also stop on values equal to the pivot, and swap them.',
        'That sounds like wasted work. But think of an array where every value is the same.',
        'If equal values never stopped the scans, i would run all the way to the end, and the pivot would land at the very edge. Every partition would be lopsided: N squared.',
        'Stopping on equal keys puts the pivot in the middle instead, so the two parts stay balanced.',
      ],
      code: { fn: 'while (i <= hi && a[i] < pivot)' },
      outcome: 'Both scans stop on keys equal to the pivot, so many duplicates still split evenly.',
    },
    {
      id: 'quicksort', title: 'Quick sort', setup: eight,
      say: ['Now the whole sort. Each step below is one complete partition. Green values are final.'],
      run: { op: 'quickSort' },
      after: [
        'Every pivot ended in its final place, and the parts shrank until they had one element or none.',
        'Unlike merge sort, nothing happens after the recursive calls: no merging, no aux array.',
      ],
      code: { fn: 'void quick_sort(std::vector<T>& a, int lo, int hi)' },
      outcome: 'quick_sort(lo, hi): partition, then sort(lo, p − 1) and sort(p + 1, hi).',
    },
    {
      id: 'average', title: 'How fast on average?', setup: eight,
      say: [
        'The best pivot is the median: it splits the array exactly in half, and we get log N levels, like merge sort.',
        'A random pivot is usually good enough. On average quick sort makes about 1.39 N log N compares.',
        'That is a few more compares than merge sort, but it moves less data and needs no aux array, so in practice it is usually faster.',
      ],
      outcome: 'Average ~1.39 N log N compares, in place, less data movement than merge sort.',
    },
    {
      id: 'worst', title: 'The worst case, and the shuffle', setup: { kind: 'array', values: [1, 2, 3, 4, 5, 6] },
      say: ['But watch what happens on an array that is already sorted.'],
      run: { op: 'quickSort' },
      after: [
        'Every pivot was the smallest value, so every partition removed just one element. That is N levels, and about N squared over 2 compares.',
        'The fix is simple: shuffle the array first. Then a bad run is about as likely as being struck by lightning.',
        'That is why the C++ starts with a shuffle. The animation skips it, so you can follow the steps.',
      ],
      code: { fn: 'void quick_sort(std::vector<T>& a) {' },
      outcome: 'Sorted input + first-element pivot = ~N²/2. Shuffle first to make that practically impossible.',
    },
    {
      id: 'three-way', title: '3-way partitioning', setup: dups,
      say: [
        'With many duplicates we can do even better. This array has four 3s.',
        "Dijkstra's 3-way partition splits it into three parts: smaller than the pivot, equal to it, and bigger.",
        'lt marks the end of the smaller part, gt the start of the bigger part, and i scans the middle.',
      ],
      run: { op: 'partition3' },
      after: [
        'All four 3s are now final in one pass. The recursion only continues on the smaller and bigger parts.',
        'If there are only a few different keys, 3-way quick sort runs in linear time.',
      ],
      code: { fn: 'void quick_sort_3way(std::vector<T>& a, int lo, int hi)' },
      outcome: '3-way: < pivot | = pivot | > pivot in one pass. Equal keys are finished at once.',
    },
    {
      id: 'practice', title: 'Quick sort in practice', setup: eight,
      say: [
        'A few practical points.',
        'Quick sort is not stable: the long swaps in partition can carry a value past an equal one.',
        'Like merge sort, it gets faster if tiny subarrays are left to insertion sort.',
        'And partition alone can find the k-th smallest value without sorting everything: partition, then continue only on the side where k is. That is called quick select, and it is linear on average.',
      ],
      beginner: ['For example, the median of a million values, without sorting them all.'],
      outcome: 'Not stable. Cutoff to insertion sort for tiny parts. Quick select: k-th smallest in O(N) average.',
    },
    {
      id: 'summary', title: 'Summary', setup: eight,
      say: [
        'Let us sum up.',
        'Quick sort partitions around a pivot, which lands in its final place, then sorts both sides.',
        'On average it takes about 1.39 N log N compares, in place, and it is usually the fastest sort in practice.',
        'Shuffle first to avoid the N squared worst case, and use 3-way partitioning when there are many duplicates.',
        'Next week: radix and counting sort, which never compare keys at all. Well done.',
      ],
      outcome: 'Partition → pivot final → recurse. ~1.39 N log N average, in place, not stable. Shuffle; 3-way for duplicates.',
    },
  ],
  quiz: [
    {
      q: 'After one partition of a[lo..hi] returns p, what is guaranteed?',
      options: ['a[lo..hi] is sorted', 'a[p] is in its final place: nothing bigger on its left, nothing smaller on its right', 'a[p] is the median', 'The left part is sorted'],
      answer: 1,
      why: 'Only the pivot is final. Both sides still need sorting.',
    },
    {
      q: 'Quick sort without a shuffle, always taking a[lo] as the pivot, gets an already sorted array. What happens?',
      options: ['It runs in N log N', 'It takes ~N²/2 compares: every partition removes just one element', 'It crashes', 'It sorts in linear time'],
      answer: 1,
      why: 'The pivot is always the smallest value, so the recursion goes N levels deep.',
    },
    {
      q: 'Why do both scans in partition stop on keys equal to the pivot?',
      options: ['To make quick sort stable', 'So arrays with many equal keys still split into two balanced halves', 'It is required by C++', 'To save memory'],
      answer: 1,
      why: 'Otherwise an all-equal array sends the pivot to the edge every time: quadratic.',
    },
    {
      q: 'Which statement compares quick sort and merge sort correctly?',
      options: ['Quick sort is stable, merge sort is not', 'Quick sort needs an aux array', 'Quick sort works in place; merge sort needs N extra memory', 'Merge sort has a quadratic worst case'],
      answer: 2,
      why: 'Merge sort is stable with a guaranteed N log N but needs aux; quick sort is in place but not stable.',
    },
    {
      q: '3-way partitioning of [2, 1, 2, 3, 2] with pivot 2 gives which middle block?',
      options: ['[2]', '[2, 2]', '[2, 2, 2]', 'It depends on the shuffle'],
      answer: 2,
      why: 'All keys equal to the pivot end up together in the middle, final: three 2s.',
    },
    {
      q: 'You need the median of N values. What is the fastest approach on average?',
      options: ['Sort, then take the middle: N log N', 'Quick select: partition and continue on one side, ~linear', 'Binary search', 'Insertion sort'],
      answer: 1,
      why: 'Quick select only follows the side that contains position k, so the work shrinks each round: linear on average.',
    },
  ],
  predict: {
    setup: seven,
    run: { op: 'partition' },
    pauseAtLine: 3,
    question: 'The pivot is 5. i stopped at 8 and j stopped at 3, and i is still left of j. What happens next?',
    options: ['Swap a[i] and a[j]', 'Swap the pivot into a[j]', 'Move i further right'],
    answer: 0,
    why: '8 belongs on the right and 3 on the left, and the pointers have not crossed, so swap them and move both on.',
  },
  playground: {
    kinds: [
      { label: 'random array', setup: { kind: 'array', values: [7, 3, 9, 1, 5, 8, 2, 6] } },
      { label: 'sorted array', setup: { kind: 'array', values: [1, 2, 3, 4, 5, 6, 7, 8] } },
      { label: 'many duplicates', setup: { kind: 'array', values: [2, 1, 2, 3, 1, 2, 3, 2] } },
      { label: 'reversed array', setup: { kind: 'array', values: [8, 7, 6, 5, 4, 3, 2, 1] } },
    ],
  },
};
