// Run with: node tests/normal-course.test.mjs
// Checks that every "How Normal Works" lesson has all the parts the course promises, and that the
// public course never names the university or the author, or links straight to the app's repository.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { courses } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const course = courses.find(c => c.id === 'normal');
const lessons = await Promise.all(course.weeks.map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

await test('14 lessons, in syllabus order, each with its id and folder', () => {
  assert.equal(course.weeks.length, 14);
  lessons.forEach(({ w, l }, i) => {
    assert.equal(w.week, i + 1);
    assert.equal(l.id, w.id, w.path);
    assert.equal(l.course, 'normal');
  });
});

await test('every lesson has objective, question, walkthrough, behind-the-screen, lab, 3 checks and a misconception', () => {
  for (const { w, l } of lessons) {
    for (const key of ['objective', 'question', 'explanation']) assert.ok(l[key]?.length > 20, `${w.path} ${key}`);
    assert.ok(l.walkthrough.length >= 4, `${w.path} walkthrough`);
    for (const s of l.walkthrough) for (const k of ['actor', 'screen', 'action', 'expected']) assert.ok(s[k], `${w.path} walkthrough.${k}`);
    assert.ok(l.behind.requests.length && l.behind.code.length && l.behind.db.length, `${w.path} behind`);
    for (const r of l.behind.requests) assert.match(r.method, /^(GET|POST|PUT|DELETE)$/, `${w.path} method`);
    assert.ok(l.lab.prerequisites.length && l.lab.start.rows.length && l.lab.steps.length && l.lab.expected.length, `${w.path} lab`);
    assert.equal(l.checks.length, 3, `${w.path} checks`);
    assert.ok(l.checks.some(q => q.predict), `${w.path} has a prediction question`);
    for (const q of l.checks) assert.ok(q.answer >= 0 && q.answer < q.options.length && q.why, `${w.path}: ${q.q}`);
    assert.ok(l.misconception.myth && l.misconception.truth, `${w.path} misconception`);
    assert.ok(l.appLink?.hash, `${w.path} links into the app`);
  }
});

await test('tables are rectangular (every row has one cell per column)', () => {
  for (const { w, l } of lessons) {
    const tables = [l.lab.start, ...l.lab.expected, ...(l.behind.tables || [])];
    for (const t of tables) for (const r of t.rows) assert.equal(r.length, t.head.length, `${w.path}: ${t.caption || t.head.join('|')}`);
  }
});

await test('the five key terms are each defined in a lesson', () => {
  const defined = lessons.flatMap(({ l }) => (l.terms || []).map(t => t.term.toLowerCase()));
  for (const term of ['authentication', 'authorization', 'settlement', 'ledger', 'exchange rate']) {
    assert.ok(defined.some(d => d.startsWith(term)), term);
  }
});

await test('every lesson has a recording script with timestamps, narration and an answer key', () => {
  for (const { w } of lessons) {
    const s = read(`${w.path}video-script.md`);
    for (const part of ['## Starting state', '## Browser setup', '## Script', '## Answer key']) assert.ok(s.includes(part), `${w.path} ${part}`);
    assert.ok((s.match(/^\| \d+:\d\d/gm) || []).length >= 5, `${w.path} has at least 5 timed segments`);
  }
  assert.match(read('normal/recording-checklist.md'), /redact/i, 'recording checklist');
});

await test('nothing in the course names the university or the author, or links to the app repository', () => {
  const files = [];
  const walk = dir => readdirSync(new URL(`../${dir}`, import.meta.url)).forEach(f => {
    const p = `${dir}/${f}`;
    statSync(new URL(`../${p}`, import.meta.url)).isDirectory() ? walk(p) : files.push(p);
  });
  walk('normal');
  files.push('assets/written-lesson.js', 'assets/courses.js');
  for (const f of files) {
    const text = read(f);
    for (const banned of [/burch/i, /\bIBU\s*·/, /IT 2001/i, /sejfi/i, /github\.com\/dzejnas/i]) {
      assert.doesNotMatch(text, banned, `${f} contains ${banned}`);
    }
  }
});

console.log(`\n${passed} tests passed`);
