// Searching and sorting logic for Weeks 4–8, for the bars view and Jenny. Same idea as the other engines:
// no DOM, every operation returns the exact steps to show, and each pseudocode line matches the C++.
//
// State: { kind: 'array', a: [values] }; after an operation also stats: { compares, swaps, ... } (shown under the bars)
//   Values are numbers, or strings like '2a' / '2b' (key 2, tagged so stability is visible).
//   kind 'growth' is a still picture of f(N) for the orders of growth: { kind, a: [counts], labels, n }.
// A step is { state, line, text, roles }. Roles hold indexes into a:
//   ptr: { name: index }  compare: [i, j]  swap: [i, j]  sorted: [indexes]  dim: [indexes]  found: index  write: index or [indexes]
// Merge ops add state.aux (a second row); its roles are auxPtr: { name: index } and auxHot: [indexes].
// Counting/radix sort add state.count (a third row, role countHot) and may rename the aux row (state.auxLabel).

const clone = s => JSON.parse(JSON.stringify(s));
export const key = v => (typeof v === 'number' ? v : parseInt(v, 10));

export function create(setup = {}) {
  if (Array.isArray(setup)) setup = { values: setup };
  const { kind = 'array', values = [], n = 8 } = setup;
  if (kind === 'growth') {
    const lg = Math.log2(n);
    return { kind, n, labels: ['1', 'log N', 'N', 'N log N', 'N²'], a: [1, lg, n, n * lg, n * n].map(x => Math.round(x)) };
  }
  if (kind !== 'array') throw new Error(`Unknown kind: ${kind}`);
  return { kind, a: [...values] };
}

export const toArray = s => [...s.a];
export const isSorted = a => a.every((v, i) => i === 0 || key(a[i - 1]) <= key(v));
const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);

