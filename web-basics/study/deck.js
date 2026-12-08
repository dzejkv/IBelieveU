// Web Basics study deck for study/?course=web-basics (format in assets/study.js). Cards and extra
// questions are in cards.js. Every drill builds a new problem from the seeded r and computes its answer:
// JavaScript answers are run for real by evaluate() from assets/web-basics-engine.js (the same function the
// lessons use), URLs by the browser's own URL parser, and the CSS/Bootstrap/Tailwind numbers by the rules
// the lessons teach (the same constants as the engine, checked against Chrome in web-basics/lab).
import { pick, int, shuffle } from '../../assets/study-engine.js';
import { evaluate } from '../../assets/web-basics-engine.js';
import { cards, questions } from './cards.js';

// How the DevTools console shows a value: strings in quotes, arrays in brackets.
const fmt = (v, q = "'") => typeof v === 'string' ? `${q}${v}${q}`
  : Array.isArray(v) ? `[${v.map(x => fmt(x, q)).join(', ')}]`
  : Object.is(v, -0) ? '0' : String(v);
const both = v => [...new Set([fmt(v), fmt(v, '"')])];
// The value of a code snippet (its last line), run for real; an error comes back as its name.
const run = code => { const r = evaluate(code); return 'error' in r ? { error: r.error } : { value: r.value }; };
// Correct option plus distinct distractors, shuffled.
const choose = (r, right, wrong, n = 4) => {
  const options = shuffle([right, ...shuffle([...new Set(wrong.map(String))].filter(w => w !== String(right)), r).slice(0, n - 1)], r);
  return { options, answer: options.indexOf(right) };
};
const CONSOLE = 'Type the value as the console shows it (strings in quotes).';

// ---------- Week 1 ----------
const SITE = ['index.html', 'menu.html', 'order.html', 'css/style.css', 'images/loaf.svg', 'pages/index.html', 'pages/visit.html'];
const statusDrill = {
  id: 'wb-drill-status', week: 1, title: 'Which status code does the server answer?',
  make(r) {
    const kind = pick(r, ['file', 'file', 'case', 'folder', 'missing']);
    const file = pick(r, SITE.filter(f => !f.endsWith('index.html')));
    const path = {
      file: `/${file}`,
      case: `/${file.split('/').map((p, k, a) => (k === a.length - 1 ? p[0].toUpperCase() + p.slice(1) : p)).join('/')}`,
      folder: pick(r, ['/', '/pages/']),
      missing: `/${pick(r, ['', 'pages/'])}${pick(r, ['cakes.html', 'about.html', 'contact.html'])}`,
    }[kind];
    const ok = kind === 'file' || kind === 'folder';
    const right = ok ? '200 OK' : '404 Not Found';
    const { options, answer } = choose(r, right, ['200 OK', '404 Not Found', '500 Internal Server Error', '301 Moved Permanently']);
    return {
      prompt: `The document root holds these files. What does \`GET ${path}\` get?`, code: SITE.join('\n'), options, answer,
      why: { file: 'The file exists under exactly that name, so 200 with the file.', case: 'Only the capital letter differs, and the server matches names exactly: 404.', folder: `${path} names a folder that has an index.html, so the server sends it: 200.`, missing: 'No file of that name in that folder: 404.' }[kind],
    };
  },
};
const gitDrill = {
  id: 'wb-drill-git', week: 1, title: 'What does git status --short show?',
  make(r) {
    // f: { wd, index, head } versions of about.html; null = not there
    const f = { wd: 1, index: null, head: null };
    const log = ['echo "<h1>About</h1>" > about.html'];
    let v = 1;
    const steps = int(r, 0, 4);
    for (let k = 0; k < steps; k++) {
      const options = ['edit', 'add', f.index !== null && f.index !== f.head ? 'commit' : 'add'];
      const a = pick(r, options);
      if (a === 'edit') { v++; f.wd = v; log.push('# edit about.html and save'); }
      else if (a === 'add') { f.index = f.wd; log.push('git add about.html'); }
      else { f.head = f.index; log.push('git commit -m "About page"'); }
    }
    const X = f.index === null ? null : f.head === null ? 'A' : f.index !== f.head ? 'M' : ' ';
    const Y = f.wd !== (f.index ?? f.head) ? 'M' : ' ';
    const line = X === null ? '?? about.html' : X + Y === '  ' ? '(nothing: the file is clean)' : `${X}${Y} about.html`;
    const all = ['?? about.html', 'A  about.html', 'AM about.html', 'M  about.html', ' M about.html', 'MM about.html', '(nothing: the file is clean)'];
    const { options, answer } = choose(r, line, all);
    return {
      prompt: 'In a repository where about.html is new, you run these commands. What line does `git status --short` show for it?', code: log.join('\n'), options, answer,
      why: X === null ? 'Never added, so git does not track it yet: ??.'
        : `First column (staging area vs last commit): ${X === 'A' ? 'A, added and never committed' : X === 'M' ? 'M, the staged version differs from the commit' : 'blank, same as the commit'}. Second column (working folder vs staging area): ${Y === 'M' ? 'M, edited since the last add' : 'blank, nothing changed since'}.`,
    };
  },
};

