// Run with: node tests/stack-queue-engine.test.mjs
import assert from 'node:assert/strict';
import { create, run, toArray, size, OPS } from '../assets/stack-queue-engine.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };

const everyStepValid = r => {
  assert.ok(r.steps.length > 0, 'has steps');
  for (const s of r.steps) {
    assert.ok(s.line >= 0 && s.line < r.pseudocode.length, `line ${s.line} in range for ${r.kind}.${r.op}`);
    assert.equal(typeof s.text, 'string');
    if (s.state.nodes) for (const id of Object.values(s.roles)) assert.ok(s.state.nodes[id], `role points at an existing node (${id})`);
  }
};
const runAll = (state, ops) => ops.reduce((st, [op, ...args]) => { const r = run(op, st, args); everyStepValid(r); return r.state; }, state);

test('create / toArray give values in the order they come out', () => {
  assert.deepEqual(toArray(create({ kind: 'stack', values: [3, 7, 1] })), [1, 7, 3]);
  assert.deepEqual(toArray(create({ kind: 'arrayStack', values: [3, 7, 1], capacity: 4 })), [1, 7, 3]);
  assert.deepEqual(toArray(create({ kind: 'queue', values: [3, 7, 1] })), [3, 7, 1]);
  assert.deepEqual(toArray(create({ kind: 'circular', values: [3, 7, 1], capacity: 5 })), [3, 7, 1]);
});

test('linked stack is LIFO: push 1 2 3, pop gives 3 2 1', () => {
  let s = runAll(create({ kind: 'stack' }), [['push', 1], ['push', 2], ['push', 3]]);
  const out = [];
  for (let i = 0; i < 3; i++) { const r = run('pop', s); out.push(r.message); s = r.state; }
  assert.deepEqual(out, ['Popped 3.', 'Popped 2.', 'Popped 1.']);
  assert.equal(s.head, null);
});

test('push connects the new node before moving top', () => {
  const r = run('push', create({ kind: 'stack', values: [3, 7] }), [9]);
  const s = r.steps.find(x => x.line === 1);
  assert.equal(s.state.nodes[s.roles.newNode].next, s.state.head);
  assert.deepEqual(toArray(r.state), [9, 7, 3]);
});

test('pop copies the value before the node is deleted', () => {
  const r = run('pop', create({ kind: 'stack', values: [3, 7] }));
  const copy = r.steps.find(x => x.line === 2);
  assert.ok(copy.state.nodes[copy.roles.old], 'node still exists when the value is copied');
  assert.equal(Object.keys(r.state.nodes).length, 1, 'node freed afterwards');
});

test('underflow and overflow fail without changing the state', () => {
  for (const [kind, op] of [['stack', 'pop'], ['stack', 'peek'], ['arrayStack', 'pop'], ['queue', 'dequeue'], ['queue', 'peek'], ['circular', 'dequeue'], ['twoStacks', 'dequeue']]) {
    const empty = create({ kind });
    const r = run(op, empty);
    assert.equal(r.ok, false, `${kind}.${op}`);
    assert.deepEqual(r.state, empty);
    everyStepValid(r);
  }
  const r = run('enqueue', create({ kind: 'circular', values: [1, 2], capacity: 2 }), [3]);
  assert.equal(r.ok, false);
  assert.match(r.message, /Overflow/);
});

test('peek reads without removing', () => {
  const s = create({ kind: 'stack', values: [3, 7] });
  const r = run('peek', s);
  assert.equal(r.message, 'Top is 7.');
  assert.deepEqual(r.state, s);
});

test('array stack doubles when full and halves at a quarter full', () => {
  let s = create({ kind: 'arrayStack', values: [1, 2], capacity: 2 });
  s = runAll(s, [['push', 3]]);
  assert.equal(s.slots.length, 4);
  s = runAll(s, [['push', 4], ['push', 5]]);
  assert.equal(s.slots.length, 8);
  assert.deepEqual(toArray(s), [5, 4, 3, 2, 1]);
  s = runAll(s, [['pop'], ['pop']]);              // 3 of 8: no shrink yet
  assert.equal(s.slots.length, 8);
  s = runAll(s, [['pop']]);                       // 2 of 8 = a quarter: halve
  assert.equal(s.slots.length, 4);
  assert.deepEqual(toArray(s), [2, 1]);
});

