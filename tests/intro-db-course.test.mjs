// Run with: node tests/intro-db-course.test.mjs
// Checks that every "Intro to dB" lesson has all the parts the course promises, and that the public course
// never names the university, the course code or the teaching staff.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { courses } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const course = courses.find(c => c.id === 'intro-db');
const weeks = course.weeks.filter(w => w.path);
const lessons = await Promise.all(weeks.map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

await test('14 weeks in the syllabus, the built weeks available, in order, each with its id and folder', () => {
  assert.equal(course.weeks.length, 14);
  assert.deepEqual(weeks.map(w => w.week), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  for (const { w, l } of lessons) {
    assert.equal(l.id, w.id, w.path);
    assert.equal(l.course, 'intro-db');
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

await test('every lesson is animated: segments run, the predict pause exists, playground buttons and ops match', () => {
  for (const { w, l } of lessons) {
    assert.ok(l.segments.length >= 4, `${w.path} segments`);
    for (const seg of l.segments) {
      assert.ok(seg.id && seg.title && seg.say.length && seg.setup, `${w.path} ${seg.id}`);
      if (seg.run) assert.ok(l.engine.run(seg.run.op, l.engine.create(seg.setup), seg.run.args).steps.length, `${w.path} ${seg.id} runs`);
    }
    assert.ok(new Set(l.segments.map(s => s.id)).size === l.segments.length, `${w.path} unique segment ids`);
    const p = l.predict, r = l.engine.run(p.run.op, l.engine.create(p.setup), p.run.args);
    const pause = r.steps.findIndex(s => s.line === p.pauseAtLine);
    assert.ok(pause >= 0 && pause < r.steps.length - 1, `${w.path} predict pauses before the end`);
    assert.ok(p.answer >= 0 && p.answer < p.options.length && p.why, `${w.path} predict answer`);
    for (const k of l.playground.kinds) assert.ok(l.engine.run(k.start, l.engine.create(k.setup)).steps.length, `${w.path} playground start`);
    for (const b of l.playground.buttons) {
      const setup = l.playground.kinds.find(k => !b.kinds || b.kinds.split(' ').includes(k.setup.kind)).setup;
      const args = (b.args || '').split(' ').filter(Boolean).map(a => l.playground.fields.find(f => f.name === a).value);
      assert.ok(l.engine.run(b.op, l.engine.create(setup), args).steps.length, `${w.path} button ${b.op}`);
    }
  }
});

await test('every [text](../folder/) link in a lesson points at an existing week folder', () => {
  for (const { w, l } of lessons) {
    for (const [, target] of JSON.stringify(l).matchAll(/\]\((\.\.\/[^)]+)\)/g)) {
      assert.ok(existsSync(new URL(`../${w.path}${target}index.html`, import.meta.url)), `${w.path} links to ${target}`);
    }
  }
});

await test('tables are rectangular (every row has one cell per column)', () => {
  for (const { w, l } of lessons) {
    const tables = [l.lab.start, ...l.lab.expected, ...(l.behind?.tables || [])];
    for (const t of tables) for (const r of t.rows) assert.equal(r.length, t.head.length, `${w.path}: ${t.caption || t.head.join('|')}`);
  }
});

await test('the lab files the lessons point at exist, and check-labs has a section per week', () => {
  for (const f of ['intro-db/lab/lab.sh', 'intro-db/lab/check-labs.sh', 'intro-db/lab/harmony.sql', 'intro-db/02-data-modeling/lesson-log.sql']) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
  const checker = read('intro-db/lab/check-labs.sh');
  for (const { w } of lessons) assert.match(checker, new RegExp(`^echo "${w.path.slice(9, 11)} `, 'm'), `check-labs section for ${w.path}`);
});

await test('nothing in the course names the university, the course code or the staff', () => {
  const files = [];
  const walk = dir => readdirSync(new URL(`../${dir}`, import.meta.url)).forEach(f => {
    const p = `${dir}/${f}`;
    statSync(new URL(`../${p}`, import.meta.url)).isDirectory() ? walk(p) : files.push(p);
  });
  walk('intro-db');
  files.push('assets/courses.js', 'assets/written-lesson.js');
  for (const f of files) {
    const text = read(f);
    for (const banned of [/burch/i, /\bIBU\s*·/, /\bIT\s*1001\b/i, /learning\.ibu/i, /isakovi/i, /krupi/i, /rakovac/i, /ali[cč]kovi/i, /sejfi/i]) {
      assert.doesNotMatch(text, banned, `${f} contains ${banned}`);
    }
  }
});

console.log(`\n${passed} tests passed`);