// ---------- Week 2 ----------
const PAGES = ['index.html', 'menu.html', 'pages/visit.html', 'pages/team/staff.html', 'blog/2026/rye.html'];
const HREFS = ['menu.html', '../menu.html', '/menu.html', 'images/loaf.svg', '../images/loaf.svg', '../../images/loaf.svg', './order.html', '/images/loaf.svg', 'team/staff.html', '../css/style.css'];
const pathDrill = {
  id: 'wb-drill-path', week: 2, title: 'Which address does this link request?',
  make(r) {
    const page = pick(r, PAGES), href = pick(r, HREFS);
    const got = new URL(href, `http://127.0.0.1:8260/${page}`).pathname;
    const folder = page.includes('/') ? `/${page.slice(0, page.lastIndexOf('/') + 1)}` : '/';
    return {
      prompt: `The page \`/${page}\` contains \`href="${href}"\`. Which path does the browser ask the server for?`,
      answer: got, placeholder: 'e.g. /images/loaf.svg',
      why: href.startsWith('/') ? `A path starting with / starts at the site root: ${got}.`
        : `A relative path starts in the page's folder, ${folder}${href.includes('../') ? '; each ../ goes up one folder (never above the root)' : ''}: ${got}.`,
    };
  },
};
const ELEMENTS = { void: ['img', 'br', 'hr', 'input', 'meta', 'link'], inline: ['a', 'strong', 'em', 'span', 'code'], block: ['p', 'div', 'ul', 'h2', 'table', 'section'] };
const elementDrill = {
  id: 'wb-drill-element', week: 2, title: 'Void, inline or block?',
  make(r) {
    const kind = pick(r, ['void', 'inline', 'block']);
    const right = `<${pick(r, ELEMENTS[kind])}>`;
    const pool = kind === 'void' ? [...ELEMENTS.inline, ...ELEMENTS.block] : kind === 'inline' ? ELEMENTS.block : [...ELEMENTS.inline, 'img', 'input', 'br'];
    const { options, answer } = choose(r, `\`${right}\``, pool.map(e => `\`<${e}>\``));
    return {
      prompt: { void: 'Which of these is a **void** element (no content, no end tag)?', inline: 'Which of these is an **inline** element with content (stays in the line of text)?', block: 'Which of these is a **block** element (starts on a new line, full width)?' }[kind],
      options, answer,
      why: { void: 'Void elements: img, br, hr, input, meta, link.', inline: 'Inline: a, strong, em, span, code (and img, which is also void).', block: 'Block: p, div, ul/ol/li, h1–h6, table, section.' }[kind],
    };
  },
};

// ---------- Week 3 ----------
const formDrill = {
  id: 'wb-drill-form', week: 3, title: 'Which query string does the form send?',
  make(r) {
    const name = pick(r, ['Lejla H', 'Amar K', 'Mia S', 'Tarik B']);
    const controls = [{ html: `<input name="customer" value="${name}">`, name: 'customer', value: name, sent: true }];
    const extras = shuffle([
      { name: 'phone', value: '061 222 333', note: int(r, 0, 2) },             // 0 sent, 1 disabled, 2 readonly
      { name: 'extras', value: 'seeds', box: 'checkbox', on: r() < 0.5 },
      { name: 'extras', value: 'sliced', box: 'checkbox', on: r() < 0.5 },
      { name: '', value: 'Ring twice' },
    ], r).slice(0, 3);
    for (const c of extras) {
      if (c.box) controls.push({ html: `<input type="checkbox" name="${c.name}" value="${c.value}"${c.on ? ' checked' : ''}>`, name: c.name, value: c.value, sent: c.on, trap: !c.on });
      else if (!c.name) controls.push({ html: `<input id="note" value="${c.value}">`, name: '(none)', value: c.value, sent: false, trap: true });
      else controls.push({ html: `<input name="${c.name}" value="${c.value}"${['', ' disabled', ' readonly'][c.note]}>`, name: c.name, value: c.value, sent: c.note !== 1, trap: c.note !== 0 });
    }
    const pickup = pick(r, ['shop', 'door']);
    controls.push({ html: `<input type="radio" name="pickup" value="shop"${pickup === 'shop' ? ' checked' : ''}>\n<input type="radio" name="pickup" value="door"${pickup === 'door' ? ' checked' : ''}>`, name: 'pickup', value: pickup, sent: true });
    const qs = list => new URLSearchParams(list.map(c => [c.name, c.value])).toString();
    const right = qs(controls.filter(c => c.sent));
    const wrong = [
      qs(controls.filter(c => c.sent || c.trap)),
      qs(controls.filter(c => c.sent && !c.html.includes('readonly'))),
      right.replace(/\+/g, '%20'),
      qs(controls.filter(c => c.sent || (c.trap && c.name !== '(none)'))),
    ];
    const { options, answer } = choose(r, right, wrong);
    return {
      prompt: 'This form is submitted with `method="get"`. What comes after the `?` in the URL?',
      code: controls.map(c => c.html).join('\n'), options: options.map(o => `\`${o}\``), answer,
      why: `Sent: a name, not disabled, and (checkbox/radio) checked. Readonly is still sent; spaces become +. So: ${right}.`,
    };
  },
};
const getPostDrill = {
  id: 'wb-drill-get-post', week: 3, title: 'GET or POST?',
  make(r) {
    const [task, right, why] = pick(r, [
      ['search the menu for "rye"', 'GET', 'Reading data: the URL can be bookmarked and shared.'],
      ['filter cakes by price', 'GET', 'Reading data, so the filter belongs in the URL.'],
      ['log in with a password', 'POST', 'Private data must not appear in the URL (and HTTPS encrypts it).'],
      ['place a pre-order', 'POST', 'It creates something on the server.'],
      ['upload a photo of a cake', 'POST', 'Files need POST with enctype="multipart/form-data".'],
      ['change your delivery address', 'POST', 'It changes data on the server.'],
      ['show page 3 of the reviews', 'GET', 'Reading data; page=3 in the URL can be shared.'],
    ]);
    const options = ['GET', 'POST'];
    return { prompt: `A form lets visitors ${task}. Which method?`, options, answer: options.indexOf(right), why };
  },
};
const EMAILS = ['lejla@', 'lejla@example.com', 'lejla.example.com', 'a@b', '@crumb.ba', 'amar@crumb.ba'];
const validityOf = f => {
  if (f.required && f.value === '') return 'valueMissing';
  if (f.value === '') return null;
  if (f.type === 'email' && !/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)*$/.test(f.value)) return 'typeMismatch';
  if (f.type === 'number' && Number(f.value) > f.max) return 'rangeOverflow';
  if (f.type === 'number' && Number(f.value) < f.min) return 'rangeUnderflow';
  if (f.pattern && !new RegExp(`^(?:${f.pattern})$`).test(f.value)) return 'patternMismatch';
  return null;
};
const validateDrill = {
  id: 'wb-drill-validate', week: 3, title: 'Which field does the browser stop at?',
  make(r) {
    const fields = shuffle([
      { name: 'cake_name', type: 'text', required: true, value: pick(r, ['', 'Mia', 'Rye']) },
      { name: 'email', type: 'email', required: r() < 0.5, value: pick(r, [...EMAILS, '']) },
      { name: 'candles', type: 'number', min: 1, max: pick(r, [10, 12]), value: String(pick(r, [0, 1, 6, 12, 15])) },
      { name: 'zip', type: 'text', pattern: '[0-9]{5}', value: pick(r, ['71000', '7100', 'ab123', '']) },
    ], r);
    const html = fields.map(f => `<input name="${f.name}" type="${f.type}"${f.required ? ' required' : ''}${f.min !== undefined ? ` min="${f.min}" max="${f.max}"` : ''}${f.pattern ? ` pattern="${f.pattern}"` : ''} value="${f.value}">`);
    const flags = fields.map(validityOf);
    const first = flags.findIndex(Boolean);
    const right = first < 0 ? 'None: the form is sent' : fields[first].name;
    const options = [...fields.map(f => f.name), 'None: the form is sent'];
    return {
      prompt: 'You press Submit. Where does the browser stop (the first invalid control)?', code: html.join('\n'), options, answer: options.indexOf(right),
      why: fields.map((f, k) => `${f.name}: ${flags[k] || 'valid'}`).join(' · ') + '. The browser points at the first invalid one in page order (an empty field that is not required is valid).',
    };
  },
};

