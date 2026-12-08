// Backend Basics and How Nummo Works: every lesson is animated like the other courses, and every decision
// list in a "Which answer?" table gives exactly the answer the lab observed (each row's `expect`).
import assert from 'node:assert/strict';
import { lessons } from '../assets/courses.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log(`ok - ${name}`); };

for (const courseId of ['backend-basics', 'nummo']) {
  const list = await Promise.all(lessons.filter(w => w.course.id === courseId).map(async w => ({ w, l: (await import(`../${w.path}lesson.js`)).default })));

  await test(`${courseId}: every lesson has segments, a playground and a predict challenge that run`, () => {
    assert.ok(list.length, 'lessons found');
    for (const { w, l } of list) {
      assert.ok(l.engine && l.segments?.length >= 4, `${w.path} segments`);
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
        assert.ok(res.steps.length && res.op !== 'show', `${w.path} button ${b.op} runs a real operation`);
      }
      const table = l.playground.kinds.find(k => k.setup.kind === 'answers');
      assert.equal(l.engine.run('one', l.engine.create(table.setup), [99]).op, 'show', `${w.path} row 99 gets a caption, not a crash`);
    }
  });

  await test(`${courseId}: every "Which answer?" row gets the answer the lab observed`, () => {
    for (const { w, l } of list) {
      const seg = l.segments.find(s => s.run?.op === 'classify');
      const r = l.engine.run('classify', l.engine.create(seg.setup), seg.run.args);
      const t = r.steps.at(-1).state.tables[0], col = seg.run.args[0].col;
      t.rows.forEach((row, i) => assert.equal(row[col], row.expect, `${w.path} row ${i + 1} (${row[t.show[0]]})`));
      assert.equal(seg.run.args[0].size, t.rows.length, `${w.path} size`);
    }
  });

  await test(`${courseId}: captions are short enough to read in one glance`, () => {
    for (const { w, l } of list) {
      for (const seg of l.segments) {
        for (const s of [...seg.say, ...(seg.beginner || []), ...(seg.after || [])]) assert.ok(s.length < 220, `${w.path}: ${s}`);
        if (seg.run) for (const st of l.engine.run(seg.run.op, l.engine.create(seg.setup), seg.run.args).steps) assert.ok(st.text.length < 220, `${w.path} ${seg.id}: ${st.text}`);
      }
    }
  });
}

console.log(`\n${passed} tests passed`);
