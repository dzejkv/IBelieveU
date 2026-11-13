// Run with: node tests/sort-engine.test.mjs
import assert from 'node:assert/strict';
import { create, run, toArray, key, OPS, operations } from '../assets/sort-engine.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

// a fixed pseudo-random generator, so a failure can be reproduced
let seed = 12345;
const rand = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const randomArray = () => Array.from({ length: rand(9) }, () => rand(10));  // keys 0..9, so counting sort can run too

const everyStepValid = r => {
  assert.ok(r.steps.length > 0, `${r.op} has steps`);
  for (const s of r.steps) {
    assert.ok(s.line >= 0 && s.line < r.pseudocode.length, `line ${s.line} in range for ${r.op}`);
    assert.ok(typeof s.text === 'string' && s.text.length > 0);
    const n = s.state.a.length;
    const idx = [...Object.values(s.roles.ptr || {}), ...(s.roles.compare || []), ...(s.roles.swap || []),
      ...(s.roles.sorted || []), ...(s.roles.dim || []), s.roles.found, ...[s.roles.write ?? []].flat(),
      ...Object.values(s.roles.auxPtr || {}), ...(s.roles.auxHot || [])].filter(i => i !== undefined);
    for (const i of idx) assert.ok(i >= -1 && i <= n, `${r.op}: role index ${i} fits an array of ${n}`);
  }
};

const SORTS = Object.keys(OPS).filter(op => /Sort(BU)?$/.test(op));

test('every sort op sorts random arrays exactly like Array.prototype.sort, and keeps every value', () => {
  for (const op of SORTS) for (let round = 0; round < 200; round++) {
    const values = randomArray();
    const r = run(op, create({ kind: 'array', values }));
    everyStepValid(r);
    assert.ok(r.ok, r.message);
    assert.deepEqual(toArray(r.state), [...values].sort((x, y) => x - y), `${op} on ${values}`);
  }
});

test('every sort op handles empty, one element, sorted, reversed and all-equal input', () => {
  for (const op of SORTS) for (const values of [[], [4], [1, 2, 3, 4], [4, 3, 2, 1], [2, 2, 2]]) {
    const r = run(op, create({ values }));
    everyStepValid(r);
    assert.deepEqual(toArray(r.state), [...values].sort((x, y) => x - y), `${op} on [${values}]`);
  }
});

test('linear search finds the first match, or returns not found', () => {
  const s = create({ values: [7, 3, 9, 3] });
  assert.equal(run('linearSearch', s, [3]).message, 'Found 3 at index 1.');
  const miss = run('linearSearch', s, [4]);
  assert.equal(miss.message, '4 is not in the array (-1).');
  assert.equal(miss.state.stats.compares, 4);
  everyStepValid(miss);
});

test('binary search finds every element and misses gaps, in at most floor(log2 N) + 1 comparisons', () => {
  const values = [2, 5, 8, 12, 16, 23, 38, 56];
  const s = create({ values });
  for (let t = 0; t <= 60; t++) {
    const r = run('binarySearch', s, [t]);
    everyStepValid(r);
    const i = values.indexOf(t);
    assert.equal(r.message, i >= 0 ? `Found ${t} at index ${i}.` : `${t} is not in the array (-1).`);
    assert.ok(r.state.stats.compares <= Math.floor(Math.log2(values.length)) + 1, `${t}: ${r.state.stats.compares} compares`);
  }
});

test('binary search refuses an unsorted array instead of giving a wrong answer', () => {
  const r = run('binarySearch', create({ values: [7, 3, 9] }), [9]);
  assert.equal(r.ok, false);
});

test('bubble sort: N-1 comparisons on sorted input (adaptive), N(N-1)/2 on reversed', () => {
  assert.equal(run('bubbleSort', create({ values: [1, 2, 3, 4, 5] })).state.stats.compares, 4);
  const rev = run('bubbleSort', create({ values: [5, 4, 3, 2, 1] })).state.stats;
  assert.equal(rev.compares, 10);
  assert.equal(rev.swaps, 10);
});

test('bubble sort is stable: tagged equal keys keep their order', () => {
  const r = run('bubbleSort', create({ values: ['2a', 1, '2b', 0, '2c'] }));
  assert.deepEqual(toArray(r.state), [0, 1, '2a', '2b', '2c']);
});

test('stability: insertion sort keeps tagged equal keys in order; selection and Shell sort can swap them', () => {
  for (let round = 0; round < 100; round++) {
    const values = Array.from({ length: rand(9) }, (_, i) => `${rand(3)}${'abcdefghi'[i]}`);
    const out = toArray(run('insertionSort', create({ values })).state);
    for (let i = 1; i < out.length; i++) if (key(out[i - 1]) === key(out[i])) assert.ok(out[i - 1] < out[i], `stable: ${out}`);
  }
  assert.deepEqual(toArray(run('selectionSort', create({ values: ['3a', 1, '3b', 2] })).state), [1, 2, '3b', '3a']);
});

test('selection sort: always n(n-1)/2 compares (not adaptive); insertion sort: swaps = inversions', () => {
  assert.equal(run('selectionSort', create({ values: [1, 2, 3, 4, 5] })).state.stats.compares, 10);
  const inversions = v => v.reduce((t, x, i) => t + v.slice(i + 1).filter(y => y < x).length, 0);
  for (let round = 0; round < 100; round++) {
    const values = randomArray();
    assert.equal(run('insertionSort', create({ values })).state.stats.swaps, inversions(values));
  }
});