export const OPS = {
  linearSearch: {
    title: 'Linear search', args: ['value'],
    complexity: { time: 'O(N)', space: 'O(1)', why: 'In the worst case (not there, or last) we look at all N elements. Works on any array, sorted or not.' },
    pseudocode: [
      'for i = 0 to n - 1:',
      '    if a[i] == target: return i',
      'return -1  // not found',
    ],
  },
  binarySearch: {
    title: 'Binary search', args: ['value'],
    complexity: { time: 'O(log N)', space: 'O(1)', why: 'Every comparison throws away half of what is left, so at most about log₂ N + 1 comparisons. The array must be sorted.' },
    pseudocode: [
      'lo = 0, hi = n - 1',
      'while lo <= hi:',
      '    mid = lo + (hi - lo) / 2',
      '    if target < a[mid]: hi = mid - 1  // left',
      '    else if a[mid] < target: lo = mid + 1  // right',
      '    else: return mid  // found',
      'return -1  // not found',
    ],
  },
  bubbleSort: {
    title: 'Bubble sort', args: [],
    complexity: { time: 'O(N²)', space: 'O(1)', why: 'About N²/2 comparisons in the worst case. With the swapped flag, an already sorted array takes one pass: O(N).' },
    pseudocode: [
      'for end = n - 1 down to 1:',
      '    swapped = false',
      '    for j = 0 to end - 1:',
      '        if a[j + 1] < a[j]:',
      '            swap(a[j], a[j + 1]); swapped = true',
      '    if not swapped: stop   // already sorted',
    ],
  },
  selectionSort: {
    title: 'Selection sort', args: [],
    complexity: { time: 'O(N²)', space: 'O(1)', why: 'Always ~N²/2 comparisons, even on sorted input (not adaptive). But only N - 1 swaps: the fewest data moves of any sort here. Not stable.' },
    pseudocode: [
      'for i = 0 to n - 2:',
      '    min = i',
      '    for j = i + 1 to n - 1:',
      '        if a[j] < a[min]: min = j',
      '    swap(a[i], a[min])   // a[i] is final',
    ],
  },
  insertionSort: {
    title: 'Insertion sort', args: [],
    complexity: { time: 'O(N²)', space: 'O(1)', why: 'Worst case (reversed) ~N²/2 compares and swaps; one swap per inversion. Nearly sorted input is fast: O(N) when already sorted. Stable.' },
    pseudocode: [
      'for i = 1 to n - 1:',
      '    j = i',
      '    while j > 0 and a[j] < a[j - 1]:',
      '        swap(a[j], a[j - 1]); j = j - 1',
    ],
  },
  shellSort: {
    title: 'Shell sort', args: [],
    complexity: { time: 'about O(N^1.5)', space: 'O(1)', why: 'With the 3h + 1 gaps the worst case is O(N^1.5). Big gaps move elements far in one swap, so the final h = 1 pass has little left to do. Not stable.' },
    pseudocode: [
      'h = 1; while h < n / 3: h = 3h + 1   // 1, 4, 13, 40...',
      'while h >= 1:',
      '    for i = h to n - 1:   // insertion sort, gap h',
      '        j = i',
      '        while j >= h and a[j] < a[j - h]:',
      '            swap(a[j], a[j - h]); j = j - h',
      '    h = h / 3',
    ],
  },
  merge: {
    title: 'Merge', args: ['lo', 'mid', 'hi'],
    complexity: { time: 'O(N)', space: 'O(N)', why: 'Each of the N elements is copied to aux once and written back once, with at most N − 1 compares. The aux array is the extra memory.' },
    pseudocode: [
      'copy a[lo..hi] into aux[lo..hi]',
      'i = lo, j = mid + 1',
      'for k = lo to hi:',
      '    if i > mid: a[k] = aux[j++]   // left used up',
      '    else if j > hi: a[k] = aux[i++]   // right used up',
      '    else if aux[j] < aux[i]: a[k] = aux[j++]',
      '    else: a[k] = aux[i++]   // equal: left first',
    ],
  },
  mergeSort: {
    title: 'Merge sort (top-down)', args: [],
    complexity: { time: 'O(N log N)', space: 'O(N)', why: 'log₂ N levels of halving, and every level merges N elements in total. Between ½N log N and N log N compares on any input. Stable, not in place.' },
    pseudocode: [
      'sort(lo, hi):',
      '    if hi <= lo: return   // 0 or 1 element',
      '    mid = lo + (hi - lo) / 2',
      '    sort(lo, mid)',
      '    sort(mid + 1, hi)',
      '    merge(lo, mid, hi)',
    ],
  },
  mergeSortBU: {
    title: 'Merge sort (bottom-up)', args: [],
    complexity: { time: 'O(N log N)', space: 'O(N)', why: 'Passes with width 1, 2, 4, 8…: about log₂ N passes, each merging all N elements. No recursion.' },
    pseudocode: [
      'for len = 1; len < n; len = 2 × len:',
      '    for lo = 0; lo < n - len; lo = lo + 2 × len:',
      '        merge(lo, lo + len - 1, min(lo + 2 × len - 1, n - 1))',
    ],
  },
  partition: {
    title: 'Partition', args: ['lo', 'hi'],
    complexity: { time: 'O(N)', space: 'O(1)', why: 'i only moves right and j only moves left until they cross, so each element is looked at about once. No extra array: it works in place.' },
    pseudocode: [
      'pivot = a[lo]; i = lo + 1; j = hi',
      'loop:',
      '    while i <= hi and a[i] < pivot: i++',
      '    while pivot < a[j]: j--',
      '    if i >= j: break   // the pointers crossed',
      '    swap(a[i], a[j]); i++; j--',
      'swap(a[lo], a[j])   // pivot into its final place',
      'return j',
    ],
  },
  quickSort: {
    title: 'Quick sort', args: [],
    complexity: { time: 'O(N log N) average', space: 'O(log N)', why: 'About 1.39 N log N compares on average, and in place. The worst case is ~N²/2 (an already sorted array without the shuffle). Not stable.' },
    pseudocode: [
      'shuffle(a)   // protects against bad input',
      'sort(lo, hi):',
      '    if hi <= lo: return',
      '    p = partition(lo, hi)   // a[p] is final',
      '    sort(lo, p - 1)',
      '    sort(p + 1, hi)',
    ],
  },
  partition3: {
    title: '3-way partition', args: ['lo', 'hi'],
    complexity: { time: 'O(N)', space: 'O(1)', why: 'One pass with i. Everything equal to the pivot ends up in the middle, already final, so it is never looked at again.' },
    pseudocode: [
      'pivot = a[lo]; lt = lo; i = lo + 1; gt = hi',
      'while i <= gt:',
      '    if a[i] < pivot: swap(a[lt], a[i]); lt++; i++',
      '    else if pivot < a[i]: swap(a[i], a[gt]); gt--',
      '    else: i++   // equal: leave it in the middle',
      'now a[lo..lt-1] < pivot = a[lt..gt] < a[gt+1..hi]',
    ],
  },
  quickSort3: {
    title: 'Quick sort (3-way)', args: [],
    complexity: { time: 'O(N log N), O(N) if few keys', space: 'O(log N)', why: 'Like quick sort, but every run of keys equal to the pivot is finished in one pass. With only a few distinct keys it is linear.' },
    pseudocode: [
      'shuffle(a)',
      'sort(lo, hi):',
      '    if hi <= lo: return',
      '    3-way partition a[lo..hi] into < pivot, = pivot, > pivot',
      '    sort(lo, lt - 1)',
      '    sort(gt + 1, hi)',
    ],
  },
  countingSort: {
    title: 'Counting sort', args: [],
    complexity: { time: 'O(N + R)', space: 'O(N + R)', why: 'Two passes over the N elements and one over the R possible keys. No compares at all. Needs aux (N) and count (R). Stable.' },
    pseudocode: [
      'for each x in a: count[key(x)]++   // 1. count each key',
      'for k = 1 to R - 1: count[k] += count[k - 1]   // 2. how many keys ≤ k',
      'for i = n - 1 down to 0:   // 3. place from the right',
      '    aux[--count[key(a[i])]] = a[i]',
      'copy aux back into a',
    ],
  },
  radixSort: {
    title: 'LSD radix sort', args: [],
    complexity: { time: 'O(d · (N + R))', space: 'O(N + R)', why: 'd passes of counting sort, one per digit (R = 10 here). For keys with a fixed number of digits that is linear in N. No compares.' },
    pseudocode: [
      'for exp = 1; max / exp > 0; exp = exp × 10:',
      '    counting sort a by the digit (x / exp) % 10   // stable!',
    ],
  },
};

