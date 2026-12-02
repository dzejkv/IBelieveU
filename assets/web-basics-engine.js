// Web Basics engine: small in-memory models of what the browser, the web server and git do, for the
// Jenny lessons in web-basics/. Same contract as the DSA engines: no DOM, every operation returns the
// exact steps to show ({ state, line, text, roles }), so the animation can't disagree with the model.
// Every result here is compared with what the real tools answered (web-basics/lab/expected.json,
// recorded by web-basics/lab/check-labs.sh) in tests/web-basics-engine.test.mjs.
//
// A state names the picture it needs in state.view, which assets/web-view.js draws:
//   tree    nodes { id: { label, kind, children } } under state.root; optional state.tokens (a source strip)
//   table   state.head + state.rows (arrays of cells)
//   layout  state.width + state.bands: [{ label, items: [{ label, x, w, kind }] }]
// Every state may carry state.caption (one line over the picture) and state.out (output lines under it).
// Roles: tree { active, ok, bad, dim, token } · table { row, ok, bad, dim } · layout { hot: ['band:item'] }.

const clone = s => JSON.parse(JSON.stringify(s));

// ---------- the Crumb site, as the web server's document root ----------
const SITE = ['index.html', 'menu.html', 'order.html', 'css/', 'css/style.css', 'images/', 'images/loaf.svg', 'pages/', 'pages/visit.html'];
export const REQUESTS = ['/', '/menu.html', '/Menu.html', '/pages/visit.html', '/cakes.html'];
export const HREFS = ['../menu.html', 'menu.html', '../images/loaf.svg', 'images/loaf.svg', '/images/loaf.svg'];

function siteTree(rootLabel) {
  const nodes = { '/': { label: rootLabel, kind: 'folder', children: [] } };
  for (const p of SITE) {
    const id = '/' + p.replace(/\/$/, '');
    const parent = id.slice(0, id.lastIndexOf('/')) || '/';
    nodes[id] = { label: p.replace(/\/$/, '').split('/').pop() + (p.endsWith('/') ? '/' : ''), kind: p.endsWith('/') ? 'folder' : 'file', children: [] };
    nodes[parent].children.push(id);
  }
  return nodes;
}

// ---------- Week 2: the HTML samples the parser reads ----------
export const SAMPLES = [
  '<h1>Crumb</h1><p>Fresh <strong>bread</strong> daily.</p>',
  '<p>Fresh <strong>bread</p></strong>',
  '<ul><li>Rye</li><li>Spelt</li></ul><img src="loaf.svg" alt="A loaf">',
  '<p>Rye<p>Spelt',
];
const VOID = ['img', 'br', 'hr', 'input', 'meta', 'link'];
const CLOSES_P = ['p', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'table'];

// ---------- Week 3: the pre-order form (lab/site/order.html) and the cake form (lab/site/cake.html) ----------
const ORDER = [
  { control: 'text', name: 'customer', value: 'Lejla' },
  { control: 'tel', name: 'phone', value: '061 222 333' },
  { control: 'select', name: 'size', value: 'medium' },
  { control: 'checkbox ✓', name: 'extras', value: 'seeds', checked: true },
  { control: 'checkbox', name: 'extras', value: 'sliced', checked: false },
  { control: 'radio ●', name: 'pickup', value: 'shop', checked: true },
  { control: 'radio', name: 'pickup', value: 'door', checked: false },
  { control: 'text', name: '', value: 'Ring twice' },
  { control: 'text, disabled', name: 'code', value: 'BAKER', disabled: true },
];
export const CAKE = [
  { name: 'cake_name', type: 'text', value: 'Mia', rules: 'required, maxlength 20', required: true, fix: 'Mia' },
  { name: 'email', type: 'email', value: 'lejla@', rules: 'required, type email', required: true, fix: 'lejla@example.com' },
  { name: 'candles', type: 'number', value: '15', rules: 'min 1, max 12', min: 1, max: 12, fix: '6' },
  { name: 'date', type: 'date', value: '', rules: 'required', required: true, fix: '2026-11-20' },
];
function flagsOf(c) {
  const f = [];
  if (c.required && c.value === '') f.push('valueMissing');
  if (c.type === 'email' && c.value !== '' && !/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)*$/.test(c.value)) f.push('typeMismatch');
  if (c.type === 'number' && c.value !== '' && Number(c.value) > c.max) f.push('rangeOverflow');
  if (c.type === 'number' && c.value !== '' && Number(c.value) < c.min) f.push('rangeUnderflow');
  return f;
}
const MESSAGE = { valueMissing: 'Please fill in this field.', typeMismatch: 'Please include a valid e-mail address.', rangeOverflow: 'The value must be at most 12.', rangeUnderflow: 'The value must be at least 1.' };

// ---------- Week 5: the style lab (lab/site/css/style-lab.css and style-lab.html) ----------
const RULES = [
  { selector: 'h2', spec: [0, 0, 1], color: 'brown', matches: () => true },
  { selector: '.special', spec: [0, 1, 0], color: 'green', matches: el => el.classes.includes('special') },
  { selector: 'h2.special', spec: [0, 1, 1], color: 'teal', matches: el => el.classes.includes('special') },
  { selector: '.menu .special', spec: [0, 2, 0], color: 'orange', matches: el => el.inMenu && el.classes.includes('special') },
  { selector: '#today', spec: [1, 0, 0], color: 'purple', matches: el => el.id === 'today' },
];
export const HEADINGS = [
  { id: 'today', classes: ['special'], inMenu: true, html: '<h2 id="today" class="special"> inside .menu' },
  { id: 'menu-special', classes: ['special'], inMenu: true, html: '<h2 class="special"> inside .menu' },
  { id: 'plain-special', classes: ['special'], inMenu: false, html: '<h2 class="special"> outside .menu' },
];
export const COLORS = { brown: 'rgb(165, 42, 42)', green: 'rgb(0, 128, 0)', teal: 'rgb(0, 128, 128)', orange: 'rgb(255, 165, 0)', purple: 'rgb(128, 0, 128)' };
const cmpSpec = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const BOX = { width: 300, padding: 20, border: 5, margin: 10 };
export const SIZINGS = ['content-box', 'border-box'];
export const FLEX_MODES = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'];
const FLEX = { width: 600, item: 120, labels: ['Rye', 'Spelt', 'Sourdough'] };

// ---------- Week 6: Bootstrap's grid and spacing utilities (lab/site/specials.html) ----------
export const WIDTHS = [375, 800, 1000, 1300];
const BREAKPOINTS = [['sm', 576, 540], ['md', 768, 720], ['lg', 992, 960], ['xl', 1200, 1140], ['xxl', 1400, 1320]];
const CARD_CLASSES = [['', 12], ['md', 6], ['lg', 4]];   // col-12 col-md-6 col-lg-4
export const UTILITIES = ['mt-3', 'px-4', 'p-5', 'my-2', 'mb-0'];
const SPACER = { 0: 0, 1: 0.25, 2: 0.5, 3: 1, 4: 1.5, 5: 3 };   // rem
const SIDES = { t: [0], e: [1], b: [2], s: [3], x: [1, 3], y: [0, 2], '': [0, 1, 2, 3] };
const SIDE_NAMES = ['top', 'right (end)', 'bottom', 'left (start)'];

// ---------- Week 7: Tailwind CSS 4 (lab/site/tailwind.html) ----------
export const TW_WIDTHS = [375, 800, 1100];
const TW_BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 };
const TW_COLS = [['', 1], ['sm', 2], ['lg', 3]];   // grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
const TW_GAP = 16;   // gap-4
export const TW_CLASSES = ['p-4', 'mt-8', 'px-6', 'w-64', 'text-lg', 'rounded-lg'];
const TW_TEXT = { xs: [12, 16], sm: [14, 20], base: [16, 24], lg: [18, 28], xl: [20, 28], '2xl': [24, 32] };   // font-size, line-height (px)
const TW_RADIUS = { sm: 4, md: 6, lg: 8, xl: 12 };
const TW_SIDES = { t: [0], r: [1], b: [2], l: [3], x: [1, 3], y: [0, 2], '': [0, 1, 2, 3] };

// ---------- Weeks 8–9: JavaScript expressions (probe.html evaluates the same code in Chrome) ----------
// The last line is the expression whose value the lesson shows; lines before it set things up.
export const EXPRESSIONS = {
  basics: [
    { code: "'2' + 1", why: 'With + and a string on either side, JavaScript joins text: the 1 becomes "1".' },
    { code: "'2' * 3", why: '* only works on numbers, so the string "2" is turned into the number 2.' },
    { code: '0.1 + 0.2', why: 'Numbers are stored in binary, where 0.1 has no exact form. Round prices for display with toFixed(2).' },
    { code: "2 == '2'", why: '== converts the types first and then compares, so "2" becomes 2.' },
    { code: "2 === '2'", why: '=== compares type and value without converting anything, and a number is not a string.' },
    { code: '0 || 5', why: '|| gives the first truthy value. 0 is falsy, so you get 5.' },
    { code: '0 ?? 5', why: '?? only skips null and undefined. 0 is a real value, so it stays.' },
    { code: 'typeof null', why: 'An old mistake in the language, kept so old pages still work: typeof null says "object".' },
    { code: 'const price = 2.5;\nprice = 3', why: 'const means the name can never be pointed at a new value.' },
    { code: 'let total = 0;\ntotl + 1', why: 'A typo in a name: no variable called totl exists.' },
  ],
  builtins: [
    { code: 'Math.round(2.5)', why: 'Math.round rounds a half towards the larger number.' },
    { code: 'Math.round(-2.5)', why: 'Towards the larger number: −2 is larger than −3.' },
    { code: 'Math.max(3.5, 4, 1.5)', why: 'Math.max takes any number of arguments and returns the largest.' },
    { code: 'new Date(2026, 11, 5).getMonth()', why: 'Months count from 0: January is 0, so December is 11.' },
    { code: 'new Date(2026, 11, 5).getDay()', why: 'getDay is the weekday, from 0 (Sunday) to 6 (Saturday). getDate is the day of the month.' },
    { code: 'typeof []', why: 'An array is an object, so typeof cannot tell them apart.' },
    { code: 'Array.isArray([])', why: 'Array.isArray is the reliable test for an array.' },
    { code: "JSON.stringify({ loaf: 'rye', qty: 2 })", why: 'JSON.stringify turns an object into text, for example for localStorage. JSON.parse turns it back.' },
  ],
};
const oneLine = code => code.replace(/\n/g, ' ');
// Runs one entry the way the browser console would. Fixed strings from EXPRESSIONS only, never user input.
export function evaluate(code) {
  const lines = code.split('\n');
  try {
    const value = new Function(`${lines.slice(0, -1).join('\n')}\nreturn (${lines.at(-1)});`)();
    return { value, type: typeof value };
  } catch (e) { return { error: e.name, message: e.message }; }
}

