// Run with: node tests/web-basics-course.test.mjs
// Checks that every "Web Basics" week has its written lesson, its Jenny lesson and its cheat sheet, that the lab
// files exist, and that the public course never names the university, the course code or the teaching staff.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { courses } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const course = courses.find(c => c.id === 'web-basics');
const weeks = course.weeks.filter(w => w.path);
const lessons = await Promise.all(weeks.map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

await test('14 weeks in the syllabus, weeks 1–10 available, each with its id and folder', () => {
  assert.equal(course.weeks.length, 14);
  assert.deepEqual(weeks.map(w => w.week), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const { w, l } of lessons) {
    assert.equal(l.id, w.id, w.path);
    assert.equal(l.course, 'web-basics');
    assert.equal(l.week, w.week, w.path);
  }
});

await test('every written lesson has objective, terms, walkthrough, lab, 3 checks, a misconception and a cheat sheet', () => {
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

await test('every week has a Jenny lesson: segments, a playground, beginner lines, one predict, a quiz, and visual.html', () => {
  for (const { w, l } of lessons) {
    assert.ok(l.engine && l.segments.length >= 5, `${w.path} segments`);
    assert.ok(l.segments.filter(s => s.run).length >= 2, `${w.path} animates at least two moments`);
    assert.ok(l.segments.some(s => s.beginner?.length), `${w.path} beginner mode adds something`);
    assert.ok(l.predict && l.quiz.length >= 4 && l.playground.kinds.length >= 2, `${w.path} predict, quiz, playground`);
    const page = read(`${w.path}visual.html`);
    assert.match(page, /mountLesson\(lesson, \{ root: '\.\.\/\.\.\/', folder: '/, `${w.path} visual.html mounts the lesson`);
    assert.ok(page.includes(`data-bookmark="${l.id}"`), `${w.path} visual.html bookmark id`);
    for (const [, file] of page.matchAll(/data-file="([^"]+)"/g)) assert.ok(existsSync(new URL(`../${w.path}${file}`, import.meta.url)), `${w.path} code tab ${file}`);
    assert.ok(existsSync(new URL(`../${w.path}recording-script.md`, import.meta.url)), `${w.path} recording-script.md`);
  }
});

await test('tables are rectangular (every row has one cell per column)', () => {
  for (const { w, l } of lessons) {
    const tables = [l.lab.start, ...l.lab.expected, ...(l.behind?.tables || [])];
    for (const t of tables) for (const r of t.rows) assert.equal(r.length, t.head.length, `${w.path}: ${t.caption || t.head.join('|')}`);
  }
});

await test('the lab files exist, and check-labs has a section per week', () => {
  for (const f of ['lab.sh', 'check-labs.sh', 'probe.html', 'expected.json', 'site/index.html', 'site/order.html', 'site/cake.html', 'site/tray.html', 'site/style-lab.html', 'site/specials.html', 'site/tailwind.html', 'site/basket.html', 'site/js/basket.js', 'site/pantry.html', 'site/js/pantry.js', 'site/today.html', 'site/js/menu.js', 'site/data/menu.json']) {
    assert.ok(existsSync(new URL(`../web-basics/lab/${f}`, import.meta.url)), f);
  }
  const checker = read('web-basics/lab/check-labs.sh');
  for (const { w } of lessons) assert.match(checker, new RegExp(`^echo ".*\\b${w.path.slice(11, 13)} `, 'm'), `check-labs section for ${w.path}`);
});

await test('nothing in the course names the university, the course code or the staff', () => {
  const files = [];
  const walk = dir => readdirSync(new URL(`../${dir}`, import.meta.url)).forEach(f => {
    const p = `${dir}/${f}`;
    statSync(new URL(`../${p}`, import.meta.url)).isDirectory() ? walk(p) : files.push(p);
  });
  walk('web-basics');
  files.push('assets/courses.js', 'assets/web-basics-engine.js', 'assets/web-view.js', 'tests/web-basics-engine.test.mjs');
  for (const f of files) {
    const text = read(f);
    for (const banned of [/burch/i, /\bIBU\s*·/, /\bIBU\s*0?\d{2,4}\b/, /learning\.ibu/i, /\bibu\.edu/i, /miljkovi/i, /tinjak/i, /dlaki/i, /rakovac/i, /CV Creator/i]) {
      assert.doesNotMatch(text, banned, `${f} contains ${banned}`);
    }
  }
});

console.log(`\n${passed} tests passed`);