// ---------- Week 4 ----------
const fakeStorage = 'const localStorage = { s: {}, setItem(k, v) { this.s[k] = String(v); }, getItem(k) { return k in this.s ? this.s[k] : null; } };\n';
const storageDrill = {
  id: 'wb-drill-storage', week: 4, title: 'What does localStorage give back?',
  make(r) {
    const a = int(r, 1, 9), b = int(r, 1, 9);
    const key = pick(r, ['visits', 'loaves', 'stars']);
    const code = pick(r, [
      `localStorage.setItem('${key}', ${a});\nlocalStorage.getItem('${key}') + ${b}`,
      `localStorage.setItem('${key}', ${a});\nNumber(localStorage.getItem('${key}')) + ${b}`,
      `localStorage.setItem('${key}', ${a});\nlocalStorage.getItem('${key}') * ${b}`,
      `localStorage.setItem('${key}', ${a});\nlocalStorage.getItem('${key}s')`,
      `localStorage.setItem('tray', ['rye', 'spelt']);\nlocalStorage.getItem('tray')`,
      `localStorage.setItem('tray', JSON.stringify(['rye', 'spelt']));\nJSON.parse(localStorage.getItem('tray')).length`,
    ]);
    const v = run(fakeStorage + code).value;
    const right = fmt(v);
    const { options, answer } = choose(r, right, [`'${a}${b}'`, String(a + b), String(a * b), 'null', "'rye,spelt'", '2', 'undefined', 'NaN']);
    return {
      prompt: 'What does the last line give?', code, options: options.map(o => `\`${o}\``), answer,
      why: code.includes('JSON') ? 'JSON.stringify saved real JSON, and JSON.parse gives the array back.'
        : code.includes("'tray', [") ? 'setItem turns the value into text: an array becomes "rye,spelt". Use JSON.stringify.'
          : v === null ? 'That key was never set (look at the spelling), so getItem gives null.'
            : `Storage keeps text, so getItem gives '${a}'. ${typeof v === 'string' ? '+ with a string joins text.' : code.includes('Number') ? 'Number() turns it back into a number first.' : '* converts the text to a number.'}`,
    };
  },
};
const apiDrill = {
  id: 'wb-drill-html5', week: 4, title: 'Which event, element or API?',
  make(r) {
    const [want, right, pool, why] = pick(r, [
      ['must call `ev.preventDefault()` or the drop is refused', 'dragover', 'ev', 'Without it the browser refuses the drop.'],
      ['stores the dragged element\'s id with `setData`', 'dragstart', 'ev', 'dragstart runs when the drag begins.'],
      ['reads the id with `getData` and appends the element', 'drop', 'ev', 'drop runs on the target when the item is released.'],
      ['fires when the HTML has been parsed', 'DOMContentLoaded', 'ev', 'Safe moment to look for elements.'],
      ['a blog post that makes sense on its own', '<article>', 'el', 'article = self-contained content.'],
      ['the links to the main parts of the site', '<nav>', 'el', 'nav = navigation links.'],
      ['the page\'s main content, once per page', '<main>', 'el', 'main appears once.'],
      ['a side note or related links', '<aside>', 'el', 'aside = content beside the main content.'],
      ['an image with its caption', '<figure>', 'el', 'figure + figcaption.'],
      ['remember the chosen language until next week', 'localStorage', 'api', 'localStorage stays until deleted.'],
      ['keep a draft only while the tab is open', 'sessionStorage', 'api', 'sessionStorage is cleared when the tab closes.'],
      ['find where the visitor is (with permission)', 'navigator.geolocation', 'api', 'getCurrentPosition(success, error).'],
      ['draw a chart pixel by pixel', 'canvas', 'api', 'canvas.getContext("2d").'],
    ]);
    const pools = { ev: ['dragover', 'dragstart', 'drop', 'DOMContentLoaded', 'click', 'dragend'], el: ['<article>', '<nav>', '<main>', '<aside>', '<figure>', '<section>', '<header>'], api: ['localStorage', 'sessionStorage', 'navigator.geolocation', 'canvas', 'fetch'] };
    const { options, answer } = choose(r, `\`${right}\``, pools[pool].map(x => `\`${x}\``));
    return { prompt: `Which ${pool === 'ev' ? 'event' : pool === 'el' ? 'element' : 'API'}: ${want}?`, options, answer, why };
  },
};