// ---------- Week 8: Crumb's basket (lab/site/js/basket.js) ----------
export const BASKET = [{ name: 'Rye', price: 3.5, qty: 2 }, { name: 'Spelt', price: 4, qty: 0 }, { name: 'Croissant', price: 1.5, qty: 3 }];
export const TOTALS = [8, 11.5, 25];

// ---------- Week 9: values and references (probe.html runs the same lines in Chrome) ----------
// [code, what Jenny says, the pseudocode line it shows]
export const SCENARIOS = {
  refs: [
    { title: 'Copying a string', vars: ['a', 'b'], lines: [
      ["let a = 'rye'", 'a holds the text rye. A string is a primitive value.', 1],
      ['let b = a', 'b gets a copy of the value. There are now two separate strings.', 1],
      ["b = 'spelt'", 'Changing b changes only b. a still says rye.', 1],
    ] },
    { title: 'Copying an object', vars: ['order', 'copy'], lines: [
      ["const order = { loaf: 'rye', qty: 2 }", 'The object lives once, as #1. The variable order holds a reference to it, an arrow.', 2],
      ['const copy = order', 'This copies the arrow, not the object. Both names point at #1.', 2],
      ['copy.qty = 5', 'Changing the object through copy changes the one object, so order.qty is 5 too.', 3],
    ] },
    { title: 'A real copy with spread', vars: ['order', 'copy'], lines: [
      ["const order = { loaf: 'rye', qty: 2 }", 'Again one object, #1, and a reference to it in order.', 2],
      ['const copy = { ...order }', 'The braces make a new object, #2, and the three dots copy every property into it.', 2],
      ['copy.qty = 5', 'Now copy has its own object. order still says 2.', 3],
    ] },
  ],
  collect: [
    { title: 'An array', vars: ['tray'], lines: [
      ["const tray = ['rye', 'spelt']", 'An array keeps values in order, numbered from 0.', 2],
      ["tray.push('croissant')", 'push adds to the end and gives back the new length.', 4],
      ['tray.pop()', 'pop removes the last value and gives it back.', 4],
      ["tray.unshift('bagel')", 'unshift adds to the front. Everything else moves one place along.', 4],
      ["tray.includes('rye')", 'includes asks: is this value in the array?', 4],
    ] },
    { title: 'A Set', vars: ['orders', 'kinds'], lines: [
      ["const orders = ['rye', 'spelt', 'rye', 'croissant', 'rye']", "Five orders from this morning's list. Rye appears three times.", 2],
      ['const kinds = new Set(orders)', 'A Set keeps each value only once, so the repeats disappear.', 2],
      ["kinds.add('spelt')", 'Spelt is already there, so add changes nothing.', 4],
      ['kinds.size', 'Three different loaves were ordered.', 4],
    ] },
    { title: 'A Map', vars: ['orders', 'count'], lines: [
      ["const orders = ['rye', 'spelt', 'rye', 'croissant', 'rye']", 'The same five orders.', 2],
      ['const count = new Map()', 'A Map stores key and value pairs, and any value can be a key.', 2],
      ['for (const o of orders) count.set(o, (count.get(o) ?? 0) + 1)', 'For each order: read its count, or 0 if it is new, and store one more.', 3],
      ["count.get('rye')", 'get looks a key up: rye was ordered three times.', 4],
    ] },
    { title: 'An object', vars: ['loaf'], lines: [
      ["const loaf = { name: 'Rye', price: 3.5 }", 'An object has named properties.', 2],
      ["loaf['gluten free'] = false", 'A name with a space needs bracket notation and quotes.', 3],
      ['delete loaf.price', 'delete removes a property and gives back true.', 3],
      ['Object.keys(loaf)', 'Object.keys lists the property names that are left.', 4],
    ] },
  ],
};

// ---------- Week 10: asynchronous JavaScript (lab/site/today.html and js/menu.js) ----------
// The event loop. Each scenario's code is what probe.html runs in Chrome; program is the same code as data for the model:
//   ['log', text] · ['timeout', [statements]] · ['then', [statements]] · ['async', [before await], [after await]] (called once)
export const LOOPS = [
  { title: 'A timer of 0 ms', code: "console.log('Order placed');\nsetTimeout(() => console.log('Bread ready'), 0);\nconsole.log('Next customer');",
    program: [['log', 'Order placed'], ['timeout', [['log', 'Bread ready']]], ['log', 'Next customer']] },
  { title: 'A promise and a timer', code: "console.log('Shop open');\nsetTimeout(() => console.log('Timer: rye'), 0);\nPromise.resolve().then(() => console.log('Promise: card paid'));\nconsole.log('Next customer');",
    program: [['log', 'Shop open'], ['timeout', [['log', 'Timer: rye']]], ['then', [['log', 'Promise: card paid']]], ['log', 'Next customer']] },
  { title: 'await pauses only its own function', code: "async function bake() {\n  console.log('Oven on');\n  await null;\n  console.log('Loaf out');\n}\nbake();\nconsole.log('Serving');",
    program: [['async', [['log', 'Oven on']], [['log', 'Loaf out']]], ['log', 'Serving']] },
];
// fetch: what the lab's Apache answers for each address loadMenu() asks for (checked by probe.html)
export const MENU_URLS = ['data/menu.json', 'data/cakes.json', 'http://127.0.0.1:9/menu.json'];
export const MENU = [
  { name: 'Rye', price: 3.5, available: true },
  { name: 'Spelt', price: 4, available: false },
  { name: 'Sourdough', price: 4.5, available: true },
  { name: 'Croissant', price: 1.5, available: true },
];
const ANSWERS = { 'data/menu.json': 200, 'data/cakes.json': 404 };   // anything else: nobody answers
// Promise combinators over three pretend ovens (bake() in js/menu.js)
export const COMBINATORS = ['all', 'allSettled', 'any', 'race'];
const OVENS = [{ name: 'rye', ms: 300, ok: true }, { name: 'spelt', ms: 100, ok: false }, { name: 'croissant', ms: 200, ok: true }];
const reasonOf = o => `${o.name}: oven too cold`;

const REF_PSEUDO = ['run the next line', 'a primitive (string, number, boolean) is copied as a value', 'an object, array, Set or Map lives once; a variable holds a reference (→ #1)', 'a change through any reference changes that one object', 'the line gives back a value'];

