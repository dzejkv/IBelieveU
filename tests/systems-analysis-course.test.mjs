// Run with: node tests/systems-analysis-course.test.mjs
// Checks that every "Systems Analysis & Design" lesson has all the parts the course promises, that every
// animation, playground button and predict challenge runs, and that the public course never names the
// university, the course code, the teaching staff or the course's own worked examples.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { courses } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const course = courses.find(c => c.id === 'systems-analysis');
const weeks = course.weeks.filter(w => w.path);
const lessons = await Promise.all(weeks.map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

await test('14 weeks in the syllabus, weeks 1–10 available, each with its id and folder', () => {
  assert.equal(course.weeks.length, 14);
  assert.deepEqual(weeks.map(w => w.week), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(course.inlineVisuals, 'Jenny sits on the lesson page');
  for (const { w, l } of lessons) {
    assert.equal(l.id, w.id, w.path);
    assert.equal(l.course, 'systems-analysis');
    assert.equal(l.title, w.title, `${w.path} title matches the catalogue`);
  }
});

await test('every lesson has objective, question, terms, walkthrough, lab, 3 checks, a misconception and a cheat sheet', () => {
  for (const { w, l } of lessons) {
    for (const key of ['objective', 'question', 'explanation']) assert.ok(l[key]?.length > 20, `${w.path} ${key}`);
    assert.ok(l.terms.length >= 4, `${w.path} terms`);
    assert.ok(l.walkthrough.length >= 4, `${w.path} walkthrough`);
    for (const s of l.walkthrough) for (const k of ['actor', 'screen', 'action', 'expected']) assert.ok(s[k], `${w.path} walkthrough.${k}`);
    assert.ok(l.lab.prerequisites.length && l.lab.start.rows.length && l.lab.steps.length && l.lab.expected.length, `${w.path} lab`);
    assert.ok(l.lab.steps.some(s => s.predict), `${w.path} lab asks for a prediction`);
    assert.equal(l.checks.length, 3, `${w.path} checks`);
    assert.ok(l.checks.some(q => q.predict), `${w.path} has a prediction question`);
    for (const q of l.checks) assert.ok(q.answer >= 0 && q.answer < q.options.length && q.why, `${w.path}: ${q.q}`);
    assert.ok(l.misconception.myth && l.misconception.truth, `${w.path} misconception`);
    const notes = read(`${w.path}${l.notes}`);
    for (const part of ['## Definitions', '## Key rules', '## Common mistakes', '## 3 practice questions', '<summary>Answers</summary>']) assert.ok(notes.includes(part), `${w.path} notes: ${part}`);
    assert.match(read(`${w.path}index.html`), /mountWrittenLesson\(lesson\)/, `${w.path} index.html`);
  }
});

await test('every lesson is animated: segments run, the predict pause comes before the end, playground buttons and ops match', () => {
  for (const { w, l } of lessons) {
    assert.ok(l.segments.length >= 4, `${w.path} segments`);
    assert.ok(l.segments.filter(s => s.run).length >= 2, `${w.path} has at least 2 animated moments`);
    assert.ok(l.segments.some(s => s.beginner?.length), `${w.path} beginner mode`);
    for (const seg of l.segments) {
      assert.ok(seg.id && seg.title && seg.say.length && seg.setup && seg.outcome, `${w.path} ${seg.id}`);
      if (seg.run) assert.ok(l.engine.run(seg.run.op, l.engine.create(seg.setup), seg.run.args).steps.length > 1, `${w.path} ${seg.id} runs`);
    }
    const p = l.predict, r = l.engine.run(p.run.op, l.engine.create(p.setup), p.run.args);
    const pause = r.steps.findIndex(s => s.line === p.pauseAtLine);
    assert.ok(pause >= 0 && pause < r.steps.length - 1, `${w.path} predict pauses before the end`);
    assert.ok(p.answer >= 0 && p.answer < p.options.length && p.why, `${w.path} predict answer`);
    for (const k of l.playground.kinds) assert.ok(l.engine.run(k.start, l.engine.create(k.setup)).steps.length, `${w.path} playground start`);
    for (const b of l.playground.buttons) {
      const kind = l.playground.kinds.find(k => !b.kinds || b.kinds.split(' ').includes(k.setup.kind));
      assert.ok(kind, `${w.path} button ${b.op} belongs to a kind`);
      const args = (b.args || '').split(' ').filter(Boolean).map(a => l.playground.fields.find(f => f.name === a).value);
      const res = l.engine.run(b.op, l.engine.create(kind.setup), args);
      assert.ok(res.steps.length && res.op !== 'show', `${w.path} button ${b.op} runs a real operation with its default inputs`);
    }
  }
});

await test('tables are rectangular (every row has one cell per column)', () => {
  for (const { w, l } of lessons) {
    for (const t of [l.lab.start, ...l.lab.expected, ...(l.behind?.tables || [])]) for (const r of t.rows) assert.equal(r.length, t.head.length, `${w.path}: ${t.caption || t.head.join('|')}`);
  }
});

await test('nothing in the course names the university, the course code, the staff or the course\'s own examples', () => {
  const files = [];
  const walk = dir => readdirSync(new URL(`../${dir}`, import.meta.url)).forEach(f => {
    const p = `${dir}/${f}`;
    statSync(new URL(`../${p}`, import.meta.url)).isDirectory() ? walk(p) : files.push(p);
  });
  walk('systems-analysis');
  files.push('assets/courses.js', 'assets/sad-engine.js', 'assets/model-view.js', 'tests/sad-engine.test.mjs');
  const banned = [/burch/i, /\bIBU\s*·/, /\bIT\s*2002\b/i, /learning\.ibu/i, /altoka/i, /osmi[cć]/i, /\bzeba\b/i, /rakovac/i, /muli[cć]/i, /sejfi[cć]/i,
    /club hub/i, /campus housing/i, /picnics r us/i, /registrationmgr/i, /deberry/i, /tegarden/i, /pen pal/i];
  for (const f of files) {
    const text = read(f);
    for (const b of banned) assert.doesNotMatch(text, b, `${f} contains ${b}`);
  }
});

console.log(`\n${passed} tests passed`);
