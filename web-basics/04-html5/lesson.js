// Week 4 of "Web Basics". The storage values and the drag-and-drop result here were observed in the lab
// (web-basics/lab/check-labs.sh, section 04: headless Chrome running tray.html and localStorage).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-04', course: 'web-basics', notes: 'notes.md',
  title: 'HTML5 Advanced Features', week: 4, difficulty: 'Beginner', minutes: 13,

  // ---------- written lesson ----------
  objective: 'Structure a page with **semantic elements**, add sound and video, and use three browser APIs: **drag and drop**, **Web Storage** and **geolocation**, knowing the one line each of them needs to work.',
  question: 'Crumb remembers your visits with `localStorage`. After one visit it reads the counter and adds 1, and shows **11**. Why not 2?',
  explanation: `**HTML5** moved into the browser what used to need plugins such as Flash: video and audio, drawing, storage, location. It also added **semantic elements** that say what a part of the page is: \`<header>\`, \`<nav>\`, \`<main>\`, \`<section>\`, \`<article>\`, \`<aside>\`, \`<footer>\`. They look like plain \`<div>\`s, but screen readers, search engines and the next developer understand them.

\`<audio>\` and \`<video>\` play media; add \`controls\` or nothing is visible. Browsers allow \`autoplay\` only together with \`muted\`. \`<canvas>\` is an empty surface that JavaScript draws on, with (0, 0) in the top left corner and y growing downwards.

The rest are **APIs**: ready-made commands JavaScript can call. **Drag and drop** needs three event handlers: \`dragstart\` remembers what is dragged, \`dragover\` must call \`preventDefault()\` or the drop is refused, and \`drop\` moves the element with \`appendChild\`, which moves rather than copies. **Web Storage** keeps small pieces of **text** per site: \`localStorage\` until deleted, \`sessionStorage\` until the tab closes. Because everything comes back as text, \`"1" + 1\` is \`"11"\`; convert with \`Number()\` first. **Geolocation** asks the visitor's permission and works only on HTTPS or localhost.`,
  terms: [
    { term: 'Semantic element', def: 'An element whose name says what it holds: `<nav>` is navigation, `<article>` a piece that makes sense on its own, `<aside>` side content.' },
    { term: 'API', def: 'A set of ready-made commands the browser offers to JavaScript, such as `navigator.geolocation` or `localStorage`.' },
    { term: 'Event', def: 'Something that happens on the page (a click, a drag, a drop) that code can react to with a handler.' },
    { term: 'preventDefault()', def: 'Cancels the browser\'s normal behaviour for an event. In `dragover` that normal behaviour is "refuse the drop".' },
    { term: 'localStorage vs sessionStorage', def: 'Same commands (`setItem`, `getItem`, `removeItem`, `clear`). localStorage survives closing the browser; sessionStorage lives until the tab closes.' },
    { term: 'Key and value', def: 'Storage keeps pairs: a key (the name) and a value, always stored as text.' },
    { term: 'Geolocation', def: '`navigator.geolocation.getCurrentPosition(success, error)` gives latitude and longitude, only with permission and only on HTTPS or localhost.' },
  ],
  diagrams: [{
    title: 'Drag and drop in three events (lab/site/js/tray.js)',
    steps: [
      { label: 'dragstart', sub: '`setData(\'text\', \'rye\')`: remember what' },
      { label: 'dragover', sub: '`preventDefault()`: allow a drop here', kind: 'ok' },
      { label: 'drop', sub: '`getData` + `appendChild`: move it', kind: 'db' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open the tray page. Each row says what to do and what you will see.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/tray.html` and drag **Rye** onto the dashed tray.', expected: 'Rye leaves the shelf and appears in the tray. Only Spelt is left on the shelf.' },
    { actor: 'You', screen: 'DevTools · Elements', action: 'Look at `#shelf` and `#tray`.', expected: '`li#rye` now sits inside `div#tray`. It was moved, not copied.' },
    { actor: 'You', screen: 'editor', action: 'In `site/js/tray.js`, comment out `ev.preventDefault();` in the **dragover** handler, run `./web-basics/lab/lab.sh reset`, reload, and drag again.', expected: 'The cursor shows a "not allowed" sign and nothing moves. Put the line back afterwards.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Run `localStorage.setItem(\'visits\', 1)` and then `localStorage.getItem(\'visits\') + 1`', expected: '`"11"`: the stored value is the text `"1"`.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Now `Number(localStorage.getItem(\'visits\')) + 1` and `localStorage.getItem(\'favourite\')`', expected: '`2`, and `null` for a key that was never saved.' },
    { actor: 'You', screen: 'DevTools · Application', action: 'Open **Local storage** → `http://127.0.0.1:8260`.', expected: 'Every key and value of this site, including the visit counter `tray.js` keeps.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'JavaScript · lab/site/js/tray.js (the three handlers)', text: `li.addEventListener('dragstart', ev => ev.dataTransfer.setData('text', ev.target.id));
tray.addEventListener('dragover', ev => ev.preventDefault());   // without it: no drop
tray.addEventListener('drop', ev => {
    ev.preventDefault();
    tray.appendChild(document.getElementById(ev.dataTransfer.getData('text')));
});` },
      { label: 'HTML · a semantic page outline', text: `<header><h1>Crumb</h1><nav>…</nav></header>
<main>
    <section id="menu"><h2>Menu</h2> … </section>
    <article><h2>Rye week</h2><p>…</p></article>
    <aside>Opening hours</aside>
</main>
<footer>&copy; Crumb</footer>` },
    ],
    tables: [
      { caption: 'Web Storage gives back text (observed in the lab)', head: ['Expression', 'Result'], rows: [['`localStorage.setItem(\'visits\', 1)`', 'stores the text `"1"`'], ['`typeof localStorage.getItem(\'visits\')`', '`"string"`'], ['`localStorage.getItem(\'visits\') + 1`', '`"11"`'], ['`Number(localStorage.getItem(\'visits\')) + 1`', '`2`'], ['`localStorage.getItem(\'favourite\')`', '`null`']] },
      { caption: 'Media attributes', head: ['Attribute', 'Effect'], rows: [['`controls`', 'shows play, pause, timeline and volume'], ['`poster="…"`', 'an image before the video starts'], ['`autoplay`', 'starts on its own, allowed only together with `muted`'], ['`muted`, `loop`', 'start silent, repeat'], ['`<source>` × n', 'the browser plays the first format it supports'], ['`<track kind="subtitles">`', 'subtitles from a .vtt file']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Element in tray.html', 'Starts with'], rows: [['`ul#shelf`', '`li#rye`, `li#spelt` (both `draggable="true"`)'], ['`div#tray`', 'nothing'], ['`localStorage` key `visits`', 'the number of times you opened the page']] },
    steps: [
      { actor: 'You', do: 'Drag Rye to the tray, then inspect both containers.', predict: 'Will Rye be in both places, or only in the tray?' },
      { actor: 'You', do: 'Remove `preventDefault()` from the dragover handler, reset the lab and drag Spelt.', predict: 'Does the drop handler run at all?' },
      { actor: 'You', do: 'In the Console, run the five storage expressions from **Under the hood** one by one.' },
      { actor: 'You', do: 'Reload tray.html three times and read the visit counter under the tray. Then run `localStorage.clear()` and reload once more.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['After the drop', 'shelf: `spelt` · tray: `rye`'], ['Without preventDefault', 'the drop is refused; the drop handler never runs'], ['`getItem(\'visits\') + 1` after `setItem(\'visits\', 1)`', '`"11"`'], ['After `clear()` and a reload', 'the counter starts again at 1']] }],
    explain: '`tray.js` turns the stored text into a number with `Number(…) || 0` before adding 1. The `|| 0` covers the very first visit, when `getItem` returns `null`.',
  },
  checks: [
    { predict: true, q: 'Your dragover handler is empty. The visitor drops Rye on the tray. What happens?', options: ['Rye moves', 'Nothing: without `preventDefault()` the drop is refused', 'Rye is copied'], answer: 1, why: 'By default elements refuse drops. `preventDefault()` in dragover is what allows one.' },
    { q: 'You want to remember the chosen theme for next week. Which storage?', options: ['sessionStorage', 'localStorage', 'A hidden form field'], answer: 1, why: 'localStorage survives closing the browser; sessionStorage is gone when the tab closes.' },
    { q: 'Why is storing a password in localStorage a bad idea?', options: ['It is too long', 'Any script on the page and anyone with DevTools can read it', 'localStorage only holds numbers'], answer: 1, why: 'Web Storage is not a safe. Keep only harmless things there: a theme, a language, a basket.' },
  ],
  misconception: {
    myth: 'A `<div class="nav">` is just as good as `<nav>`.',
    truth: 'They look identical, but only `<nav>` tells screen readers and search engines what it is, and lets a blind visitor jump straight to the menu. Use a semantic element whenever one fits, and `<div>` only for boxes that exist for styling.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/js/tray.js',
  objectives: [
    'Name the three drag-and-drop events and what each must do.',
    'Explain why the drop is refused without preventDefault().',
    'Predict what Web Storage gives back, and convert it correctly.',
    'Choose between localStorage and sessionStorage.',
  ],
  segments: [
    {
      id: 'html5', title: 'What HTML5 added', setup: { kind: 'dnd' },
      say: [
        'This week, HTML5: new elements, and tools the browser gives to JavaScript, called APIs.',
        'Semantic elements like header, nav, main, article and footer say what a part of the page is. They help screen readers and search engines.',
        'Today we animate two APIs. First, drag and drop. Here is Crumb\'s tray page as a tree: a shelf with two loaves, and an empty tray.',
      ],
      beginner: ['A tree is how the browser keeps the page: each element inside its parent, like folders inside folders.'],
      code: { fn: "li.addEventListener('dragstart'" },
      outcome: 'Semantic elements describe meaning; APIs are ready-made browser tools.',
    },
    {
      id: 'drop', title: 'Drag and drop, three events', setup: { kind: 'dnd' },
      say: ['Let\'s drag Rye onto the tray.'],
      run: { op: 'drag', args: [0] },
      after: ['dragstart remembered what, dragover allowed the drop, and drop moved the element.'],
      code: { fn: "tray.addEventListener('drop'" },
      outcome: 'dragstart: setData. dragover: preventDefault. drop: getData and appendChild.',
    },
    {
      id: 'refused', title: 'Forgetting preventDefault', setup: { kind: 'dnd', prevent: false },
      say: ['Now the same drag, but the dragover handler forgot to call preventDefault.'],
      run: { op: 'drag', args: [0] },
      after: [
        'By default, elements refuse drops. Calling preventDefault in dragover cancels that refusal.',
        'If your drop handler never runs, check this line first.',
      ],
      code: { fn: "tray.addEventListener('dragover'" },
      outcome: 'No preventDefault in dragover: the drop is refused and drop never runs.',
    },
    {
      id: 'storage', title: 'Web Storage keeps text', setup: { kind: 'storage' },
      say: [
        'The second API: Web Storage. Each site gets a small store in the browser, for pairs of keys and values.',
        'localStorage keeps them until they are deleted. sessionStorage keeps them until the tab closes.',
        'Watch what happens to a number.',
      ],
      run: { op: 'trap' },
      after: [
        'Storage turns everything into text. So convert with Number before you calculate.',
        'And never store passwords there: any script on the page can read it.',
      ],
      code: { fn: 'function countVisit() {' },
      outcome: 'getItem returns text or null: "1" + 1 = "11"; Number("1") + 1 = 2.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'dnd' },
      say: [
        "Let's sum up.",
        'Drag and drop needs three events, and dragover must call preventDefault, or the drop is refused.',
        'appendChild moves an element. It does not copy it.',
        'Web Storage keeps only text, per site and per device, so convert numbers with Number. Well done.',
      ],
      outcome: 'preventDefault in dragover. appendChild moves. Storage = text.',
    },
  ],
  quiz: [
    { q: 'Which event handler must call preventDefault() for a drop to be allowed?', options: ['dragstart', 'dragover', 'drop', 'click'], answer: 1, why: 'dragover. Without it the element refuses the drop and drop never fires.' },
    { q: 'What does tray.appendChild(rye) do if rye is already on the shelf?', options: ['Copies it', 'Moves it into the tray', 'Throws an error', 'Nothing'], answer: 1, why: 'An element can only have one parent, so appendChild moves it. The lab saw it leave the shelf.' },
    { q: 'localStorage.setItem("visits", 1); then localStorage.getItem("visits") + 1 gives…', options: ['2', '"11"', '"2"', 'NaN'], answer: 1, why: 'getItem returns the text "1", and "1" + 1 joins text. Number(...) + 1 gives 2.' },
    { q: 'Which storage is empty again when the visitor closes the tab?', options: ['localStorage', 'sessionStorage', 'Both', 'Neither'], answer: 1, why: 'sessionStorage lives as long as the tab. localStorage stays until deleted.' },
    { q: 'Which element is right for a blog post that makes sense on its own?', options: ['<div>', '<section>', '<article>', '<aside>'], answer: 2, why: 'An article could be published elsewhere and still make sense. A section is a part of a page about one topic.' },
  ],
  predict: {
    setup: { kind: 'dnd' },
    run: { op: 'drag', args: [0] },
    pauseAtLine: 3,
    question: 'The drop handler read "rye" and calls tray.appendChild(rye). Where is Rye afterwards?',
    options: ['Only in the tray', 'On the shelf and in the tray'],
    answer: 0,
    why: 'An element has exactly one parent. appendChild takes it from the shelf and puts it in the tray.',
  },
  playground: {
    kinds: [
      { label: 'drag and drop', setup: { kind: 'dnd' } },
      { label: 'localStorage', setup: { kind: 'storage' } },
    ],
  },
};