// ---------- Week 5 ----------
const TARGETS = ['h2', '#today', '.special', '.big'];
const ANCESTORS = ['', 'section ', '.menu ', 'main ', 'main .menu ', 'section.menu '];
const specOf = sel => {
  const ids = (sel.match(/#[\w-]+/g) || []).length;
  const classes = (sel.match(/\.[\w-]+|\[[^\]]+\]|(?<!:):(?!:)[\w-]+/g) || []).length;
  const els = (sel.replace(/\[[^\]]+\]/g, '').match(/(^|[\s>+~])[a-z][\w-]*|::[\w-]+/g) || []).length;
  return [ids, classes, els];
};
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const cascadeDrill = {
  id: 'wb-drill-cascade', week: 5, title: 'Which CSS rule wins?',
  make(r) {
    const colors = shuffle(['brown', 'green', 'teal', 'orange', 'purple', 'navy'], r);
    const rules = [];
    while (rules.length < 3) {
      const parts = shuffle(TARGETS, r).slice(0, int(r, 1, 2));
      const compound = [...parts.filter(p => p === 'h2'), ...parts.filter(p => p !== 'h2')].join('');
      const sel = pick(r, ANCESTORS) + compound;
      if (!rules.some(x => x.sel === sel)) rules.push({ sel, spec: specOf(sel), color: colors[rules.length] });
    }
    let win = 0;
    rules.forEach((x, k) => { if (cmp(x.spec, rules[win].spec) >= 0) win = k; });
    const tie = rules.filter(x => cmp(x.spec, rules[win].spec) === 0).length > 1;
    const options = rules.map(x => x.color);
    return {
      prompt: 'The element is `<h2 id="today" class="special big">` inside `<main><section class="menu">`. Every rule matches it. Which colour is it?',
      code: rules.map(x => `${x.sel} { color: ${x.color}; }`).join('\n'), options, answer: win,
      why: `${rules.map(x => `${x.sel} = ${x.spec.join('-')}`).join(' · ')}. Highest wins: ${rules[win].sel}${tie ? ' (a tie, so the later rule wins)' : ''}.`,
    };
  },
};
const specificityDrill = {
  id: 'wb-drill-specificity', week: 5, title: 'Count the specificity',
  make(r) {
    const compound = last => {
      let s = pick(r, ['', '', 'div', 'a', 'li', 'p', 'ul', 'nav', 'input']);
      if (r() < 0.25) s += '#' + pick(r, ['main', 'cart', 'top']);
      for (let k = int(r, 0, 2); k > 0; k--) s += '.' + pick(r, ['card', 'active', 'note', 'big', 'item']);
      if (r() < 0.25) s += pick(r, ['[type="email"]', '[href]']);
      if (r() < 0.3) s += pick(r, [':hover', ':focus', ':first-child']);
      if (last && r() < 0.2) s += '::before';
      return s || '.box';
    };
    const n = int(r, 1, 3);
    const sel = Array.from({ length: n }, (_, k) => compound(k === n - 1)).join(pick(r, [' ', ' > ']));
    const [a, b, c] = specOf(sel);
    return {
      prompt: `What is the specificity of \`${sel}\`? Answer as ids-classes-elements.`, answer: [`${a}-${b}-${c}`, `${a},${b},${c}`, `(${a},${b},${c})`], placeholder: 'e.g. 0-2-1',
      why: `${a} id${a === 1 ? '' : 's'}; ${b} class${b === 1 ? '' : 'es'}, attributes and pseudo-classes; ${c} element${c === 1 ? '' : 's'} and pseudo-elements: ${a}-${b}-${c}.`,
    };
  },
};
const boxDrill = {
  id: 'wb-drill-box', week: 5, title: 'Box model: how wide?',
  make(r) {
    const w = int(r, 15, 40) * 10, pv = pick(r, [0, 5, 10, 15, 20]), ph = pick(r, [0, 5, 10, 15, 20, 25]), b = int(r, 0, 6), m = pick(r, [0, 8, 10, 16, 20]);
    const sizing = pick(r, ['content-box', 'border-box']);
    const pad = pv === ph ? `${ph}px` : `${pv}px ${ph}px`;
    const content = sizing === 'content-box' ? w : w - 2 * ph - 2 * b;
    const box = content + 2 * ph + 2 * b;
    const ask = pick(r, ['box', 'box', 'content', 'space']);
    const answer = { box, content, space: box + 2 * m }[ask];
    return {
      prompt: { box: 'How wide is the box on screen (border edge to border edge), in px?', content: 'How wide is the content area, in px?', space: 'How much horizontal room does it take including its margins, in px?' }[ask],
      code: `.box {\n  box-sizing: ${sizing};\n  width: ${w}px;\n  padding: ${pad};\n  border: ${b}px solid;\n  margin: ${m}px;\n}`,
      answer: String(answer), placeholder: 'A number of pixels',
      why: `${pv === ph ? '' : `padding: ${pad} means ${pv} top/bottom and ${ph} left/right. `}${sizing === 'content-box' ? `content-box: width is the content, ${w}; the box adds 2×${ph} padding and 2×${b} border = ${box}.` : `border-box: width ${w} is the whole box, so the content is ${w} − 2×${ph} − 2×${b} = ${content}.`}${ask === 'space' ? ` Plus 2×${m} margin = ${answer}.` : ''}`,
    };
  },
};
const flexDrill = {
  id: 'wb-drill-flex', week: 5, title: 'Flexbox: where does each item start?',
  make(r) {
    const n = int(r, 2, 4), w = pick(r, [60, 80, 100, 120]), free = 120 * int(r, 1, 3);
    const W = n * w + free, mode = pick(r, ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']);
    const [lead, gap] = { 'flex-start': [0, 0], center: [free / 2, 0], 'flex-end': [free, 0], 'space-between': [0, free / (n - 1)], 'space-around': [free / n / 2, free / n], 'space-evenly': [free / (n + 1), free / (n + 1)] }[mode];
    const xs = Array.from({ length: n }, (_, k) => lead + k * (w + gap));
    const k = int(r, 1, n);
    return {
      prompt: `${n} items, each ${w}px wide, in a ${W}px flex row with \`justify-content: ${mode}\`. At how many px from the left does item ${k} start?`,
      code: `.row { display: flex; width: ${W}px; justify-content: ${mode}; }\n.item { width: ${w}px; }`,
      answer: String(xs[k - 1]), placeholder: 'A number of pixels',
      why: `Free space = ${W} − ${n}×${w} = ${free}. ${mode}: ${{ 'flex-start': 'all of it after the last item', center: 'half before, half after', 'flex-end': 'all of it before the first item', 'space-between': `${free} ÷ ${n - 1} = ${gap} between items, none at the edges`, 'space-around': `${gap} around each item, so ${lead} at the edges`, 'space-evenly': `${n + 1} equal gaps of ${gap}` }[mode]}. Items start at ${xs.join(', ')}.`,
    };
  },
};

// ---------- Week 6 ----------
const BS = [['sm', 576, 540], ['md', 768, 720], ['lg', 992, 960], ['xl', 1200, 1140], ['xxl', 1400, 1320]];
const bsGridDrill = {
  id: 'wb-drill-bs-grid', week: 6, title: 'Bootstrap grid: cards per line and width',
  make(r) {
    const bps = shuffle(['sm', 'md', 'lg', 'xl'], r).slice(0, int(r, 1, 2)).sort((a, b) => BS.findIndex(x => x[0] === a) - BS.findIndex(x => x[0] === b));
    const spans = [12, 6, 4, 3];
    let i = int(r, 0, 1);
    const classes = [['', spans[i]], ...bps.map(bp => [bp, spans[i = Math.min(i + 1, 3)]])];
    const cls = classes.map(([bp, s]) => (bp ? `col-${bp}-${s}` : `col-${s}`)).join(' ');
    const vw = pick(r, [360, 480, 600, 700, 800, 900, 1000, 1100, 1250, 1500]);
    const bp = [...BS].reverse().find(([, min]) => vw >= min);
    const container = bp ? bp[2] : vw;
    const [name, span] = [...classes].reverse().find(([n]) => !n || vw >= BS.find(b => b[0] === n)[1]);
    const ask = pick(r, ['count', 'width']);
    const width = container * span / 12;
    return {
      prompt: `Cards with \`class="${cls}"\` in a \`.container\` > \`.row\`. The window is ${vw}px wide. ${ask === 'count' ? 'How many cards fit on one line?' : 'How wide is each card, in px (ignore gutters)?'}`,
      answer: String(ask === 'count' ? 12 / span : width), placeholder: ask === 'count' ? 'A number' : 'A number of pixels',
      why: `${bp ? `${vw} ≥ ${bp[1]} (${bp[0]}), so the container is ${container}px` : `${vw} < 576, so the container is the full ${vw}px`}. The largest class that applies is ${name ? `col-${name}-${span}` : `col-${span}`}: ${span} of 12 columns → ${12 / span} per line, ${container} × ${span} ÷ 12 = ${width}px each.`,
    };
  },
};
const SPACE_PX = { 0: 0, 1: 4, 2: 8, 3: 16, 4: 24, 5: 48 };
const SIDE_WORDS = { t: 'top', b: 'bottom', s: 'left (start)', e: 'right (end)', x: 'left and right', y: 'top and bottom', '': 'all four sides' };
const bsSpaceDrill = {
  id: 'wb-drill-bs-space', week: 6, title: 'Decode a Bootstrap spacing class',
  make(r) {
    const desc = (p, s, n) => `${p === 'm' ? 'margin' : 'padding'} ${SIDE_WORDS[s]}: ${SPACE_PX[n]}px`;
    const p = pick(r, ['m', 'p']), s = pick(r, Object.keys(SIDE_WORDS)), n = int(r, 0, 5);
    const right = desc(p, s, n);
    const wrong = [desc(p === 'm' ? 'p' : 'm', s, n), desc(p, s, Math.max(0, n - 1)), desc(p, s, Math.min(5, n + 1)), desc(p, pick(r, ['t', 'b', 's', 'e', 'x', 'y', ''].filter(x => x !== s)), n), `${p === 'm' ? 'margin' : 'padding'} ${SIDE_WORDS[s]}: ${n * 4}px`];
    const { options, answer } = choose(r, right, wrong);
    return {
      prompt: `What does \`${p}${s}-${n}\` set?`, options, answer,
      why: `${p} = ${p === 'm' ? 'margin' : 'padding'}, ${s ? `${s} = ${SIDE_WORDS[s]}` : 'no side letter = all four sides'}, size ${n} = ${[0, 0.25, 0.5, 1, 1.5, 3][n]}rem = ${SPACE_PX[n]}px.`,
    };
  },
};

// ---------- Week 7 ----------
const TW = [['sm', 640], ['md', 768], ['lg', 1024], ['xl', 1280]];
const twScaleDrill = {
  id: 'wb-drill-tw-scale', week: 7, title: 'Tailwind spacing scale in pixels',
  make(r) {
    const prefix = pick(r, ['p', 'px', 'py', 'pt', 'm', 'mt', 'mb', 'mx', 'gap', 'w', 'h', 'space-y']);
    const n = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 72, 80, 96]);
    return {
      prompt: `How many pixels is \`${prefix}-${n}\`?`, answer: String(n * 4), placeholder: 'A number of pixels',
      why: `Tailwind's scale is number × 0.25rem = number × 4px: ${n} × 4 = ${n * 4}px.`,
    };
  },
};
const twGridDrill = {
  id: 'wb-drill-tw-grid', week: 7, title: 'Tailwind grid: which columns, how wide?',
  make(r) {
    const bps = shuffle(TW, r).slice(0, int(r, 1, 2)).sort((a, b) => a[1] - b[1]);
    let cols = int(r, 1, 2);
    const classes = [['', cols], ...bps.map(([bp, min]) => [bp, (cols += int(r, 1, 2)), min])];
    const gapN = pick(r, [0, 2, 4, 6, 8]), gap = gapN * 4;
    const vw = pick(r, [375, 600, 700, 800, 900, 1000, 1100, 1200, 1400]);
    const [name, n] = [...classes].reverse().find(([bp, , min]) => !bp || vw >= min);
    const width = (vw - gap * (n - 1)) / n;
    const shown = Number(width.toFixed(2));
    const cls = classes.map(([bp, c]) => (bp ? `${bp}:grid-cols-${c}` : `grid-cols-${c}`)).join(' ');
    return {
      prompt: `\`<section class="grid ${cls} gap-${gapN}">\` fills a ${vw}px window. How wide is each card, in px? (round to whole px if needed)`,
      answer: [...new Set([String(shown), String(Math.round(width))])], placeholder: 'A number of pixels',
      why: `${name ? `${vw} ≥ ${TW.find(t => t[0] === name)[1]}, so ${name}:grid-cols-${n} applies` : `${vw} is below every prefix used, so grid-cols-${n} applies`} → ${n} column${n > 1 ? 's' : ''}. gap-${gapN} = ${gap}px, ${n - 1} gap${n === 2 ? '' : 's'}: (${vw} − ${gap * (n - 1)}) ÷ ${n} = ${shown}px.`,
    };
  },
};