function recorder(input, stats = { compares: 0, swaps: 0 }) {
  const state = clone(input);
  delete state.aux; delete state.count; delete state.auxLabel;  // extra rows belong to the op that made them
  state.stats = stats;
  const steps = [];
  const record = (line, text, roles = {}) => steps.push({ state: clone(state), line, text, roles: clone(roles) });
  const less = (x, y) => { state.stats.compares++; return key(x) < key(y); };
  const swap = (i, j) => { [state.a[i], state.a[j]] = [state.a[j], state.a[i]]; state.stats.swaps++; };
  return { state, steps, record, less, swap };
}

function result(op, steps, state, ok = true, message = '') {
  const meta = OPS[op];
  return { op, kind: state.kind, title: meta.title, pseudocode: meta.pseudocode, complexity: meta.complexity, steps, state, ok, message };
}

// ---------- searching ----------
function linearSearch(input, target) {
  const { state, steps, record } = recorder(input, { compares: 0 });
  const a = state.a;
  for (let i = 0; i < a.length; i++) {
    state.stats.compares++;
    if (key(a[i]) === target) {
      record(1, `a[${i}] is ${a[i]}. Found it at index ${i} after ${i + 1} comparison${i ? 's' : ''}.`, { ptr: { i }, found: i, dim: range(0, i - 1) });
      return result('linearSearch', steps, state, true, `Found ${target} at index ${i}.`);
    }
    record(1, `a[${i}] is ${a[i]}, not ${target}. Move on.`, { ptr: { i }, compare: [i], dim: range(0, i - 1) });
  }
  record(2, `We checked all ${a.length} elements and ${target} is not there. Return -1.`, { dim: range(0, a.length - 1) });
  return result('linearSearch', steps, state, true, `${target} is not in the array (-1).`);
}

