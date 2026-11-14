// Run with: node tests/sad-engine.test.mjs
// Checks assets/sad-engine.js directly: every number, flag and path the Systems Analysis & Design lessons
// animate is compared with a value worked out by hand here, and the numbers quoted in the lesson text
// are compared with what the engine actually produces.
import assert from 'node:assert/strict';
import { create, cashflowNumbers } from '../assets/sad-engine.js';
import { visuals } from '../systems-analysis/visuals.js';
import week3 from '../systems-analysis/03-need-to-requirements/lesson.js';
import week5 from '../systems-analysis/05-use-case-diagrams/lesson.js';
import week7 from '../systems-analysis/07-class-object-diagrams/lesson.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const seg = (week, id) => visuals[week].segments.find(s => s.id === id);
const runSeg = (week, id) => { const s = seg(week, id); return visuals[week].engine.run(s.run.op, create(s.setup), s.run.args); };
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);
const text = lesson => JSON.stringify(lesson.walkthrough) + lesson.lab.expected.map(t => JSON.stringify(t.rows)).join('');

test('cost-benefit arithmetic matches a hand calculation (Pawtrail app and the Week 3 lab)', () => {
  const app = cashflowNumbers([{ year: 1, benefits: 12, development: 30, operations: 4 }, { year: 2, benefits: 28, development: 0, operations: 4 }, { year: 3, benefits: 28, development: 0, operations: 4 }], 0.1);
  assert.deepEqual(app.years.map(y => [y.net, y.cumulative]), [[-22, -22], [24, 2], [24, 26]]);
  close(app.roi, 26 / 42);
  close(app.breakEven, 1 + 22 / 24);
  close(app.npv, -22 / 1.1 + 24 / 1.21 + 24 / 1.331);
  const lab = cashflowNumbers([{ year: 1, benefits: 10, development: 25, operations: 3 }, { year: 2, benefits: 20, development: 0, operations: 3 }, { year: 3, benefits: 20, development: 0, operations: 3 }], 0.1);
  assert.deepEqual(lab.years.map(y => y.cumulative), [-18, -1, 16]);
  close(lab.roi, 16 / 34);
  close(lab.breakEven, 2 + 1 / 17);
  close(lab.npv, -18 / 1.1 + 17 / 1.21 + 17 / 1.331);
});

test('the cash-flow animation shows the same results, and the Week 3 text quotes them', () => {
  const pg = rate => visuals['sad-03'].engine.run('costBenefit', create(visuals['sad-03'].playground.kinds[0].setup), [rate]);
  const results = r => Object.fromEntries(r.steps.at(-1).state.output.rows.map(o => [o.result, o.value]));
  assert.deepEqual(results(runSeg('sad-03', 'cash')), { ROI: '61.9%', 'Break-even': '1.92 years', NPV: '17.9' });
  assert.equal(results(pg(0)).NPV, '26.0');
  assert.equal(results(pg(20)).NPV, '12.2');
  const t = text(week3);
  for (const quoted of ['61.9%', '1.92 years', '17.9', '26.0', '12.2', '47.1%', '2.06 years', '10.5']) assert.ok(t.includes(quoted), `Week 3 text quotes ${quoted}`);
});

test('duration analysis: 150 minutes of work, 4800 elapsed, 32 times, 125 in parallel', () => {
  assert.deepEqual(runSeg('sad-03', 'duration').result, { work: 150, elapsed: 4800, ratio: 32, chain: 150 });
  assert.equal(runSeg('sad-03', 'parallel').result.chain, 20 + Math.max(25, 30) + 60 + 15);
  assert.ok(text(week3).includes('**125**') && text(week3).includes('**32 times**'));
});

test('classify asks the questions in order; the first one that fits decides', () => {
  assert.deepEqual(runSeg('sad-04', 'sort').result, { Functional: 3, Operational: 1, Performance: 2, Security: 1, 'Cultural and political': 1 });
  const only = runSeg('sad-04', 'only');
  assert.deepEqual(only.result, { Security: 1 });
  assert.equal(only.steps.at(-1).state.tables[0].rows[4].type, 'Security');
  assert.equal(only.steps.at(-1).state.tables[0].rows[0].type, undefined, 'only row 5 is answered');
  assert.deepEqual(runSeg('sad-01', 'launch').result, { Technical: 1, Psychological: 1, Legal: 1, Financial: 1, Managerial: 1, Cultural: 1, Ethical: 1, Environmental: 1 });
  assert.deepEqual(runSeg('sad-03', 'value').result, { Tangible: 3, Intangible: 2 });
});

