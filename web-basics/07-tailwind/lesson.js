// Week 7 of "Web Basics". Every card position and computed value here was measured by headless Chrome
// with Tailwind's browser build 4.3.3 in the lab (web-basics/lab/check-labs.sh, section 07: tailwind.html
// in frames 375, 800 and 1100 pixels wide).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-07', course: 'web-basics', notes: 'notes.md',
  title: 'CSS Libraries II: Tailwind CSS', week: 7, difficulty: 'Beginner', minutes: 13,

  // ---------- written lesson ----------
  objective: 'Style a page with **Tailwind CSS utility classes**, read classes such as `px-6`, `text-lg` and `md:grid-cols-3`, build a **mobile-first** responsive layout, and add `hover:` and `focus:` states.',
  question: 'Three cards sit in `class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"`. How many fit on one row at 800 pixels, and how wide is each?',
  explanation: `Last week **Bootstrap** gave you finished components: write \`btn btn-primary\` and you get its button. **Tailwind CSS** is the other kind of framework, **utility-first**: almost every class sets one CSS property, and you build the look yourself from many small classes. A Crumb button is \`rounded-full bg-amber-600 px-5 py-2 text-white hover:bg-amber-700\`. The HTML gets longer, but you rarely write CSS of your own, and nothing looks like "a Bootstrap site".

To try it, add one script: Tailwind's **browser build**, pinned to a version (\`@tailwindcss/browser@4.3.3\`). It reads the classes on the page and writes only the CSS they need. That is fine for learning and prototypes. For a real site you install Tailwind with npm, write \`@import "tailwindcss";\` in your CSS file and let its command-line tool build one small output file.

Tailwind starts with **Preflight**, a reset: headings and paragraphs lose their default margins and sizes, lists lose their bullets. Everything you see is what your classes say. Spacing and sizes use one **scale**: a number × 0.25rem, so \`p-4\` is 16px of padding, \`mt-8\` a 32px top margin, \`w-64\` a width of 256px. Names such as \`text-lg\` or \`rounded-lg\` come from the **theme**: 18px text, an 8px corner radius.

Responsive design is **mobile first**. A class without a prefix applies at every width; that is your phone layout. \`sm:\` (640px), \`md:\` (768px), \`lg:\` (1024px) and \`xl:\` (1280px) apply **from that width up** and override it. In the same way, \`hover:\`, \`focus:\` and \`dark:\` apply a class only while the pointer is over the element, while it has focus, or while the system is in dark mode.`,
  terms: [
    { term: 'Utility-first', def: 'Style by combining small single-purpose classes (`p-4`, `text-center`, `bg-white`) instead of writing CSS rules or using ready-made components.' },
    { term: 'Browser build', def: 'A script (`@tailwindcss/browser@4.3.3`) that generates the CSS in the browser. Good for learning; a real site builds a CSS file with the Tailwind CLI instead.' },
    { term: 'Preflight', def: 'Tailwind\'s reset: removes default margins, heading sizes and list bullets, and sets `box-sizing: border-box` everywhere.' },
    { term: 'Spacing scale', def: 'Number × 0.25rem: `1` = 4px, `4` = 16px, `8` = 32px. Used by padding, margin, gap, width and height.' },
    { term: 'Variant (prefix)', def: 'Something before a colon that makes a class conditional: `md:`, `lg:`, `hover:`, `focus:`, `dark:`, `disabled:`.' },
    { term: 'Breakpoints', def: 'sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1536px. A prefixed class applies from that width **and wider**.' },
    { term: 'Arbitrary value', def: 'A one-off value in square brackets when the scale has nothing fitting: `w-[300px]`, `bg-[#c8843f]`.' },
  ],
  diagrams: [{
    title: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 (observed in the lab)',
    steps: [
      { label: '375px', sub: '`grid-cols-1`: 1 card per row, 375 wide' },
      { label: '800px', sub: '`sm:grid-cols-2`: (800 − 16) ÷ 2 = 392, the third card on row 2' },
      { label: '1100px', sub: '`lg:grid-cols-3`: (1100 − 32) ÷ 3 = 356, one row', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab (you need internet for the CDN) and open the Tailwind page. Each row says what to do and what Tailwind does.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/tailwind.html` in a wide window.', expected: 'Three white cards in one row, six plain paragraphs, an amber button. The page has no CSS file; every style comes from classes.' },
    { actor: 'You', screen: 'DevTools · Elements', action: 'Press F12 and look inside `<head>`.', expected: 'A `<style>` element that was not in the HTML file: the browser build wrote it, with rules only for the classes the page uses.' },
    { actor: 'You', screen: 'DevTools · device toolbar', action: 'Turn on the device toolbar, set the width to 800, and in the Console run `[...document.querySelectorAll(\'#loaves > article\')].map(c => Math.round(c.getBoundingClientRect().width))`.', expected: '`[392, 392, 392]`: two cards on the first row, the third alone on the second.' },
    { actor: 'You', screen: 'DevTools · device toolbar', action: 'Set the width to 375, then 1100, and measure again.', expected: '375: three cards of 375, one per row. 1100: three cards of 356 on one row.' },
    { actor: 'You', screen: 'DevTools · Elements → Computed', action: 'Select the paragraph `mt-8` and read its margins.', expected: 'margin-top `32px`, and every other margin `0px`: Preflight removed the default ones.' },
    { actor: 'You', screen: 'browser', action: 'Hover over the Pre-order button, then press Tab until it has focus.', expected: 'Hover: a darker amber (`hover:bg-amber-700`). Focus: a light amber ring (`focus:ring-4 focus:ring-amber-300`).' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'HTML · lab/site/tailwind.html (the grid)', text: `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.3"></script>
…
<section id="loaves" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    <article class="rounded-lg bg-white p-4 shadow">Rye</article>
    …
</section>` },
      { label: 'CSS · roughly what the build writes for three of those classes', text: `.p-4 { padding: calc(var(--spacing) * 4); }      /* --spacing: 0.25rem */
@media (width >= 40rem) {                          /* sm: 640px */
    .sm\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (hover: hover) {
    .hover\\:bg-amber-700:hover { background-color: var(--color-amber-700); }
}` },
      { label: 'CSS · a real project: your input file for the Tailwind CLI', text: `@import "tailwindcss";

@theme {
    --color-crust: #c8843f;          /* now bg-crust, text-crust, border-crust exist */
}

@layer components {
    .btn-crumb { @apply rounded-full bg-crust px-5 py-2 font-semibold text-white; }
}` },
    ],
    tables: [
      { caption: 'Computed values of each class on a <p> (observed in the lab at 1100px)', head: ['Class', 'Computed', 'Everything else'], rows: [['`p-4`', 'padding 16px on all sides', 'margins 0'], ['`mt-8`', 'margin-top 32px', 'other margins 0'], ['`px-6`', 'padding-left and padding-right 24px', 'margins 0'], ['`w-64`', 'width 256px', 'margins 0'], ['`text-lg`', 'font-size 18px, line-height 28px', 'margins 0'], ['`rounded-lg`', 'border-radius 8px', 'margins 0']] },
      { caption: 'The classes you will use most', head: ['Need', 'Classes'], rows: [['Spacing', '`p-4`, `px-6`, `py-2`, `mt-8`, `mx-auto`, `gap-4`, `space-y-2`'], ['Colour', '`bg-amber-600`, `text-white`, `text-stone-800`, `border-gray-300`, `bg-amber-500/50` (50% opacity)'], ['Text', '`text-sm` … `text-5xl`, `font-bold`, `italic`, `uppercase`, `tracking-wide`, `text-center`, `underline decoration-wavy`'], ['Boxes', '`border`, `border-2`, `rounded-lg`, `rounded-full`, `shadow`, `shadow-lg`, `opacity-50`'], ['Layout', '`flex`, `flex-col`, `items-center`, `justify-between`, `grid`, `grid-cols-3`, `relative`, `absolute`, `top-0`'], ['Size', '`w-64`, `w-full`, `w-1/2`, `max-w-sm`, `h-48`, `min-h-screen`']] },
      { caption: 'The same button in both frameworks', head: ['Framework', 'HTML'], rows: [['Bootstrap', '`<button class="btn btn-warning">`'], ['Tailwind', '`<button class="rounded-full bg-amber-600 px-5 py-2 text-white hover:bg-amber-700">`']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'Internet access: `tailwind.html` loads Tailwind\'s browser build 4.3.3 from the jsDelivr CDN.'],
    start: { head: ['In tailwind.html', 'Classes'], rows: [['3 cards in `#loaves`', '`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`'], ['6 paragraphs in `#utilities`', '`p-4`, `mt-8`, `px-6`, `w-64`, `text-lg`, `rounded-lg`'], ['The `#preorder` button', '`hover:bg-amber-700 focus:ring-4 focus:ring-amber-300`']] },
    steps: [
      { actor: 'You', do: 'For each width (375, 800, 1100) write down which grid class applies, the number of columns and the card width. Remember the 16px gaps.', predict: 'At 800 pixels, does `lg:grid-cols-3` apply?' },
      { actor: 'You', do: 'Check each width in the device toolbar with the measuring line from the walkthrough.' },
      { actor: 'You', do: 'Predict the computed values of every paragraph in `#utilities` from the scale (number × 4px), then read them in the Computed panel.', predict: 'Does the `mt-8` paragraph have a bottom margin?' },
      { actor: 'You', do: 'Add `sm:col-span-2` to the third card\'s class in the Elements panel and look at 800px.' },
    ],
    expected: [
      { head: ['Width', 'Class that applies', 'Columns', 'Card width'], rows: [['375', '`grid-cols-1`', '1', '375 (3 rows)'], ['800', '`sm:grid-cols-2`', '2', '392 (the third card on row 2)'], ['1100', '`lg:grid-cols-3`', '3', '356']] },
      { head: ['Class', 'Computed'], rows: [['`p-4`', 'padding 16px'], ['`mt-8`', 'margin-top 32px; margin-bottom 0'], ['`px-6`', 'padding-left and padding-right 24px'], ['`w-64`', 'width 256px'], ['`text-lg`', 'font-size 18px, line-height 28px'], ['`rounded-lg`', 'border-radius 8px']] },
    ],
    explain: '800 is at least 640 (sm) but below 1024 (lg), so `sm:grid-cols-2` applies: (800 − 16) ÷ 2 = 392. `lg:grid-cols-3` waits until 1024. The `mt-8` paragraph has no bottom margin because Preflight set every margin to 0. With `sm:col-span-2` the third card stretches across both columns of its row.',
  },
  checks: [
    { predict: true, q: 'Three cards in `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`. The window is 800px. How many per row?', options: ['1', '2', '3'], answer: 1, why: '800 ≥ 640, so `sm:grid-cols-2` applies; `lg:` starts at 1024. The lab measured 392px cards: (800 − 16) ÷ 2.' },
    { q: 'What does `mt-8` do?', options: ['margin-top 8px', 'margin-top 32px (8 × 0.25rem)', 'margin-top 8rem'], answer: 1, why: 'The spacing scale is number × 0.25rem, and 8 × 4px = 32px.' },
    { q: 'You want a blue button only on screens 768px and wider. Which class?', options: ['`bg-blue-600 md:`', '`md:bg-blue-600`', '`bg-blue-600-md`'], answer: 1, why: 'The variant goes in front with a colon and means "from md (768px) up".' },
  ],
  misconception: {
    myth: '`sm:` means "on small screens", so phone styles go in `sm:` classes.',
    truth: 'Tailwind is mobile first: `sm:` means "from 640px **and wider**". Phone styles are the classes **without** a prefix; `sm:`, `md:` and `lg:` add the changes for bigger screens. Writing `sm:text-center` to centre text on phones does nothing below 640px.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/tailwind.html',
  objectives: [
    'Explain how a utility-first framework differs from Bootstrap\'s components.',
    'Turn a spacing or size class into pixels with the 0.25rem scale.',
    'Pick the grid class that applies at a width, mobile first.',
    'Add hover and focus states with variants.',
  ],
  segments: [
    {
      id: 'utility-first', title: 'One class, one job', setup: { kind: 'tailwind' },
      say: [
        'This week, Tailwind CSS. Last week Bootstrap gave us finished buttons and cards. Tailwind gives us building blocks instead.',
        'Almost every Tailwind class sets one CSS property. You combine many of them, right in the HTML.',
      ],
      beginner: ['A utility class is like a single Lego brick. The design is whatever you build from them.'],
      code: { fn: '<div id="utilities">' },
      outcome: 'Utility-first: many small classes, each with one job.',
    },
    {
      id: 'scale', title: 'The spacing scale', setup: { kind: 'tailwind' },
      say: ['Let\'s read p-4.'],
      run: { op: 'decode', args: [0] },
      after: ['Every number on the scale is a quarter of a rem, so 4 means 16 pixels. And Preflight, Tailwind\'s reset, starts every margin at 0.'],
      outcome: 'p-4 = padding 4 × 0.25rem = 16px.',
    },
    {
      id: 'one-side', title: 'One side, two sides', setup: { kind: 'tailwind', after: [['decode', 0]] },
      say: ['Now mt-8.'],
      run: { op: 'decode', args: [1] },
      after: ['t, r, b and l are single sides. x means left and right, y means top and bottom, as in px-6.'],
      outcome: 'mt-8 = margin-top 32px; the bottom margin stays 0.',
    },
    {
      id: 'theme', title: 'Names from the theme', setup: { kind: 'tailwind' },
      say: ['Not every class has a number. text-lg uses a name.'],
      run: { op: 'decode', args: [4] },
      after: ['Names like sm, lg and xl come from Tailwind\'s theme, and in a real project you can add your own colours and sizes to it.'],
      outcome: 'text-lg = font-size 18px, line-height 28px.',
    },
    {
      id: 'phone', title: 'Mobile first: a phone', setup: { kind: 'twgrid' },
      say: [
        'Crumb\'s loaves page has three cards in a grid: grid-cols-1, sm:grid-cols-2, lg:grid-cols-3, with gap-4 between them.',
        'First, a phone, 375 pixels wide.',
      ],
      run: { op: 'layout', args: [0] },
      after: ['The class with no prefix is the phone layout. Everything else is added for wider screens.'],
      beginner: ['A prefix like sm colon is a condition: use this class only when the screen is at least this wide.'],
      code: { fn: '<section id="loaves"' },
      outcome: '375px: grid-cols-1 → one card per row.',
    },
    {
      id: 'tablet', title: 'At 800 pixels', setup: { kind: 'twgrid' },
      say: ['Now 800 pixels.'],
      run: { op: 'layout', args: [1] },
      after: ['sm starts at 640 and lg only at 1024, so at 800 we get two columns. The 16 pixel gap comes off before the cards share the rest.'],
      outcome: '800px: sm:grid-cols-2 → (800 − 16) ÷ 2 = 392px.',
    },
    {
      id: 'laptop', title: 'At 1100 pixels', setup: { kind: 'twgrid' },
      say: ['And a laptop, 1100 pixels wide.'],
      run: { op: 'layout', args: [2] },
      after: ['At 1100, both sm and lg apply, and the larger one wins. Three columns, two gaps.'],
      outcome: '1100px: lg:grid-cols-3 → (1100 − 32) ÷ 3 = 356px.',
    },
    {
      id: 'states', title: 'Hover and focus', setup: { kind: 'tailwind' },
      say: [
        'Breakpoints are not the only prefixes. hover colon applies a class only while the pointer is over the element.',
        'The Pre-order button turns a darker amber on hover, and focus colon ring 4 draws a ring when you reach it with the Tab key.',
      ],
      code: { fn: '<button id="preorder"' },
      outcome: 'hover:, focus:, dark:, md: … all make a class conditional.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'twgrid' },
      say: [
        "Let's sum up.",
        'Tailwind is utility-first: one class, one job, combined in the HTML.',
        'Numbers are quarters of a rem, so 4 is 16 pixels. Names like lg come from the theme.',
        'Classes without a prefix are for phones. sm, md and lg add changes from their width up. Well done.',
      ],
      outcome: 'n × 4px; mobile first; variants make classes conditional.',
    },
  ],
  quiz: [
    { q: 'What does utility-first mean?', options: ['Each class sets about one property, and you combine them', 'You must write your own CSS file first', 'Every component is ready-made', 'Classes only work on phones'], answer: 0, why: 'Tailwind gives building blocks; Bootstrap gives components.' },
    { q: 'How wide is w-64?', options: ['64px', '128px', '256px', '64%'], answer: 2, why: '64 × 0.25rem = 16rem = 256px. The lab measured 256px.' },
    { q: 'At 800px, which applies: grid-cols-1, sm:grid-cols-2 or lg:grid-cols-3?', options: ['grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-3', 'none of them'], answer: 1, why: 'sm starts at 640px, lg at 1024px. The largest one that fits wins.' },
    { q: 'Why does a <p> with mt-8 have no bottom margin in Tailwind?', options: ['mt-8 removes it', 'Preflight resets all margins to 0', 'Paragraphs never have margins', 'The CDN failed'], answer: 1, why: 'Preflight is Tailwind\'s reset. In Bootstrap, the paragraph would keep its 16px bottom margin.' },
    { q: 'Which class darkens a button only while the pointer is over it?', options: ['bg-amber-700:hover', 'hover:bg-amber-700', 'hover-bg-amber-700', 'bg-hover-amber-700'], answer: 1, why: 'Variants go in front, followed by a colon.' },
  ],
  predict: {
    setup: { kind: 'twgrid' },
    run: { op: 'layout', args: [1] },
    pauseAtLine: 1,
    question: 'The window is 800px wide. Which grid class wins?',
    options: ['sm:grid-cols-2: 2 cards per row', 'lg:grid-cols-3: 3 cards per row', 'grid-cols-1: 1 card per row'],
    answer: 0,
    why: '800 is at least 640 (sm) but below 1024 (lg), so two columns: (800 − 16) ÷ 2 = 392px each.',
  },
  playground: {
    kinds: [
      { label: 'the grid', setup: { kind: 'twgrid' } },
      { label: 'utility classes', setup: { kind: 'tailwind' } },
    ],
  },
};