// ---------- Week 8 ----------
const VALUES = ['0', "''", "'0'", 'null', 'undefined', 'NaN', 'false', '[]', '3', "'rye'"];
const exprDrill = {
  id: 'wb-drill-expr', week: 8, title: 'What does this expression give?',
  make(r) {
    const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 9);
    const [code, why] = pick(r, [
      [`'${a}' + ${b}`, '+ with a string joins text.'],
      [`${a} + ${b} + '${c}'`, 'Left to right: the numbers add first, then the string joins.'],
      [`'${c}' + ${a} + ${b}`, 'Left to right: the string comes first, so everything after it is joined as text.'],
      [`'${a}' - ${b}`, '- only works on numbers, so the string is converted.'],
      [`'${a}' * '${b}'`, '* converts both strings to numbers.'],
      [`${a} == '${a}'`, '== converts the string to a number first.'],
      [`${a} === '${a}'`, '=== never converts: a number is not a string.'],
      [`${pick(r, VALUES)} || ${b}`, '|| gives the first truthy value (falsy: 0, "", null, undefined, NaN, false).'],
      [`${pick(r, VALUES)} ?? ${b}`, '?? only replaces null and undefined.'],
      [`typeof ${pick(r, [...VALUES, '{}', '(() => 1)'])}`, 'typeof gives a string; typeof null and typeof [] are both "object".'],
      [`Boolean(${pick(r, VALUES)})`, 'Falsy: 0, "", null, undefined, NaN, false. Everything else, even "0" and [], is truthy.'],
      [`${a + 10} % ${b + 1}`, '% is the remainder after division.'],
      [`Number('${pick(r, ['', '12', '12px', ' 7 ', '3.5'])}')`, 'Number() needs the whole string to be a number (spaces around are fine, "" is 0); otherwise NaN.'],
      [`${pick(r, ['NaN === NaN', 'null == undefined', 'null === undefined', '0 == false', "'' == 0"])}`, '== converts types first; NaN is never equal to anything, not even itself.'],
    ]);
    const { value } = run(code);
    return { prompt: `${CONSOLE}`, code, answer: both(value), placeholder: "e.g. '21' or 21 or true", why: `${why} Result: ${fmt(value)}.` };
  },
};
const loopDrill = {
  id: 'wb-drill-loop', week: 8, title: 'Trace a loop with continue or break',
  make(r) {
    const from = int(r, 0, 3), to = int(r, 6, 12), m = int(r, 2, 4), word = pick(r, ['continue', 'break']);
    const cond = pick(r, [`i % ${m} === 0`, `i === ${int(r, from + 1, to - 1)}`]);
    const code = `let total = 0;\nfor (let i = ${from}; i <= ${to}; i++) {\n  if (${cond}) ${word};\n  total += i;\n}\ntotal`;
    const { value } = run(code);
    return {
      prompt: 'What is `total` at the end?', code, answer: String(value), placeholder: 'A number',
      why: `${word === 'continue' ? 'continue skips adding i for that round and carries on.' : 'break ends the whole loop the first time the condition is true.'} total = ${value}.`,
    };
  },
};
const errorDrill = {
  id: 'wb-drill-error', week: 8, title: 'Which error is thrown?',
  make(r) {
    const n = pick(r, ['price', 'total', 'qty', 'loaf']);
    const code = pick(r, [
      `const ${n} = 2;\n${n} = 3`,
      `let ${n} = 2;\n${n}s + 1`,
      `let ${n} = null;\n${n}.length`,
      `let ${n} = 2;\n${n}()`,
      `let ${n} = 1;\nlet ${n} = 2;\n${n}`,
      `(${int(r, 2, 9)}.5).toFixed(${pick(r, [101, 200])})`,
      `new Array(-${int(r, 1, 9)})`,
      `JSON.parse('{${n}: 2}')`,
      `let ${n} = '${int(r, 2, 9)}';\n${n} * 2`,
    ]);
    const res = run(code);
    const right = res.error || 'No error';
    const options = ['ReferenceError', 'TypeError', 'SyntaxError', 'RangeError', 'No error'];
    return {
      prompt: 'Running this throws what?', code, options, answer: options.indexOf(right),
      why: { ReferenceError: 'A name that does not exist (here a typo).', TypeError: 'The wrong kind of value: reassigning a const, reading a property of null, or calling something that is not a function.', SyntaxError: 'The code (or the JSON text) cannot be parsed: declaring the same let twice, or JSON keys without double quotes.', RangeError: 'A number outside the allowed range (toFixed takes 0–100, an array length cannot be negative).', 'No error': `It runs: * converts the string, giving ${fmt(res.value)}.` }[right],
    };
  },
};