// ---------- create ----------
// setup.after replays operations first, e.g. { kind: 'git', after: [['add']] } starts with the new file staged.
export function create(setup = {}) {
  if (setup.after) return setup.after.reduce((st, [op, ...args]) => run(op, st, args).state, create({ ...setup, after: undefined }));
  const { kind } = setup;
  if (kind === 'server') return { kind, view: 'tree', root: '/', nodes: siteTree('htdocs/'), caption: 'The server: everything in htdocs can be requested', out: [] };
  if (kind === 'paths') return { kind, view: 'tree', root: '/', nodes: siteTree('crumb/'), caption: 'The page doing the asking: pages/visit.html', out: [] };
  if (kind === 'git') {
    const s = {
      kind, view: 'table', ahead: 0,
      files: [{ name: 'index.html', wd: 'v1', index: 'v1', head: 'v1', remote: 'v1' }, { name: 'about.html', wd: 'v1', index: null, head: null, remote: null }],
      head: ['File', 'Working folder', 'Staged', 'Last commit', 'GitHub'], rows: [], caption: 'git status --short --branch', out: [],
    };
    showGit(s);
    return s;
  }
  if (kind === 'html') return { kind, view: 'tree', root: 'body', nodes: { body: { label: 'body', kind: 'element', children: [] } }, nextId: 1, tokens: [], sample: setup.sample ?? 0, caption: 'The DOM tree the browser builds', out: [] };
  if (kind === 'form') return { kind, view: 'table', head: ['Control', 'name', 'value', 'Sent?'], rows: ORDER.map(c => [c.control, c.name || '(none)', c.value, '']), caption: 'order.html · <form action="thanks.html">', out: [] };
  if (kind === 'validate') {
    const s = { kind, view: 'table', controls: CAKE.map(({ name, type, value, rules, required, max, min }) => ({ name, type, value, rules, required, max, min })), head: ['Control', 'Value', 'Rules', 'Check'], rows: [], caption: 'cake.html · the browser checks before sending', out: [] };
    cakeTable(s);
    return s;
  }
  if (kind === 'storage') return { kind, view: 'table', store: {}, head: ['Key', 'Stored value', 'typeof'], rows: [], caption: 'localStorage for http://127.0.0.1:8260', out: [] };
  if (kind === 'dnd') {
    return {
      kind, view: 'tree', root: 'body', prevent: setup.prevent ?? true, data: '',
      nodes: { body: { label: 'body', kind: 'element', children: ['shelf', 'tray'] }, shelf: { label: 'ul#shelf', kind: 'element', children: ['rye', 'spelt'] }, rye: { label: 'li#rye', kind: 'element', children: [] }, spelt: { label: 'li#spelt', kind: 'element', children: [] }, tray: { label: 'div#tray', kind: 'element', children: [] } },
      caption: 'tray.html · the DOM tree', out: [],
    };
  }
  if (kind === 'cascade') return { kind, view: 'table', target: setup.target ?? 0, head: ['Rule', 'Specificity', 'color'], rows: RULES.map(r => [r.selector, r.spec.join('-'), r.color]), caption: HEADINGS[setup.target ?? 0].html, out: [] };
  if (kind === 'box') return { kind, view: 'layout', width: 370, bands: [{ label: 'box', items: [{ label: 'width: 300', x: 0, w: 300, kind: 'free' }] }], caption: '.box { width: 300px; padding: 20px; border: 5px; margin: 10px }', out: [] };
  if (kind === 'flex') return { kind, view: 'layout', width: FLEX.width, bands: [{ label: '.row', items: flexItems([0, 120, 240]) }], caption: '.row { display: flex; width: 600px } · three 120px loaves', out: [] };
  if (kind === 'grid') return { kind, view: 'layout', width: 1300, bands: [{ label: 'window', items: [{ label: 'any width', x: 0, w: 1300, kind: 'free' }] }], caption: 'Three cards: <div class="col-12 col-md-6 col-lg-4">', out: [] };
  if (kind === 'utility') return { kind, view: 'table', head: ['Class', 'Property', 'Sides', 'Size', 'Result'], rows: UTILITIES.map(c => [c, '', '', '', '']), caption: 'Bootstrap spacing classes on a <p>', out: [] };
  if (kind === 'tailwind') return { kind, view: 'table', head: ['Class', 'Property', 'Value', 'Result'], rows: TW_CLASSES.map(c => [c, '', '', '']), caption: 'Tailwind classes on a <p> (Preflight has reset its margins to 0)', out: [] };
  if (kind === 'twgrid') return { kind, view: 'layout', width: 1100, bands: [{ label: 'window', items: [{ label: 'any width', x: 0, w: 1100, kind: 'free' }] }], caption: 'Three cards: <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">', out: [] };
  if (kind === 'expr') {
    const set = setup.set ?? 'basics';
    return { kind, view: 'table', set, head: ['Expression', 'Result', 'typeof'], rows: EXPRESSIONS[set].map(e => [oneLine(e.code), '', '']), caption: 'Typed into the DevTools console', out: [] };
  }
  if (kind === 'basket') return { kind, view: 'table', head: ['i', 'item', 'price × qty', 'total after'], rows: BASKET.map((b, i) => [String(i), b.name, `${b.price} × ${b.qty}`, '']), caption: 'basketTotal(BASKET) · js/basket.js', out: [] };
  if (kind === 'fee') return { kind, view: 'table', head: ['Condition', 'Checked', 'Returns'], rows: [['total >= 20', '', '0'], ['total >= 10', '', '2'], ['else', '', '4']], caption: 'deliveryFee(total) · an arrow function', out: [] };
  if (kind === 'eventloop') return { kind, view: 'table', head: ['Where', 'What is in it'], rows: loopRows('—', [], [], []), caption: 'The call stack, the two queues and the console', out: [] };
  if (kind === 'fetch') return { kind, view: 'table', head: ['Step', 'Value'], rows: [], caption: 'loadMenu(url) · js/menu.js', out: [] };
  if (kind === 'combine') return { kind, view: 'table', head: ['Oven', 'Takes', 'Ends', 'Seen by the combinator'], rows: OVENS.map(o => [o.name, `${o.ms} ms`, '', '']), caption: 'Three ovens at once: bake(\'rye\', 300), bake(\'spelt\', 100, false), bake(\'croissant\', 200)', out: [] };
  if (kind === 'refs' || kind === 'collect') return { kind, view: 'table', head: ['Name', 'Holds'], rows: [], caption: 'Variables, and the objects they point at (#1, #2)', out: [] };
  throw new Error(`Unknown kind: ${kind}`);
}

// What the stage currently reports (its output lines), for Jenny's context. Nothing here grows with user
// input the way a linked list does, so the playground's size cap never has a reason to stop an operation.
// Echoed console input ('> code', Weeks 8–9) is left out: a 5-line scenario would otherwise pass the cap of 7.
export const toArray = s => (s.out || []).filter(l => !l.startsWith('> '));

// ---------- operations ----------
// title, the inputs it reads, the rule worth remembering (shown as "why"), and the pseudocode its steps point at
export const OPS = {
  server: {
    request: {
      title: 'A request reaches the server', args: ['request'], complexity: { why: 'The server only maps the path onto its folder. One wrong letter and the file is not there.' },
      pseudocode: ['browser: GET path', 'file = htdocs + path', 'find each part of the path (exact case)', 'a folder? then file = folder/index.html', 'found: reply 200 OK + the file', 'not found: reply 404 Not Found'],
    },
  },
  git: {
    edit: { title: 'Edit a file', args: ['file'], complexity: { why: 'Editing changes only your working folder. Git notices, but records nothing yet.' }, pseudocode: ['change the file in the working folder', 'git status compares the copies'] },
    add: { title: 'git add .', args: [], complexity: { why: 'add copies changes into the staging area: the list for the next snapshot.' }, pseudocode: ['for each changed file: copy it to the staging area', 'git status compares the copies'] },
    commit: { title: 'git commit', args: [], complexity: { why: 'commit saves a snapshot on YOUR computer only. GitHub still has the old version.' }, pseudocode: ['nothing staged? nothing to commit', 'save the staged files as a new snapshot', 'your branch is now ahead of GitHub', 'git status compares the copies'] },
    push: { title: 'git push', args: [], complexity: { why: 'push uploads your new commits. Only then does GitHub match your computer.' }, pseudocode: ['no new commits? everything up to date', 'upload the new commits to GitHub', 'git status compares the copies'] },
  },
  html: {
    parse: {
      title: 'The browser parses HTML', args: ['sample'], complexity: { why: 'The browser never shows an error: it repairs wrong HTML by its own rules. Write it correctly so you decide, not the browser.' },
      pseudocode: ['read the next piece: start tag, end tag or text', 'a block start tag first closes an open <p>', 'add the element (img, br: no children, no end tag)', 'text: add it to the element that is open', 'end tag: close elements up to its match', 'end tag with no match: ignore it', 'end of input: close what is still open'],
    },
  },
  paths: {
    resolve: {
      title: 'The browser resolves a link', args: ['href'], complexity: { why: 'A relative path starts in the folder of the page that contains it. ../ climbs one folder.' },
      pseudocode: ['start in the folder of the current page', 'starts with /? start at the site root instead', '..: go up one folder', 'a name: go into it', 'ask the server for the result: 200 or 404'],
    },
  },
  form: {
    submit: {
      title: 'Submitting a form', args: ['method'], complexity: { why: 'Only named, enabled, checked controls are sent, as name=value pairs.' },
      pseudocode: ['for each control in the form, in order', '  no name? skip it', '  disabled? skip it', '  checkbox or radio not checked? skip it', '  add name=value', 'encode: space becomes +, pairs joined with &', 'GET: put them after ? in the address', 'POST: put them in the request body'],
    },
  },
  validate: {
    validate: {
      title: 'The browser validates the form', args: [], complexity: { why: 'If any rule fails, nothing is sent. The browser shows the first problem. The server must still check again.' },
      pseudocode: ['for each control, in order', '  every rule passes', '  record what failed', 'any failure: send nothing, focus the first one', 'all valid: send the form'],
    },
    fix: { title: 'Fix one field', args: ['field'], complexity: { why: 'Fix a value, then submit again: the browser checks everything again.' }, pseudocode: ['type a correct value', 'it is checked again when you submit'] },
  },
  storage: {
    setItem: { title: "localStorage.setItem('visits', n)", args: ['value'], complexity: { why: 'Web Storage keeps text only: the number is turned into a string.' }, pseudocode: ['turn the value into text', 'store it under the key'] },
    trap: {
      title: 'Everything comes back as text', args: [], complexity: { why: 'getItem always returns a string (or null). Convert with Number() before you do maths.' },
      pseudocode: ["localStorage.setItem('visits', 1)", "localStorage.getItem('visits')", "localStorage.getItem('visits') + 1", "Number(localStorage.getItem('visits')) + 1", "localStorage.getItem('favourite')"],
    },
    clear: { title: 'localStorage.clear()', args: [], complexity: { why: 'clear removes everything this site stored.' }, pseudocode: ['remove every key of this site'] },
  },
  dnd: {
    drag: {
      title: 'Drag a loaf onto the tray', args: ['loaf'], complexity: { why: 'Three events: dragstart remembers what, dragover must call preventDefault, drop moves the element.' },
      pseudocode: ["dragstart: ev.dataTransfer.setData('text', id)", 'dragover: ev.preventDefault()   // allow the drop', 'no preventDefault? the drop is refused', "drop: id = ev.dataTransfer.getData('text')", 'tray.appendChild(element)   // moves, not copies'],
    },
    toggle: { title: 'Remove / restore preventDefault()', args: [], complexity: { why: 'Try a drag without preventDefault in dragover and see it refused.' }, pseudocode: ['switch the dragover handler'] },
  },
  cascade: {
    resolve: {
      title: 'The cascade picks a winner', args: ['target'], complexity: { why: 'Higher specificity wins: id > class > element. Equal specificity: the later rule wins.' },
      pseudocode: ['keep only the rules whose selector matches the element', 'start with the first one', 'compare specificity; equal: the later rule wins', 'the winner sets the colour'],
    },
  },
  box: {
    measure: {
      title: 'How wide is the box?', args: ['sizing'], complexity: { why: 'content-box adds padding and border on top of width. border-box keeps the whole box at width.' },
      pseudocode: ['width: 300px', 'content-box: content = width', 'border-box: content = width − padding − border', '+ padding on both sides', '+ border on both sides', 'rendered width = content + padding + border (margin is outside)'],
    },
  },
  flex: {
    justify: {
      title: 'justify-content shares the free space', args: ['mode'], complexity: { why: 'Free space = container − items. justify-content only decides where that space goes.' },
      pseudocode: ['items take 3 × 120 = 360px', 'free space = 600 − 360 = 240px', 'share the free space as the mode says', 'place the items left to right'],
    },
  },
  grid: {
    layout: {
      title: 'The grid at one screen width', args: ['width'], complexity: { why: 'col-md-6 means "6 of 12 columns from 768px up". Below that, the smaller class applies.' },
      pseudocode: ['the window is W pixels wide', 'container: full width below 576px, else its max-width', 'pick the largest class whose breakpoint ≤ W', 'column width = container × span ÷ 12', 'place columns; past 12 they wrap to a new line'],
    },
  },
  utility: {
    decode: {
      title: 'Reading a spacing class', args: ['cls'], complexity: { why: 'Property (m/p) + side (t b s e x y) + size (0–5). The other sides keep their own values.' },
      pseudocode: ['split the class: property-side-size', 'm = margin, p = padding', 'side: t b s e x y, or none = all four', 'size: 0 .25 .5 1 1.5 3 rem (× 16 = px)', 'other sides keep their value (a <p> has margin-bottom: 1rem)'],
    },
  },
  tailwind: {
    decode: {
      title: 'Reading a Tailwind class', args: ['cls'], complexity: { why: 'Spacing and sizes come from one scale: number × 0.25rem, so p-4 is 16px. Named sizes (lg, xl) come from the theme.' },
      pseudocode: ['split the class: property-value', 'p padding, m margin, w width, text font size, rounded corners', 'a number: n × 0.25rem = n × 4px', 'a name: look it up in the theme (sm, lg, xl …)', 'everything else stays as Preflight left it: margins 0'],
    },
  },
  twgrid: {
    layout: {
      title: 'The grid at one screen width', args: ['width'], complexity: { why: 'Mobile first: the class without a prefix is the phone layout; sm:, md:, lg: override it from their width up.' },
      pseudocode: ['the window is W pixels wide', 'start with the class without a prefix', 'each prefix whose breakpoint ≤ W overrides it', 'card width = (W − gaps) ÷ columns', 'place the cards; extra cards start a new row'],
    },
  },
  expr: {
    evaluate: {
      title: 'JavaScript evaluates an expression', args: ['expr'], complexity: { why: 'Know the type of every value: + joins strings, === never converts, ?? only skips null and undefined.' },
      pseudocode: ['read the expression', 'apply the rule for these operators and types', 'the result, and typeof the result', 'an error stops the script; its name says what went wrong'],
    },
  },
  basket: {
    total: {
      title: 'basketTotal(BASKET)', args: [], complexity: { why: 'A for loop runs while its condition is true. continue skips the rest of one round; break would end the loop.' },
      pseudocode: ['let total = 0;', 'for (let i = 0; i < items.length; i++) {', '  if (items[i].qty === 0) continue;', '  total += items[i].price * items[i].qty;', '}', 'return total;'],
    },
  },
  fee: {
    fee: {
      title: 'deliveryFee(total)', args: ['total'], complexity: { why: 'if / else if / else checks top to bottom and runs only the first branch that is true. return ends the function.' },
      pseudocode: ['const deliveryFee = total => {', '  if (total >= 20) return 0;', '  else if (total >= 10) return 2;', '  else return 4;', '};'],
    },
  },
  eventloop: {
    run: {
      title: 'The event loop runs a script', args: ['loop'], complexity: { why: 'The script runs to the end first. Then every microtask (promises, await), and only then the next timer, even one of 0 ms.' },
      pseudocode: ['run the script from top to bottom', 'console.log: print at once', 'setTimeout: the callback joins the task queue (even after 0 ms)', '.then: the callback joins the microtask queue', 'await: the rest of the async function waits as a microtask', 'the script ends: the call stack is empty', 'event loop: run every microtask first', 'then one task (a timer) from the task queue', 'both queues empty: done'],
    },
  },
  fetch: {
    load: {
      title: 'loadMenu(url)', args: ['url'], complexity: { why: 'fetch only rejects when no answer comes back. A 404 is an answer: check response.ok yourself. Reading the body is a second await.' },
      pseudocode: ['const response = await fetch(url);', 'if (!response.ok) throw new Error(`HTTP ${response.status}`);', 'const loaves = await response.json();', 'return loaves.filter(l => l.available).map(l => l.name);', 'catch (err) { return `Menu unavailable (${err.message})`; }'],
    },
  },
  combine: {
    wait: {
      title: 'Waiting for several promises', args: ['combinator'], complexity: { why: 'all: every result, or the first failure. allSettled: every outcome. any: the first success. race: whatever settles first.' },
      pseudocode: ['start all three ovens at once', 'time passes: the next oven settles', 'does the combinator settle now?', 'yes: its promise settles with this value', 'the other ovens keep going, but nobody waits for them'],
    },
  },
  refs: { run: { title: 'Run the lines', args: ['scenario'], complexity: { why: 'Primitives are copied. Objects are shared: = copies the reference, { ...obj } makes a new object.' }, pseudocode: REF_PSEUDO } },
  collect: { run: { title: 'Run the lines', args: ['scenario'], complexity: { why: 'Array: ordered, repeats allowed. Set: no repeats. Map: key → value, any key. Object: named properties.' }, pseudocode: REF_PSEUDO } },
};