test('a missed requirement surfaces in month 6 (waterfall) and month 1 (iterative)', () => {
  assert.equal(runSeg('sad-02', 'waterfall').result, 6);
  assert.equal(runSeg('sad-02', 'iterative').result, 1);
});

test('polymorphism: three classes answer price(), the voucher fails at run time', () => {
  const r = runSeg('sad-02', 'poly');
  assert.deepEqual(r.steps.at(-1).state.tables[0].rows.map(x => x.answer.slice(0, 6)), ['€14.00', '€9.00,', '€11.00', 'error:']);
  assert.equal(r.steps.at(-1).roles.rows.walks[3], 'reject');
});

test('inheritance lookup climbs the hierarchy, and gives up at the top', () => {
  assert.equal(runSeg('sad-02', 'inherit').result, 'Person');
  const owner = visuals['sad-02'].engine.run('findAttr', create(visuals['sad-02'].playground.kinds[2].setup), [2, 4]);
  assert.equal(owner.result, null, 'an Owner has no rating');
});

test('token flow: a decision takes one path, a fork both, and the join waits', () => {
  const yes = runSeg('sad-06', 'yes');
  assert.deepEqual(yes.result, ['recv', 'dec', 'fork', 'notify', 'block', 'join', 'join', 'deposit', 'e']);
  const waits = yes.steps.findIndex(s => /1 of 2/.test(s.text)), through = yes.steps.findIndex(s => /All 2 tokens/.test(s.text));
  assert.ok(waits >= 0 && through > waits, 'the join waits before it lets a token through');
  assert.deepEqual(yes.steps.at(-1).roles.tokens, [], 'the activity final node removes every token');
  assert.deepEqual(runSeg('sad-06', 'no').result, ['recv', 'dec', 'wait', 'fe']);
  assert.deepEqual(runSeg('sad-06', 'blackhole').result, ['recv', 'dec', 'assign']);
  assert.match(runSeg('sad-06', 'blackhole').steps.at(-1).text, /black hole/);
  assert.deepEqual(runSeg('sad-01', 'stop').result, ['plan', 'ok1', 'stop1']);
});

test('audit flags exactly the broken elements', () => {
  const uc = runSeg('sad-05', 'audit');
  assert.equal(uc.result, 8);
  const summary = uc.steps.at(-1).roles;   // the last step keeps every flag in view
  assert.deepEqual(Object.keys(summary.nodes).sort(), ['mia', 'pay', 'report', 'tap', 'walker']);
  assert.deepEqual(Object.keys(summary.edges).map(Number).sort(), [2, 3, 4]);
  const act = runSeg('sad-06', 'checks');
  assert.equal(act.result, 3);
  assert.deepEqual(Object.keys(act.steps.at(-1).roles.nodes).sort(), ['assign', 'invoice']);
  assert.ok(text(week5).includes('8 problems'));
});

test('relate draws each relationship the right way round', () => {
  const edge = id => runSeg('sad-05', id).steps.at(-1).state.edges.at(-1);
  assert.deepEqual(edge('include'), { from: 'book', to: 'check', type: 'include' });
  assert.deepEqual(edge('extend'), { from: 'second', to: 'book', type: 'extend' });
  assert.deepEqual(edge('gen'), { from: 'repeat', to: 'book', type: 'gen' });
});

test('multiplicities: 4 dogs on a 1..3 walk break it, 1 to 3 fit, 0 breaks it again', () => {
  const dogs = n => visuals['sad-07'].engine.run('dogs', create(visuals['sad-07'].playground.kinds[0].setup), [n]).result;
  assert.equal(runSeg('sad-07', 'mult').result, 1);
  assert.equal(runSeg('sad-07', 'fix').result, 0);
  assert.deepEqual([0, 1, 2, 3, 4].map(dogs), [1, 0, 0, 0, 1]);
  assert.ok(text(week7).includes('**1 object breaks**'));
});

test('the engine is pure: running never changes the state it was given', () => {
  for (const [id, w] of Object.entries(visuals)) for (const s of w.segments.filter(x => x.run)) {
    const before = create(s.setup), copy = structuredClone(before);
    w.engine.run(s.run.op, before, s.run.args);
    assert.deepEqual(before, copy, `${id} ${s.id}`);
  }
});

console.log(`\n${passed} tests passed`);
