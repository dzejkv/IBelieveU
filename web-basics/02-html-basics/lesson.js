// Week 2 of "Web Basics". Every parse result and link status here was observed in the lab
// (web-basics/lab/check-labs.sh, section 02: headless Chrome's DOMParser and the Apache server).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-02', course: 'web-basics', notes: 'notes.md',
  title: 'HTML Basics', week: 2, difficulty: 'Beginner', minutes: 13,

  // ---------- written lesson ----------
  objective: 'Write a valid HTML document, use the core elements for text, links, images, lists and tables, and predict how the browser **repairs** wrong HTML and **resolves** a relative path.',
  question: 'You write `<p>Fresh <strong>bread</p></strong>`. The page looks fine. What did the browser actually build?',
  explanation: `**HTML** (HyperText Markup Language) describes what each part of a page **is**: a heading, a paragraph, a link, a list. It is not a programming language; it calculates nothing. CSS decides how things look (Week 5) and JavaScript how they behave.

You mark content up with **tags**. \`<p>\` opens a paragraph and \`</p>\` closes it; the whole thing, tags plus content, is an **element**. Extra information goes into **attributes** in the opening tag: \`<a href="menu.html">\`. Elements sit inside each other (**nesting**), and the browser turns that nesting into a tree, the **DOM**.

The browser never shows an error for wrong HTML. It repairs it by fixed rules and carries on, so a page with mistakes can look right today and break when you add CSS. For \`<p>Fresh <strong>bread</p></strong>\` the end tag \`</p>\` closes the \`<strong>\` early, and the stray \`</strong>\` is thrown away. Close elements in the reverse order you opened them, and the browser has nothing to guess.

Links and images point at files with **paths**. A relative path starts in the folder of the page that contains it: inside \`pages/visit.html\`, \`menu.html\` means \`/pages/menu.html\`, which does not exist. \`../menu.html\` climbs one folder up first and finds the real one.`,
  terms: [
    { term: 'Tag, element, attribute', def: '`<p>` is a tag. `<p>Hi</p>` is an element. `href="menu.html"` is an attribute: name and quoted value, only in the opening tag.' },
    { term: 'Void element', def: 'An element with no content and no end tag: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`.' },
    { term: 'DOM', def: 'The tree of elements the browser builds from your HTML. DevTools → Elements shows it, after the repairs.' },
    { term: 'Block and inline', def: 'Block elements (`p`, `h1`, `ul`, `div`) start on a new line and take the full width. Inline elements (`a`, `strong`, `span`, `img`) stay in the line of text.' },
    { term: 'Relative path', def: 'A path from the current page\'s folder: `images/loaf.svg`, `../menu.html`. `..` means one folder up.' },
    { term: 'Absolute path / URL', def: '`/images/loaf.svg` starts at the site root; `https://…` is a complete address that works from anywhere.' },
    { term: 'alt text', def: 'The words that replace an image for screen readers, broken images and search engines. Decorative image: `alt=""`.' },
  ],
  diagrams: [{
    title: 'The skeleton every page shares',
    steps: [
      { label: '`<!DOCTYPE html>`', sub: 'modern HTML, first line, once' },
      { label: '`<html lang="en">`', sub: 'the root of the tree' },
      { label: '`<head>`', sub: '`<meta charset="UTF-8">`, viewport, `<title>`: information, not shown' },
      { label: '`<body>`', sub: 'everything the visitor sees', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open DevTools. Each row compares what you wrote with what the browser built.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/menu.html` and press `Ctrl+U` (`Cmd+Option+U` on a Mac) to see the source.', expected: 'A `<ul>` with three `<li>` items and a `<table>` with a `<caption>`, a `<thead>` row and two data rows.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Parse a broken snippet: `new DOMParser().parseFromString(\'<p>Fresh <strong>bread</p></strong>\', \'text/html\').body.innerHTML`', expected: '`"<p>Fresh <strong>bread</strong></p>"`: the browser closed `<strong>` inside the paragraph and dropped the stray end tag.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Try `\'<p>Rye<p>Spelt\'` the same way.', expected: '`"<p>Rye</p><p>Spelt</p>"`: a new `<p>` closes the open one, so you get two siblings, not one paragraph inside another.' },
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/pages/visit.html`. Its image and links are written with `../`.', expected: 'The loaf picture shows, and "See the menu" opens `/menu.html`.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'On that page, resolve a link without `../`: `new URL(\'menu.html\', location.href).pathname`', expected: '`"/pages/menu.html"`. Requesting it gives **404**.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'HTML · lab/site/pages/visit.html (the paths climb one folder up)', text: `<img src="../images/loaf.svg" alt="A loaf of bread" width="120" height="80">
<p><a href="../menu.html">See the menu</a> or <a href="../index.html">go home</a>.</p>` },
      { label: 'JavaScript · how the lab checks a path (check-labs.sh replays this)', text: `const u = new URL('../menu.html', 'http://127.0.0.1:8260/pages/visit.html');
u.pathname;                                   // "/menu.html"
(await fetch(u, { method: 'HEAD' })).status;  // 200` },
    ],
    tables: [
      { caption: 'Links written inside pages/visit.html, as observed in the lab', head: ['href', 'Browser asks for', 'Status'], rows: [['`../menu.html`', '`/menu.html`', '200'], ['`menu.html`', '`/pages/menu.html`', '404'], ['`../images/loaf.svg`', '`/images/loaf.svg`', '200'], ['`images/loaf.svg`', '`/pages/images/loaf.svg`', '404'], ['`/images/loaf.svg`', '`/images/loaf.svg`', '200']] },
      { caption: 'Elements of the week', head: ['Need', 'Element'], rows: [['Headings', '`<h1>`…`<h6>` (one `<h1>` per page, no skipped levels)'], ['Text', '`<p>`, `<br>`, `<hr>`, `<pre>`, `<strong>`, `<em>`, `<q>`, `<blockquote>`'], ['Links and images', '`<a href>`, `<img src alt>`, `<figure>` + `<figcaption>`'], ['Lists', '`<ul>`, `<ol>` (`type`, `start`), `<dl>` + `<dt>` + `<dd>`'], ['Tables (data only)', '`<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`, `colspan`, `rowspan`'], ['Grouping', '`<div>` (block), `<span>` (inline)']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['File', 'What it shows'], rows: [['`menu.html`', 'a list and a price table'], ['`pages/visit.html`', 'links and an image written with `../`'], ['`images/loaf.svg`', 'the one picture of the site']] },
    steps: [
      { actor: 'You', do: 'Predict what the browser keeps for each snippet, then check each one with the DOMParser line from the walkthrough: `<h1>Crumb</h1><p>Fresh <strong>bread</strong> daily.</p>`, `<ul><li>Rye</li><li>Spelt</li></ul><img src="loaf.svg" alt="A loaf">`, `<p>Rye<p>Spelt`.', predict: 'Which snippets come back unchanged? Does the `<img>` get an end tag?' },
      { actor: 'You', do: 'In the Console of `pages/visit.html`, resolve each href from **Under the hood** with `new URL(href, location.href).pathname`.', predict: 'Which two land inside `/pages/` where nothing exists?' },
      { actor: 'You', do: 'Request the resolved paths with `curl -s -o /dev/null -w "%{http_code}\\n"` and note the codes.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Correct snippet', 'unchanged'], ['List + image', 'unchanged: `<img src="loaf.svg" alt="A loaf">`, no end tag (void element)'], ['`<p>Rye<p>Spelt`', '`<p>Rye</p><p>Spelt</p>`'], ['`menu.html` from `pages/`', '`/pages/menu.html` → 404'], ['`images/loaf.svg` from `pages/`', '`/pages/images/loaf.svg` → 404']] }],
    explain: 'The browser builds the address from the page\'s own folder, whatever you meant. It is the server that answers 404, because no such file exists there.',
  },
  checks: [
    { predict: true, q: 'Inside `pages/visit.html` you write `<img src="images/loaf.svg">`. Which address does the browser request?', options: ['`/images/loaf.svg`', '`/pages/images/loaf.svg`', 'It asks the server to search for the file'], answer: 1, why: 'A relative path starts in the page\'s folder, `pages/`. In the lab that address answered 404; `../images/loaf.svg` fixes it.' },
    { q: 'What does the browser keep for `<p>Fresh <strong>bread</p></strong>`?', options: ['An error page', '`<p>Fresh <strong>bread</strong></p>`', '`<p>Fresh </p><strong>bread</strong>`'], answer: 1, why: '`</p>` closes the open `<strong>` on its way; the stray `</strong>` is ignored.' },
    { q: 'Why must every `<img>` have an `alt` attribute?', options: ['The image does not load without it', 'Screen readers read it, it shows when the image fails, and search engines use it', 'It sets the file name'], answer: 1, why: 'Write what the image shows. Use `alt=""` only for pure decoration.' },
  ],
  misconception: {
    myth: 'If the page looks right, the HTML is right.',
    truth: 'Browsers repair mistakes silently, so a broken page can look fine. Check the Elements panel (it shows the repaired tree) or paste your code into the W3C validator, which lists every error with its line number.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/menu.html',
  objectives: [
    'Name the parts of an element: tags, content and attributes.',
    'Predict the DOM tree the browser builds, including its repairs.',
    'Explain void elements and why a new <p> closes the open one.',
    'Resolve a relative path from the folder of the current page.',
  ],
  segments: [
    {
      id: 'tree', title: 'HTML becomes a tree', setup: { kind: 'html' },
      say: [
        'This week, HTML: the language that says what each part of a page is.',
        'The browser reads your HTML piece by piece and builds a tree of elements, called the DOM. Watch it build one.',
      ],
      run: { op: 'parse', args: [0] },
      after: ['Every start tag opened an element, every end tag closed one, and the text went into whatever was open.'],
      code: { fn: '<ul>' },
      outcome: 'Start tags open elements, end tags close them, text goes into the open element.',
    },
    {
      id: 'void', title: 'Elements with no end tag', setup: { kind: 'html' },
      say: ['Some elements can never hold anything, like an image. They have no end tag at all.'],
      run: { op: 'parse', args: [2] },
      after: ['img, br, hr, input, meta and link are void elements. Their information lives in attributes, like src and alt.'],
      beginner: ['An attribute is extra information in the start tag, written as a name, an equals sign and a value in quotes.'],
      outcome: 'Void elements (img, br, hr, input, meta, link) have no content and no end tag.',
    },
    {
      id: 'repair', title: 'The browser repairs wrong nesting', setup: { kind: 'html' },
      say: ['Now a classic mistake: the end tags are in the wrong order.'],
      run: { op: 'parse', args: [1] },
      after: [
        'No error, no warning. The browser decided for you.',
        'Close elements in the reverse order you opened them, and there is nothing to repair.',
      ],
      outcome: 'Wrong order: </p> closes <strong> early, the stray </strong> is ignored.',
    },
    {
      id: 'auto-close', title: 'A paragraph can\'t hold a paragraph', setup: { kind: 'html' },
      say: ['What happens if you forget to close a paragraph before starting the next one?'],
      run: { op: 'parse', args: [3] },
      after: ['You get two paragraphs side by side. The same happens before a list, a heading or a div: a paragraph can only hold inline content.'],
      beginner: ['Inline content means things inside a line of text, like strong, em, a link or an image.'],
      outcome: 'A block start tag closes an open <p> first.',
    },
    {
      id: 'relative', title: 'A relative path', setup: { kind: 'paths' },
      say: [
        'Links and images point at files with paths. Here is the Crumb site, and we are on the page pages/visit.html.',
        'A relative path starts in the folder of the page that contains it. Watch ../menu.html.',
      ],
      run: { op: 'resolve', args: [0] },
      after: ['Two dots mean one folder up. That is how a page in a subfolder reaches files above it.'],
      code: { fn: '<p><a href="../menu.html">', file: '../lab/site/pages/visit.html' },
      outcome: '../ climbs one folder, then the path continues from there.',
    },
    {
      id: 'wrong-folder', title: 'The same link without ../', setup: { kind: 'paths' },
      say: ['Now the mistake almost everyone makes once: the same image, written as if the page were in the root.'],
      run: { op: 'resolve', args: [3] },
      after: ['The browser does not search for the file. It builds the address from the page\'s folder, and the server answers 404.'],
      outcome: 'From pages/, images/loaf.svg means /pages/images/loaf.svg: 404.',
    },
    {
      id: 'root', title: 'A path from the root', setup: { kind: 'paths' },
      say: ['A path that starts with a slash ignores the page\'s folder.'],
      run: { op: 'resolve', args: [4] },
      after: [
        'That works on this server. But under XAMPP your project sits inside htdocs, so the root is htdocs itself, and the same link breaks.',
        'Until you publish a real site, prefer relative paths.',
      ],
      outcome: '/images/loaf.svg starts at the site root, which may not be your project folder.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'html' },
      say: [
        "Let's sum up.",
        'HTML marks up content with elements. The browser turns them into a tree, and repairs mistakes without telling you.',
        'Void elements like img have no end tag, and a new block closes an open paragraph.',
        'A relative path starts in the page\'s own folder, and two dots climb one folder. Well done.',
      ],
      outcome: 'Elements → DOM tree. Close in reverse order. Paths start in the page\'s folder.',
    },
  ],
  quiz: [
    { q: 'Which of these is a void element?', options: ['<p>', '<img>', '<li>', '<table>'], answer: 1, why: 'img has no content and no end tag. Its information lives in src and alt.' },
    { q: 'The browser parses "<p>Rye<p>Spelt". What does it keep?', options: ['<p>Rye<p>Spelt</p></p>', '<p>Rye</p><p>Spelt</p>', 'An error', '<p>RyeSpelt</p>'], answer: 1, why: 'A new <p> closes the open one, so you get two sibling paragraphs. This was observed in Chrome in the lab.' },
    { q: 'You are in pages/visit.html. Which href reaches /menu.html?', options: ['menu.html', '../menu.html', 'pages/menu.html', './menu.html'], answer: 1, why: '.. climbs from pages/ to the site root, then menu.html is found.' },
    { q: 'Which list do you use for the steps of a recipe?', options: ['<ul>', '<ol>', '<dl>', '<table>'], answer: 1, why: 'Ordered list: the order matters, and the browser numbers the items for you.' },
    { q: 'What is wrong with href="www.example.com"?', options: ['Nothing', 'Without https:// the browser treats it as a file in your own folder', 'Links cannot contain dots', 'It needs target="_blank"'], answer: 1, why: 'Addresses of other websites must start with https://, or they become relative paths.' },
  ],
  predict: {
    setup: { kind: 'html' },
    run: { op: 'parse', args: [1] },
    pauseAtLine: 4,
    question: 'The </p> just closed the paragraph, and the <strong> with it. Now </strong> arrives. What does the browser do?',
    options: ['Ignore it: no <strong> is open', 'Show an error page', 'Wrap the whole paragraph in <strong>'],
    answer: 0,
    why: 'An end tag that matches nothing open is simply dropped. The result is <p>Fresh <strong>bread</strong></p>.',
  },
  playground: {
    kinds: [
      { label: 'HTML parser', setup: { kind: 'html' } },
      { label: 'paths from pages/visit.html', setup: { kind: 'paths' } },
    ],
  },
};
