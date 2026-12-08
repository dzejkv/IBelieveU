import assert from 'node:assert/strict';
import { schedule, newState, preview, formatInterval, buildQueue, counts, buildTest, rng, sameAnswer, MIN, DAY } from '../assets/study-engine.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log(`ok - ${name}`); };
const now = Date.UTC(2026, 11, 8, 9);

test('a new card: Again 1m, Hard 5.5m, Good 10m, Easy 4d', () => {
  const p = preview(newState(), now);
  assert.deepEqual(p, { 1: 1 * MIN, 2: 5.5 * MIN, 3: 10 * MIN, 4: 4 * DAY });
});

test('Good twice graduates to 1 day', () => {
  let c = schedule(newState(), 3, now);
  assert.equal(c.state, 'learning');
  c = schedule(c, 3, now);
  assert.equal(c.state, 'review'); assert.equal(c.ivl, 1); assert.equal(c.due, now + DAY);
});

test('review intervals grow with Good: 1 → 3 → 8 → 20 days (ease 2.5)', () => {
  let c = { ...newState(), state: 'review', ivl: 1 };
  const seen = [];
  for (let i = 0; i < 3; i++) { c = schedule(c, 3, now); seen.push(c.ivl); }
  assert.deepEqual(seen, [3, 8, 20]);
});

test('a lapse drops ease by 0.2, counts it, and relearns in 10 minutes', () => {
  const c = schedule({ ...newState(), state: 'review', ivl: 20 }, 1, now);
  assert.equal(c.state, 'relearning'); assert.equal(c.lapses, 1); assert.equal(c.ease, 2.3); assert.equal(c.ivl, 4);
  assert.equal(c.due, now + 10 * MIN);
  const back = schedule(c, 3, now);
  assert.equal(back.state, 'review'); assert.equal(back.due, now + 4 * DAY);
});

test('ease never falls below 1.3', () => {
  const c = schedule({ ...newState(), state: 'review', ivl: 5, ease: 1.35 }, 1, now);
  assert.equal(c.ease, 1.3);
});

test('schedule does not change the card it is given', () => {
  const c = newState(); const copy = { ...c };
  schedule(c, 4, now);
  assert.deepEqual(c, copy);
});

test('intervals print as 1m, 10m, 1d, 3mo', () => {
  assert.deepEqual([MIN, 10 * MIN, DAY, 90 * DAY].map(formatInterval), ['1m', '10m', '1d', '3mo']);
});

test('queue: learning first, then due reviews, then new up to the limit; future cards wait', () => {
  const cards = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id }));
  const states = {
    a: { ...newState(), state: 'review', due: now - DAY, ivl: 3 },
    b: { ...newState(), state: 'learning', due: now - MIN },
    c: { ...newState(), state: 'review', due: now + DAY, ivl: 3 },
  };
  assert.deepEqual(buildQueue(cards, states, now, { newLimit: 2 }).map(c => c.id), ['b', 'a', 'd', 'e']);
  assert.deepEqual(counts(cards, states, now), { new: 3, due: 2, learned: 2, total: 6 });
});

test('practice test: same seed gives the same test, and each answer follows its shuffled options', () => {
  const qs = Array.from({ length: 30 }, (_, i) => ({ q: `q${i}`, options: ['right', 'w1', 'w2', 'w3'], answer: 0 }));
  const t1 = buildTest(qs, 10, rng(7));
  assert.deepEqual(t1, buildTest(qs, 10, rng(7)));
  assert.equal(t1.length, 10);
  for (const q of t1) assert.equal(q.options[q.answer], 'right');
  assert.equal(new Set(t1.map(q => q.q)).size, 10);
});

test('typed answers ignore case, spaces, commas and brackets, but not order', () => {
  assert.ok(sameAnswer(' [1, 2,3] ', '1 2 3'));
  assert.ok(sameAnswer('Inner JOIN', ['inner join', 'join']));
  assert.ok(!sameAnswer('1 3 2', '1 2 3'));
});

console.log(`\n${passed} tests passed`);
