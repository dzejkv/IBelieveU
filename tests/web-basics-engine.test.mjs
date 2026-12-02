// Run with: node tests/web-basics-engine.test.mjs
// The Web Basics engine must give the same answers as the real tools. web-basics/lab/expected.json is what
// Apache, git and headless Chrome answered (recorded and replayed by web-basics/lab/check-labs.sh).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { create, run, toArray, OPS, REQUESTS, HREFS, SAMPLES, HEADINGS, COLORS, SIZINGS, FLEX_MODES, WIDTHS, UTILITIES, TW_WIDTHS, TW_CLASSES, EXPRESSIONS, TOTALS, SCENARIOS, LOOPS, MENU, MENU_URLS, COMBINATORS } from '../assets/web-basics-engine.js';

const lab = JSON.parse(readFileSync(new URL('../web-basics/lab/expected.json', import.meta.url), 'utf8'));
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const go = (kind, op, args = [], setup = {}) => run(op, create({ kind, ...setup }), args);

test('Week 1: the server answers each request with the status Apache gave', () => {
  assert.deepEqual(Object.keys(lab.http), REQUESTS);
  REQUESTS.forEach((p, i) => assert.equal(go('server', 'request', [i]).status, lab.http[p], p));
});

test('Week 1: git status after each step matches real git, line for line', () => {
  let s = create({ kind: 'git' });
  const seen = [s.out];
  const step = (op, args) => { s = run(op, s, args).state; seen.push(s.out); };
  // the same order as check-labs.sh: new file, add, commit, push, edit, add
  step('add'); step('commit'); step('push'); step('edit', [0]); step('add');
  assert.deepEqual(seen, lab.git);
  assert.equal(run('commit', create({ kind: 'git' })).ok, false, 'commit with nothing staged is refused');
});

test('Week 2: the parser repairs HTML exactly like the browser', () => {
  assert.deepEqual(Object.keys(lab.parse), SAMPLES);
  SAMPLES.forEach((src, i) => assert.equal(go('html', 'parse', [i]).html, lab.parse[src], src));
});

test('Week 2: relative paths resolve to the same address and status as in the browser', () => {
  assert.deepEqual(Object.keys(lab.resolve), HREFS);
  HREFS.forEach((h, i) => { const r = go('paths', 'resolve', [i]); assert.deepEqual({ path: r.path, status: r.status }, lab.resolve[h], h); });
});

test('Week 3: the form sends the same name=value pairs as the browser, for GET and POST', () => {
  assert.equal(go('form', 'submit', [0]).query, lab.submit.query);
  const post = go('form', 'submit', [1]);
  assert.equal(post.query, lab.submit.query);
  assert.deepEqual(post.state.out, ['POST /thanks.html', `body: ${lab.submit.query}`]);
});

test('Week 3: validation flags every control like the browser, and stops at the same first problem', () => {
  const r = go('validate', 'validate');
  assert.deepEqual({ valid: r.valid, firstInvalid: r.firstInvalid, controls: r.controls }, lab.validate);
  let s = create({ kind: 'validate' });
  for (const i of [1, 2, 3]) s = run('fix', s, [i]).state;
  assert.equal(run('validate', s).valid, lab.validateFixed, 'all fixed: the browser accepts the form');
});

test('Week 4: localStorage gives back text, like the browser', () => {
  const { stored, type, plusOne, numberPlusOne, missing } = go('storage', 'trap');
  assert.deepEqual({ stored, type, plusOne, numberPlusOne, missing }, lab.storage);
});

test('Week 4: drag and drop moves the loaf like the browser; without preventDefault nothing moves', () => {
  const r = go('dnd', 'drag', [0]);
  assert.deepEqual({ data: r.data, dragoverCancelled: r.dragoverCancelled, shelf: r.shelf, tray: r.tray }, lab.drag);
  const refused = run('drag', run('toggle', create({ kind: 'dnd' })).state, [0]);
  assert.equal(refused.dragoverCancelled, false);
  assert.deepEqual(refused.state.nodes.tray.children, []);
});

test('Week 5: the cascade picks the colour the browser computed for each heading', () => {
  HEADINGS.forEach((h, i) => assert.equal(COLORS[go('cascade', 'resolve', [i]).color], lab.cascade[h.id], h.id));
});

test('Week 5: box widths match offsetWidth for content-box and border-box', () => {
  SIZINGS.forEach((z, i) => { const r = go('box', 'measure', [i]); assert.deepEqual({ offsetWidth: r.offsetWidth, contentWidth: r.contentWidth }, lab.box[z], z); });
});

test('Week 5: every justify-content value places the loaves where the browser did', () => {
  assert.deepEqual(Object.keys(lab.flex), FLEX_MODES);
  FLEX_MODES.forEach((m, i) => assert.deepEqual(go('flex', 'justify', [i]).xs, lab.flex[m], m));
});

test('Week 6: the grid puts the cards where Bootstrap did, at every window width', () => {
  WIDTHS.forEach((w, i) => assert.deepEqual(go('grid', 'layout', [i]).cols, lab.grid[w], `${w}px`));
});