export function run(op, state, args = []) {
  const def = OPS[state.kind]?.[op];
  if (!def) throw new Error(`Unknown operation: ${op} on ${state.kind}`);
  const s = clone(state);
  const steps = [];
  const push = (line, text, roles = {}) => steps.push({ state: clone(s), line, text, roles });
  const result = IMPL[state.kind][op](s, args, push) || {};
  return { op, title: def.title, pseudocode: def.pseudocode, complexity: def.complexity, steps, ok: true, ...result, state: s };
}

// ---------- the models ----------
const IMPL = {
  server: { request(s, [i = 1], push) {
    const path = REQUESTS[i % REQUESTS.length];
    s.caption = `GET ${path}`;
    s.out = [`GET ${path} HTTP/1.1`];
    push(0, `The browser asks the server for ${path}.`);
    push(1, 'The server looks for it inside its document root, htdocs.', { active: '/' });
    let at = '/', ok = ['/'];
    for (const part of path.split('/').filter(Boolean)) {
      const next = (at === '/' ? '' : at) + '/' + part;
      if (!s.nodes[next]) {
        const near = s.nodes[at].children.find(c => c.toLowerCase() === next.toLowerCase());
        s.out.push('HTTP/1.1 404 Not Found');
        push(2, near ? `No "${part}" here. There is "${s.nodes[near].label}", but the server reads letters exactly.` : `There is no "${part}" in ${s.nodes[at].label}.`, { ok, bad: near ? [near] : [], active: at });
        push(5, 'So the reply is 404 Not Found.', { ok, bad: near ? [near] : [] });
        return { status: 404 };
      }
      ok = [...ok, next];
      at = next;
      push(2, `Found ${s.nodes[next].label}.`, { ok, active: next });
    }
    if (s.nodes[at].kind === 'folder') {
      at = (at === '/' ? '' : at) + '/index.html';
      ok = [...ok, at];
      push(3, 'That is a folder, so the server sends its index.html.', { ok, active: at });
    }
    s.out.push('HTTP/1.1 200 OK');
    push(4, 'It exists, so the reply is 200 OK, with the file.', { ok, active: at });
    return { status: 200 };
  } },

  git: {
    edit(s, [i = 0], push) {
      const r = i % s.files.length, f = s.files[r];
      f.wd = 'v' + (Number(f.wd.slice(1)) + 1);
      showGit(s);
      push(0, `You change ${f.name}. Only the working folder has the new version, ${f.wd}.`, { row: r });
      push(1, `git status shows it: ${s.out.slice(1).join(', ')}.`, { row: r });
    },
    add(s, _, push) {
      const changed = s.files.map((f, i) => (f.wd !== f.index ? i : -1)).filter(i => i >= 0);
      changed.forEach(i => { s.files[i].index = s.files[i].wd; });
      showGit(s);
      push(0, changed.length ? `git add . copies ${changed.map(i => s.files[i].name).join(' and ')} into the staging area.` : 'Nothing has changed, so there is nothing to stage.', { ok: changed });
      push(1, `Now git status says: ${s.out.slice(1).join(', ') || 'nothing to commit'}.`, { ok: changed });
    },
    commit(s, _, push) {
      const staged = s.files.map((f, i) => (f.index !== f.head ? i : -1)).filter(i => i >= 0);
      if (!staged.length) { push(0, 'Nothing is staged, so git refuses: nothing to commit.'); return { ok: false, message: 'Nothing to commit: run git add first.' }; }
      staged.forEach(i => { s.files[i].head = s.files[i].index; });
      s.ahead++;
      showGit(s);
      push(1, 'The staged files become a new snapshot, saved on your computer.', { ok: staged });
      push(2, `GitHub doesn't have it yet: your branch is ${s.ahead} commit ahead.`, { bad: staged });
      push(3, `git status: ${s.out[0]}.`, { bad: staged });
    },
    push(s, _, push) {
      if (!s.ahead) { push(0, 'There are no new commits, so git says everything is up to date.'); return { message: 'Everything up-to-date.' }; }
      const sent = s.files.map((f, i) => (f.head !== f.remote ? i : -1)).filter(i => i >= 0);
      s.files.forEach(f => { f.remote = f.head; });
      s.ahead = 0;
      showGit(s);
      push(1, 'git push uploads the new commit. GitHub now has the same snapshot.', { ok: sent });
      push(2, `git status: ${s.out[0]}, nothing ahead.`, { ok: sent });
    },
  },

  html: { parse(s, [i], push) {
    const src = SAMPLES[(i ?? s.sample) % SAMPLES.length];
    s.nodes = { body: { label: 'body', kind: 'element', children: [] } };
    s.nextId = 1;
    s.tokens = src.match(/<\/?[a-z0-9]+[^>]*>|[^<]+/gi);
    s.out = [];
    const open = ['body'];
    const add = (label, kind) => { const id = 'n' + s.nextId++; s.nodes[id] = { label, kind, children: [] }; s.nodes[open.at(-1)].children.push(id); return id; };
    const nameOf = id => s.nodes[id].label.match(/^<([a-z0-9]+)/)?.[1];
    s.tokens.forEach((t, k) => {
      const m = t.match(/^<(\/?)([a-z0-9]+)([^>]*)>$/i);
      if (!m) { const id = add(`"${t}"`, 'text'); push(3, `Text "${t}" goes into the open element.`, { token: k, active: id }); return; }
      const [, end, name, attrs] = m;
      if (!end) {
        if (CLOSES_P.includes(name) && open.some(id => nameOf(id) === 'p')) {
          const closed = [];
          while (open.length > 1) { const id = open.pop(); closed.push(id); if (nameOf(id) === 'p') break; }
          push(1, `A <${name}> can't sit inside a paragraph, so the open <p> closes first.`, { token: k, bad: closed });
        }
        const id = add(`<${name}${attrs}>`, 'element');
        if (VOID.includes(name)) { push(2, `<${name}> is a void element: it is added, and nothing goes inside it.`, { token: k, active: id }); return; }
        open.push(id);
        push(2, `Start tag <${name}>: a new element, now open.`, { token: k, active: id });
        return;
      }
      const at = open.findLastIndex(id => nameOf(id) === name);
      if (at < 1) { push(5, `End tag </${name}>, but no <${name}> is open. The browser ignores it.`, { token: k }); return; }
      const closing = open.splice(at);
      const early = closing.slice(1);
      push(4, early.length ? `</${name}> closes its element, and closes ${early.map(id => `<${nameOf(id)}>`).join(', ')} early on the way.` : `End tag </${name}> closes its element.`,
        { token: k, ok: [closing[0]], bad: early });
    });
    s.out = [serialize(s, 'body')];
    push(6, 'End of input. This is the HTML the browser keeps.', { ok: Object.keys(s.nodes).filter(id => id !== 'body') });
    return { html: s.out[0] };
  } },

  paths: { resolve(s, [i = 0], push) {
    const href = HREFS[i % HREFS.length];
    s.caption = `In pages/visit.html: href="${href}"`;
    let at = href.startsWith('/') ? '/' : '/pages';
    s.out = [];
    if (href.startsWith('/')) push(1, "It starts with a slash, so it starts at the site root, not at the page's folder.", { active: '/' });
    else push(0, 'It is relative, so it starts where the page lives: the folder pages/.', { active: '/pages' });
    // the browser only builds the address; whether it exists is the server's answer at the end
    const trail = [at];
    let missing = false;
    for (const part of href.split('/').filter(Boolean)) {
      if (part === '..') { at = at.slice(0, at.lastIndexOf('/')) || '/'; trail.push(at); push(2, `.. climbs one folder up, to ${s.nodes[at].label}.`, { active: at, ok: [...trail] }); continue; }
      at = (at === '/' ? '' : at) + '/' + part;
      if (!missing && s.nodes[at]) { trail.push(at); push(3, `Into ${s.nodes[at].label}.`, { active: at, ok: [...trail] }); continue; }
      missing = true;
      push(3, `Then ${part}. The browser just adds it to the address: ${at}`, { ok: [...trail] });
    }
    const status = missing ? 404 : 200;
    s.out = [`${at} → ${status === 200 ? '200 OK' : '404 Not Found'}`];
    push(4, missing ? `The browser asks for ${at}. There is no such file on the server: 404.` : `The browser asks for ${at}. It exists: 200 OK.`, missing ? { ok: [...trail] } : { active: at, ok: [...trail] });
    return { path: at, status };
  } },

  form: { submit(s, [method = 0], push) {
    const verb = method % 2 ? 'POST' : 'GET';
    const pairs = [], sent = [], skipped = [];
    s.rows.forEach(r => { r[3] = ''; });
    s.out = [];
    push(0, "The browser walks the form's controls in order.");
    ORDER.forEach((c, r) => {
      const why = !c.name ? [1, 'it has no name, so it is skipped'] : c.disabled ? [2, 'it is disabled, so it is skipped'] : (/checkbox|radio/.test(c.control) && !c.checked) ? [3, 'it is not checked, so it is skipped'] : null;
      if (why) { skipped.push(r); s.rows[r][3] = 'no'; push(why[0], `"${c.value}": ${why[1]}.`, { row: r, ok: [...sent], bad: [...skipped] }); return; }
      sent.push(r);
      s.rows[r][3] = 'yes';
      pairs.push([c.name, c.value]);
      s.out = [pairs.map(([n, v]) => `${n}=${v}`).join('&')];
      push(4, `${c.name}=${c.value} is added.`, { row: r, ok: [...sent], bad: [...skipped] });
    });
    const query = pairs.map(([n, v]) => `${encodeURIComponent(n)}=${encodeURIComponent(v).replace(/%20/g, '+')}`).join('&');
    s.out = [query];
    push(5, 'Encoded: spaces become +, and the pairs are joined with &.', { ok: sent, bad: skipped });
    s.out = verb === 'GET' ? [`GET /thanks.html?${query}`] : ['POST /thanks.html', `body: ${query}`];
    push(verb === 'GET' ? 6 : 7, verb === 'GET' ? 'With GET the pairs go into the address, where anyone can see them.' : 'With POST the address stays clean, and the pairs travel in the request body.', { ok: sent, bad: skipped });
    return { query };
  } },

  validate: {
    validate(s, _, push) {
      s.controls.forEach(c => { delete c.flags; });
      cakeTable(s);
      s.out = [];
      push(0, 'You press the button. Before anything is sent, the browser checks every control.');
      const bad = [], ok = [];
      s.controls.forEach((c, r) => {
        c.flags = flagsOf(c);
        cakeTable(s);
        (c.flags.length ? bad : ok).push(r);
        push(c.flags.length ? 2 : 1, c.flags.length ? `${c.name}: ${c.flags.join(', ')}.` : `${c.name}: every rule passes.`, { row: r, ok: [...ok], bad: [...bad] });
      });
      const controls = s.controls.map(c => ({ name: c.name, flags: c.flags }));
      if (bad.length) {
        const first = s.controls[bad[0]];
        s.out = [`Not sent. Focus on ${first.name}: "${MESSAGE[first.flags[0]]}"`];
        push(3, `Nothing is sent. The browser jumps to the first problem, ${first.name}, and shows its message.`, { row: bad[0], ok, bad });
        return { valid: false, firstInvalid: first.name, controls };
      }
      s.out = ['POST /thanks.html'];
      push(4, 'Every rule passes, so the form is sent.', { ok });
      return { valid: true, controls };
    },
    fix(s, [i = 1], push) {
      const r = i % s.controls.length;
      s.controls[r].value = CAKE[r].fix;
      delete s.controls[r].flags;
      cakeTable(s);
      push(0, `You type ${CAKE[r].fix} into ${s.controls[r].name}.`, { row: r });
      push(1, 'It is checked again the next time you press the button.', { row: r });
    },
  },

  storage: {
    setItem(s, [v = 1], push) {
      s.store.visits = String(v);
      storageTable(s);
      s.out = [`localStorage.setItem('visits', ${v})`];
      push(0, `You hand setItem the number ${v}.`, { row: 0 });
      push(1, `It is stored as the text "${v}".`, { row: 0 });
    },
    trap(s, _, push) {
      s.store.visits = String(1);
      storageTable(s);
      s.out = ["setItem('visits', 1)  → stored as \"1\""];
      push(0, 'Save the number 1 under the key visits.', { row: 0 });
      const stored = s.store.visits;
      s.out.push(`getItem('visits')  → ${JSON.stringify(stored)}`);
      push(1, 'Read it back: you get the text "1", not the number 1.', { row: 0 });
      const plusOne = stored + 1;
      s.out.push(`getItem('visits') + 1  → ${JSON.stringify(plusOne)}`);
      push(2, 'Add 1, and JavaScript glues text together: "1" + 1 is "11".', { row: 0, bad: [0] });
      const numberPlusOne = Number(stored) + 1;
      s.out.push(`Number(getItem('visits')) + 1  → ${numberPlusOne}`);
      push(3, 'Convert it first with Number, and you get 2.', { row: 0, ok: [0] });
      const missing = s.store.favourite ?? null;
      s.out.push(`getItem('favourite')  → ${missing}`);
      push(4, 'A key that was never saved gives null.');
      return { stored, type: typeof stored, plusOne, numberPlusOne, missing };
    },
    clear(s, _, push) { s.store = {}; storageTable(s); s.out = ['localStorage.clear()']; push(0, 'Everything this site stored is gone.'); },
  },

  dnd: {
    drag(s, [i = 0], push) {
      const id = ['rye', 'spelt'][i % 2];
      if (!s.nodes.shelf.children.includes(id)) { push(0, `${id} is already on the tray.`, { ok: [id] }); return { ok: false, message: `${id} is already on the tray. Reset to start again.` }; }
      s.data = id;
      s.out = [`dataTransfer: text = "${id}"`];
      push(0, `dragstart: the browser stores the loaf's id, "${id}", in dataTransfer.`, { active: id });
      if (!s.prevent) {
        s.out.push('dragover: default not prevented → drop refused');
        push(2, 'dragover: nobody called preventDefault, so the tray refuses the drop. Nothing moves.', { active: id, bad: ['tray'] });
        return { dragoverCancelled: false };
      }
      s.out.push('dragover: preventDefault() → drop allowed');
      push(1, 'dragover: the handler calls preventDefault, which allows a drop here.', { active: 'tray' });
      s.out.push(`drop: getData('text') → "${id}"`);
      push(3, `drop: read "${id}" back from dataTransfer and find that element.`, { active: id, ok: ['tray'] });
      s.nodes.shelf.children = s.nodes.shelf.children.filter(c => c !== id);
      s.nodes.tray.children.push(id);
      s.out.push(`tray.appendChild(#${id})`);
      push(4, "appendChild puts it in the tray, and it left the shelf: it moves an element, it doesn't copy it.", { ok: [id, 'tray'] });
      return { data: id, dragoverCancelled: true, shelf: [...s.nodes.shelf.children], tray: [...s.nodes.tray.children] };
    },
    toggle(s, _, push) {
      s.prevent = !s.prevent;
      s.out = [s.prevent ? 'dragover: ev.preventDefault()' : 'dragover: { }   // forgot preventDefault'];
      push(0, s.prevent ? 'preventDefault is back in the dragover handler.' : 'The dragover handler no longer calls preventDefault. Try a drag now.', { active: 'tray' });
    },
  },

  cascade: { resolve(s, [i], push) {
    const target = (i ?? s.target) % HEADINGS.length, el = HEADINGS[target];
    s.target = target;
    s.caption = el.html;
    s.out = [];
    const matching = RULES.map((r, k) => (r.matches(el) ? k : -1)).filter(k => k >= 0);
    const dim = RULES.map((_, k) => k).filter(k => !matching.includes(k));
    push(0, `${matching.length} of the ${RULES.length} rules match this heading.${dim.length ? ` ${dim.map(k => RULES[k].selector).join(' and ')} ${dim.length > 1 ? "don't" : "doesn't"}.` : ''}`, { dim });
    let best = matching[0];
    push(1, `Start with ${RULES[best].selector}, specificity ${RULES[best].spec.join('-')}.`, { row: best, dim, ok: [best] });
    for (const k of matching.slice(1)) {
      const c = cmpSpec(RULES[k].spec, RULES[best].spec);
      push(2, `${RULES[k].selector} (${RULES[k].spec.join('-')}) against ${RULES[best].selector} (${RULES[best].spec.join('-')}): ${c > 0 ? `${RULES[k].selector} is more specific` : c === 0 ? 'a tie, so the later rule wins' : `${RULES[best].selector} stays`}.`,
        { row: k, dim, ok: [c >= 0 ? k : best], bad: [c >= 0 ? best : k] });
      if (c >= 0) best = k;
    }
    s.out = [`color: ${RULES[best].color}`];
    push(3, `The winner is ${RULES[best].selector}, so the heading is ${RULES[best].color}.`, { row: best, dim, ok: [best] });
    return { color: RULES[best].color, winner: RULES[best].selector };
  } },

  box: { measure(s, [i = 0], push) {
    const sizing = SIZINGS[i % 2];
    const { width, padding, border, margin } = BOX;
    const content = sizing === 'content-box' ? width : width - 2 * padding - 2 * border;
    s.caption = `.box { box-sizing: ${sizing}; width: 300px; padding: 20px; border: 5px; margin: 10px }`;
    const build = parts => { let x = 0; s.bands = [{ label: sizing, items: parts.map(([label, w, kind]) => { const it = { label, x, w, kind }; x += w; return it; }) }]; s.width = Math.max(370, x); };
    const C = [`content ${content}`, content, 'content'], P = ['pad 20', padding, 'padding'], B = ['5', border, 'border'], M = ['m 10', margin, 'margin'];
    s.out = ['width: 300px'];
    build([['width: 300', width, 'free']]);
    push(0, 'The rule says width: 300px. But 300 pixels of what?');
    build([C]);
    s.out = [`content = ${content}px`];
    push(sizing === 'content-box' ? 1 : 2, sizing === 'content-box' ? 'content-box: width is the content alone, 300 pixels.' : `border-box: width is the whole box, so the content gets 300 − 40 − 10 = ${content}.`, { hot: ['0:0'] });
    build([P, C, P]);
    push(3, 'Padding adds 20 on the left and 20 on the right.', { hot: ['0:0', '0:2'] });
    build([B, P, C, P, B]);
    push(4, 'The border adds 5 on each side.', { hot: ['0:0', '0:4'] });
    const offsetWidth = content + 2 * padding + 2 * border;
    build([M, B, P, C, P, B, M]);
    s.out = [`rendered width (offsetWidth) = ${offsetWidth}px`];
    push(5, `The box is ${offsetWidth} pixels wide on screen. The margin pushes neighbours away, but it isn't part of the box.`, { hot: ['0:1', '0:5'] });
    return { offsetWidth, contentWidth: content };
  } },

  flex: { justify(s, [i = 0], push) {
    const mode = FLEX_MODES[i % FLEX_MODES.length];
    const n = FLEX.labels.length, used = n * FLEX.item, free = FLEX.width - used;
    s.caption = `.row { display: flex; justify-content: ${mode} }`;
    s.out = [`items: ${n} × ${FLEX.item} = ${used}px`];
    s.bands = [{ label: '.row', items: flexItems([0, 120, 240]) }];
    push(0, `Three loaves of 120 pixels take ${used} of the 600.`, { hot: ['0:0', '0:1', '0:2'] });
    s.out.push(`free space = ${FLEX.width} − ${used} = ${free}px`);
    s.bands = [{ label: '.row', items: [...flexItems([0, 120, 240]), { label: `free ${free}`, x: used, w: free, kind: 'free' }] }];
    push(1, `That leaves ${free} pixels of free space.`, { hot: ['0:3'] });
    const [lead, between, rule] = {
      'flex-start': [0, 0, 'all of it goes after the last item'],
      center: [free / 2, 0, 'half before the first item, half after the last'],
      'flex-end': [free, 0, 'all of it goes before the first item'],
      'space-between': [0, free / (n - 1), `it goes between the items: ${free} ÷ ${n - 1} = ${free / (n - 1)} each`],
      'space-around': [free / n / 2, free / n, `each item gets ${free / n} around it, half on each side, so the edges get ${free / n / 2}`],
      'space-evenly': [free / (n + 1), free / (n + 1), `${n + 1} equal gaps of ${free / (n + 1)}, edges included`],
    }[mode];
    const xs = FLEX.labels.map((_, k) => lead + k * (FLEX.item + between));
    s.out.push(`${mode}: ${rule}`);
    push(2, `${mode}: ${rule}.`);
    s.bands = [{ label: '.row', items: flexItems(xs) }];
    s.out.push(`left edges: ${xs.join(', ')}`);
    push(3, `So the loaves start at ${xs.join(', ')} pixels.`, { hot: ['0:0', '0:1', '0:2'] });
    return { xs };
  } },

  grid: { layout(s, [i = 1], push) {
    const vw = WIDTHS[i % WIDTHS.length];
    const win = { label: 'window', items: [{ label: `${vw}px`, x: 0, w: vw, kind: 'free' }] };
    s.width = vw;
    s.caption = `A window ${vw}px wide`;
    s.out = [`window: ${vw}px`];
    s.bands = [win];
    push(0, `The window is ${vw} pixels wide.`);
    const bp = [...BREAKPOINTS].reverse().find(([, min]) => vw >= min);
    const container = bp ? bp[2] : vw, left = (vw - container) / 2;
    s.out.push(`.container: ${bp ? `max-width ${container}px (${bp[0]} and up)` : 'full width (below 576px)'}`);
    s.bands = [win, { label: 'container', items: [{ label: `${container}px`, x: left, w: container, kind: 'content' }] }];
    push(1, bp ? `From ${bp[1]} pixels up, the container stops at ${container} and sits in the middle.` : 'Below 576 pixels the container is the full width of the window.', { hot: ['1:0'] });
    const [name, span] = [...CARD_CLASSES].reverse().find(([n]) => !n || vw >= BREAKPOINTS.find(b => b[0] === n)[1]);
    const cls = name ? `col-${name}-${span}` : `col-${span}`;
    s.out.push(`applies: ${cls} → ${span} of 12 columns`);
    push(2, `${cls} is the largest class whose breakpoint fits, so each card takes ${span} of the 12 columns.`, { hot: ['1:0'] });
    const w = container * span / 12;
    s.out.push(`column width = ${container} × ${span} ÷ 12 = ${w}px`);
    push(3, `${container} × ${span} ÷ 12 = ${w} pixels per card.`);
    const cols = [];
    let used = 0, line = 0;
    for (let k = 0; k < 3; k++) {
      if (used + span > 12) { used = 0; line++; }
      cols.push({ x: used / 12 * container, w, line });
      used += span;
    }
    s.bands = [win, ...Array.from({ length: line + 1 }, (_, l) => ({ label: `line ${l + 1}`, items: cols.map((c, k) => ({ ...c, k })).filter(c => c.line === l).map(c => ({ label: `card ${c.k + 1}`, x: left + c.x, w: c.w, kind: 'content' })) }))];
    s.out.push(line ? `${line + 1} lines: the cards wrap` : 'all 3 cards fit on one line');
    push(4, line ? `The spans add up to more than 12, so the cards wrap onto ${line + 1} lines.` : 'Three cards of 4 make exactly 12, so they share one line.');
    return { cols };
  } },

  utility: { decode(s, [i = 0], push) {
    const r = i % UTILITIES.length, cls = UTILITIES[r];
    const [, prop, side, size] = cls.match(/^([mp])([tbsexy]?)-(\d)$/);
    const px = SPACER[size] * 16;
    const margin = ['0px', '0px', '16px', '0px'], padding = ['0px', '0px', '0px', '0px'];   // a <p> starts with margin-bottom: 1rem
    s.rows[r] = [cls, '', '', '', ''];
    s.out = [`.${cls}`];
    push(0, `${cls} has three parts: ${prop}, ${side || '(no side)'} and ${size}.`, { row: r });
    s.rows[r][1] = prop === 'm' ? 'margin' : 'padding';
    push(1, `${prop} means ${s.rows[r][1]}.`, { row: r });
    s.rows[r][2] = SIDES[side].map(k => SIDE_NAMES[k].split(' ')[0]).join(', ');
    push(2, side ? `${side} means ${SIDES[side].map(k => SIDE_NAMES[k]).join(' and ')}.` : 'No side letter means all four sides.', { row: r });
    s.rows[r][3] = `${SPACER[size]}rem = ${px}px`;
    push(3, `Size ${size} is ${SPACER[size]} rem, which is ${px} pixels.`, { row: r });
    (prop === 'm' ? margin : padding).splice(0, 4, ...(prop === 'm' ? margin : padding).map((v, k) => (SIDES[side].includes(k) ? `${px}px` : v)));
    s.rows[r][4] = `margin ${margin.join(' ')} · padding ${padding.join(' ')}`;
    s.out = [`margin: ${margin.join(' ')}`, `padding: ${padding.join(' ')}`];
    push(4, prop === 'p' || !SIDES[side].includes(2) ? "The other sides keep their own values, so the paragraph's bottom margin of 16 pixels stays." : 'Only the sides the class names change.', { row: r, ok: [r] });
    return { margin, padding };
  } },

  tailwind: { decode(s, [i = 0], push) {
    const r = i % TW_CLASSES.length, cls = TW_CLASSES[r];
    const [, prop, value] = cls.match(/^([a-z]+)-(.+)$/);
    s.rows[r] = [cls, '', '', ''];
    s.out = [`.${cls}`];
    push(0, `${cls}: the part before the dash names the property, the part after it the value.`, { row: r });
    const computed = {};
    const spacing = cls.match(/^([mp])([trblxy]?)-(\d+)$/);
    if (spacing) {
      const [, mp, side, n] = spacing;
      const px = n * 4, name = mp === 'm' ? 'margin' : 'padding';
      s.rows[r][1] = `${name}${side ? ` (${TW_SIDES[side].map(k => SIDE_NAMES[k].split(' ')[0]).join(', ')})` : ''}`;
      push(1, `${mp}${side} means ${name}${side ? ` on the ${TW_SIDES[side].map(k => SIDE_NAMES[k].split(' ')[0]).join(' and ')}` : ' on all four sides'}.`, { row: r });
      s.rows[r][2] = `${n} × 0.25rem = ${px}px`;
      push(2, `${n} on the spacing scale is ${n} × 0.25 rem, which is ${px} pixels.`, { row: r });
      const margin = ['0px', '0px', '0px', '0px'], padding = ['0px', '0px', '0px', '0px'];
      for (const k of TW_SIDES[side]) (mp === 'm' ? margin : padding)[k] = `${px}px`;
      Object.assign(computed, { margin, padding });
      s.rows[r][3] = `margin ${margin.join(' ')} · padding ${padding.join(' ')}`;
      s.out = [`margin: ${margin.join(' ')}`, `padding: ${padding.join(' ')}`];
      push(4, 'Every other side stays 0: Preflight removed the paragraph\'s default margins, unlike Bootstrap.', { row: r, ok: [r] });
    } else if (prop === 'w') {
      const px = value * 4;
      s.rows[r][1] = 'width';
      push(1, 'w means width.', { row: r });
      s.rows[r][2] = `${value} × 0.25rem = ${px}px`;
      computed.width = `${px}px`;
      s.rows[r][3] = `width ${px}px`;
      s.out = [`width: ${px}px`];
      push(2, `Width uses the same scale as spacing: ${value} × 4 = ${px} pixels.`, { row: r, ok: [r] });
    } else if (prop === 'text') {
      const [fs, lh] = TW_TEXT[value];
      s.rows[r][1] = 'font-size + line-height';
      push(1, 'text followed by a size name sets the font size, and a matching line height with it.', { row: r });
      s.rows[r][2] = `${value} = ${fs / 16}rem`;
      Object.assign(computed, { fontSize: `${fs}px`, lineHeight: `${lh}px` });
      s.rows[r][3] = `font-size ${fs}px · line-height ${lh}px`;
      s.out = [`font-size: ${fs}px`, `line-height: ${lh}px`];
      push(3, `${value} is a name, so it comes from the theme: ${fs} pixels, with lines ${lh} pixels apart.`, { row: r, ok: [r] });
    } else {
      const px = TW_RADIUS[value];
      s.rows[r][1] = 'border-radius';
      push(1, 'rounded sets the corner radius.', { row: r });
      s.rows[r][2] = `${value} = ${px / 16}rem`;
      computed.borderRadius = `${px}px`;
      s.rows[r][3] = `border-radius ${px}px`;
      s.out = [`border-radius: ${px}px`];
      push(3, `${value} is a theme name: ${px} pixels on every corner.`, { row: r, ok: [r] });
    }
    return { computed };
  } },

  twgrid: { layout(s, [i = 1], push) {
    const vw = TW_WIDTHS[i % TW_WIDTHS.length];
    const win = { label: 'window', items: [{ label: `${vw}px`, x: 0, w: vw, kind: 'free' }] };
    s.width = vw;
    s.caption = `A window ${vw}px wide`;
    s.out = [`window: ${vw}px`];
    s.bands = [win];
    push(0, `The window is ${vw} pixels wide.`);
    s.out.push('grid-cols-1: the phone layout, one column');
    push(1, 'Tailwind is mobile first. grid-cols-1 has no prefix, so it is the starting point at every width.');
    const [name, n] = [...TW_COLS].reverse().find(([p]) => !p || vw >= TW_BREAKPOINTS[p]);
    const cls = name ? `${name}:grid-cols-${n}` : `grid-cols-${n}`;
    s.out.push(`applies: ${cls}`);
    push(2, name ? `${vw} is at least ${TW_BREAKPOINTS[name]}, so ${cls} takes over: ${n} columns.` : `${vw} is below 640, so no prefix applies. One column.`);
    const w = (vw - (n - 1) * TW_GAP) / n;
    s.out.push(`card width = (${vw} − ${n - 1} × 16) ÷ ${n} = ${w}px`);
    push(3, n > 1 ? `${n - 1} gaps of 16 pixels come off first: (${vw} − ${(n - 1) * 16}) ÷ ${n} = ${w} pixels per card.` : `No gap is needed in one column, so each card is ${w} pixels wide.`);
    const cols = [0, 1, 2].map(k => ({ x: (k % n) * (w + TW_GAP), w, line: Math.floor(k / n) }));
    const lines = Math.ceil(3 / n);
    s.bands = [win, ...Array.from({ length: lines }, (_, l) => ({ label: `row ${l + 1}`, items: cols.map((c, k) => ({ ...c, k })).filter(c => c.line === l).map(c => ({ label: `card ${c.k + 1}`, x: c.x, w: c.w, kind: 'content' })) }))];
    s.out.push(lines > 1 ? `${lines} rows` : 'all 3 cards on one row');
    push(4, lines > 1 ? `Only ${n} fit side by side, so the cards fill ${lines} rows.` : 'Three columns, three cards: one row.');
    return { cols };
  } },

  expr: { evaluate(s, [i = 0], push) {
    const list = EXPRESSIONS[s.set], r = i % list.length, { code, why } = list[r];
    const res = evaluate(code);
    s.rows[r] = [oneLine(code), '', ''];
    s.out = [`> ${oneLine(code)}`];
    push(0, `JavaScript reads: ${oneLine(code)}`, { row: r });
    push(1, why, { row: r });
    if (res.error) {
      s.rows[r][1] = res.error;
      s.rows[r][2] = '—';
      s.out.push(`Uncaught ${res.error}: ${res.message}`);
      push(3, `It stops with a ${res.error}: ${res.message}`, { row: r, bad: [r] });
    } else {
      s.rows[r][1] = show(res.value);
      s.rows[r][2] = res.type;
      s.out.push(show(res.value));
      push(2, `The result is ${show(res.value)}, of type ${res.type}.`, { row: r, ok: [r] });
    }
    return res;
  } },

  basket: { total(s, args, push) {
    let total = 0;
    s.out = ['total = 0'];
    push(0, 'total starts at 0.');
    BASKET.forEach((b, i) => {
      push(1, `i is ${i}. ${i} < ${BASKET.length}, so the loop body runs for ${b.name}.`, { row: i });
      if (b.qty === 0) {
        s.rows[i][3] = 'skipped';
        push(2, `${b.name} has qty 0, so continue jumps straight to the next i.`, { row: i, dim: [i] });
        return;
      }
      const before = total;
      total += b.price * b.qty;
      s.rows[i][3] = String(total);
      s.out = [`total = ${total}`];
      push(3, `total = ${before} + ${b.price} × ${b.qty} = ${total}.`, { row: i, ok: [i] });
    });
    push(1, `i is ${BASKET.length}. ${BASKET.length} < ${BASKET.length} is false, so the loop ends.`);
    s.out.push(`return ${total}`);
    push(5, `The function returns ${total}.`);
    return { total };
  } },

  fee: { fee(s, [i = 1], push) {
    const t = TOTALS[i % TOTALS.length];
    s.rows.forEach(row => { row[1] = ''; });
    s.caption = `deliveryFee(${t})`;
    s.out = [`deliveryFee(${t})`];
    push(0, `deliveryFee is called with total = ${t}.`);
    const tests = [[20, 0], [10, 2]];
    for (const [k, [min, fee]] of tests.entries()) {
      const yes = t >= min;
      s.rows[k][1] = `${t} >= ${min} → ${yes}`;
      push(k + 1, `Is ${t} >= ${min}? ${yes ? 'Yes' : 'No'}.`, { row: k, [yes ? 'ok' : 'bad']: [k] });
      if (yes) {
        s.out.push(`→ ${fee}`);
        push(k + 1, `So it returns ${fee}, and the remaining checks never run.`, { row: k, ok: [k], dim: [2, 1].filter(j => j > k) });
        return { fee };
      }
    }
    s.rows[2][1] = 'runs';
    s.out.push('→ 4');
    push(3, 'Nothing above was true, so the else branch returns 4.', { row: 2, ok: [2], bad: [0, 1] });
    return { fee: 4 };
  } },

  eventloop: { run(s, [i = 0], push) {
    const sc = LOOPS[i % LOOPS.length];
    const micro = [], tasks = [], logged = [];
    const show = now => { s.rows = loopRows(now, micro, tasks, logged); s.out = [...logged]; };
    const first = body => body.find(st => st[0] === 'log')?.[1];
    s.caption = sc.title;
    show('the script');
    push(0, `${sc.title}. The script starts running from the top.`, { row: 0 });
    const exec = (stmts, where) => {
      for (const st of stmts) {
        if (st[0] === 'log') { logged.push(st[1]); show(where); push(1, `console.log prints "${st[1]}" right away.`, { row: 3, ok: [3] }); }
        else if (st[0] === 'timeout') { tasks.push({ label: `timer → '${first(st[1])}'`, body: st[1] }); show(where); push(2, 'setTimeout gives the callback to the browser. Even with 0 ms it has to wait in the task queue.', { row: 2 }); }
        else if (st[0] === 'then') { micro.push({ label: `then → '${first(st[1])}'`, body: st[1] }); show(where); push(3, 'The promise is already resolved, but .then still waits: its callback joins the microtask queue.', { row: 1 }); }
        else { show('bake()'); push(0, 'bake() is called. An async function runs normally until its first await.', { row: 0 }); exec(st[1], 'bake()'); micro.push({ label: 'the rest of bake()', body: st[2] }); show(where); push(4, 'await pauses bake() here. The rest of it waits as a microtask, and the code after the call carries on.', { row: 1 }); }
      }
    };
    exec(sc.program, 'the script');
    show('—');
    push(5, 'The script has finished, so nothing is running. Now the event loop looks at the queues.', { row: 0 });
    while (micro.length || tasks.length) {
      const isMicro = micro.length > 0, job = (isMicro ? micro : tasks).shift();
      show(job.label);
      push(isMicro ? 6 : 7, isMicro ? `Microtasks come first: ${job.label}.` : `No microtasks are left, so the next timer runs: ${job.label}.`, { row: 0 });
      exec(job.body, job.label);
    }
    show('—');
    push(8, `Both queues are empty. Printed order: ${logged.join(', ')}.`, { row: 3, ok: [3] });
    return { order: logged };
  } },

  fetch: { load(s, [i = 0], push) {
    const url = MENU_URLS[i % MENU_URLS.length], status = ANSWERS[url];
    s.caption = `loadMenu('${url}')`;
    s.rows = [['fetch(url)', 'promise: pending']];
    s.out = [];
    push(0, `fetch sends the request for ${url} and gives back a promise. While it is pending, the page keeps working.`, { row: 0 });
    const fail = message => {
      const result = `Menu unavailable (${message})`;
      s.rows.push(['caught', message]);
      s.out = [result];
      push(4, `catch receives the error, and loadMenu returns: ${result}.`, { row: s.rows.length - 1, bad: [s.rows.length - 1] });
      return { result };
    };
    if (!status) {
      s.rows[0][1] = 'promise: rejected (TypeError: Failed to fetch)';
      push(0, 'Nobody answers at that address, so the promise is rejected. await turns that into a thrown error.', { row: 0, bad: [0] });
      return fail('Failed to fetch');
    }
    s.rows[0][1] = `promise: fulfilled with a Response, status ${status}`;
    push(0, status === 200 ? 'The server answers 200 OK, so the promise is fulfilled with a Response.' : `The server answers ${status} Not Found. The promise is still fulfilled: an HTTP error is an answer, not a failure.`, { row: 0, ok: [0] });
    const ok = status >= 200 && status < 300;
    s.rows.push(['response.ok', String(ok)]);
    if (!ok) {
      push(1, `response.ok is false for status ${status}, so the code throws an error itself.`, { row: 1, bad: [1] });
      return fail(`HTTP ${status}`);
    }
    push(1, 'response.ok is true for any status from 200 to 299.', { row: 1, ok: [1] });
    s.rows.push(['await response.json()', `${MENU.length} loaves`]);
    push(2, 'The body arrives separately, so reading it as JSON is a second await.', { row: 2, ok: [2] });
    const result = MENU.filter(l => l.available).map(l => l.name);
    s.rows.push(['return', result.join(', ')]);
    s.out = [JSON.stringify(result)];
    push(3, `filter keeps the available loaves and map takes their names: ${result.join(', ')}.`, { row: 3, ok: [3] });
    return { result };
  } },

  combine: { wait(s, [i = 0], push) {
    const c = COMBINATORS[i % COMBINATORS.length];
    s.caption = `await Promise.${c}(ovens())`;
    s.out = [];
    s.rows.forEach(r => { r[2] = ''; r[3] = ''; });
    push(0, `Promise.${c} starts all three ovens at the same time.`);
    const done = [];
    let settled = null;
    for (const o of [...OVENS].sort((a, b) => a.ms - b.ms)) {
      const k = OVENS.indexOf(o);
      done.push(o);
      s.rows[k][2] = o.ok ? `fulfilled: '${o.name}'` : `rejected: ${reasonOf(o)}`;
      if (settled) { s.rows[k][3] = 'ignored'; push(4, `${o.name} finishes at ${o.ms} ms, but Promise.${c} has already settled.`, { row: k, dim: [k] }); continue; }
      push(1, `At ${o.ms} ms, ${o.name} ${o.ok ? 'is ready' : 'fails: the oven is too cold'}.`, { row: k, [o.ok ? 'ok' : 'bad']: [k] });
      s.rows[k][3] = 'seen';
      const last = done.length === OVENS.length;
      if (c === 'all' && !o.ok) settled = { rejected: reasonOf(o) };
      else if (c === 'all' && last) settled = { fulfilled: OVENS.map(x => x.name) };
      else if (c === 'allSettled' && last) settled = { fulfilled: OVENS.map(x => (x.ok ? { status: 'fulfilled', value: x.name } : { status: 'rejected', reason: reasonOf(x) })) };
      else if (c === 'any' && o.ok) settled = { fulfilled: o.name };
      else if (c === 'race') settled = o.ok ? { fulfilled: o.name } : { rejected: reasonOf(o) };
      if (!settled) { push(2, { all: 'all needs every oven, so it keeps waiting.', allSettled: 'allSettled waits until every oven has finished, one way or the other.', any: 'any ignores failures and waits for the first success.' }[c], { row: k }); continue; }
      settled = { at: o.ms, ...settled };
      const text = settled.rejected ? `rejected: ${settled.rejected}` : `fulfilled: ${JSON.stringify(settled.fulfilled)}`;
      s.out = [`${o.ms} ms · ${text}`];
      push(3, `So Promise.${c} settles at ${o.ms} ms, ${settled.rejected ? `rejected with "${settled.rejected}"` : 'fulfilled'}.`, { row: k, ok: settled.rejected ? [] : [k], bad: settled.rejected ? [k] : [] });
    }
    return { outcome: settled };
  } },

  refs: { run: runScenario },
  collect: { run: runScenario },
};