// ---------- Week 9 ----------
const refsDrill = {
  id: 'wb-drill-refs', week: 9, title: 'Copy or shared reference?',
  make(r) {
    const [a, b] = pick(r, [['order', 'copy'], ['tray', 'saved'], ['basket', 'backup']]);
    const x = int(r, 1, 5), y = int(r, 6, 9), p = int(r, 1, 4), q = int(r, 5, 9);
    const [code, why] = pick(r, [
      [`const ${a} = { qty: ${x} };\nconst ${b} = ${a};\n${b}.qty = ${y};\n${a}.qty`, '= copies the reference: one object, two names.'],
      [`const ${a} = { qty: ${x} };\nconst ${b} = { ...${a} };\n${b}.qty = ${y};\n${a}.qty`, 'The spread makes a new object, so the original keeps its value.'],
      [`const ${a} = [${p}, ${q}];\nconst ${b} = ${a};\n${b}.push(${y});\n${a}.length`, 'Same array through both names, so push changes it.'],
      [`const ${a} = [${p}, ${q}];\nconst ${b} = [...${a}];\n${b}.push(${y});\n${a}.length`, '[...a] is a new array.'],
      [`let ${a} = ${x};\nlet ${b} = ${a};\n${b} = ${y};\n${a}`, 'A number is a primitive: b got its own copy of the value.'],
      [`const ${a} = { inner: { qty: ${x} } };\nconst ${b} = { ...${a} };\n${b}.inner.qty = ${y};\n${a}.inner.qty`, 'Spread is shallow: inner is still one shared object.'],
      [`const ${a} = { inner: { qty: ${x} } };\nconst ${b} = structuredClone(${a});\n${b}.inner.qty = ${y};\n${a}.inner.qty`, 'structuredClone copies deeply, nested objects too.'],
      [`const ${a} = { qty: ${x} };\nconst ${b} = { qty: ${x} };\n${a} === ${b}`, '=== on objects compares identity: two different objects.'],
      [`const ${a} = { qty: ${x} };\nconst ${b} = ${a};\n${a} === ${b}`, 'Both names hold the same reference.'],
    ]);
    const { value } = run(code);
    return { prompt: 'What does the last line give?', code, answer: both(value), placeholder: 'A value', why: `${why} Result: ${fmt(value)}.` };
  },
};
const WORDS = ['rye', 'spelt', 'bagel', 'croissant', 'sourdough', 'bun'];
const arrayDrill = {
  id: 'wb-drill-array', week: 9, title: 'What does this array method give back?',
  make(r) {
    const arr = shuffle(WORDS, r).slice(0, int(r, 3, 5)), other = WORDS.find(w => !arr.includes(w)), some = pick(r, arr);
    const lit = `[${arr.map(w => `'${w}'`).join(', ')}]`;
    const [call, why] = pick(r, [
      [`tray.push('${other}')`, 'push adds to the end and gives back the new length.'],
      ['tray.pop()', 'pop removes the last item and gives it back.'],
      ['tray.shift()', 'shift removes the first item and gives it back.'],
      [`tray.unshift('${other}')`, 'unshift adds to the front and gives back the new length.'],
      [`tray.includes('${pick(r, [some, other])}')`, 'includes answers true or false.'],
      [`tray.indexOf('${pick(r, [some, other])}')`, 'indexOf gives the position from 0, or -1 if it is not there.'],
      [`tray.slice(1, ${int(r, 2, arr.length)})`, 'slice(start, end) copies from start up to, not including, end.'],
      ["tray.join('-')", 'join glues the items into one string.'],
      [`tray.splice(1, ${int(r, 1, 2)});\ntray`, 'splice removes items in place; the array itself changes.'],
      ['tray.map(w => w.length)', 'map gives a new array with each item transformed.'],
      ['tray.filter(w => w.length > 4)', 'filter keeps only the items where the test is true.'],
      [`tray.find(w => w.startsWith('${some[0]}'))`, 'find gives the first item that passes the test, or undefined.'],
      ['tray.at(-1)', 'at(-1) is the last item.'],
    ]);
    const code = `const tray = ${lit};\n${call}`;
    const { value } = run(code);
    return { prompt: `${CONSOLE}`, code, answer: both(value), placeholder: "e.g. 4 or 'rye' or ['a', 'b']", why: `${why} Result: ${fmt(value)}.` };
  },
};
const collectDrill = {
  id: 'wb-drill-set-map', week: 9, title: 'Set and Map counts',
  make(r) {
    const orders = Array.from({ length: int(r, 5, 8) }, () => pick(r, WORDS.slice(0, 4)));
    const w = pick(r, orders);
    const lit = `const orders = [${orders.map(o => `'${o}'`).join(', ')}];`;
    const [tail, why] = pick(r, [
      ['new Set(orders).size', 'A Set keeps each value once.'],
      ['[...new Set(orders)].length', 'The Set drops repeats; the spread makes it an array again.'],
      [`const count = new Map();\nfor (const o of orders) count.set(o, (count.get(o) ?? 0) + 1);\ncount.get('${w}')`, 'The Map counts each order: get reads the count for that key.'],
      ["const count = new Map();\nfor (const o of orders) count.set(o, (count.get(o) ?? 0) + 1);\ncount.size", 'size is the number of different keys.'],
    ]);
    const { value } = run(`${lit}\n${tail}`);
    return { prompt: 'What does the last line give?', code: `${lit}\n${tail}`, answer: String(value), placeholder: 'A number', why: `${why} Result: ${value}.` };
  },
};
const mathDateDrill = {
  id: 'wb-drill-math-date', week: 9, title: 'Math and Date',
  make(r) {
    const n = int(r, 1, 9), y = pick(r, [2025, 2026, 2027]), m = int(r, 0, 12), d = int(r, 1, 28);
    const [code, why] = pick(r, [
      [`Math.round(${pick(r, [n + 0.5, -n - 0.5, n + 0.4, n + 0.6])})`, 'Math.round goes to the nearest whole number; a half goes towards the larger number (−2.5 → −2).'],
      [`Math.floor(${pick(r, [n + 0.7, -n - 0.3])})`, 'floor always goes down (−2.3 → −3).'],
      [`Math.ceil(${pick(r, [n + 0.2, -n - 0.7])})`, 'ceil always goes up (−2.7 → −2).'],
      [`Math.max(${n}, ${n + 3}, ${n - 1})`, 'max gives the largest argument.'],
      [`new Date(${y}, ${m}, ${d}).getMonth()`, 'Months count from 0, and month 12 rolls over into January of the next year.'],
      [`new Date(${y}, ${m}, ${d}).getFullYear()`, 'Month 12 rolls over into the next year; 0–11 stay in this one.'],
      [`new Date(${y}, ${m}, ${d}).getDate()`, 'getDate is the day of the month.'],
      [`new Date(${y}, ${m}, ${d}).getDay()`, 'getDay is the weekday: 0 Sunday … 6 Saturday.'],
    ]);
    const { value } = run(code);
    return { prompt: 'What does it give?', code, answer: String(value), placeholder: 'A number', why: `${why} Result: ${value}.` };
  },
};

