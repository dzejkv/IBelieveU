// Run with: node tests/lesson.test.mjs
// Checks every narrated lesson against its real code and its engine, so a broken lesson can't ship.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import introduction from '../dsa/01-introduction/lesson.js';
import linkedList from '../dsa/02-linked-list/lesson.js';
import stacksQueues from '../dsa/03-stacks-queues/lesson.js';
import analysisSearch from '../dsa/04-analysis-search/lesson.js';
import elementarySorts from '../dsa/05-elementary-sorts/lesson.js';
import mergeSort from '../dsa/06-merge-sort/lesson.js';
import quickSort from '../dsa/07-quick-sort/lesson.js';
import radixCounting from '../dsa/08-radix-counting/lesson.js';
import treesHeap from '../dsa/09-trees-heap/lesson.js';
import bst from '../dsa/10-bst/lesson.js';
import { buildPlaylist, engineOf } from '../assets/jarvis.js';
import { extractSnippet } from '../assets/source-snippets.js';
import { courses, lessons } from '../assets/courses.js';

let passed = 0;
// Web Basics weeks keep the Jenny page in visual.html (index.html is the written lesson)
const webBasics = await Promise.all(lessons.filter(l => l.course.id === 'web-basics').map(async l => (await import(`../${l.path}lesson.js`)).default));
// Systems Analysis & Design weeks show Jenny on the written lesson page itself (index.html) and keep their quiz in `checks`
const sad = await Promise.all(lessons.filter(l => l.course.id === 'systems-analysis').map(async l => (await import(`../${l.path}lesson.js`)).default));
const all = [introduction, linkedList, stacksQueues, analysisSearch, elementarySorts, mergeSort, quickSort, radixCounting, treesHeap, bst, ...webBasics, ...sad];
const folders = Object.fromEntries(all.map(l => [l.id, l.course === 'dsa' ? `dsa/${l.id.slice(4)}/` : lessons.find(w => w.id === l.id).path]));
const pageOf = lesson => (lesson.course === 'web-basics' ? 'visual.html' : 'index.html');
for (const lesson of all) {
const name = lesson.id;
const test = (title, fn) => { fn(); passed++; console.log('ok -', `${name}: ${title}`); };
const read = file => readFileSync(new URL(`../${folders[lesson.id]}${file}`, import.meta.url), 'utf8');
const { create: createList, run } = engineOf(lesson);

test('every code reference exists in its header and is a complete block', () => {
  for (const seg of lesson.segments.filter(s => s.code)) {
    const snip = extractSnippet(read(seg.code.file || lesson.sourceFile), seg.code.fn);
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
  for (const q of lesson.quiz || lesson.checks) assert.ok(q.answer >= 0 && q.answer < q.options.length, q.q);
  const p = lesson.predict;
  const r = run(p.run.op, createList(p.setup), p.run.args);
  assert.ok(r.steps.some(s => s.line === p.pauseAtLine), 'predict pauses on a real step');
});

test('this lesson is in the catalogue at its own folder', () => {
  assert.ok(courses.some(c => c.weeks.some(w => w.id === lesson.id && w.path === folders[lesson.id])));
});

test('playground structures start valid, and every op button on the page exists in the engine', () => {
  const page = read(pageOf(lesson));
  for (const k of lesson.playground?.kinds || []) createList(k.setup);
  for (const [, op] of page.matchAll(/data-op="(\w+)"/g)) {
    const ok = lesson.playground ? lesson.playground.kinds.some(k => { try { run(op, createList(k.setup), [1]); return true; } catch { return false; } })
      : (() => { try { run(op, createList([1]), [0, 1]); return true; } catch { return false; } })();
    assert.ok(ok, `button ${op}`);
  }
});
}

for (const l of lessons) assert.ok(readFileSync(new URL(`../${l.path}index.html`, import.meta.url)), l.path);
console.log('ok - course catalogue links only to lessons that exist'); passed++;

console.log(`\n${passed} tests passed`);