function loopRows(now, micro, tasks, logged) {
  return [['Running now', now], ['Microtask queue', micro.map(j => j.label).join(' · ') || '—'], ['Task queue (timers)', tasks.map(j => j.label).join(' · ') || '—'], ['Console', logged.join(' → ') || '—']];
}

// ---------- Week 9: run a scenario's lines for real and take a snapshot after each one ----------
const show = v => (typeof v === 'string' ? `'${v}'` : String(v));
const describe = o => Array.isArray(o) ? `[${o.map(show).join(', ')}]`
  : o instanceof Set ? `Set(${o.size}) {${[...o].map(show).join(', ')}}`
  : o instanceof Map ? `Map(${o.size}) {${[...o].map(([k, v]) => `${show(k)} → ${show(v)}`).join(', ')}}`
  : `{ ${Object.entries(o).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : show(k)}: ${show(v)}`).join(', ')} }`;
// the same plain form probe.html records in Chrome: Sets and Maps become arrays and objects
const plain = v => v instanceof Set ? { set: [...v] } : v instanceof Map ? { map: Object.fromEntries(v) } : v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;

export function trace(sc) {
  const NONE = {}, ids = new Map(), snaps = [];
  const id = o => { if (!ids.has(o)) ids.set(o, ids.size + 1); return ids.get(o); };
  const snap = (vals, result, hasResult) => {
    const objects = [];
    const cell = v => {
      if (v === NONE) return '(not yet)';
      if (v === null || typeof v !== 'object') return show(v);
      if (!objects.includes(v)) objects.push(v);
      return `→ #${id(v)}`;
    };
    const vars = vals.map(cell);
    snaps.push({
      vars, objects: objects.map(o => [`#${id(o)}`, describe(o)]),
      result: hasResult ? (result && typeof result === 'object' ? describe(result) : show(result)) : null,
      final: { values: Object.fromEntries(sc.vars.map((v, k) => [v, vals[k] === NONE ? null : plain(vals[k])])), last: hasResult ? plain(result) : null, same: vals.length > 1 && typeof vals[0] === 'object' && vals[0] === vals[1] },
    });
  };
  const read = `[${sc.vars.map(v => `(() => { try { return ${v}; } catch { return NONE; } })()`).join(', ')}]`;
  const body = sc.lines.map(([code]) => {
    const expr = !/^(const|let|var|for|if)\b/.test(code);
    return `${expr ? `__r = (${code});` : `${code};`}\nsnap(${read}, __r, ${expr});`;
  }).join('\n');
  new Function('snap', 'NONE', `let __r;\n${body}`)(snap, NONE);   // fixed lines from SCENARIOS only
  return snaps;
}