function binarySearch(input, target) {
  const { state, steps, record } = recorder(input, { compares: 0 });
  const a = state.a;
  if (!isSorted(a)) {
    record(0, 'Binary search only works on a sorted array. This one is not sorted, so the answer could be wrong. Sort it first.');
    return result('binarySearch', steps, state, false, 'Binary search needs a sorted array.');
  }
  let lo = 0, hi = a.length - 1;
  const outside = () => [...range(0, lo - 1), ...range(hi + 1, a.length - 1)];
  record(0, `Search the whole array: lo = 0, hi = ${hi}.`, { ptr: { lo, hi } });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    record(2, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}. a[mid] is ${a[mid]}.`, { ptr: { lo, mid, hi }, compare: [mid], dim: outside() });
    state.stats.compares++;
    if (target < key(a[mid])) {
      hi = mid - 1;
      record(3, `${target} < ${a[mid]}, so it can only be on the left. hi = ${hi}.`, { ptr: { lo, hi }, dim: outside() });
    } else if (target > key(a[mid])) {
      lo = mid + 1;
      record(4, `${target} > ${a[mid]}, so it can only be on the right. lo = ${lo}.`, { ptr: { lo, hi }, dim: outside() });
    } else {
      const c = state.stats.compares;
      record(5, `${target} == a[${mid}]. Found it at index ${mid} after ${c} comparison${c > 1 ? 's' : ''}.`, { ptr: { mid }, found: mid, dim: outside() });
      return result('binarySearch', steps, state, true, `Found ${target} at index ${mid}.`);
    }
  }
  record(6, `lo (${lo}) passed hi (${hi}): nothing is left to search. ${target} is not there. Return -1.`, { dim: range(0, a.length - 1) });
  return result('binarySearch', steps, state, true, `${target} is not in the array (-1).`);
}

// ---------- bubble sort ----------
function bubbleSort(input) {
  const { state, steps, record, less, swap } = recorder(input);
  const a = state.a, n = a.length;
  const done = () => result('bubbleSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
  if (n < 2) { record(0, 'Zero or one element is already sorted.', { sorted: range(0, n - 1) }); return done(); }
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    const sorted = range(end + 1, n - 1);
    for (let j = 0; j < end; j++) {
      if (less(a[j + 1], a[j])) {
        swap(j, j + 1);
        swapped = true;
        record(4, `${a[j + 1]} > ${a[j]}: swap them. The bigger one bubbles right.`, { ptr: { j }, swap: [j, j + 1], sorted });
      } else {
        record(3, `${a[j]} ≤ ${a[j + 1]}: already in order, no swap.`, { ptr: { j }, compare: [j, j + 1], sorted });
      }
    }
    if (!swapped) {
      record(5, 'No swaps in this whole pass, so every neighbour is in order. The array is sorted: stop early.', { sorted: range(0, n - 1) });
      return done();
    }
    record(0, end > 1 ? `End of pass: ${a[end]} is the biggest of the rest, so it is in its final place.`
      : `End of the last pass: ${a[0]} and ${a[1]} are in place too. Sorted.`, { sorted: range(end > 1 ? end : 0, n - 1) });
  }
  return done();
}

// ---------- selection sort ----------
// One step per new minimum (not per comparison), so the narration stays short; the compares counter still counts every one.
function selectionSort(input) {
  const { state, steps, record, less, swap } = recorder(input);
  const a = state.a, n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    const sorted = range(0, i - 1);
    record(1, `Find the smallest of a[${i}..${n - 1}]. Start with min = ${i} (${a[i]}).`, { ptr: { i, min }, sorted });
    for (let j = i + 1; j < n; j++) {
      if (less(a[j], a[min])) {
        min = j;
        record(3, `a[${j}] = ${a[j]} is smaller. min = ${j}.`, { ptr: { i, j, min }, compare: [j], sorted });
      }
    }
    const before = a[i];
    swap(i, min);
    record(4, min === i ? `${a[i]} was already the smallest. It stays at index ${i} and is final.`
      : `Scanned to the end. Swap the minimum ${a[i]} into index ${i} (${before} goes to index ${min}).`,
    { ptr: { i, min }, swap: min === i ? [] : [i, min], sorted: range(0, i) });
  }
  record(0, n < 2 ? 'Zero or one element is already sorted.' : 'Only one element is left, so it must be the largest. Sorted.', { sorted: range(0, n - 1) });
  return result('selectionSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
}

// ---------- insertion sort ----------
function insertionSort(input) {
  const { state, steps, record, less, swap } = recorder(input);
  const a = state.a, n = a.length;
  for (let i = 1; i < n; i++) {
    record(1, `Take ${a[i]} (index ${i}). Everything to its left is sorted so far.`, { ptr: { i, j: i }, sorted: range(0, i - 1) });
    let j = i;
    while (j > 0 && less(a[j], a[j - 1])) {
      swap(j, j - 1);
      j--;
      record(3, `${a[j]} < ${a[j + 1]}: swap them. j = ${j}.`, { ptr: { i, j }, swap: [j, j + 1], sorted: range(0, i) });
    }
    record(2, j === 0 ? `${a[0]} reached the front. It is in place among the first ${i + 1}.`
      : `${a[j - 1]} ≤ ${a[j]}, so stop. ${a[j]} is in place among the first ${i + 1}.`,
    { ptr: { i, j }, compare: j > 0 ? [j - 1, j] : [], sorted: range(0, i) });
  }
  if (n < 2) record(0, 'Zero or one element is already sorted.', { sorted: range(0, n - 1) });
  return result('insertionSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
}

// ---------- Shell sort ----------
// For h > 1 every comparison is a step (that is the new idea); the final h = 1 pass records only swaps and stops.
function shellSort(input) {
  const { state, steps, record, less, swap } = recorder(input);
  const a = state.a, n = a.length;
  let h = 1;
  while (h < Math.floor(n / 3)) h = 3 * h + 1;
  record(0, h > 1 ? `n = ${n}, so the gaps are ${[h, ...gapsBelow(h)].join(', ')}. Start with h = ${h}.` : `n = ${n} is small, so h is just 1: plain insertion sort.`);
  while (h >= 1) {
    record(1, h > 1 ? `h-sort with h = ${h}: insertion sort on elements ${h} apart.` : 'Last pass, h = 1: an ordinary insertion sort, on an almost sorted array.');
    for (let i = h; i < n; i++) {
      let j = i;
      while (j >= h && less(a[j], a[j - h])) {
        swap(j, j - h);
        record(5, h > 1 ? `${a[j]} > ${a[j - h]}, ${h} apart: swap them. One swap moves an element a long way.` : `${a[j - 1]} < ${a[j]}: swap them.`, { ptr: { i, j: j - h }, swap: [j - h, j] });
        j -= h;
      }
      if (h > 1 && j >= h) record(4, `${a[j - h]} ≤ ${a[j]} (${h} apart): in order.`, { ptr: { i, j }, compare: [j - h, j] });
    }
    record(6, h > 1 ? `The array is now ${h}-sorted: every element is ≤ the one ${h} to its right. h = ${h} / 3 = ${Math.floor(h / 3)}.`
      : 'h = 1 / 3 = 0, so we are done. Sorted.', h > 1 ? {} : { sorted: range(0, n - 1) });
    h = Math.floor(h / 3);
  }
  return result('shellSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
}
const gapsBelow = h => { const out = []; while (h > 1) { h = Math.floor(h / 3); out.push(h); } return out; };

// ---------- merge sort ----------
// Merges a[lo..mid] and a[mid+1..hi] (both sorted) through aux. With each: one step per element written (for the
// narrated merge); without it, merge runs silently and the caller records one step for the whole merge.
function mergeInto(state, lo, mid, hi, each) {
  const { a, aux } = state;
  for (let k = lo; k <= hi; k++) aux[k] = a[k];
  each?.(0, `Copy a[${lo}..${hi}] into aux. Left half: ${aux.slice(lo, mid + 1).join(', ')}. Right half: ${aux.slice(mid + 1, hi + 1).join(', ')}.`, { auxHot: range(lo, hi) });
  let i = lo, j = mid + 1;
  each?.(1, `i points at the start of the left half, j at the start of the right half.`, { ptr: { k: lo }, auxPtr: { i, j } });
  for (let k = lo; k <= hi; k++) {
    // i and j as they were when compared; a half that is used up loses its pointer
    const roles = taken => ({ ptr: { k }, write: k, auxPtr: { ...(i <= mid && { i }), ...(j <= hi && { j }) }, auxHot: [taken] });
    let line, text, r;
    if (i > mid) { line = 3; r = roles(j); text = `The left half is used up, so take ${aux[j]} from the right.`; a[k] = aux[j++]; }
    else if (j > hi) { line = 4; r = roles(i); text = `The right half is used up, so take ${aux[i]} from the left.`; a[k] = aux[i++]; }
    else {
      state.stats.compares++;
      if (key(aux[j]) < key(aux[i])) { line = 5; r = roles(j); text = `${aux[j]} < ${aux[i]}: the right one is smaller. a[${k}] = ${aux[j]}.`; a[k] = aux[j++]; }
      else { line = 6; r = roles(i); text = key(aux[i]) === key(aux[j]) ? `${aux[i]} and ${aux[j]} are equal: take the left one first, so the sort stays stable. a[${k}] = ${aux[i]}.`
        : `${aux[i]} < ${aux[j]}: the left one is smaller. a[${k}] = ${aux[i]}.`; a[k] = aux[i++]; }
    }
    state.stats.writes++;
    each?.(line, text, r);
  }
}

function merge(input, lo = 0, mid, hi) {
  const { state, steps, record } = recorder(input, { compares: 0, writes: 0 });
  const n = state.a.length;
  hi ??= n - 1;
  mid ??= lo + Math.floor((hi - lo) / 2);
  state.aux = Array(n).fill(null);
  const outside = [...range(0, lo - 1), ...range(hi + 1, n - 1)];
  if (!isSorted(state.a.slice(lo, mid + 1)) || !isSorted(state.a.slice(mid + 1, hi + 1))) {
    record(0, 'Merge needs two sorted halves. One of these halves is not sorted, so the result would not be sorted either.');
    return result('merge', steps, state, false, 'Both halves must be sorted before merging.');
  }
  mergeInto(state, lo, mid, hi, (line, text, roles) => record(line, text, { ...roles, dim: outside }));
  record(2, `Done: a[${lo}..${hi}] is one sorted run of ${hi - lo + 1}.`, { sorted: range(lo, hi), dim: outside });
  return result('merge', steps, state, true, `Merged with ${state.stats.compares} comparisons.`);
}

function mergeSort(input) {
  const { state, steps, record } = recorder(input, { compares: 0, writes: 0 });
  const n = state.a.length;
  state.aux = Array(n).fill(null);
  const outside = (lo, hi) => [...range(0, lo - 1), ...range(hi + 1, n - 1)];
  const sort = (lo, hi) => {
    if (hi <= lo) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    record(2, `Split a[${lo}..${hi}] in half at mid = ${mid}: sort a[${lo}..${mid}], then a[${mid + 1}..${hi}].`, { ptr: { lo, mid, hi }, dim: outside(lo, hi) });
    sort(lo, mid);
    sort(mid + 1, hi);
    const before = state.stats.compares;
    mergeInto(state, lo, mid, hi);
    const c = state.stats.compares - before;
    record(5, `Merge a[${lo}..${mid}] and a[${mid + 1}..${hi}] into ${state.a.slice(lo, hi + 1).join(', ')} (${c} compare${c === 1 ? '' : 's'}).`,
      { ptr: { lo, mid, hi }, write: range(lo, hi), dim: outside(lo, hi) });
  };
  if (n < 2) record(1, 'Zero or one element is already sorted.');
  sort(0, n - 1);
  if (n > 1) record(0, `Sorted, with ${state.stats.compares} compares.`, { sorted: range(0, n - 1) });
  return result('mergeSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.writes} writes.`);
}