test('halving at a quarter (not a half) stops push/pop thrashing at the boundary', () => {
  let s = create({ kind: 'arrayStack', values: [1, 2, 3, 4], capacity: 4 });
  const caps = [];
  for (let i = 0; i < 4; i++) { s = runAll(s, [['push', 9]]); caps.push(s.slots.length); s = runAll(s, [['pop']]); caps.push(s.slots.length); }
  assert.deepEqual(caps, [8, 8, 8, 8, 8, 8, 8, 8]); // one doubling, then no resize on every operation
});

test('linked queue is FIFO, and the first node is both head and tail', () => {
  const r = run('enqueue', create({ kind: 'queue' }), [5]);
  assert.equal(r.state.head, r.state.tail);
  let s = runAll(r.state, [['enqueue', 6], ['enqueue', 7]]);
  assert.deepEqual(toArray(s), [5, 6, 7]);
  assert.equal(s.nodes[s.tail].value, 7);
  s = runAll(s, [['dequeue']]);
  assert.deepEqual(toArray(s), [6, 7]);
});

test('dequeuing the last node resets tail to null (the classic bug)', () => {
  const r = run('dequeue', create({ kind: 'queue', values: [4] }));
  assert.equal(r.state.head, null);
  assert.equal(r.state.tail, null);
  const again = run('enqueue', r.state, [8]).state;  // and the queue still works afterwards
  assert.equal(again.head, again.tail);
  assert.deepEqual(toArray(again), [8]);
});

test('circular buffer wraps the rear around with %', () => {
  let s = create({ kind: 'circular', values: [1, 2, 3, 4], capacity: 4 });
  s = runAll(s, [['dequeue'], ['dequeue']]);      // front is now 2
  assert.equal(s.front, 2);
  s = runAll(s, [['enqueue', 5]]);                // rear = (2 + 2) % 4 = 0
  assert.equal(s.slots[0], 5);
  assert.deepEqual(toArray(s), [3, 4, 5]);
  assert.equal(size(s), 3);
  const start = create({ kind: 'circular', values: [3, 7, 1], capacity: 5, front: 3 });  // starting mid-array
  assert.deepEqual(start.slots, [1, null, null, 3, 7]);
  assert.deepEqual(toArray(start), [3, 7, 1]);
});

test('queue from two stacks: FIFO, transfer only when out is empty', () => {
  let s = create({ kind: 'twoStacks', values: [3, 7, 1] });
  let r = run('dequeue', s);
  assert.equal(r.message, 'Dequeued 3.');
  assert.deepEqual(r.state.outbox, [1, 7]);                    // reversed: 7 (older) is on top
  assert.equal(r.steps.filter(x => x.line === 2).length, 3);   // three items moved
  s = run('enqueue', r.state, [4]).state;
  r = run('dequeue', s);
  assert.equal(r.message, 'Dequeued 7.');
  assert.ok(!r.steps.some(x => x.line === 2), 'no transfer while out has items');
  assert.deepEqual(toArray(r.state), [1, 4]);
  assert.equal(size(r.state), 2);
});

test('every pseudocode line is shown by some run', () => {
  const c = (kind, values, capacity) => create({ kind, values, capacity });
  const runs = [
    run('push', c('stack'), [1]), run('pop', c('stack')), run('pop', c('stack', [1])), run('peek', c('stack')), run('peek', c('stack', [1])),
    run('push', c('arrayStack', [1], 2), [2]), run('pop', c('arrayStack')), run('pop', c('arrayStack', [1, 2], 4)),
    run('enqueue', c('queue'), [1]), run('enqueue', c('queue', [1]), [2]), run('dequeue', c('queue')), run('dequeue', c('queue', [1])),
    run('peek', c('queue')), run('peek', c('queue', [1])),
    run('enqueue', c('circular', [1], 1), [2]), run('enqueue', c('circular', [], 2), [1]), run('dequeue', c('circular', [], 2)),
    run('dequeue', c('circular', [1], 2)),
    run('enqueue', c('twoStacks'), [1]), run('dequeue', c('twoStacks')), run('dequeue', c('twoStacks', [1])),
  ];
  for (const [kind, ops] of Object.entries(OPS)) for (const [op, meta] of Object.entries(ops)) {
    const lines = new Set(runs.filter(r => r.kind === kind && r.op === op).flatMap(r => r.steps.map(s => s.line)));
    meta.pseudocode.forEach((_, i) => assert.ok(lines.has(i), `${kind}.${op} line ${i} is shown`));
  }
});

console.log(`\n${passed} tests passed`);
