// Run with: node tests/backend-basics-course.test.mjs
// Checks that every "Backend Basics" lesson has all the parts the course promises, and that the public course
// never names the university, the course code, the teaching staff or the course's own example apps.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { courses } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };
const url = p => new URL(`../${p}`, import.meta.url);
const read = p => readFileSync(url(p), 'utf8');
const course = courses.find(c => c.id === 'backend-basics');
const weeks = course.weeks.filter(w => w.path);
const lessons = await Promise.all(weeks.map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

await test('14 weeks in the syllabus, weeks 1–10 available, each with its id and folder', () => {
  assert.equal(course.weeks.length, 14);
  assert.deepEqual(weeks.map(w => w.week), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const { w, l } of lessons) {
    assert.equal(l.id, w.id, w.path);
    assert.equal(l.course, 'backend-basics');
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

await test('tables are rectangular (every row has one cell per column)', () => {
  for (const { w, l } of lessons) {
    const tables = [l.lab.start, ...l.lab.expected, ...(l.behind?.tables || [])];
    for (const t of tables) for (const r of t.rows) assert.equal(r.length, t.head.length, `${w.path}: ${t.caption || t.head.join('|')}`);
  }
});

await test('every lab file a lesson names exists, and check-labs has a section per week', () => {
  const app = 'backend-basics/lab/app/';
  for (const f of ['backend-basics/lab/lab.sh', 'backend-basics/lab/check-labs.sh', 'backend-basics/lab/shelfie.sql', 'backend-basics/lab/Dockerfile']) {
    assert.ok(existsSync(url(f)), f);
  }
  for (const { w, l } of lessons) {
    for (const [, file] of JSON.stringify(l).matchAll(/((?:week2|backend|frontend)\/[\w/.-]+\.(?:php|html|json))/g)) {
      if (file === 'frontend/missing.html') continue;   // Week 1 asks for it on purpose, to get a 404
      assert.ok(existsSync(url(app + file)), `${w.path} names ${file}`);
    }
  }
  const checker = read('backend-basics/lab/check-labs.sh');
  for (const { w } of lessons) assert.match(checker, new RegExp(`^echo "${w.path.slice(15, 17)} `, 'm'), `check-labs section for ${w.path}`);
});

await test('the shared renderer still gets what Nummo needs (its recording checklist link)', () => {
  assert.equal(courses.find(c => c.id === 'nummo').recording, 'nummo/recording-checklist.md');
});

await test('nothing in the course names the university, the course code, the staff or the course\'s example apps', () => {
  const files = [];
  const walk = dir => readdirSync(url(dir)).forEach(f => {
    const p = `${dir}/${f}`;
    if (f === 'vendor') return;   // Composer's download, not ours (and not committed)
    statSync(url(p)).isDirectory() ? walk(p) : files.push(p);
  });
  walk('backend-basics');
  files.push('assets/courses.js', 'assets/written-lesson.js');
  for (const f of files) {
    const text = read(f);
    for (const banned of [/burch/i, /\bIBU\s*·/, /\bIT\s*2001\b/i, /learning\.ibu/i, /ibu-web-programming/i, /mehanovi/i, /tinjak/i, /band[zž]ovi/i, /dlaki[cć]/i, /campus\s*events/i]) {
      assert.doesNotMatch(text, banned, `${f} contains ${banned}`);
    }
  }
});

console.log(`\n${passed} tests passed`);