test('Shell sort uses the 3h + 1 gaps: 4 then 1 for N = 8, 13, 4, 1 for N = 40', () => {
  const gaps = n => run('shellSort', create({ values: Array.from({ length: n }, (_, i) => n - i) })).steps
    .filter(s => s.line === 1).map(s => (s.text.match(/h = (\d+)/) || [, '1'])[1]).map(Number);
  assert.deepEqual(gaps(8), [4, 1]);
  assert.deepEqual(gaps(40), [13, 4, 1]);
});

test('merge: merges two sorted halves, takes the left one on ties, refuses unsorted halves', () => {
  const r = run('merge', create({ values: [2, 5, 7, 1, 3, 8] }), [0, 2, 5]);
  everyStepValid(r);
  assert.deepEqual(toArray(r.state), [1, 2, 3, 5, 7, 8]);
  assert.equal(r.state.stats.compares, 5);
  assert.deepEqual(toArray(run('merge', create({ values: ['3a', 5, '3b', 6] }), [0, 1, 3]).state), ['3a', '3b', 5, 6]);
  assert.equal(run('merge', create({ values: [5, 2, 1, 3] }), [0, 1, 3]).ok, false);
});

test('merge sort (both kinds) is stable and makes between ½N lg N and N lg N compares', () => {
  for (const op of ['mergeSort', 'mergeSortBU']) for (let round = 0; round < 100; round++) {
    const values = Array.from({ length: 2 + rand(14) }, (_, i) => `${rand(4)}${'abcdefghijklmnop'[i]}`);
    const r = run(op, create({ values }));
    const out = toArray(r.state);
    for (let i = 1; i < out.length; i++) if (key(out[i - 1]) === key(out[i])) assert.ok(out[i - 1] < out[i], `${op} stable: ${out}`);
    const n = values.length, lg = Math.log2(n);
    assert.ok(r.state.stats.compares >= Math.floor(n / 2 * Math.floor(lg)) && r.state.stats.compares <= n * Math.ceil(lg), `${op} n=${n}: ${r.state.stats.compares}`);
  }
});

test('other ops drop the aux row that merge sort left behind', () => {
  const after = run('mergeSort', create({ values: [3, 1, 2] })).state;
  assert.ok(after.aux);
  assert.equal(run('insertionSort', after).state.aux, undefined);
});

test('partition: the pivot ends final, nothing bigger on its left, nothing smaller on its right', () => {
  for (let round = 0; round < 300; round++) {
    const values = Array.from({ length: 1 + rand(10) }, () => rand(6));
    const r = run('partition', create({ values }));
    everyStepValid(r);
    const a = r.state.a, p = r.steps.at(-1).roles.found ?? 0;  // one element: nothing to move
    assert.equal(a[p], values[0]);
    assert.ok(a.slice(0, p).every(x => x <= values[0]) && a.slice(p + 1).every(x => x >= values[0]), `${values} -> ${a}`);
    assert.deepEqual([...a].sort((x, y) => x - y), [...values].sort((x, y) => x - y));
  }
});

test('3-way partition: < pivot | = pivot | > pivot', () => {
  for (let round = 0; round < 300; round++) {
    const values = Array.from({ length: 1 + rand(10) }, () => rand(4));
    const a = run('partition3', create({ values })).state.a, v = values[0];
    const lt = a.indexOf(v), gt = a.lastIndexOf(v);
    assert.ok(a.slice(0, lt).every(x => x < v) && a.slice(lt, gt + 1).every(x => x === v) && a.slice(gt + 1).every(x => x > v), `${values} -> ${a}`);
  }
});

test('quick sort: sorted input without a shuffle is the quadratic worst case; 3-way is linear on equal keys', () => {
  const n = 30, sorted = Array.from({ length: n }, (_, i) => i);
  assert.ok(run('quickSort', create({ values: sorted })).state.stats.compares >= n * (n - 1) / 2);
  const same = run('quickSort3', create({ values: Array(n).fill(4) })).state.stats.compares;
  assert.ok(same <= 2 * n, `${same} compares on ${n} equal keys`);
});

test('counting sort: no compares, stable, and refuses keys it cannot index', () => {
  const r = run('countingSort', create({ values: ['2a', '0a', '3a', '1a', '2b', '0b', '1b'] }));
  everyStepValid(r);
  assert.deepEqual(toArray(r.state), ['0a', '0b', '1a', '1b', '2a', '2b', '3a']);
  assert.equal(r.state.stats.compares, 0);
  assert.equal(run('countingSort', create({ values: [12, 3] })).ok, false);
  assert.equal(run('countingSort', create({ values: [-1, 3] })).ok, false);
});

test('LSD radix sort: one pass per digit, matches a numeric sort on 0..999', () => {
  const r = run('radixSort', create({ values: [170, 45, 75, 90, 802, 24, 2, 66] }));
  assert.deepEqual(toArray(r.state), [2, 24, 45, 66, 75, 90, 170, 802]);
  assert.equal(r.state.stats.passes, 3);
  assert.equal(r.state.stats.compares, 0);
  for (let round = 0; round < 200; round++) {
    const values = Array.from({ length: rand(9) }, () => rand(1000));
    assert.deepEqual(toArray(run('radixSort', create({ values })).state), [...values].sort((x, y) => x - y));
  }
  assert.equal(run('radixSort', create({ values: [1000] })).ok, false);
});

test('growth picture: N = 8 gives 1, 3, 8, 24, 64; operations refuse it politely', () => {
  const g = create({ kind: 'growth', n: 8 });
  assert.deepEqual(g.a, [1, 3, 8, 24, 64]);
  assert.equal(run('bubbleSort', g).ok, false);
});

test('unknown ops throw; operations and OPS list the same names', () => {
  assert.throws(() => run('nope', create({ values: [1] })));
  assert.deepEqual(Object.keys(operations).sort(), Object.keys(OPS).sort());
  assert.equal(key('12b'), 12);
});

console.log(`\n${passed} tests passed`);
