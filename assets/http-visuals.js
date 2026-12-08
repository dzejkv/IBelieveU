// Builders for the step-by-step part of Backend Basics and How Nummo Works. Both courses follow one HTTP
// request through the layers, so they share two shapes, both run by assets/sad-engine.js (no new engine):
//   seq()    a sequence diagram of one request (lifelines across, messages down), played with op `play`
//   checks() a table of real requests from the lab and the ordered checks that decide each answer (op `classify`)
// Every row of a checks() table carries `expect`, the answer the lab observed; tests/http-visuals.test.mjs
// runs the decision list and fails if it ever gives a different answer.
import { lessonEngine } from './sad-engine.js';

export const say = text => ['show', { text }];

// parts: [[id, label, actor?]], messages: [from, to, label, caption, type = 'call']
export function seq(kind, parts, messages) {
  const gap = 138, first = 98, step = 40;
  const end = first + step * (messages.length - 1) + 26;
  const nodes = parts.map(([id, label, actor], i) => ({ id, type: 'lifeline', x: 70 + i * gap, y: 50, label, end, ...(actor ? { actor: true } : {}) }));
  let n = 0;
  const edges = messages.map(([from, to, label, caption, type = 'call'], k) => ({
    from, to, type, label, y: first + k * step, say: caption, ...(type === 'call' ? { seq: ++n } : {}),
  }));
  return { kind, model: { w: 140 + gap * (parts.length - 1), h: end + 14, nodes, edges } };
}

// rows: objects with the columns in `show`, the fields the rules read, `expect` (the lab's answer), optional `why`.
export const checks = (kind, name, show, rows) => ({ kind, tables: [{ name, show, rows }] });

// A decision list for classify: tests are tried top to bottom, the first that fits gives the answer.
export const rule = (ask, when, then) => ({ ask, when, then });

// The engine a lesson uses. `looks`: captions for the playground's start buttons. `decide` runs every row,
// `one` only row n (the playground's number field), `replay` plays the diagram.
export function engineFor(looks, cls) {
  const ops = Object.fromEntries(Object.entries(looks).map(([k, text]) => [k, () => say(text)]));
  ops.replay = () => ['play', {}];
  if (cls) {
    ops.decide = () => ['classify', cls];
    ops.one = n => (Number.isInteger(n) && n >= 1 && n <= cls.size ? ['classify', { ...cls, only: n }] : say(`Pick a request from 1 to ${cls.size}.`));
  }
  return lessonEngine(ops);
}
