// The narrated Week 5 lesson: selection, insertion and Shell sort; stability and adaptivity.
// Same schema as dsa/04-analysis-search/lesson.js. Values like '3a' have key 3 and a tag, to show stability.
import * as engine from '../../assets/sort-engine.js';

const five = { kind: 'array', values: [4, 2, 5, 1, 3] };
const cards = { kind: 'array', values: ['3a', 1, '3b', 2] };
const shell = { kind: 'array', values: [6, 8, 1, 4, 5, 3, 7, 2] };

export default {
  id: 'dsa-05-elementary-sorts',
  course: 'dsa',
  week: 5,
  title: 'Elementary Sorts',
  difficulty: 'Beginner',
  minutes: 15,
  engine,
  sourceFile: 'ElementarySorts.h',
  objectives: [
    'Trace selection sort and explain why it always makes ~N²/2 compares but only N − 1 swaps.',
    'Trace insertion sort and connect its cost to the number of inversions.',
    'Explain stability and adaptivity, and say which sorts have each property.',
    'Explain how Shell sort uses h-sorting with gaps 1, 4, 13, 40… to beat insertion sort.',
  ],
  segments: [
    {
      id: 'rules', title: 'The rules of the game', setup: five,
      say: [
        "Hi, I'm Jenny. Last week we met bubble sort. Today: three more elementary sorts.",
        'All of them play by the same rules. They can only compare two elements with less than, and swap two elements.',
        'So we measure them the same way: count the compares and the swaps. Watch the counters under the bars.',
      ],
      beginner: ['Only using less than means the same code sorts numbers, words, or anything else that can be ordered.'],
      outcome: 'Elementary sorts only compare (<) and swap. Cost = compares + swaps.',
    },
    {
      id: 'selection', title: 'Selection sort', setup: five,
      say: ['Selection sort is the way most people sort cards. Find the smallest, put it first. Then find the smallest of the rest, and so on.'],
      run: { op: 'selectionSort' },
      after: [
        'Ten compares and four swaps. Each swap put one element in its final place, so there are at most N minus 1 swaps.',
        'But the compares are always about N squared over 2: N minus 1, plus N minus 2, and so on.',
      ],
      code: { fn: 'void selection_sort' },
      outcome: 'Selection sort: ~N²/2 compares, ≤ N − 1 swaps. Green = final.',
    },
    {
      id: 'not-adaptive', title: 'Selection sort never takes a shortcut', setup: { kind: 'array', values: [1, 2, 3, 4, 5] },
      say: [
        'What if the array is already sorted, like this one?',
        'Selection sort does not notice. It still scans the whole rest of the array every time: the same N squared over 2 compares.',
        'A sort that runs faster on input that is already nearly sorted is called adaptive. Selection sort is not adaptive.',
      ],
      outcome: 'Selection sort is not adaptive: sorted input still costs ~N²/2 compares.',
    },
    {
      id: 'insertion', title: 'Insertion sort', setup: five,
      say: [
        'Insertion sort works like sorting a hand of cards as you pick them up.',
        'Take the next element, and swap it to the left until the one before it is not bigger.',
      ],
      beginner: ['The part on the left is sorted, but not final yet: a smaller element can still arrive and push in.'],
      run: { op: 'insertionSort' },
      after: [
        'Six swaps. That is exactly the number of pairs that were in the wrong order. We call such a pair an inversion.',
        'Every swap fixes exactly one inversion. So insertion sort costs about one swap per inversion.',
      ],
      code: { fn: 'void insertion_sort' },
      outcome: 'Insertion sort: swap each new element left into place. Swaps = inversions.',
    },
    {
      id: 'adaptive', title: 'Nearly sorted? Insertion sort flies', setup: { kind: 'array', values: [1, 3, 2, 4] },
      say: ['This array has just one inversion: 3 and 2. Watch how little work insertion sort does.'],
      run: { op: 'insertionSort' },
      after: [
        'One swap, and only a few compares. On a sorted array it is N minus 1 compares and no swaps: O of N.',
        'Insertion sort is adaptive. In the worst case, a reversed array, it is still about N squared over 2.',
      ],
      code: { fn: 'while (j > 0 && a[j] < a[j - 1])' },
      outcome: 'Adaptive: sorted input O(N); random ~N²/4; reversed ~N²/2.',
    },
    {
      id: 'stability', title: 'Stability', setup: cards,
      say: [
        'Now stability. These cards have two threes: 3 a came first, then 3 b.',
        'A sort is stable if equal keys keep the order they came in. That matters when you sort by one field after another, like by name and then by city.',
        'Watch what selection sort does with them.',
      ],
      run: { op: 'selectionSort' },
      after: [
        '3 b now comes before 3 a. One long swap carried 3 a over 3 b. Selection sort is not stable.',
        'Insertion sort only ever swaps neighbours, and it stops at an equal key. So it is stable. Bubble sort is stable too.',
        'Try both on the tagged array in the playground.',
      ],
      code: { fn: 'void selection_sort' },
      outcome: 'Stable = equal keys keep their order. Insertion and bubble: stable. Selection: not.',
    },
    {
      id: 'shell', title: 'Shell sort', setup: shell,
      say: [
        'Insertion sort is slow on big messy arrays because each swap moves an element only one step.',
        'Shell sort fixes that. First it sorts elements that are h apart, so one swap can move an element h steps at once.',
        'Then it makes h smaller, and ends with h equal to 1, a normal insertion sort. By then the array is almost sorted.',
      ],
      beginner: ['An array is h-sorted if every element is no bigger than the one h places to its right.'],
      run: { op: 'shellSort' },
      after: ['The first pass with h equal to 4 needed only four compares, and it moved the small values far to the left in one swap each.'],
      code: { fn: 'void shell_sort' },
      outcome: 'Shell sort: h-sort for shrinking gaps, ending with h = 1 (insertion sort).',
    },
    {
      id: 'gaps', title: 'Choosing the gaps', setup: shell,
      say: [
        'Which gaps? A simple good choice is 3 h plus 1: 1, 4, 13, 40, 121, and so on. We start with the biggest gap below N over 3.',
        'With these gaps, the worst case is about N to the power 1.5. That is much better than N squared, and it needs no extra memory.',
        'Shell sort is not stable: the long jumps can carry an element past an equal one.',
      ],
      code: { fn: 'while (h < n / 3)' },
      outcome: 'Gaps 3h + 1 (1, 4, 13, 40…): ~N^1.5 worst case, in place, not stable.',
    },
    {
      id: 'summary', title: 'Summary', setup: five,
      say: [
        'Let us sum up.',
        'Selection sort: always N squared over 2 compares, but the fewest swaps. Not stable, not adaptive.',
        'Insertion sort: one swap per inversion. Stable, and very fast on nearly sorted data.',
        'Shell sort: insertion sort with big gaps first. About N to the 1.5, in place, not stable.',
        'Next week we break the N squared barrier for good, with merge sort. Well done.',
      ],
      outcome: 'Selection: few swaps. Insertion: stable + adaptive. Shell: fast, in place, unstable.',
    },
  ],
  quiz: [
    {
      q: 'How many swaps does selection sort make on an array of N elements, at most?',
      options: ['N − 1', 'N²/2', 'N log N', 'It depends on the number of inversions'],
      answer: 0,
      why: 'One swap per position i, and the last element is placed for free.',
    },
    {
      q: 'Which input makes insertion sort run in linear time?',
      options: ['A reversed array', 'A random array', 'An already sorted array', 'An array of distinct keys'],
      answer: 2,
      why: 'No inversions means no swaps: each new element is compared once and stays put.',
    },
    {
      q: 'How many inversions does [3, 1, 2] have, and so how many swaps does insertion sort make?',
      options: ['1', '2', '3', '0'],
      answer: 1,
      why: 'The pairs (3, 1) and (3, 2) are out of order: 2 inversions, so 2 swaps.',
    },
    {
      q: 'You sort students by name, then by city with a stable sort. What is true?',
      options: ['Names are now random within each city', 'Within each city, students are still sorted by name', 'The result is sorted by name only', 'Stability only matters for numbers'],
      answer: 1,
      why: 'A stable sort keeps equal cities in their previous order, which was by name.',
    },
    {
      q: 'Which of these sorts is stable?',
      options: ['Selection sort', 'Shell sort', 'Insertion sort', 'None of them'],
      answer: 2,
      why: 'Insertion sort only swaps neighbours and stops at an equal key. Selection and Shell sort jump over equal keys.',
    },
    {
      q: 'For N = 100, which gaps does Shell sort with the 3h + 1 sequence use?',
      options: ['40, 13, 4, 1', '121, 40, 13, 4, 1', '50, 25, 12, 6, 3, 1', '13, 4, 1'],
      answer: 0,
      why: 'h grows while h < N / 3 = 33: 1, 4, 13, 40. Then it shrinks: 40, 13, 4, 1.',
    },
  ],
  predict: {
    setup: { kind: 'array', values: [2, 4, 5, 3] },
    run: { op: 'insertionSort' },
    pauseAtLine: 3,
    question: '3 was just swapped left past 5. Now a[j - 1] is 4 and a[j] is 3. What does insertion sort do next?',
    options: ['Swap again: 3 < 4', 'Stop: 3 is in place'],
    answer: 0,
    why: '3 < 4, so the while loop swaps again. Only then is 2 ≤ 3, and it stops.',
  },
  playground: {
    kinds: [
      { label: 'random array', setup: { kind: 'array', values: [7, 3, 9, 1, 5, 8, 2, 6] } },
      { label: 'nearly sorted array', setup: { kind: 'array', values: [1, 2, 4, 3, 5, 6, 8, 7] } },
      { label: 'reversed array', setup: { kind: 'array', values: [8, 7, 6, 5, 4, 3, 2, 1] } },
      { label: 'tagged array', setup: { kind: 'array', values: ['2a', 3, '1a', '2b', '1b', '2c'] }, resetText: 'Reset. Equal keys are tagged a, b, c in their starting order.' },
    ],
  },
};
