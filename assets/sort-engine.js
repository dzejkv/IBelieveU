// Searching and sorting logic for Weeks 4–8, for the bars view and Jenny. Same idea as the other engines:
// no DOM, every operation returns the exact steps to show, and each pseudocode line matches the C++.
//
// State: { kind: 'array', a: [values] }; after an operation also stats: { compares, swaps, ... } (shown under the bars)
//   Values are numbers, or strings like '2a' / '2b' (key 2, tagged so stability is visible).
//   kind 'growth' is a still picture of f(N) for the orders of growth: { kind, a: [counts], labels, n }.
// A step is { state, line, text, roles }. Roles hold indexes into a:
//   ptr: { name: index }  compare: [i, j]  swap: [i, j]  sorted: [indexes]  dim: [indexes]  found: index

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
};

function recorder(input, stats = { compares: 0, swaps: 0 }) {
  const state = clone(input);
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

export const operations = { linearSearch, binarySearch, bubbleSort };

export function run(op, state, args = []) {
  const fn = operations[op];
  if (!fn) throw new Error(`Unknown operation: ${op}`);
  if (state.kind !== 'array') {
    const s = clone(state);
    return result(op, [{ state: s, line: 0, text: 'This picture is not an array. Pick an array first.', roles: {} }], s, false, 'Pick an array first.');
  }
  return fn(state, ...args);
}
