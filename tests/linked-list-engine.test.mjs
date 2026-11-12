// Run with: node tests/linked-list-engine.test.mjs
import assert from 'node:assert/strict';
import { createList, toArray, run, OPS, insertAt, deleteValue, search, traverse, insertEnd, insertFront } from '../assets/linked-list-engine.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

const everyStepValid = r => {
  assert.ok(r.steps.length > 0, 'has steps');
  for (const s of r.steps) {
    assert.ok(s.line >= 0 && s.line < r.pseudocode.length, `line ${s.line} in range for ${r.op}`);
    assert.equal(typeof s.text, 'string');
    for (const id of Object.values(s.roles)) if (id) assert.ok(s.state.nodes[id], `role points at an existing node (${id})`);
  }
};

test('createList / toArray round trip', () => {
  assert.deepEqual(toArray(createList([3, 7, 1])), [3, 7, 1]);
  assert.deepEqual(toArray(createList([])), []);
});

test('insertFront on empty and non-empty lists', () => {
  assert.deepEqual(toArray(insertFront(createList(), 5).state), [5]);
  const r = insertFront(createList([3, 7]), 9);
  assert.deepEqual(toArray(r.state), [9, 3, 7]);
  everyStepValid(r);
  // connect first: at the step on line 1 the new node already points at the old head, but head hasn't moved
  const s = r.steps.find(x => x.line === 1);
  assert.equal(s.state.nodes[s.roles.newNode].next, s.state.head);
});

test('insertEnd on empty, single and longer lists', () => {
  assert.deepEqual(toArray(insertEnd(createList(), 4).state), [4]);
  assert.deepEqual(toArray(insertEnd(createList([1]), 4).state), [1, 4]);
  const r = insertEnd(createList([1, 2, 3]), 4);
  assert.deepEqual(toArray(r.state), [1, 2, 3, 4]);
  everyStepValid(r);
  assert.equal(r.steps.filter(s => s.line === 3).length, 2, 'walks two steps to reach the last of 3 nodes');
});

test('insertAt front, middle, end and out of range', () => {
  assert.deepEqual(toArray(insertAt(createList([1, 3]), 0, 0).state), [0, 1, 3]);
  assert.deepEqual(toArray(insertAt(createList([1, 3]), 1, 2).state), [1, 2, 3]);
  assert.deepEqual(toArray(insertAt(createList([1, 3]), 2, 4).state), [1, 3, 4]);
  assert.deepEqual(toArray(insertAt(createList(), 0, 7).state), [7]);
  for (const bad of [-1, 3, 1.5]) {
    const r = insertAt(createList([1, 3]), bad, 9);
    assert.equal(r.ok, false);
    assert.deepEqual(toArray(r.state), [1, 3], 'unchanged on error');
  }
});

test('insertAt middle updates pointers in the safe order', () => {
  const r = insertAt(createList([1, 3]), 1, 2);
  everyStepValid(r);
  const five = r.steps.find(s => s.line === 5);
  const six = r.steps.find(s => s.line === 6);
  const prev = five.roles.prev, node = five.roles.newNode;
  assert.equal(five.state.nodes[node].next, five.state.nodes[prev].next, 'new node points at the rest BEFORE prev changes');
  assert.notEqual(five.state.nodes[prev].next, node);
  assert.equal(six.state.nodes[prev].next, node, 'then prev points at the new node');
});

test('deleteValue: head, middle, last, missing, empty, single node', () => {
  assert.deepEqual(toArray(deleteValue(createList([1, 2, 3]), 1).state), [2, 3]);
  assert.deepEqual(toArray(deleteValue(createList([1, 2, 3]), 2).state), [1, 3]);
  assert.deepEqual(toArray(deleteValue(createList([1, 2, 3]), 3).state), [1, 2]);
  const missing = deleteValue(createList([1, 2]), 9);
  assert.equal(missing.ok, false);
  assert.deepEqual(toArray(missing.state), [1, 2]);
  assert.equal(deleteValue(createList(), 1).ok, false);
  const single = deleteValue(createList([5]), 5);
  assert.deepEqual(toArray(single.state), []);
  assert.equal(single.state.head, null);
  everyStepValid(deleteValue(createList([1, 2, 3]), 3));
});

test('deleted node is freed (removed from state.nodes)', () => {
  const r = deleteValue(createList([1, 2, 3]), 2);
  assert.equal(Object.keys(r.state.nodes).length, 2);
});

test('search: found at index, first match, not found, empty', () => {
  assert.equal(search(createList([4, 8, 8]), 8).message, 'Found 8 at index 1.');
  assert.equal(search(createList([4, 8]), 4).ok, true);
  assert.equal(search(createList([4, 8]), 5).ok, false);
  assert.equal(search(createList(), 5).ok, false);
  everyStepValid(search(createList([4, 8, 2]), 2));
});

test('traverse visits every node in order', () => {
  const r = traverse(createList([3, 7, 1]));
  const visits = r.steps.filter(s => s.line === 2).map(s => s.state.nodes[s.roles.current].value);
  assert.deepEqual(visits, [3, 7, 1]);
  assert.equal(traverse(createList()).steps.length, 2, 'empty list: start + done');
});

test('operations never mutate their input and are deterministic', () => {
  const input = createList([1, 2, 3]);
  const before = JSON.stringify(input);
  const a = run('insertAt', input, [1, 9]);
  const b = run('insertAt', input, [1, 9]);
  assert.equal(JSON.stringify(input), before);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('every operation has pseudocode and complexity', () => {
  for (const [name, meta] of Object.entries(OPS)) {
    assert.ok(meta.pseudocode.length > 0, name);
    assert.match(meta.complexity.time, /^O\(/);
  }
});

console.log(`\n${passed} tests passed`);
