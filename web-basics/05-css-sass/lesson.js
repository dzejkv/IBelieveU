// Week 5 of "Web Basics". Every colour, width and position here was computed by headless Chrome in the lab
// (web-basics/lab/check-labs.sh, section 05: style-lab.html with css/style-lab.css).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-05', course: 'web-basics', notes: 'notes.md',
  title: 'CSS and Sass', week: 5, difficulty: 'Beginner', minutes: 14,

  // ---------- written lesson ----------
  objective: 'Write CSS rules in an external style sheet, predict which rule **wins** when several apply, calculate how wide a box really is, place items with **flexbox**, and know what **Sass** adds on top.',
  question: 'Five rules want to colour the same heading: `h2`, `.special`, `h2.special`, `.menu .special` and `#today`. Which colour does the browser pick, and does the order of the rules matter?',
  explanation: `**CSS** decides how HTML looks. A **rule** is a **selector** (which elements) and a block of **declarations** (\`property: value;\`). Put rules in an **external style sheet** and link it with \`<link rel="stylesheet" href="css/style.css">\`; one file then styles every page.

When several rules set the same property, the **cascade** decides. First **specificity**: an id selector beats any number of classes, and a class beats any number of element names. Only when specificity is equal does **order** decide: the later rule wins. That is why Crumb's \`#today\` heading is purple wherever its rule sits, and why \`.menu .special\` (two classes) beats \`h2.special\` (one class and one element).

Every element is a **box**: content, then **padding**, then a **border**, then **margin** outside. By default \`width\` sets the content only, so \`width: 300px\` with 20px padding and a 5px border is **350px** wide on screen. With \`box-sizing: border-box\` the whole box is 300px and the content shrinks to 250px.

**Flexbox** places boxes side by side: \`display: flex\` on the **parent**, and \`justify-content\` shares out the free space. Three 120px loaves in a 600px row leave 240px free; \`space-between\` puts 120px between them, \`center\` 120px on each side.

**Sass** is a **preprocessor**: you write \`.scss\` with **variables**, **nesting**, **partials** and **mixins**, and the compiler turns it into the plain \`.css\` the browser reads.`,
  terms: [
    { term: 'Selector', def: '`p` (every paragraph), `.note` (class), `#menu` (id), `nav a` (an `a` inside a `nav`), `a:hover` (a state).' },
    { term: 'Specificity', def: 'The strength of a selector, as ids-classes-elements: `#today` is 1-0-0, `.menu .special` 0-2-0, `h2.special` 0-1-1, `h2` 0-0-1.' },
    { term: 'Cascade', def: 'The order of tie-breakers: origin (yours beats the browser\'s), then specificity, then the later rule.' },
    { term: 'Inheritance', def: 'Text properties (`color`, `font-family`, `line-height`) pass down to children; box properties (`margin`, `padding`, `border`) do not.' },
    { term: 'Box model', def: 'content → padding → border → margin. Padding shows the background; margin is transparent and outside the box.' },
    { term: 'box-sizing', def: '`content-box` (default): width = content. `border-box`: width = content + padding + border.' },
    { term: 'Flex container', def: 'The element with `display: flex`. It arranges its direct children; `justify-content` works along the row, `align-items` across it.' },
    { term: 'Preprocessor', def: 'A tool such as Sass that compiles a richer language into plain CSS. Link the compiled `.css`, never the `.scss`.' },
  ],
  diagrams: [{
    title: 'width: 300px, counted two ways (observed offsetWidth)',
    steps: [
      { label: 'content-box', sub: '300 content + 40 padding + 10 border = **350px**' },
      { label: 'border-box', sub: '250 content + 40 padding + 10 border = **300px**', kind: 'ok' },
      { label: 'margin', sub: '10px on each side, outside the box, not counted', kind: 'db' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open the style lab page. Each row says what to look at and what the browser computed.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/style-lab.html`. Three headings share the class `special`.', expected: 'Today\'s special is purple, Menu special orange, Plain special teal.' },
    { actor: 'You', screen: 'DevTools · Elements → Styles', action: 'Select the purple heading.', expected: '`#today { color: purple }` on top; `.menu .special`, `h2.special`, `.special` and `h2` listed below it, crossed out.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Measure both boxes: `[\'content-box\', \'border-box\'].map(id => document.getElementById(id).offsetWidth)`', expected: '`[350, 300]`, although both rules say `width: 300px`.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Read where the loaves start in the space-between row: `[...document.getElementById(\'space-between\').children].map(c => c.offsetLeft)`', expected: '`[0, 240, 480]`.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Do the same for `space-around` and `space-evenly`.', expected: '`[40, 240, 440]` and `[60, 240, 420]`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'CSS · lab/site/css/style-lab.css: five rules, one heading', text: `h2               { color: brown; }    /* 0-0-1 */
.special         { color: green; }    /* 0-1-0 */
h2.special       { color: teal; }     /* 0-1-1 */
.menu .special   { color: orange; }   /* 0-2-0 */
#today           { color: purple; }   /* 1-0-0 */` },
      { label: 'SCSS · variables, nesting with &, and a mixin', text: `$crust: #c8843f;

@mixin card($bg) { padding: 20px; border-radius: 8px; background: $bg; }

.site-nav {
    display: flex;
    a {
        color: $crust;
        &:hover { text-decoration: underline; }   // & = a  →  .site-nav a:hover
    }
}
.special-card { @include card(#fdf8f1); }` },
    ],
    tables: [
      { caption: 'Which colour each heading got (computed by Chrome in the lab)', head: ['Heading', 'Matching rules', 'Winner', 'Colour'], rows: [['`#today.special` in `.menu`', 'all five', '`#today` (1-0-0)', 'purple'], ['`.special` in `.menu`', '`h2`, `.special`, `h2.special`, `.menu .special`', '`.menu .special` (0-2-0)', 'orange'], ['`.special` outside `.menu`', '`h2`, `.special`, `h2.special`', '`h2.special` (0-1-1)', 'teal']] },
      { caption: 'Three 120px items in a 600px flex row (offsetLeft observed in the lab)', head: ['justify-content', 'Left edges', 'Where the 240px of free space goes'], rows: [['`flex-start`', '0, 120, 240', 'all after the last item'], ['`center`', '120, 240, 360', '120 before, 120 after'], ['`flex-end`', '240, 360, 480', 'all before the first item'], ['`space-between`', '0, 240, 480', '120 between each pair'], ['`space-around`', '40, 240, 440', '80 around each item, so 40 at the edges'], ['`space-evenly`', '60, 240, 420', 'four equal gaps of 60']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['In style-lab.html', 'What it tests'], rows: [['3 headings with `class="special"`', 'the cascade'], ['`#content-box`, `#border-box`', 'the box model'], ['6 rows `.row`, one per `justify-content`', 'flexbox']] },
    steps: [
      { actor: 'You', do: 'Before opening the page, write down the colour of each heading.', predict: 'Does moving `#today` to the top of the style sheet change its colour?' },
      { actor: 'You', do: 'Open the page and check. Then move `#today { … }` to the first line of `site/css/style-lab.css`, run `./web-basics/lab/lab.sh reset`, and reload.' },
      { actor: 'You', do: 'Calculate the on-screen width of both boxes, then measure `offsetWidth` in the Console.', predict: 'content-box: ? px. border-box: ? px.' },
      { actor: 'You', do: 'Calculate the left edge of each loaf for `space-around`, then measure it.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Heading colours', 'purple, orange, teal'], ['`#today` moved to the top', 'still purple: an id beats classes wherever it is'], ['`offsetWidth`', 'content-box 350 · border-box 300'], ['`space-around`', '40, 240, 440']] }],
    explain: 'Order only breaks ties between rules of **equal** specificity. Different specificities are decided before order is even looked at.',
  },
  checks: [
    { predict: true, q: '`.box { width: 300px; padding: 20px; border: 5px solid; }` with the default box-sizing. How wide is it on screen?', options: ['300px', '340px', '350px'], answer: 2, why: '300 + 2 × 20 + 2 × 5 = 350. The lab measured `offsetWidth` 350; with `border-box` it is 300.' },
    { q: '`#top { color: red }` comes first, `.title { color: blue }` second, on the same element. Colour?', options: ['Blue, the later rule wins', 'Red, an id is more specific than a class', 'Purple'], answer: 1, why: 'Specificity is decided before order. Order only breaks ties.' },
    { q: 'You put `display: flex` on the `<li>` items of a menu, and they still stack. Why?', options: ['Flexbox needs a width', '`display: flex` belongs on the parent, the `<ul>`', 'Lists cannot use flexbox'], answer: 1, why: 'A flex container arranges its **children**. Put it on the element that holds the items.' },
  ],
  misconception: {
    myth: 'The rule written last always wins.',
    truth: 'Only among rules of equal specificity. An id beats any number of classes, and a class beats any number of element names, wherever they are written. `!important` overrides even that, which is exactly why it causes fights: use a better selector instead.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/css/style-lab.css',
  objectives: [
    'Compare selectors by specificity and pick the winning rule.',
    'Calculate the on-screen width of a box with content-box and border-box.',
    'Predict where justify-content places flex items.',
    'Explain what Sass adds and why it has to be compiled.',
  ],
  segments: [
    {
      id: 'rules', title: 'Five rules, one heading', setup: { kind: 'cascade' },
      say: [
        'This week, CSS: how a page looks.',
        'A rule is a selector and some declarations. Here are five rules that all want to colour headings in Crumb\'s style lab.',
        'Next to each one is its specificity: how many ids, classes and element names its selector uses.',
      ],
      beginner: ['A class is written with a dot, like .special. An id is written with a hash, like #today.'],
      code: { fn: 'h2 {' },
      outcome: 'Specificity = ids-classes-elements.',
    },
    {
      id: 'id-wins', title: 'An id beats classes', setup: { kind: 'cascade', target: 0 },
      say: ['First, the heading with the id today. Let\'s find its winner.'],
      run: { op: 'resolve', args: [0] },
      after: ['One id beats any number of classes. Moving the rule to the top of the file would not change that.'],
      code: { fn: '#today {' },
      outcome: '#today (1-0-0) beats every class selector, wherever it is written.',
    },
    {
      id: 'two-classes', title: 'Two classes beat one', setup: { kind: 'cascade', target: 1 },
      say: ['Now a heading inside the menu section, with no id.'],
      run: { op: 'resolve', args: [1] },
      after: ['Two classes beat one class plus an element. Specificity is compared column by column, from the left.'],
      code: { fn: '.menu .special {' },
      outcome: '.menu .special (0-2-0) beats h2.special (0-1-1).',
    },
    {
      id: 'outside', title: 'Outside the menu', setup: { kind: 'cascade', target: 2 },
      say: ['The same heading, but outside the menu section.'],
      run: { op: 'resolve', args: [2] },
      after: ['The descendant selector .menu .special no longer matches, so h2.special wins.'],
      outcome: 'Only matching rules compete.',
    },
    {
      id: 'box', title: 'How wide is a box?', setup: { kind: 'box' },
      say: [
        'Every element is a box: content, padding, border, and margin outside.',
        'This box says width 300 pixels, padding 20 and a border of 5. How wide is it on screen?',
      ],
      run: { op: 'measure', args: [0] },
      after: ['That surprises everyone. By default, width is only the content.'],
      code: { fn: '.box {' },
      outcome: 'content-box: 300 + 40 + 10 = 350px on screen.',
    },
    {
      id: 'border-box', title: 'border-box', setup: { kind: 'box' },
      say: ['Now the same rule with box-sizing border-box.'],
      run: { op: 'measure', args: [1] },
      after: ['With border-box, the width you write is the width you get. That is why most style sheets start with a star rule setting it.'],
      code: { fn: '.box-border {' },
      outcome: 'border-box: the box is 300px; the content shrinks to 250px.',
    },
    {
      id: 'flex', title: 'Flexbox shares the free space', setup: { kind: 'flex' },
      say: [
        'Flexbox puts boxes side by side. You write display flex on the parent, and its children line up in a row.',
        'Here are three loaves of 120 pixels in a 600 pixel row. Watch space between.',
      ],
      run: { op: 'justify', args: [3] },
      after: ['justify content never changes the loaves. It only decides where the free space goes.'],
      code: { fn: '.row {' },
      outcome: 'Free space = 600 − 360 = 240; space-between puts 120 between each pair.',
    },
    {
      id: 'around', title: 'space-around vs space-evenly', setup: { kind: 'flex' },
      say: ['Two values that look alike. First, space around.'],
      run: { op: 'justify', args: [4] },
      after: ['Each loaf gets 80 pixels around it, split in half, so the edges get only 40. With space evenly, all four gaps are 60.'],
      outcome: 'space-around: 40 at the edges, 80 between. space-evenly: 60 everywhere.',
    },
    {
      id: 'sass', title: 'Sass in one minute', setup: { kind: 'flex' },
      say: [
        'Last, Sass. It is CSS with extra tools: variables for colours, nesting that follows your HTML, and mixins you can reuse.',
        'Browsers cannot read Sass. A compiler turns your scss file into plain CSS, and the page links the CSS file.',
      ],
      outcome: 'Sass compiles to CSS. Link the .css, never the .scss.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'cascade' },
      say: [
        "Let's sum up.",
        'When rules collide, specificity decides first. Order only breaks ties.',
        'A box is content plus padding plus border. border-box keeps it at the width you wrote.',
        'display flex goes on the parent, and justify content shares the free space. Well done.',
      ],
      outcome: 'Specificity, then order. Width = content (+ padding + border). Flex on the parent.',
    },
  ],
  quiz: [
    { q: 'What is the specificity of ".menu .special"?', options: ['0-0-2', '0-1-1', '0-2-0', '1-0-0'], answer: 2, why: 'Two classes, no ids, no element names.' },
    { q: 'Which wins: h2.special (0-1-1) or .menu .special (0-2-0)?', options: ['h2.special', '.menu .special', 'Whichever is later', 'Neither'], answer: 1, why: 'Compare from the left: equal ids, then 2 classes beat 1. The lab heading was orange.' },
    { q: 'With box-sizing: border-box, width 300px, padding 20px and border 5px, how wide is the content?', options: ['300px', '260px', '250px', '350px'], answer: 2, why: '300 − 2 × 20 − 2 × 5 = 250. The box itself stays 300.' },
    { q: 'Three 120px items in a 600px flex row with justify-content: center. Where does the first one start?', options: ['0', '60', '120', '240'], answer: 2, why: '240px of free space, half before the items: 120. The lab measured 120, 240, 360.' },
    { q: 'Which file does the HTML page link when you use Sass?', options: ['style.scss', 'style.css (the compiled one)', 'Both', 'style.sass'], answer: 1, why: 'Browsers only understand CSS. The compiler writes style.css from style.scss.' },
  ],
  predict: {
    setup: { kind: 'cascade', target: 1 },
    run: { op: 'resolve', args: [1] },
    pauseAtLine: 0,
    question: 'Four of the five rules match this heading. Which colour does it get?',
    options: ['orange, from .menu .special', 'teal, from h2.special', 'green, from .special'],
    answer: 0,
    why: '.menu .special is 0-2-0, the highest of the four. Chrome computed rgb(255, 165, 0): orange.',
  },
  playground: {
    kinds: [
      { label: 'the cascade', setup: { kind: 'cascade' } },
      { label: 'the box model', setup: { kind: 'box' } },
      { label: 'flexbox', setup: { kind: 'flex' } },
    ],
  },
};