test('Week 6: spacing classes give the computed margin and padding Bootstrap gave', () => {
  UTILITIES.forEach((c, i) => { const r = go('utility', 'decode', [i]); assert.deepEqual({ margin: r.margin, padding: r.padding }, lab.utilities[c], c); });
});

test('Week 7: the Tailwind grid puts the cards where Tailwind 4 did, at every window width', () => {
  assert.deepEqual(Object.keys(lab.twgrid).map(Number), TW_WIDTHS);
  TW_WIDTHS.forEach((w, i) => assert.deepEqual(go('twgrid', 'layout', [i]).cols, lab.twgrid[w], `${w}px`));
});

test('Week 7: every Tailwind class gives the computed values Chrome gave', () => {
  assert.deepEqual(Object.keys(lab.tailwind), TW_CLASSES);
  TW_CLASSES.forEach((c, i) => {
    const { computed } = go('tailwind', 'decode', [i]);
    for (const [k, v] of Object.entries(computed)) assert.deepEqual(v, lab.tailwind[c][k], `${c} ${k}`);
  });
});

test('Weeks 8–9: every expression has the value, type or error Chrome gave', () => {
  const all = [...EXPRESSIONS.basics.map((e, i) => ['basics', e, i]), ...EXPRESSIONS.builtins.map((e, i) => ['builtins', e, i])];
  assert.deepEqual(all.map(([, e]) => e.code), Object.keys(lab.expr));
  for (const [set, e, i] of all) {
    const { value, type, error, message } = go('expr', 'evaluate', [i], { set });
    assert.deepEqual(error ? { error, message } : { value, type }, lab.expr[e.code], e.code);
  }
});

test("Week 8: the basket loop and the delivery fee give what basket.js gives in the browser", () => {
  assert.equal(go('basket', 'total').total, lab.basket.total);
  assert.deepEqual(TOTALS.map((t, i) => go('fee', 'fee', [i]).fee), lab.basket.fees);
  assert.deepEqual(lab.basket.shown, ['Total: €11.50', 'Delivery: €2.00']);
  assert.deepEqual(lab.basket.afterClick, ['Total: €15.00', 'Delivery: €2.00']);
});

test('Week 9: every scenario ends with the values, result and sharing Chrome showed', () => {
  const keys = Object.entries(SCENARIOS).flatMap(([kind, list]) => list.map((_, i) => `${kind}:${i}`));
  assert.deepEqual(keys, Object.keys(lab.scenarios));
  for (const k of keys) {
    const [kind, i] = k.split(':');
    assert.deepEqual(go(kind, 'run', [Number(i)]).final, lab.scenarios[k], k);
  }
  const copy = go('refs', 'run', [1]).state.rows;
  assert.deepEqual(copy.slice(0, 2), [['order', '→ #1'], ['copy', '→ #1']], 'one object, two arrows');
});

test('Week 10: every event-loop scenario prints in the order Chrome printed', () => {
  assert.deepEqual(LOOPS.map(l => l.code), Object.keys(lab.eventloop));
  LOOPS.forEach((l, i) => assert.deepEqual(go('eventloop', 'run', [i]).order, lab.eventloop[l.code], l.title));
});

test('Week 10: loadMenu gives what menu.js gave against Apache: the menu, a 404 message, a network failure', () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../web-basics/lab/site/data/menu.json', import.meta.url), 'utf8')), MENU, 'the engine reads the same menu file');
  assert.deepEqual(Object.keys(lab.today.load), MENU_URLS);
  MENU_URLS.forEach((u, i) => assert.deepEqual(go('fetch', 'load', [i]).result, lab.today.load[u], u));
  assert.deepEqual(lab.today.loaves, lab.today.load['data/menu.json'], 'the page lists the same loaves');
});

test('Week 10: each combinator settles when and how Chrome said, over the same three ovens', () => {
  assert.deepEqual(Object.keys(lab.combine), COMBINATORS);
  COMBINATORS.forEach((c, i) => assert.deepEqual(go('combine', 'wait', [i]).outcome, lab.combine[c], c));
});

test('every operation runs on its kind (for several inputs), points only at real pseudocode lines, keeps narration short and fits the playground', () => {
  for (const [kind, ops] of Object.entries(OPS)) {
    for (const [op, def] of Object.entries(ops)) {
      for (const arg of [0, 1, 2, 3]) {
        const r = run(op, create({ kind }), [arg]);
        assert.ok(r.steps.length > 0, `${kind}.${op} has steps`);
        for (const st of r.steps) {
          assert.ok(st.line >= 0 && st.line < def.pseudocode.length, `${kind}.${op} line ${st.line}`);
          assert.ok(st.text.length < 220, st.text);
          assert.ok(st.state.view, `${kind}.${op} step has a view`);
        }
        assert.ok(Array.isArray(toArray(r.state)));
        assert.ok(toArray(r.state).length <= 7, `${kind}.${op} stays under the playground's cap of 7`);
      }
    }
  }
});

test('operations never change the state they were given', () => {
  const s = create({ kind: 'git' });
  const before = JSON.stringify(s);
  run('add', s);
  assert.equal(JSON.stringify(s), before);
});

console.log(`\n${passed} tests passed`);
