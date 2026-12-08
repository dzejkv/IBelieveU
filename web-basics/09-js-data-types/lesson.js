// Week 9 of "Web Basics". Every value here was checked in headless Chrome in the lab
// (web-basics/lab/check-labs.sh, section 09: each scenario's lines, the built-ins, and pantry.html running js/pantry.js).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-09', course: 'web-basics', notes: 'notes.md',
  title: 'Advanced JavaScript Data Types', week: 9, difficulty: 'Beginner', minutes: 15,

  // ---------- written lesson ----------
  objective: 'Tell **primitive** values from **objects**, predict what happens when you copy and change them, and pick the right container: **object**, **array**, **Set** or **Map**, plus the built-in **Math** and **Date** objects.',
  question: "After `const order = { loaf: 'rye', qty: 2 }; const copy = order; copy.qty = 5;`, what is `order.qty`?",
  explanation: `JavaScript has seven **primitive** types (string, number, boolean, undefined, null, bigint, symbol) and one more: **object**. Arrays, functions, dates, Maps and Sets are all objects. The difference matters the moment you copy something.

A primitive is copied **by value**: after \`let b = a\` there are two separate strings, and changing \`b\` never touches \`a\`. An object lives **once** in memory, and a variable only holds a **reference** to it, like an arrow. \`const copy = order\` copies the arrow, so both names point at the same object and \`copy.qty = 5\` changes \`order.qty\` too. To get a real copy, make a new object: \`{ ...order }\` (spread) copies every property one level deep. For the same reason \`===\` on objects asks "the same object?", so \`{} === {}\` is false. And \`const\` only fixes the arrow: the object it points at can still change.

An **object** groups named properties: \`loaf.name\` (dot notation) or \`loaf['gluten free']\` (bracket notation, needed for names with spaces and for names stored in a variable, \`loaf[key]\`). Add a property by assigning it, remove it with \`delete\`, and list them with \`Object.keys\`, \`Object.values\` or \`Object.entries\`. An **array** is an ordered list numbered from 0: \`push\` and \`pop\` work at the end, \`unshift\` and \`shift\` at the front, \`includes\` and \`indexOf\` search, and \`map\`, \`filter\` and \`forEach\` go through every value.

A **Set** keeps each value only once: \`new Set(orders)\` removes repeats, and \`add\`, \`has\`, \`delete\` and \`size\` do the rest. A **Map** stores key → value pairs like an object, but any value can be a key, it remembers the order you added them, and it has \`set\`, \`get\`, \`has\` and \`size\`. **Math** is a toolbox (\`Math.round\`, \`floor\`, \`ceil\`, \`max\`, \`random\`, \`sqrt\`), and **Date** holds a moment in time. Watch out: its months count from 0, so December is 11.`,
  terms: [
    { term: 'Primitive', def: 'string, number, boolean, undefined, null, bigint or symbol. Cannot be changed, only replaced; copied by value.' },
    { term: 'Object (reference type)', def: 'Everything else: objects, arrays, functions, Dates, Maps, Sets. Lives once; variables hold a reference to it.' },
    { term: 'Reference', def: 'What a variable holds for an object: a pointer to it. `=` copies the pointer, not the object.' },
    { term: 'Spread', def: '`{ ...obj }` or `[...arr]` makes a new object or array with the same values. Shallow: objects inside are still shared.' },
    { term: 'Dot / bracket notation', def: '`loaf.name` or `loaf[\'name\']`. Brackets take any string, including spaces and variables: `loaf[key]`.' },
    { term: 'Set', def: 'A collection of unique values: `new Set([...])`, `add`, `has`, `delete`, `size`. `[...new Set(arr)]` removes duplicates from an array.' },
    { term: 'Map', def: 'Key → value pairs with any type of key, in insertion order: `new Map()`, `set`, `get`, `has`, `delete`, `size`.' },
  ],
  diagrams: [{
    title: 'const copy = order versus const copy = { ...order } (observed in the lab)',
    steps: [
      { label: 'copy = order', sub: 'one object #1, two arrows' },
      { label: 'copy.qty = 5', sub: 'order.qty is 5 too', kind: 'bad' },
      { label: 'copy = { ...order }', sub: 'a new object #2' },
      { label: 'copy.qty = 5', sub: 'order.qty stays 2', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab, open the orders page and keep the Console open. Each row says what to type and what JavaScript answers.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/pantry.html`.', expected: '"3 different loaves" and the list rye: 3, spelt: 1, croissant: 1. `js/pantry.js` worked both out from five orders with a Set and a Map, and built the list with `createElement` and `appendChild`.' },
    { actor: 'You', screen: 'DevTools · Console', action: "Type `const order = { loaf: 'rye', qty: 2 }`, then `const copy = order`, then `copy.qty = 5`, then `order`.", expected: "`{loaf: 'rye', qty: 5}`: one object, two names. Then try `order === copy`: `true`." },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `const real = copyOrder(order)`, `real.qty = 1`, then `order.qty` and `real === order`.', expected: '`5` and `false`: `copyOrder` returns `{ ...order }`, a new object.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `kindsOf(orders)` and `countOrders(orders)`.', expected: "`Set(3) {'rye', 'spelt', 'croissant'}` and `Map(3) {'rye' => 3, 'spelt' => 1, 'croissant' => 1}`." },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `new Date(2026, 11, 5).getMonth()` and `new Date(2026, 11, 5).getDay()`.', expected: '`11` (December; months start at 0) and `6` (a Saturday; Sunday is 0).' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `typeof []` and then `Array.isArray([])`.', expected: "`'object'`, then `true`: typeof cannot recognise arrays; `Array.isArray` can." },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'JavaScript · lab/site/js/pantry.js', text: `const orders = ['rye', 'spelt', 'rye', 'croissant', 'rye'];

function kindsOf(list) {
    return new Set(list);
}

function countOrders(list) {
    const count = new Map();
    for (const o of list) count.set(o, (count.get(o) ?? 0) + 1);
    return count;
}

function copyOrder(order) {
    return { ...order };
}` },
      { label: 'JavaScript · objects and localStorage (Week 4) need JSON', text: `const settings = { theme: 'dark', fontSize: 16 };
localStorage.setItem('settings', JSON.stringify(settings));   // '{"theme":"dark","fontSize":16}'
const back = JSON.parse(localStorage.getItem('settings'));     // an object again
back.fontSize + 2;                                             // 18` },
    ],
    tables: [
      { caption: 'Each scenario, line by line (observed in the lab)', head: ['Lines', 'Result'], rows: [["`let a = 'rye'; let b = a; b = 'spelt'`", "a is `'rye'`, b is `'spelt'`"], ["`const copy = order; copy.qty = 5`", 'order.qty is `5`; `order === copy` is true'], ["`const copy = { ...order }; copy.qty = 5`", 'order.qty is `2`; `order === copy` is false'], ["`tray.push('croissant'); tray.pop(); tray.unshift('bagel')`", "tray is `['bagel', 'rye', 'spelt']`"], ['`new Set(orders).size`', '`3`'], ["`count.get('rye')` after counting", '`3`'], ["`loaf['gluten free'] = false; delete loaf.price; Object.keys(loaf)`", "`['name', 'gluten free']`"]] },
      { caption: 'Built-in objects (observed in the lab)', head: ['Expression', 'Result'], rows: [['`Math.round(2.5)`', '`3`'], ['`Math.round(-2.5)`', '`-2`'], ['`Math.max(3.5, 4, 1.5)`', '`4`'], ['`new Date(2026, 11, 5).getMonth()`', '`11`'], ['`new Date(2026, 11, 5).getDay()`', '`6`'], ['`typeof []`', "`'object'`"], ['`Array.isArray([])`', '`true`'], ["`JSON.stringify({ loaf: 'rye', qty: 2 })`", '`\'{"loaf":"rye","qty":2}\'`']] },
      { caption: 'Which one to use', head: ['You need', 'Use', 'Because'], rows: [['a list in order, repeats allowed', 'Array', 'index, length, push/pop, map/filter'], ['each value once', 'Set', 'add ignores repeats; has is fast'], ['look things up by a key', 'Map', 'any key type, keeps order, has size'], ['one thing with named fields', 'Object', 'dot notation, JSON, properties with meaning']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS],
    start: { head: ['In js/pantry.js', 'What it holds'], rows: [['`orders`', "`['rye', 'spelt', 'rye', 'croissant', 'rye']`"], ['`kindsOf(list)`', 'returns a Set of the list'], ['`countOrders(list)`', 'returns a Map loaf → count'], ['`copyOrder(order)`', 'returns `{ ...order }`']] },
    steps: [
      { actor: 'You', do: 'For each scenario in the first table under "Under the hood", write down the result before you type the lines in the Console.', predict: 'After `const copy = order; copy.qty = 5`, is `order.qty` 2 or 5?' },
      { actor: 'You', do: 'Type the lines and compare. Reload the page between scenarios (a `const` cannot be declared twice).' },
      { actor: 'You', do: 'Predict how many items the list on `pantry.html` shows and in what order, then open the page.', predict: 'Does a Map keep the order the keys were added in?' },
      { actor: 'You', do: 'Type the built-in expressions from the second table one by one.' },
    ],
    expected: [
      { head: ['Check', 'Result'], rows: [['`order.qty` after `copy = order; copy.qty = 5`', '`5`'], ['`order.qty` after `copy = { ...order }; copy.qty = 5`', '`2`'], ['pantry.html', '3 different loaves · rye: 3, spelt: 1, croissant: 1'], ['`new Date(2026, 11, 5).getMonth()`', '`11`'], ['`Math.round(-2.5)`', '`-2`']] },
    ],
    explain: '`copy = order` copies the reference, so there is one object and both names see `qty` 5; the spread makes a second object. The Map lists rye, spelt, croissant: the order in which each loaf first appeared. Months in `Date` start at 0, and `Math.round` rounds halves towards the larger number, which for −2.5 is −2.',
  },
  checks: [
    { predict: true, q: "`const copy = order; copy.qty = 5;` What is `order.qty` now (it was 2)?", options: ['`2`', '`5`', 'an error, because order is const'], answer: 1, why: 'Both names hold a reference to the same object. `const` stops reassignment, not changes to the object. The lab showed 5.' },
    { q: "What is `new Set(['rye', 'spelt', 'rye']).size`?", options: ['`3`', '`2`', '`1`'], answer: 1, why: 'A Set keeps each value once: rye and spelt.' },
    { q: 'Which line reads a property whose name is in the variable `key`?', options: ['`loaf.key`', '`loaf[key]`', "`loaf['key']`"], answer: 1, why: '`loaf.key` and `loaf[\'key\']` both read a property literally called "key".' },
  ],
  misconception: {
    myth: '`const` makes an object read-only.',
    truth: '`const` only means the variable cannot be pointed at another value. The object it points at can still change: `order.qty = 5` and `delete order.loaf` both work on a `const order`. To stop changes, use `Object.freeze(order)`; to change something safely, change a copy (`{ ...order }`).',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/js/pantry.js',
  objectives: [
    'Tell primitives from objects, and predict what copying does to each.',
    'Make a real copy of an object with spread.',
    'Choose between an array, a Set, a Map and an object.',
    'Use Math and Date without the classic traps.',
  ],
  segments: [
    {
      id: 'two-kinds', title: 'Two kinds of values', setup: { kind: 'refs' },
      say: [
        'JavaScript has two kinds of values. Primitives, like strings, numbers and booleans, and objects, which include arrays, Maps and Sets.',
        'The difference shows up when you copy them. On the left are the variables. Objects get their own rows, numbered like hash 1.',
      ],
      beginner: ['Think of an object as a box on a shelf. A variable does not hold the box, it holds a note saying which shelf it is on.'],
      outcome: 'Primitives are values; objects live once and are reached by reference.',
    },
    {
      id: 'primitive', title: 'Copying a string', setup: { kind: 'refs' },
      say: ['First a string.'],
      run: { op: 'run', args: [0] },
      after: ['With primitives, every copy is independent. No surprises.'],
      outcome: 'a stays rye; b is spelt.',
    },
    {
      id: 'reference', title: 'Copying an object', setup: { kind: 'refs' },
      say: ['Now the same thing with an order object.'],
      run: { op: 'run', args: [1] },
      after: ['One object, two arrows. That is the most common surprise in JavaScript.'],
      outcome: 'copy = order copies the reference; order.qty becomes 5.',
    },
    {
      id: 'spread', title: 'A real copy', setup: { kind: 'refs' },
      say: ['So how do we get a copy we can change safely? Crumb\'s copyOrder function uses spread.'],
      run: { op: 'run', args: [2] },
      after: ['Spread copies one level. If the order held another object inside it, that inner object would still be shared.'],
      code: { fn: 'function copyOrder(order) {' },
      outcome: '{ ...order } makes object #2; order.qty stays 2.',
    },
    {
      id: 'array', title: 'Arrays', setup: { kind: 'collect' },
      say: ['Now the containers. An array first: Crumb\'s tray.'],
      run: { op: 'run', args: [0] },
      after: ['push and pop work at the end, unshift and shift at the front. Each one changes the same array object.'],
      outcome: "tray ends as ['bagel', 'rye', 'spelt'].",
    },
    {
      id: 'set', title: 'Sets', setup: { kind: 'collect' },
      say: ['How many different loaves were ordered this morning? A Set answers that.'],
      run: { op: 'run', args: [1] },
      after: ['To remove duplicates from an array in one line, spread a Set back into an array: square brackets, three dots, new Set.'],
      code: { fn: 'function kindsOf(list) {' },
      outcome: 'new Set(orders).size = 3.',
    },
    {
      id: 'map', title: 'Maps', setup: { kind: 'collect' },
      say: ['And how many of each? A Map from each loaf to its count.'],
      run: { op: 'run', args: [2] },
      after: ['A Map keeps the order its keys were added in, which is why the page lists rye, spelt, then croissant.'],
      code: { fn: 'function countOrders(list) {' },
      outcome: "count.get('rye') = 3.",
    },
    {
      id: 'object', title: 'Objects and brackets', setup: { kind: 'collect' },
      say: ['Last, a plain object, a loaf with named properties.'],
      run: { op: 'run', args: [3] },
      after: ['Dot notation for normal names, brackets for names with spaces, or names stored in a variable.'],
      outcome: "Object.keys(loaf) = ['name', 'gluten free'].",
    },
    {
      id: 'date', title: 'Math and Date', setup: { kind: 'expr', set: 'builtins', after: [['evaluate', 1]] },
      say: ['Two built-in objects to finish. Math dot round of minus 2.5 gave minus 2. Now a date: the fifth of December 2026.'],
      run: { op: 'evaluate', args: [3] },
      after: ['So new Date with 2026, 11, 5 is December. Writing 12 would give you January of the next year.'],
      outcome: 'getMonth() of December is 11.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'collect' },
      say: [
        "Let's sum up.",
        'Primitives are copied by value. Objects live once, and a variable holds a reference to them.',
        'Use spread to make a real copy. const fixes the arrow, not the object.',
        'An array for order, a Set for unique values, a Map for lookups, an object for named fields. Well done.',
      ],
      outcome: 'Value vs reference; spread; Array, Set, Map, Object; months from 0.',
    },
  ],
  quiz: [
    { q: 'Which of these is a primitive?', options: ['[1, 2]', "{ loaf: 'rye' }", "'rye'", 'new Set()'], answer: 2, why: 'Strings are primitives. Arrays, plain objects and Sets are all objects.' },
    { q: 'How do you make a separate copy of order you can change safely?', options: ['const copy = order', 'const copy = { ...order }', 'const copy = order.copy', 'let copy = order'], answer: 1, why: 'Spread builds a new object. = only copies the reference.' },
    { q: "orders has rye three times. What is count.get('rye') after the counting loop?", options: ['1', '3', '5', 'undefined'], answer: 1, why: 'Each rye adds one to its count. The lab answered 3.' },
    { q: 'What does tray.pop() give back?', options: ['The new length', 'The removed last value', 'The whole array', 'Nothing'], answer: 1, why: 'pop removes the last value and returns it; push returns the new length.' },
    { q: 'new Date(2026, 11, 5) is which month?', options: ['November', 'December', 'January 2027', 'An error'], answer: 1, why: 'Months count from 0, so 11 is December.' },
  ],
  predict: {
    setup: { kind: 'refs' },
    run: { op: 'run', args: [1] },
    pauseAtLine: 0,
    question: "const order = { loaf: 'rye', qty: 2 }; const copy = order; copy.qty = 5. What is order.qty?",
    options: ['5: there is only one object', '2: copy is a separate object', 'An error: order is const'],
    answer: 0,
    why: 'copy = order copies the reference, so both names point at #1. const only stops reassignment. The lab showed 5.',
  },
  playground: {
    kinds: [
      { label: 'values and references', setup: { kind: 'refs' } },
      { label: 'collections', setup: { kind: 'collect' } },
      { label: 'built-in objects', setup: { kind: 'expr', set: 'builtins' } },
    ],
  },
};
