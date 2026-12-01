// Run with: node tests/tree-engine.test.mjs
// Checks the heap and BST engine against plain reference code and against the numbers the C++ tests check.
import assert from 'node:assert/strict';
import { create, run, toArray, isHeap, height, inorderKeys, OPS } from '../assets/tree-engine.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

let seed = 4242;
const rand = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };

const everyStepValid = r => {
  assert.ok(r.steps.length > 0, `${r.op} has steps`);
  for (const s of r.steps) {
    assert.ok(s.line >= 0 && s.line < r.pseudocode.length, `${r.op}: line ${s.line} in range`);
    assert.ok(typeof s.text === 'string' && s.text.length > 0 && s.text.length < 220, `${r.op}: text "${s.text}"`);
  }
};

// a valid BST: symmetric order and every stored size right
function validBST(s) {
  const check = (x, lo, hi) => {
    if (x === null) return 0;
    const n = s.nodes[x];
    assert.ok((lo === null || x > lo) && (hi === null || x < hi), `order at ${x}`);
    const size = 1 + check(n.left, lo, x) + check(n.right, x, hi);
    assert.equal(n.size, size, `size at ${x}`);
    return size;
  };
  assert.equal(check(s.root, null, null), Object.keys(s.nodes).length, 'every node is reachable');
}

const LESSON_HEAP = { kind: 'heap', values: [41, 35, 29, 12, 33, 8, 17, 5, 10] };
const LESSON_BST = { kind: 'bst', keys: [47, 23, 71, 12, 35, 60, 88, 30, 41, 66] };

test('heap: random inserts and delMax agree with a sorted reference, and the heap rule always holds', () => {
  for (let round = 0; round < 200; round++) {
    let s = create({ kind: 'heap' });
    const ref = [];
    for (let op = 0; op < 30; op++) {
      if (!ref.length || rand(3)) {
        const v = rand(50);
        const r = run('insert', s, [v]);
        everyStepValid(r);
        s = r.state; ref.push(v);
      } else {
        const r = run('delMax', s);
        everyStepValid(r);
        ref.sort((a, b) => b - a);
        assert.equal(r.message.startsWith(`Removed ${ref[0]}`), true, r.message);
        ref.shift();
        s = r.state;
      }
      assert.ok(isHeap(s));
      assert.equal(s.n, ref.length);
    }
  }
});

test('heap: the lesson heap swims 38 up two levels and sinks 33 two levels', () => {
  const ins = run('insert', create(LESSON_HEAP), [38]);
  assert.deepEqual(toArray(ins.state), [41, 38, 29, 12, 35, 8, 17, 5, 10, 33]);
  assert.equal(ins.state.stats.swaps, 2);
  const del = run('delMax', ins.state);
  assert.deepEqual(toArray(del.state), [38, 35, 29, 12, 33, 8, 17, 5, 10]);
  assert.equal(del.state.stats.swaps, 3);  // root with last, then two sinks
});

test('heap: buildHeap matches the C++ build_heap, under 2N compares', () => {
  const r = run('buildHeap', create({ kind: 'heap', values: [6, 2, 9, 4, 7, 1, 8, 3] }));
  everyStepValid(r);
  assert.deepEqual(toArray(r.state), [9, 7, 8, 4, 2, 1, 6, 3]);
  assert.equal(r.state.stats.compares, 9);  // the C++ demo prints 9 too
  for (let round = 0; round < 200; round++) {
    const values = Array.from({ length: rand(20) }, () => rand(30));
    const b = run('buildHeap', create({ kind: 'heap', values }));
    assert.ok(isHeap(b.state));
    assert.ok(b.state.stats.compares < 2 * Math.max(1, values.length));
  }
});

test('heap: heapSort sorts like Array.prototype.sort, and the result is still usable', () => {
  for (let round = 0; round < 200; round++) {
    const values = Array.from({ length: rand(12) }, () => rand(30));
    const r = run('heapSort', create({ kind: 'heap', values }));
    everyStepValid(r);
    assert.deepEqual(toArray(r.state), [...values].sort((a, b) => a - b));
  }
});