function mergeSortBU(input) {
  const { state, steps, record } = recorder(input, { compares: 0, writes: 0 });
  const n = state.a.length;
  state.aux = Array(n).fill(null);
  for (let len = 1; len < n; len *= 2) {
    record(0, `Pass with len = ${len}: merge neighbouring runs of ${len} into runs of ${2 * len}.`);
    for (let lo = 0; lo < n - len; lo += 2 * len) {
      const mid = lo + len - 1, hi = Math.min(lo + 2 * len - 1, n - 1);
      mergeInto(state, lo, mid, hi);
      record(2, `merge(${lo}, ${mid}, ${hi}) gives ${state.a.slice(lo, hi + 1).join(', ')}.`, { ptr: { lo, hi }, write: range(lo, hi) });
    }
  }
  record(0, n < 2 ? 'Zero or one element is already sorted.' : `len reached ${2 ** Math.ceil(Math.log2(n))}, which is not less than n = ${n}. Sorted.`, { sorted: range(0, n - 1) });
  return result('mergeSortBU', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.writes} writes.`);
}

// ---------- quick sort ----------
// Partitions a[lo..hi] around pivot = a[lo]; returns the pivot's final index. With each: steps for the narrated
// partition; without it, it runs silently (quick sort records one step per partition).
function partitionInto(state, lo, hi, swap, each) {
  const a = state.a, pivot = a[lo], cmp = (x, y) => { state.stats.compares++; return key(x) < key(y); };
  let i = lo + 1, j = hi;
  each?.(0, `The pivot is ${pivot}. i starts just after it, j at the end. Smaller values go left, bigger values right.`, { ptr: { pivot: lo, i, j } });
  for (;;) {
    while (i <= hi && cmp(a[i], pivot)) i++;
    each?.(2, i > hi ? `i ran off the end: every value after the pivot is smaller than ${pivot}.` : `i stops at ${a[i]}: it is not smaller than ${pivot}, so it belongs on the right.`,
      { ptr: { pivot: lo, i, j }, compare: i <= hi ? [i] : [] });
    while (cmp(pivot, a[j])) j--;
    each?.(3, j === lo ? 'j came all the way back to the pivot.' : `j stops at ${a[j]}: it is not bigger than ${pivot}, so it belongs on the left.`,
      { ptr: { pivot: lo, i, j }, compare: [j] });
    if (i >= j) { each?.(4, `i (${i}) and j (${j}) have crossed, so every value is on the correct side.`, { ptr: { pivot: lo, i, j } }); break; }
    swap(i, j);
    each?.(5, `Swap ${a[j]} and ${a[i]}, so each is on its correct side. Move both pointers on.`, { ptr: { pivot: lo, i, j }, swap: [i, j] });
    i++; j--;
  }
  swap(lo, j);
  each?.(6, `Swap the pivot ${pivot} into a[${j}]. Smaller values are on its left, bigger on its right.`, { ptr: { j }, swap: [lo, j], found: j });
  return j;
}

function partition(input, lo = 0, hi) {
  const { state, steps, record, swap } = recorder(input);
  hi ??= state.a.length - 1;
  if (hi <= lo) { record(7, 'One element or fewer: it is already in place.'); return result('partition', steps, state, true, 'Nothing to partition.'); }
  const outside = [...range(0, lo - 1), ...range(hi + 1, state.a.length - 1)];
  const p = partitionInto(state, lo, hi, swap, (line, text, roles) => record(line, text, { ...roles, dim: outside }));
  record(7, `Return ${p}. a[${p}] = ${state.a[p]} is in its final sorted place and never moves again.`, { found: p, dim: outside });
  return result('partition', steps, state, true, `Pivot ${state.a[p]} is final at index ${p}.`);
}

function quickSort(input) {
  const { state, steps, record, swap } = recorder(input);
  const n = state.a.length, final = new Set();
  const outside = (lo, hi) => [...range(0, lo - 1), ...range(hi + 1, n - 1)];
  record(0, 'The C++ shuffles the array first. The animation skips the shuffle, so every run shows the same steps.');
  const sort = (lo, hi) => {
    if (hi < lo) return;
    if (hi === lo) { final.add(lo); return; }
    const pivot = state.a[lo];
    const p = partitionInto(state, lo, hi, swap);
    final.add(p);
    const left = p - lo, right = hi - p;
    record(3, `Partition a[${lo}..${hi}] around ${pivot}: it lands at index ${p}, with ${left} smaller and ${right} bigger.`,
      { ptr: { lo, p, hi }, found: p, sorted: [...final], dim: outside(lo, hi) });
    sort(lo, p - 1);
    sort(p + 1, hi);
  };
  sort(0, n - 1);
  record(1, `Every element has been a pivot or is alone, so all are final. Sorted.`, { sorted: range(0, n - 1) });
  return result('quickSort', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
}

function partition3Into(state, lo, hi, swap, each) {
  const a = state.a, pivot = a[lo], cmp = (x, y) => { state.stats.compares++; return key(x) < key(y); };
  let lt = lo, i = lo + 1, gt = hi;
  each?.(0, `The pivot is ${pivot}. lt and i start at the front, gt at the end.`, { ptr: { lt, i, gt } });
  while (i <= gt) {
    if (cmp(a[i], pivot)) { swap(lt, i); each?.(2, `${a[lt]} < ${pivot}: swap it to the left part, next to the pivots.`, { ptr: { lt, i, gt }, swap: lt === i ? [] : [lt, i] }); lt++; i++; }
    else if (cmp(pivot, a[i])) { swap(i, gt); each?.(3, `${a[gt]} > ${pivot}: swap it to the right end. i stays, to check what came back.`, { ptr: { lt, i, gt }, swap: [i, gt] }); gt--; }
    else { each?.(4, `${a[i]} equals the pivot: leave it in the middle.`, { ptr: { lt, i, gt }, compare: [i] }); i++; }
  }
  each?.(5, `Done: a[${lt}..${gt}] all equal ${pivot} and are final.`, { ptr: { lt, gt }, sorted: range(lt, gt) });
  return [lt, gt];
}

function partition3(input, lo = 0, hi) {
  const { state, steps, record, swap } = recorder(input);
  hi ??= state.a.length - 1;
  if (hi <= lo) { record(5, 'One element or fewer: nothing to do.'); return result('partition3', steps, state, true, 'Nothing to partition.'); }
  const outside = [...range(0, lo - 1), ...range(hi + 1, state.a.length - 1)];
  const [lt, gt] = partition3Into(state, lo, hi, swap, (line, text, roles) => record(line, text, { ...roles, dim: outside }));
  return result('partition3', steps, state, true, `${gt - lt + 1} element${gt > lt ? 's' : ''} equal to the pivot are final at ${lt}..${gt}.`);
}

function quickSort3(input) {
  const { state, steps, record, swap } = recorder(input);
  const n = state.a.length, final = new Set();
  const outside = (lo, hi) => [...range(0, lo - 1), ...range(hi + 1, n - 1)];
  record(0, 'The C++ shuffles first. The animation skips the shuffle, so the steps are repeatable.');
  const sort = (lo, hi) => {
    if (hi < lo) return;
    if (hi === lo) { final.add(lo); return; }
    const pivot = state.a[lo];
    const [lt, gt] = partition3Into(state, lo, hi, swap);
    range(lt, gt).forEach(k => final.add(k));
    record(3, `3-way partition of a[${lo}..${hi}] around ${pivot}: ${gt - lt + 1} equal key${gt > lt ? 's' : ''} at ${lt}..${gt} are final.`,
      { ptr: { lt, gt }, sorted: [...final], dim: outside(lo, hi) });
    sort(lo, lt - 1);
    sort(gt + 1, hi);
  };
  sort(0, n - 1);
  record(1, 'All parts are done. Sorted.', { sorted: range(0, n - 1) });
  return result('quickSort3', steps, state, true, `Sorted with ${state.stats.compares} comparisons and ${state.stats.swaps} swaps.`);
}

// ---------- counting sort and LSD radix sort ----------
const smallKeys = (a, max) => a.every(v => Number.isInteger(key(v)) && key(v) >= 0 && key(v) <= max);

function countingSort(input) {
  const { state, steps, record } = recorder(input, { compares: 0, writes: 0 });
  const a = state.a, n = a.length;
  if (!smallKeys(a, 9)) {
    record(0, 'Counting sort uses each key as an array index, so here the keys must be whole numbers from 0 to 9.');
    return result('countingSort', steps, state, false, 'Counting sort needs keys from 0 to 9.');
  }
  const R = Math.max(1, ...a.map(v => key(v) + 1));
  state.count = Array(R).fill(0);
  state.aux = Array(n).fill(null);
  for (const v of a) state.count[key(v)]++;
  record(0, `Count each key. R = ${R} possible keys (0 to ${R - 1}): ${state.count.map((c, k) => `${c} × ${k}`).join(', ')}.`, { countHot: range(0, R - 1) });
  for (let k = 1; k < R; k++) state.count[k] += state.count[k - 1];
  record(1, `Add them up from the left. Now count[k] says how many keys are ≤ k, so key k ends just before index count[k].`, { countHot: range(0, R - 1) });
  for (let i = n - 1; i >= 0; i--) {
    const k = key(a[i]);
    const at = --state.count[k];
    state.aux[at] = a[i];
    state.stats.writes++;
    record(3, `a[${i}] = ${a[i]} has key ${k}. count[${k}] goes down to ${at}, so ${a[i]} goes to aux[${at}].`, { ptr: { i }, compare: [i], countHot: [k], auxHot: [at] });
  }
  for (let i = 0; i < n; i++) a[i] = state.aux[i];
  state.stats.writes += n;
  record(4, `Copy aux back into a. Sorted without a single compare${a.some(v => typeof v === 'string') ? ', and equal keys kept their order' : ''}.`, { sorted: range(0, n - 1) });
  return result('countingSort', steps, state, true, `Sorted with 0 comparisons and ${state.stats.writes} writes.`);
}

function radixSort(input) {
  const { state, steps, record } = recorder(input, { compares: 0, writes: 0, passes: 0 });
  const a = state.a, n = a.length;
  if (!smallKeys(a, 999)) {
    record(0, 'This radix sort works digit by digit on whole numbers from 0 to 999.');
    return result('radixSort', steps, state, false, 'Radix sort here needs whole numbers from 0 to 999.');
  }
  const max = Math.max(0, ...a.map(key));
  const names = ['ones', 'tens', 'hundreds'];
  record(0, `The largest key is ${max}, so ${String(max).length} pass${max >= 10 ? 'es' : ''}: one per digit, starting with the last digit.`);
  for (let exp = 1, d = 0; Math.floor(max / exp) > 0 || (max === 0 && exp === 1); exp *= 10, d++) {
    const digit = v => Math.floor(key(v) / exp) % 10;
    state.auxLabel = 'digit';
    state.aux = a.map(digit);
    state.count = Array(10).fill(0);
    a.forEach(v => state.count[digit(v)]++);
    record(0, `Pass ${d + 1}: look at the ${names[d]} digit of each key. The count row shows how many of each digit.`, { auxHot: range(0, n - 1) });
    const sorted = [...a].map((v, i) => [v, i]).sort((x, y) => digit(x[0]) - digit(y[0]) || x[1] - y[1]).map(x => x[0]);  // stable, as counting sort is
    sorted.forEach((v, i) => { a[i] = v; });
    state.aux = a.map(digit);
    state.stats.writes += 2 * n;
    state.stats.passes++;
    record(1, `Counting sort by the ${names[d]} digit: ${a.join(', ')}. Equal digits kept their order from ${d ? 'the last pass' : 'the input'}.`, { auxHot: range(0, n - 1) });
    if (max === 0) break;
  }
  delete state.aux; delete state.count; delete state.auxLabel;
  record(0, 'Every digit has had its pass, so the keys are fully sorted.', { sorted: range(0, n - 1) });
  return result('radixSort', steps, state, true, `Sorted in ${state.stats.passes} pass${state.stats.passes > 1 ? 'es' : ''} with 0 comparisons.`);
}

export const operations = { linearSearch, binarySearch, bubbleSort, selectionSort, insertionSort, shellSort, merge, mergeSort, mergeSortBU, partition, quickSort, partition3, quickSort3, countingSort, radixSort };

export function run(op, state, args = []) {
  const fn = operations[op];
  if (!fn) throw new Error(`Unknown operation: ${op}`);
  if (state.kind !== 'array') {
    const s = clone(state);
    return result(op, [{ state: s, line: 0, text: 'This picture is not an array. Pick an array first.', roles: {} }], s, false, 'Pick an array first.');
  }
  return fn(state, ...args);
}