// ---------- Week 10 ----------
// The same event-loop model as the engine's eventloop op: script, then every microtask, then one task.
// program: ['log', n] · ['timeout', [body]] · ['then', [body]] · ['async', [before await], [after await]]
export function loopOrder(program) {
  const micro = [], tasks = [], out = [];
  const exec = body => body.forEach(st => {
    if (st[0] === 'log') out.push(st[1]);
    else if (st[0] === 'timeout') tasks.push(st[1]);
    else if (st[0] === 'then') micro.push(st[1]);
    else { exec(st[1]); micro.push(st[2]); }
  });
  exec(program);
  while (micro.length || tasks.length) exec(micro.length ? micro.shift() : tasks.shift());
  return out;
}
export function loopProgram(r) {
  let n = 0;
  const log = () => ['log', ++n];
  const block = depth => {
    const kind = pick(r, depth ? ['log', 'log', 'timeout', 'then', 'async'] : ['log', 'timeout', 'then']);
    if (kind === 'log') return log();
    if (kind === 'async') { const before = log(); return ['async', [before], [depth > 1 && r() < 0.4 ? block(0) : log()]]; }
    const first = log();
    return [kind, depth > 1 && r() < 0.35 ? [first, block(0)] : [first]];
  };
  const program = [log()];
  for (let k = int(r, 2, 4); k > 0; k--) program.push(block(2));
  return program;
}
const say = n => `console.log(${n});`;
export function loopCode(program, pad = '') {
  return program.map(st => {
    if (st[0] === 'log') return pad + say(st[1]);
    if (st[0] === 'async') return `${pad}(async () => {\n${loopCode(st[1], pad + '  ')}\n${pad}  await null;\n${loopCode(st[2], pad + '  ')}\n${pad}})();`;
    const head = st[0] === 'timeout' ? 'setTimeout(() => ' : 'Promise.resolve().then(() => ';
    const tail = st[0] === 'timeout' ? ', 0);' : ');';
    return st[1].length === 1 && st[1][0][0] === 'log' ? `${pad}${head}console.log(${st[1][0][1]})${tail}` : `${pad}${head}{\n${loopCode(st[1], pad + '  ')}\n${pad}}${tail}`;
  }).join('\n');
}
const eventLoopDrill = {
  id: 'wb-drill-event-loop', week: 10, title: 'Event loop: in which order is it printed?',
  make(r) {
    const program = loopProgram(r);
    const order = loopOrder(program);
    return {
      prompt: 'In which order are the numbers printed? Type them separated by spaces or commas.', code: loopCode(program),
      answer: order.join(' '), placeholder: 'e.g. 1 4 3 2',
      why: `The script runs first; then every microtask (.then callbacks, the code after await), in the order they were queued; then one timer at a time, each followed by any microtasks it queued. Order: ${order.join(', ')}.`,
    };
  },
};
const OVEN_NAMES = ['rye', 'spelt', 'croissant'];
const combineDrill = {
  id: 'wb-drill-combine', week: 10, title: 'Promise.all, allSettled, any, race',
  make(r) {
    const ms = shuffle([100, 200, 300], r);
    const ovens = OVEN_NAMES.map((name, k) => ({ name, ms: ms[k], ok: r() < 0.6 }));
    const c = pick(r, ['all', 'allSettled', 'any', 'race']);
    const byTime = [...ovens].sort((a, b) => a.ms - b.ms), fail = byTime.find(o => !o.ok), win = byTime.find(o => o.ok);
    const out = {
      all: fail ? ['rejected', fail.ms] : ['fulfilled', 300],
      allSettled: ['fulfilled', 300],
      any: win ? ['fulfilled', win.ms] : ['rejected', 300],
      race: [byTime[0].ok ? 'fulfilled' : 'rejected', byTime[0].ms],
    }[c];
    const right = `${out[0]} at ${out[1]} ms`;
    const wrong = [100, 200, 300].flatMap(t => [`fulfilled at ${t} ms`, `rejected at ${t} ms`]);
    const { options, answer } = choose(r, right, wrong);
    return {
      prompt: `Three ovens start at once. When does \`await Promise.${c}(ovens)\` settle, and how?`,
      code: ovens.map(o => `${o.name}: ${o.ok ? 'ready' : 'fails'} after ${o.ms} ms`).join('\n'), options, answer,
      why: { all: 'all fulfils when every one succeeds and rejects at the first failure.', allSettled: 'allSettled waits for all of them and always fulfils, with each outcome.', any: 'any fulfils at the first success; only if all fail does it reject (AggregateError), once the last one has failed.', race: 'race copies whichever settles first, success or failure.' }[c] + ` So: ${right}.`,
    };
  },
};
const fetchDrill = {
  id: 'wb-drill-fetch', week: 10, title: 'fetch: fulfilled or rejected, and what prints?',
  make(r) {
    const status = pick(r, [200, 201, 400, 401, 403, 404, 500, 503, 'none']);
    const ok = typeof status === 'number' && status >= 200 && status < 300;
    const ask = pick(r, ['promise', 'ok', 'prints']);
    const code = "async function loadMenu(url) {\n  try {\n    const response = await fetch(url);\n    if (!response.ok) throw new Error(`HTTP ${response.status}`);\n    const data = await response.json();\n    return `Menu: ${data.length} loaves`;\n  } catch (err) {\n    return `Menu unavailable (${err.message})`;\n  }\n}";
    const when = status === 'none' ? 'Nobody answers at that address.' : `The server answers ${status}.`;
    const q = {
      promise: ['Is the promise from `fetch(url)` fulfilled or rejected?', status === 'none' ? 'Rejected (TypeError: Failed to fetch)' : 'Fulfilled with a Response', ['Fulfilled with a Response', 'Rejected (TypeError: Failed to fetch)', 'Rejected with the status code', 'Still pending']],
      ok: ['What is `response.ok`?', status === 'none' ? 'There is no response' : String(ok), ['true', 'false', 'There is no response', 'undefined']],
      prints: ['What does `loadMenu(url)` return (the menu has 4 loaves)?', status === 'none' ? 'Menu unavailable (Failed to fetch)' : ok ? 'Menu: 4 loaves' : `Menu unavailable (HTTP ${status})`, ['Menu: 4 loaves', `Menu unavailable (HTTP ${status === 'none' ? 404 : status})`, 'Menu unavailable (Failed to fetch)', 'Menu unavailable (HTTP 200)']],
    }[ask];
    const { options, answer } = choose(r, q[1], q[2]);
    return {
      prompt: `${when} ${q[0]}`, code, options, answer,
      why: status === 'none' ? 'fetch rejects only when no answer comes back; await turns that into a throw, so catch runs with "Failed to fetch".'
        : `Any HTTP answer fulfils fetch. response.ok is true only for 200–299, so ${ok ? 'the JSON is read and the menu is returned' : `the code throws "HTTP ${status}" itself and catch returns the message`}.`,
    };
  },
};

export default {
  cards,
  questions,
  drills: [
    statusDrill, gitDrill, pathDrill, elementDrill, formDrill, getPostDrill, validateDrill, storageDrill, apiDrill,
    cascadeDrill, specificityDrill, boxDrill, flexDrill, bsGridDrill, bsSpaceDrill, twScaleDrill, twGridDrill,
    exprDrill, loopDrill, errorDrill, refsDrill, arrayDrill, collectDrill, mathDateDrill, eventLoopDrill, combineDrill, fetchDrill,
  ],
};