test('heap: anatomy names the parts of the lesson heap; refusals do not change the heap', () => {
  const a = run('anatomy', create(LESSON_HEAP));
  everyStepValid(a);
  assert.equal(a.message, '9 nodes, height 3.');
  const notHeap = create({ kind: 'heap', values: [1, 5, 3] });
  for (const op of ['insert', 'delMax']) {
    const r = run(op, notHeap, [4]);
    assert.equal(r.ok, false);
    assert.deepEqual(toArray(r.state), [1, 5, 3]);
  }
  assert.equal(run('delMax', create({ kind: 'heap' })).ok, false);
  assert.equal(run('findMax', create(LESSON_HEAP)).message, 'The maximum is 41.');
});

test('bst: the lesson tree matches the C++ test (height, search, rank, traversals)', () => {
  const s = create(LESSON_BST);
  validBST(s);
  assert.equal(height(s), 3);
  assert.equal(run('get', s, [41]).state.stats.compares, 4);
  assert.equal(run('get', s, [38]).message, '38 is not in the tree.');
  assert.equal(run('min', s).message, 'The minimum is 12.');
  assert.equal(run('max', s).message, 'The maximum is 88.');
  assert.equal(run('rank', s, [41]).message, 'rank(41) = 4: 4 keys smaller.');
  assert.equal(run('rank', s, [38]).message, 'rank(38) = 4.');
  assert.equal(run('inorder', s).message, 'Inorder traversal: 12, 23, 30, 35, 41, 47, 60, 66, 71, 88.');
  assert.equal(run('preorder', s).message, 'Preorder traversal: 47, 23, 12, 35, 30, 41, 71, 60, 66, 88.');
  assert.equal(run('postorder', s).message, 'Postorder traversal: 12, 30, 41, 35, 23, 66, 60, 88, 71, 47.');
  const put = run('put', s, [38]);
  assert.equal(height(put.state), 4);
  assert.equal(put.state.nodes[41].left, 38);
});

test('bst: Hibbard deletion on the lesson tree gives the same shapes as the C++', () => {
  const pre = s => run('preorder', s).message.split(': ')[1];
  let s = create(LESSON_BST);
  s = run('remove', s, [30]).state; validBST(s);
  assert.equal(pre(s), '47, 23, 12, 35, 41, 71, 60, 66, 88.');
  s = run('remove', s, [60]).state; validBST(s);
  assert.equal(pre(s), '47, 23, 12, 35, 41, 71, 66, 88.');
  s = run('remove', s, [47]).state; validBST(s);
  assert.equal(pre(s), '66, 23, 12, 35, 41, 71, 88.');
  // the lesson's own case: remove the root of the full tree, successor 60 hands its right child 66 to 71
  const root = run('remove', create(LESSON_BST), [47]);
  everyStepValid(root);
  assert.equal(pre(root.state), '60, 23, 12, 35, 30, 41, 71, 66, 88.');
});

test('bst: random puts and removes agree with a Set, and every step is valid', () => {
  for (let round = 0; round < 150; round++) {
    let s = create({ kind: 'bst' });
    const ref = new Set();
    for (let op = 0; op < 25; op++) {
      const k = rand(30), what = rand(4);
      const r = what < 2 ? run('put', s, [k]) : what === 2 ? run('remove', s, [k]) : run('deleteMin', s);
      everyStepValid(r);
      if (what < 2) ref.add(k);
      else if (what === 2) ref.delete(k);
      else if (ref.size) ref.delete(Math.min(...ref));
      s = r.state;
      validBST(s);
      const sorted = [...ref].sort((a, b) => a - b);
      assert.deepEqual(inorderKeys(s), sorted);
      assert.ok(run('rank', s, [k]).message.startsWith(`rank(${k}) = ${sorted.filter(x => x < k).length}`));
    }
  }
});

test('bst: sorted keys make a path; empty-tree ops refuse; wrong structure is refused', () => {
  const path = create({ kind: 'bst', keys: [10, 20, 30, 40, 50] });
  assert.equal(height(path), 4);
  const empty = create({ kind: 'bst' });
  for (const op of ['min', 'max', 'deleteMin']) assert.equal(run(op, empty).ok, false);
  assert.equal(run('get', empty, [3]).ok, true);
  assert.equal(run('inorder', empty).steps.length, 1);
  assert.equal(run('put', create(LESSON_HEAP), [3]).ok, false);
  assert.equal(run('heapSort', path).ok, false);
  assert.throws(() => run('nope', path));
  for (const op of Object.keys(OPS)) assert.ok(OPS[op].pseudocode.length > 0, op);
});

console.log(`\n${passed} tests passed`);
