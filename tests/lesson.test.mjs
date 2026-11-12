// Run with: node tests/lesson.test.mjs
// Checks the narrated lesson against the real code and the engine, so a broken lesson can't ship.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import lesson from '../dsa/02-linked-list/lesson.js';
import { run, createList } from '../assets/linked-list-engine.js';
import { buildPlaylist } from '../assets/jarvis.js';
import { extractSnippet } from '../assets/source-snippets.js';
import { courses, lessons } from '../assets/courses.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const source = readFileSync(new URL('../dsa/02-linked-list/LinkedList.h', import.meta.url), 'utf8');

test('every code reference exists in LinkedList.h and is a complete block', () => {
  for (const seg of lesson.segments.filter(s => s.code)) {
    const snip = extractSnippet(source, seg.code.fn);
    assert.ok(snip, `${seg.id}: "${seg.code.fn}" not found`);
    const opens = (snip.text.match(/{/g) || []).length, closes = (snip.text.match(/}/g) || []).length;
    assert.equal(opens, closes, `${seg.id}: braces balanced`);
  }
});

test('every narrated operation runs successfully on its setup', () => {
  for (const seg of lesson.segments.filter(s => s.run)) {
    const r = run(seg.run.op, createList(seg.setup), seg.run.args || []);
    assert.ok(r.ok, `${seg.id}: ${r.message}`);
  }
});

test('segment ids are unique and every segment says something', () => {
  const ids = lesson.segments.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of lesson.segments) assert.ok(s.say.length > 0 && s.outcome, s.id);
});

test('playlist: every item has text and a stage to show; beginner mode only adds items', () => {
  const standard = buildPlaylist(lesson);
  const beginner = buildPlaylist(lesson, { difficulty: 'beginner' });
  assert.ok(beginner.length > standard.length);
  for (const it of standard) {
    assert.ok(it.text.trim().length > 0);
    assert.ok(it.show.step.state);
  }
  // every segment appears, in order
  const order = [...new Set(standard.map(i => i.segIndex))];
  assert.deepEqual(order, lesson.segments.map((_, i) => i));
});

test('narration sentences are short enough for browser speech (no long utterance cut-offs)', () => {
  for (const it of buildPlaylist(lesson, { difficulty: 'beginner' })) assert.ok(it.text.length < 220, it.text);
});

test('quiz answers and predict challenge are valid', () => {
  for (const q of lesson.quiz) assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
  const p = lesson.predict;
  const r = run(p.run.op, createList(p.setup), p.run.args);
  assert.ok(r.steps.some(s => s.line === p.pauseAtLine), 'predict pauses on a real step');
});

test('course catalogue links only to lessons that exist', () => {
  for (const l of lessons) assert.ok(readFileSync(new URL(`../${l.path}index.html`, import.meta.url)), l.path);
  assert.ok(courses.some(c => c.weeks.some(w => w.id === lesson.id)), 'this lesson is in the catalogue');
});

console.log(`\n${passed} tests passed`);
