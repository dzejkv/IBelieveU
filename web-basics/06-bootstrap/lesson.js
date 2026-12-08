// Week 6 of "Web Basics". Every column position and spacing value here was computed by headless Chrome
// with Bootstrap 5.3.3 in the lab (web-basics/lab/check-labs.sh, section 06: specials.html in frames
// 375, 800, 1000 and 1300 pixels wide).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-06', course: 'web-basics', notes: 'notes.md',
  title: 'CSS Libraries I: Bootstrap', week: 6, difficulty: 'Beginner', minutes: 12,

  // ---------- written lesson ----------
  objective: 'Add Bootstrap 5 to a page, build a responsive layout from **container, row and columns**, read classes such as `col-md-6` and `mt-3`, and use ready-made **components** without fighting them.',
  question: 'Three cards have `class="col-12 col-md-6 col-lg-4"`. How many fit on one line at 800 pixels wide, and how wide is each?',
  explanation: `A **CSS framework** is a large style sheet someone else wrote and tested. You link it once and style elements by adding **class names**. **Bootstrap** is the best known; it gives you a **grid** for layout, **components** (buttons, cards, navbars, forms, modals) and **utility classes** that each do one small job. It is all ordinary CSS underneath: selectors, the box model, flexbox and media queries from Week 5.

Load it from a **CDN** with a full version number, \`bootstrap@5.3.3\`, and link **your own** style sheet **after** it, so that on equal specificity your rules win. The JavaScript bundle is only needed by parts that open and close: the collapsing navbar, dropdowns, modals.

The **grid** has three levels: a \`.container\`, a \`.row\`, and **columns** inside it. A row has **12** columns. \`col-md-6\` means "from 768 pixels **and wider**, take 6 of 12". Below that breakpoint the class does nothing and a smaller one applies. With \`col-12 col-md-6 col-lg-4\`, a phone gets one card per line, 800 pixels gets two (the third wraps), and 1000 pixels gets three. The container also stops growing at each breakpoint: 720 pixels from 768 up, 960 from 992, 1140 from 1200.

**Spacing utilities** read as property, side, size: \`mt-3\` is margin-top of 1rem (16px), \`px-4\` padding left and right of 1.5rem (24px), \`p-5\` 3rem (48px) on every side. A utility changes only the sides it names; a paragraph keeps its own bottom margin.`,
  terms: [
    { term: 'Framework', def: 'Ready-made CSS (and some JavaScript) you build on. Fast and consistent; the price is extra CSS you never use and sites that look alike.' },
    { term: 'CDN', def: 'A network of servers that delivers popular files like Bootstrap quickly. Always pin the full version: `bootstrap@5.3.3`.' },
    { term: 'Container, row, column', def: 'The three grid levels. Only columns may sit directly inside a row; your content goes inside the columns.' },
    { term: 'Breakpoint', def: 'A width where the layout may change: sm 576px, md 768px, lg 992px, xl 1200px, xxl 1400px. A class without a name (`col-12`) applies at every width.' },
    { term: 'Gutter', def: 'The space between columns, 1.5rem by default; `g-0` to `g-5` on the row changes it.' },
    { term: 'Utility class', def: 'A class with one job: `text-center`, `mt-3`, `d-flex`, `bg-light`, `w-100`.' },
    { term: 'Component', def: 'A ready-made piece of interface with a fixed HTML structure: `.btn`, `.card`, `.navbar`, `.form-control`, `.modal`. Copy the structure from the documentation.' },
  ],
  diagrams: [{
    title: 'col-12 col-md-6 col-lg-4, three cards (observed in the lab)',
    steps: [
      { label: '375px', sub: '`col-12`: 1 per line, 3 lines' },
      { label: '800px', sub: '`col-md-6`: container 720 → 2 cards of 360, the third wraps' },
      { label: '1000px', sub: '`col-lg-4`: container 960 → 3 cards of 320', kind: 'ok' },
      { label: '1300px', sub: '`col-lg-4`: container 1140 → 3 cards of 380', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab (you need internet for the CDN) and open the specials page. Each row says what to do and what Bootstrap does.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/specials.html` in a wide window.', expected: 'Three cards side by side. The page has no CSS of its own; every style comes from Bootstrap classes.' },
    { actor: 'You', screen: 'DevTools · device toolbar', action: 'Press F12, turn on the device toolbar, and set the width to 800.', expected: 'Two cards on the first line, the third alone on the second.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'At 800px, measure the cards: `[...document.querySelectorAll(\'#specials .row > div\')].map(c => Math.round(c.getBoundingClientRect().width))`', expected: '`[360, 360, 360]`: half of the 720px container each.' },
    { actor: 'You', screen: 'DevTools · device toolbar', action: 'Set the width to 375, then 1000.', expected: '375: one card per line, full width. 1000: three cards of 320 on one line.' },
    { actor: 'You', screen: 'DevTools · Elements → Computed', action: 'Select the paragraph `mt-3` under the cards and read its margins.', expected: 'margin-top `16px` from the class, and margin-bottom `16px` that the paragraph already had.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'HTML · lab/site/specials.html (the grid)', text: `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
…
<div class="container">
    <div class="row">
        <div class="col-12 col-md-6 col-lg-4"><div class="card card-body">Rye week</div></div>
        …
    </div>
</div>` },
      { label: 'CSS · roughly what col-md-6 is inside Bootstrap', text: `@media (min-width: 768px) {
    .col-md-6 { flex: 0 0 auto; width: 50%; }
}` },
    ],
    tables: [
      { caption: 'Computed margin and padding of each class on a <p> (top right bottom left, observed in the lab)', head: ['Class', 'margin', 'padding'], rows: [['`mt-3`', '16 0 16 0', '0 0 0 0'], ['`px-4`', '0 0 16 0', '0 24 0 24'], ['`p-5`', '0 0 16 0', '48 48 48 48'], ['`my-2`', '8 0 8 0', '0 0 0 0'], ['`mb-0`', '0 0 0 0', '0 0 0 0']] },
      { caption: 'Components you will use most', head: ['Need', 'Classes'], rows: [['A button', '`btn` + `btn-primary`, `btn-outline-secondary`, `btn-lg`, `btn-sm`'], ['A card', '`card`, `card-body`, `card-title`, `card-text`, `card-img-top`'], ['A navigation bar', '`navbar navbar-expand-lg`, `navbar-brand`, `navbar-toggler`, `navbar-nav`, `nav-link` (+ the JS bundle)'], ['A form', '`form-label`, `form-control`, `form-select`, `form-check`'], ['Text and spacing', '`text-center`, `fw-bold`, `text-uppercase`, `mt-3`, `px-4`, `mx-auto`']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'Internet access: `specials.html` loads Bootstrap 5.3.3 from the jsDelivr CDN.'],
    start: { head: ['In specials.html', 'Classes'], rows: [['3 cards in `#specials`', '`col-12 col-md-6 col-lg-4`'], ['5 paragraphs in `#utilities`', '`mt-3`, `px-4`, `p-5`, `my-2`, `mb-0`']] },
    steps: [
      { actor: 'You', do: 'For each width (375, 800, 1000, 1300) write down which class applies, the container width and the card width.', predict: 'At 1300 pixels is the container 1300 wide?' },
      { actor: 'You', do: 'Check each width in the device toolbar with the measuring line from the walkthrough.' },
      { actor: 'You', do: 'Predict the computed margin and padding of every paragraph in `#utilities`, then read them in the Computed panel.', predict: 'Does `mt-3` remove the paragraph\'s bottom margin?' },
    ],
    expected: [
      { head: ['Width', 'Class', 'Container', 'Cards per line × width'], rows: [['375', '`col-12`', '375', '1 × 375 (3 lines)'], ['800', '`col-md-6`', '720', '2 × 360 (the third wraps)'], ['1000', '`col-lg-4`', '960', '3 × 320'], ['1300', '`col-lg-4`', '1140', '3 × 380']] },
      { head: ['Class', 'Changes'], rows: [['`mt-3`', 'top margin to 16px; the bottom margin stays 16px'], ['`p-5`', 'padding 48px on all four sides'], ['`mb-0`', 'bottom margin to 0']] },
    ],
    explain: 'At 1300 pixels no `col-xl-` class exists, so `col-lg-4` still applies; only the container grew, to its xl maximum of 1140. Each class keeps working at its breakpoint **and wider** until a larger one takes over.',
  },
  checks: [
    { predict: true, q: 'A card has `col-12 col-md-6 col-lg-4`. The window is 800px. How many cards per line?', options: ['1', '2', '3'], answer: 1, why: '800 ≥ 768, so `col-md-6` applies: 6 of 12 columns, two per line. The lab measured 360px each in a 720px container.' },
    { q: 'Why is your own style sheet linked after Bootstrap?', options: ['Bootstrap requires it', 'With equal specificity the later rule wins, so yours can override Bootstrap', 'So it loads faster'], answer: 1, why: 'The cascade from Week 5: order breaks ties.' },
    { q: 'What does `px-4` do?', options: ['Padding 4px on all sides', 'Padding left and right of 1.5rem (24px)', 'Margin on the x axis'], answer: 1, why: 'p = padding, x = left and right, 4 = 1.5rem.' },
  ],
  misconception: {
    myth: 'Bootstrap means I do not need to understand CSS.',
    truth: 'Every Bootstrap class is ordinary CSS: `col-md-6` is a media query plus `width: 50%`. When a layout misbehaves, you open DevTools and read those rules, and that only works if you know selectors, the box model and flexbox. Also check the version of any tutorial: Bootstrap 3 and 4 class names (`col-xs-12`, `ml-auto`) do not work in 5.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/specials.html',
  objectives: [
    'Build a layout from container, row and 12 columns.',
    'Read a responsive class like col-md-6 and pick the one that applies at a width.',
    'Predict how wide the container and the columns are at each breakpoint.',
    'Decode spacing utilities such as mt-3 and px-4.',
  ],
  segments: [
    {
      id: 'framework', title: 'A framework is ready-made CSS', setup: { kind: 'grid' },
      say: [
        'This week, Bootstrap: a big style sheet that other people wrote, so you can style a page by adding class names.',
        'Its heart is the grid: a container, a row, and twelve columns. Crumb\'s specials page has three cards, each with three column classes.',
      ],
      beginner: ['Twelve is used because it divides by 2, 3, 4 and 6, so halves, thirds and quarters are easy.'],
      code: { fn: '<div class="container" id="specials">' },
      outcome: 'Container → row → columns. A row has 12 columns.',
    },
    {
      id: 'phone', title: 'On a phone', setup: { kind: 'grid' },
      say: ['Let\'s open the page on a phone, 375 pixels wide.'],
      run: { op: 'layout', args: [0] },
      after: ['col-12 has no breakpoint name, so it applies at every width. On a phone, each card takes the whole line.'],
      outcome: '375px: col-12 → one card per line.',
    },
    {
      id: 'tablet', title: 'At 800 pixels', setup: { kind: 'grid' },
      say: ['Now 800 pixels, about a tablet.'],
      run: { op: 'layout', args: [1] },
      after: ['col-md-6 means: from 768 pixels and wider, take 6 of 12. Read the class names from small screens to large.'],
      outcome: '800px: col-md-6 → 2 per line, the third card wraps.',
    },
    {
      id: 'laptop', title: 'At 1000 pixels', setup: { kind: 'grid' },
      say: ['And a laptop, 1000 pixels wide.'],
      run: { op: 'layout', args: [2] },
      after: ['From 992 pixels up, col-lg-4 takes over: three cards of 4 make exactly 12.'],
      outcome: '1000px: col-lg-4 → 3 cards of 320 in a 960 container.',
    },
    {
      id: 'wide', title: 'A wide monitor', setup: { kind: 'grid' },
      say: ['What changes at 1300 pixels? There is no xl class on the cards.'],
      run: { op: 'layout', args: [3] },
      after: ['The cards still use col-lg-4. Only the container grew, to its maximum of 1140 pixels, and stays centred.'],
      outcome: '1300px: still col-lg-4; the container grows to 1140.',
    },
    {
      id: 'spacing', title: 'Spacing utilities', setup: { kind: 'utility' },
      say: [
        'Bootstrap also has utility classes: one small job each. The spacing ones read like a sentence.',
        'Let\'s decode mt-3.',
      ],
      run: { op: 'decode', args: [0] },
      after: ['A utility only touches the sides it names. The paragraph\'s own bottom margin is still there.'],
      code: { fn: '<div class="container" id="utilities">' },
      outcome: 'mt-3 = margin-top 1rem (16px); the other sides keep their values.',
    },
    {
      id: 'padding-x', title: 'Two sides at once', setup: { kind: 'utility' },
      say: ['Now px-4.'],
      run: { op: 'decode', args: [1] },
      after: ['x means left and right together, and y means top and bottom. Bootstrap 5 says s for start and e for end instead of left and right.'],
      outcome: 'px-4 = padding-left and padding-right of 1.5rem (24px).',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'grid' },
      say: [
        "Let's sum up.",
        'A layout is a container, a row, and columns that add up to 12.',
        'col-md-6 means 6 columns from 768 pixels and wider. Below that, a smaller class applies.',
        'Spacing classes are property, side and size, and your own CSS goes after Bootstrap. Well done.',
      ],
      outcome: '12 columns; classes apply from their breakpoint up; m/p + side + size.',
    },
  ],
  quiz: [
    { q: 'What does col-md-6 mean?', options: ['6 columns on medium screens only', '6 of 12 columns from 768px and wider', '6 pixels of margin', '6 columns below 768px'], answer: 1, why: 'Breakpoint classes apply from their width up, until a larger class takes over.' },
    { q: 'At 1300px, how wide is a .container?', options: ['1300px', '1140px', '960px', '1320px'], answer: 1, why: 'From 1200px the container stops at 1140px. 1320px starts only at 1400px. The lab measured 380px cards: 1140 ÷ 3.' },
    { q: 'Three cards of col-6 in one row. What happens?', options: ['They shrink to fit', 'The third card wraps to a new line', 'The page scrolls sideways', 'Bootstrap shows an error'], answer: 1, why: '6 + 6 + 6 = 18, more than 12, so the extra column moves to the next line.' },
    { q: 'Which class adds margin on top only?', options: ['m-3', 'mt-3', 'my-3', 'pt-3'], answer: 1, why: 'm = margin, t = top. my is top and bottom; pt is padding.' },
    { q: 'Which part needs the Bootstrap JavaScript bundle?', options: ['The grid', 'Buttons', 'A collapsing navbar menu', 'Spacing utilities'], answer: 2, why: 'Only things that open and close (collapse, dropdowns, modals) need the JavaScript.' },
  ],
  predict: {
    setup: { kind: 'grid' },
    run: { op: 'layout', args: [1] },
    pauseAtLine: 1,
    question: 'The window is 800px wide and the container stops at 720px. Which card class applies?',
    options: ['col-md-6: 2 cards per line', 'col-lg-4: 3 cards per line', 'col-12: 1 card per line'],
    answer: 0,
    why: '800 is at least 768 (md) but below 992 (lg), so col-md-6 applies: 720 × 6 ÷ 12 = 360px per card.',
  },
  playground: {
    kinds: [
      { label: 'the grid', setup: { kind: 'grid' } },
      { label: 'spacing classes', setup: { kind: 'utility' } },
    ],
  },
};
