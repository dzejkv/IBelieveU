// Week 3 of "Web Basics". The query string and every validity flag here were observed in the lab
// (web-basics/lab/check-labs.sh, section 03: headless Chrome reading order.html and cake.html).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-03', course: 'web-basics', notes: 'notes.md',
  title: 'HTML Forms', week: 3, difficulty: 'Beginner', minutes: 13,

  // ---------- written lesson ----------
  objective: 'Build a form whose every control has a **label** and a **name**, predict exactly which **name=value** pairs it sends with **GET** or **POST**, and read the browser\'s built-in **validation**.',
  question: 'Crumb\'s pre-order form has nine controls. When you press the button, how many name=value pairs are sent, and why not nine?',
  explanation: `A **form** lets the visitor send data back. It is a \`<form>\` element with **controls** inside: text fields, checkboxes, radio buttons, drop-down lists, buttons. Two attributes on the form decide where the data goes and how: \`action\` (the address) and \`method\` (\`get\` or \`post\`).

When the visitor submits, the browser walks the controls in order and builds **name=value** pairs. A control is left out if it has **no name**, if it is **disabled**, or if it is a checkbox or radio button that is **not checked**. That is why Crumb's form, with nine controls, sends five pairs: \`customer=Lejla&phone=061+222+333&size=medium&extras=seeds&pickup=shop\`. Spaces became \`+\`.

With **GET** those pairs go into the address after a \`?\`, so they are visible, bookmarkable and limited in length. Use it for forms that only read, like a search. With **POST** they travel in the request body; use it for anything that creates or changes data, and always for passwords. POST is not encryption: only **HTTPS** encrypts.

Before sending, the browser **validates**: \`required\`, \`type="email"\`, \`min\`/\`max\`, \`minlength\`/\`maxlength\` and \`pattern\` are checked, and if any fails, nothing is sent and the first problem is shown. That helps honest visitors. It is not security; the server must check everything again.`,
  terms: [
    { term: 'name vs id', def: '`name` is the key the server receives. `id` identifies the element in the page and connects it to its label. You usually need both.' },
    { term: 'label', def: '`<label for="phone">` points at the control with `id="phone"`. Clicking the label focuses the control, and screen readers read it aloud.' },
    { term: 'Radio vs checkbox', def: 'Radio buttons with the same `name` form a group: one choice. Checkboxes: any number, and only ticked ones are sent.' },
    { term: 'GET vs POST', def: 'GET: pairs in the URL (`?a=1&b=2`), for reading. POST: pairs in the request body, for changing data and for anything private.' },
    { term: 'Query string', def: 'The part of the URL after `?`. Spaces are encoded as `+`, `@` as `%40`.' },
    { term: 'disabled vs readonly', def: 'A disabled control is greyed out and **not sent**. A readonly one cannot be edited but **is** sent.' },
    { term: 'Client-side validation', def: 'The browser\'s checks before sending. A convenience for the visitor, never a security check.' },
  ],
  diagrams: [{
    title: 'Which controls of order.html are sent',
    steps: [
      { label: '9 controls', sub: 'in order.html' },
      { label: '− no name', sub: 'the note field' },
      { label: '− disabled', sub: 'the staff code' },
      { label: '− not checked', sub: '"sliced" and "door"' },
      { label: '5 pairs', sub: '`customer`, `phone`, `size`, `extras`, `pickup`', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open the two Crumb forms. Each row says what to do and what the browser does.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/order.html` and press **Send pre-order** without changing anything.', expected: 'The thanks page, with `?customer=Lejla&phone=061+222+333&size=medium&extras=seeds&pickup=shop` in the address.' },
    { actor: 'You', screen: 'browser', action: 'Go back. Click the words "Extra seeds" instead of the box.', expected: 'The box unticks: the label is connected to the checkbox through `for` and `id`.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'On order.html, read what the form would send: `new URLSearchParams(new FormData(document.getElementById(\'preorder\'))).toString()`', expected: 'The same five pairs. The note (no name) and the staff code (disabled) are missing.' },
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/cake.html` and press **Order the cake**.', expected: 'Nothing is sent. The browser points at the e-mail field: `lejla@` is not a valid address.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Ask each control why: `[...document.forms.cake.elements].map(e => [e.name, e.validity.valid])`', expected: '`cake_name` true, `email` false, `candles` false (15 is above max 12), `date` false (required and empty).' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'HTML · lab/site/order.html (abridged)', text: `<form id="preorder" action="thanks.html" method="get">
    <input type="text" id="customer" name="customer" value="Lejla">
    <input type="checkbox" id="sliced" name="extras" value="sliced">   <!-- not checked: not sent -->
    <input type="text" id="note" value="Ring twice">                    <!-- no name: not sent -->
    <input type="text" id="code" name="code" value="BAKER" disabled>   <!-- disabled: not sent -->
</form>` },
      { label: 'HTML · lab/site/cake.html: the rules the browser checks', text: `<input type="email" id="cake-email" name="email" value="lejla@" required>
<input type="number" id="cake-candles" name="candles" value="15" min="1" max="12">
<input type="date" id="cake-date" name="date" required>` },
    ],
    tables: [
      { caption: 'cake.html as the browser judged it (observed in the lab)', head: ['Control', 'Value', 'Failed check'], rows: [['`cake_name`', '`Mia`', 'none'], ['`email`', '`lejla@`', '`typeMismatch`'], ['`candles`', '`15`', '`rangeOverflow` (max 12)'], ['`date`', 'empty', '`valueMissing` (required)']] },
      { caption: 'Which control for which question', head: ['Situation', 'Control'], rows: [['One choice of 2–5', 'radio buttons, same `name`'], ['One choice of many', '`<select>` with `<option>`s'], ['Several choices', 'checkboxes'], ['A yes/no question', 'one checkbox'], ['Longer text', '`<textarea>`'], ['A file', '`<input type="file">` + `method="post"` + `enctype="multipart/form-data"`']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Page', 'Form'], rows: [['`order.html`', '`#preorder`: 9 controls, `method="get"`'], ['`cake.html`', '`#cake`: 4 controls, `method="post"`, three wrong values on purpose']] },
    steps: [
      { actor: 'You', do: 'Before submitting order.html, write down the exact query string you expect.', predict: 'Which four controls are left out, and how is the space in `061 222 333` written?' },
      { actor: 'You', do: 'Submit and compare with the address bar of the thanks page.' },
      { actor: 'You', do: 'On cake.html, predict which field the browser complains about first, then press the button.', predict: 'The e-mail, the candles or the date?' },
      { actor: 'You', do: 'Fix the e-mail (`lejla@example.com`), the candles (`6`) and the date, then run `document.forms.cake.checkValidity()` in the Console.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Query string', '`customer=Lejla&phone=061+222+333&size=medium&extras=seeds&pickup=shop`'], ['Left out', 'the note (no name), the staff code (disabled), "sliced" and "door" (not checked)'], ['First complaint on cake.html', '`email`, the first invalid control in order'], ['`checkValidity()` after the fixes', '`true`']] }],
    explain: 'The browser always reports the **first** invalid control in document order, even though the candles and the date are wrong too. Fix one, submit again, and it moves on to the next.',
  },
  checks: [
    { predict: true, q: 'A checkbox `name="extras" value="sliced"` is not ticked. What does the form send for it?', options: ['`extras=`', '`extras=off`', 'Nothing at all'], answer: 2, why: 'Only checked checkboxes are sent. In the lab, `sliced` is missing from the query string.' },
    { q: 'Which method should a login form use?', options: ['GET, it is faster', 'POST, so the password is not in the address bar and history (plus HTTPS to encrypt it)', 'Either, they are the same'], answer: 1, why: 'GET puts the data in the URL. POST keeps it in the body. HTTPS is what encrypts it.' },
    { q: 'A field has `required` and the visitor leaves it empty. What happens?', options: ['The form is sent with an empty value', 'The browser refuses to send and shows a message', 'The server rejects it'], answer: 1, why: 'Browser validation stops the submit. The server must still check, because validation can be switched off.' },
  ],
  misconception: {
    myth: 'If I add `required` and `type="email"`, my server only ever receives valid data.',
    truth: 'Anyone can remove those attributes in DevTools, or send a request without your form at all. Browser validation is a courtesy to honest visitors. The server must validate every value again.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/order.html',
  objectives: [
    'Predict exactly which controls a form sends, and in what order.',
    'Explain why a control with no name, a disabled control or an unchecked box is left out.',
    'Tell where the data goes with GET and with POST.',
    'Follow the browser\'s validation to the first invalid control.',
  ],
  segments: [
    {
      id: 'controls', title: 'A form is a list of controls', setup: { kind: 'form' },
      say: [
        'This week, forms: how a page sends data back.',
        'Here is Crumb\'s pre-order form. Nine controls, each with a name and a value.',
        'When you press the button, the browser turns them into name equals value pairs. But not all of them.',
      ],
      code: { fn: '<form id="preorder"' },
      outcome: 'A form sends name=value pairs built from its controls.',
    },
    {
      id: 'submit-get', title: 'Submitting with GET', setup: { kind: 'form' },
      say: ['Watch the browser walk the controls.'],
      run: { op: 'submit', args: [0] },
      after: [
        'Five pairs, not nine. No name, disabled, or not checked: those controls are skipped.',
        'And with GET they are right there in the address, for anyone looking at the screen.',
      ],
      beginner: ['The part after the question mark in an address is called the query string.'],
      outcome: 'Skipped: no name, disabled, unchecked. GET puts the pairs after ? in the URL.',
    },
    {
      id: 'submit-post', title: 'The same form with POST', setup: { kind: 'form' },
      say: ['Same form, method post.'],
      run: { op: 'submit', args: [1] },
      after: [
        'Exactly the same pairs. Only the place changed: the request body instead of the address.',
        'POST is for anything that changes data, and for passwords. But POST alone is not encryption. That is what HTTPS is for.',
      ],
      outcome: 'POST sends the same pairs in the body. Encryption comes from HTTPS, not POST.',
    },
    {
      id: 'radio', title: 'Radio buttons share one name', setup: { kind: 'form' },
      say: [
        'Look at the two radio buttons: both are called pickup.',
        'Sharing a name is what makes them one group, so choosing one clears the other. Only the checked one is sent: pickup equals shop.',
        'Give them different names and the visitor could select both.',
      ],
      outcome: 'Same name = one group = one choice.',
    },
    {
      id: 'validate', title: 'The browser checks first', setup: { kind: 'validate' },
      say: [
        'Now the birthday cake form. Three of its starting values break a rule.',
        'Before anything is sent, the browser checks every control.',
      ],
      run: { op: 'validate' },
      after: [
        'Three problems, but the browser only shows the first one, in page order. Fix it, submit again, and it moves to the next.',
        'This helps the visitor. It is not security: the server must check everything again.',
      ],
      code: { fn: '<form id="cake"', file: '../lab/site/cake.html' },
      outcome: 'Any failed rule stops the submit; the first invalid control is shown.',
    },
    {
      id: 'fixed', title: 'All fixed', setup: { kind: 'validate', after: [['fix', 1], ['fix', 2], ['fix', 3]] },
      say: ['Here the e-mail, the candles and the date are fixed. Submit again.'],
      run: { op: 'validate' },
      after: ['Every rule passes, so the form is sent, with method post.'],
      outcome: 'All rules pass: the form is sent.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'form' },
      say: [
        "Let's sum up.",
        'A control is sent only if it has a name, is enabled, and, for checkboxes and radio buttons, is checked.',
        'GET puts the pairs in the address; POST puts them in the body.',
        'The browser validates before sending, and the server checks again. Well done.',
      ],
      outcome: 'Named + enabled + checked = sent. GET: URL. POST: body. Validate twice.',
    },
  ],
  quiz: [
    { q: 'A text field has id="note" but no name. Is its value sent?', options: ['Yes, the id is used', 'No: without a name it is skipped', 'Only with POST', 'Only if it is required'], answer: 1, why: 'The server only receives controls that have a name. In the lab the note was missing from the query string.' },
    { q: 'How does a space in "061 222 333" appear in a GET query string?', options: ['As a space', 'As +', 'As _', 'It is removed'], answer: 1, why: 'Form encoding turns spaces into +. The lab observed phone=061+222+333.' },
    { q: 'Which control is sent: disabled or readonly?', options: ['disabled', 'readonly', 'both', 'neither'], answer: 1, why: 'readonly is sent but cannot be edited; disabled is not sent at all.' },
    { q: 'cake.html has three invalid fields. Which one does the browser point at?', options: ['All three at once', 'The first invalid one in page order', 'The last one', 'A random one'], answer: 1, why: 'It focuses the first invalid control, which in the lab was email.' },
    { q: 'You want visitors to pick exactly one of three cake sizes. What do you use?', options: ['Three checkboxes', 'Three radio buttons with the same name', 'Three radio buttons with different names', 'Three text fields'], answer: 1, why: 'Radios with one shared name form a group: picking one clears the others.' },
  ],
  predict: {
    setup: { kind: 'form' },
    run: { op: 'submit', args: [0] },
    pauseAtLine: 1,
    question: 'The note field says "Ring twice" but has no name attribute. What does the browser do with it?',
    options: ['Skip it: no name, no pair', 'Send note=Ring+twice', 'Send it under its id'],
    answer: 0,
    why: 'Only named controls are sent. Without a name the server would not even know what to call the value.',
  },
  playground: {
    kinds: [
      { label: 'pre-order form', setup: { kind: 'form' } },
      { label: 'cake form (validation)', setup: { kind: 'validate' } },
    ],
  },
};