function runScenario(s, [i = 0], push) {
  const list = SCENARIOS[s.kind], sc = list[i % list.length];
  const snaps = trace(sc);
  s.caption = sc.title;
  s.out = [];
  s.rows = [];
  push(0, `${sc.title}: ${sc.lines.length} lines to run.`);
  let prev = [];
  sc.lines.forEach(([code, say, line], k) => {
    const sn = snaps[k];
    s.rows = [...sc.vars.map((v, j) => [v, sn.vars[j]]), ...sn.objects];
    s.out.push(`> ${code}`);
    if (sn.result !== null) s.out.push(sn.result);
    const changed = s.rows.map((r, j) => j).filter(j => JSON.stringify(s.rows[j]) !== JSON.stringify(prev[j]));
    prev = s.rows;
    push(line, say, { row: changed[0], ok: changed });
  });
  return { final: snaps.at(-1).final };
}

function flexItems(xs) { return xs.map((x, k) => ({ label: FLEX.labels[k], x, w: FLEX.item, kind: 'content' })); }

function showGit(s) {
  s.rows = s.files.map(f => [f.name, f.wd ?? '—', f.index !== f.head ? f.index : '—', f.head ?? '—', f.remote ?? '—']);
  const lines = [`## main...origin/main${s.ahead ? ` [ahead ${s.ahead}]` : ''}`];
  for (const f of s.files) {
    if (f.head === null && f.index === null) { lines.push(`?? ${f.name}`); continue; }
    const x = f.index === f.head ? ' ' : f.head === null ? 'A' : 'M';
    const y = f.wd === f.index ? ' ' : 'M';
    if (x !== ' ' || y !== ' ') lines.push(`${x}${y} ${f.name}`);
  }
  s.out = lines;
}

function cakeTable(s) { s.rows = s.controls.map(c => [c.name, c.value === '' ? '(empty)' : c.value, c.rules, c.flags ? (c.flags.length ? c.flags.join(', ') : 'ok') : '']); }
function storageTable(s) { s.rows = Object.entries(s.store).map(([k, v]) => [k, JSON.stringify(v), typeof v]); }

function serialize(s, id) {
  return s.nodes[id].children.map(c => {
    const n = s.nodes[c];
    if (n.kind === 'text') return n.label.slice(1, -1);
    const name = n.label.match(/^<([a-z0-9]+)/)[1];
    return VOID.includes(name) ? n.label : `${n.label}${serialize(s, c)}</${name}>`;
  }).join('');
}
