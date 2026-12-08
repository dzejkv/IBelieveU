// Every course's study deck (<course>/study/deck.js): cards are well formed, ids are unique, weeks are real
// lessons, and every drill makes valid, repeatable problems for many seeds.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { courses } from '../assets/courses.js';
import { rng } from '../assets/study-engine.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`ok - ${name}`); };
const SEEDS = 200;
const ids = new Set();

for (const course of courses) {
  const file = new URL(`../${course.id}/study/deck.js`, import.meta.url);
  if (!existsSync(file)) continue;
  const deck = (await import(file)).default;
  const weeks = new Set(course.weeks.filter(w => w.path).map(w => w.week));

  await test(`${course.id}: cards have unique ids, a real week, and a front and back`, () => {
    for (const c of deck.cards || []) {
      assert.ok(/^[a-z0-9-]+$/.test(c.id), `card id ${c.id}`);
      assert.ok(!ids.has(c.id), `duplicate id ${c.id}`); ids.add(c.id);
      assert.ok(weeks.has(c.week), `${c.id}: week ${c.week} has no lesson`);
      assert.ok(typeof c.front === 'string' && c.front.trim(), `${c.id}: front`);
      assert.ok(typeof c.back === 'string' && c.back.trim(), `${c.id}: back`);
      assert.ok(c.back.length < 600, `${c.id}: back is too long for one card (split it)`);
    }
  });

  await test(`${course.id}: extra practice questions have a real week, distinct options and a valid answer`, () => {
    for (const q of deck.questions || []) {
      assert.ok(weeks.has(q.week), `question week ${q.week}: ${q.q}`);
      assert.ok(q.q && q.why, `question and why: ${q.q}`);
      assert.equal(new Set(q.options).size, q.options.length, `distinct options: ${q.q}`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `answer index: ${q.q}`);
    }
  });

  await test(`${course.id}: every drill makes ${SEEDS} valid, repeatable problems`, () => {
    for (const d of deck.drills || []) {
      assert.ok(/^[a-z0-9-]+$/.test(d.id) && !ids.has(d.id), `drill id ${d.id}`); ids.add(d.id);
      assert.ok(weeks.has(d.week), `${d.id}: week ${d.week} has no lesson`);
      assert.ok(d.title && typeof d.make === 'function', `${d.id}: title and make()`);
      for (let s = 1; s <= SEEDS; s++) {
        const p = d.make(rng(s));
        assert.deepEqual(d.make(rng(s)), p, `${d.id} seed ${s}: same seed, same problem`);
        assert.ok(typeof p.prompt === 'string' && p.prompt.trim(), `${d.id} seed ${s}: prompt`);
        if (p.options) {
          assert.ok(p.options.length >= 2, `${d.id} seed ${s}: at least two options`);
          assert.equal(new Set(p.options.map(String)).size, p.options.length, `${d.id} seed ${s}: options are distinct`);
          assert.ok(Number.isInteger(p.answer) && p.answer >= 0 && p.answer < p.options.length, `${d.id} seed ${s}: answer index`);
        } else {
          assert.ok([].concat(p.answer).every(a => String(a).trim()), `${d.id} seed ${s}: typed answer`);
        }
      }
    }
  });
}

console.log(`\n${passed} tests passed`);
