// Week 10 of "Web Basics". Every order, result and timing here was checked in headless Chrome against the
// lab's Apache (web-basics/lab/check-labs.sh, section 10: the event-loop scenarios, and today.html running js/menu.js).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-10', course: 'web-basics', notes: 'notes.md',
  title: 'Asynchronous JavaScript', week: 10, difficulty: 'Beginner', minutes: 15,

  // ---------- written lesson ----------
  objective: 'Explain why the browser never waits for slow work, predict the order in which **callbacks, promises and timers** run, load data with **`fetch`, `async` and `await`**, handle errors properly, and wait for several **promises** at once.',
  question: "`console.log('Shop open'); setTimeout(() => console.log('Timer'), 0); Promise.resolve().then(() => console.log('Promise')); console.log('Next customer');` In which order are the four lines printed?",
  explanation: `JavaScript in a page runs on **one thread**: while your code runs, the page cannot scroll, click or paint. If it waited two seconds for a server, the page would freeze for two seconds. So slow work (timers, network requests, reading files) is **asynchronous**: you hand it to the browser together with a function to call later, and your code carries on with the next line.

The oldest way to say "call this later" is a **callback**: \`setTimeout(fn, 1000)\`, \`button.addEventListener('click', fn)\`. Callbacks inside callbacks inside callbacks quickly become hard to read and harder to handle errors in. A **promise** is a cleaner answer: an object standing for a result that is not there yet. It starts **pending** and ends either **fulfilled** with a value or **rejected** with an error. \`.then(fn)\` runs on success, \`.catch(fn)\` on failure and \`.finally(fn)\` either way, and each returns a new promise, so steps can be chained.

**\`async\` and \`await\`** let you write the same thing as ordinary top-to-bottom code. \`await promise\` pauses **only the async function it is in** until the promise settles, then gives you the value, or throws the error so that \`try … catch\` can handle it. An async function always returns a promise.

The **event loop** decides what runs next. First the whole script runs to its end. Then every **microtask** (promise callbacks and the code after an \`await\`), and only then the next **task**, such as a timer. That is why a \`setTimeout\` of 0 ms still runs **after** a promise that was already resolved.

\`fetch(url)\` asks a server for something and returns a promise of a **Response**. It is rejected only when no answer comes back at all (no network, wrong address). A **404 or 500 is still an answer**, so check \`response.ok\` (true for 200 to 299) yourself. Reading the body is a second wait: \`await response.json()\`. To wait for several promises, \`Promise.all\` gives every result or the first failure, \`Promise.allSettled\` every outcome, \`Promise.any\` the first success and \`Promise.race\` whatever settles first.`,
  terms: [
    { term: 'Asynchronous', def: 'Started now, finished later. Your code continues meanwhile and is told when the result is ready.' },
    { term: 'Callback', def: 'A function you hand to someone else to call later: `setTimeout(fn, 100)`, `addEventListener(\'click\', fn)`.' },
    { term: 'Promise', def: 'An object for a future result. States: pending, then fulfilled (a value) or rejected (an error). `.then`, `.catch`, `.finally`.' },
    { term: 'async / await', def: '`async` makes a function return a promise. `await` inside it pauses that function until a promise settles; a rejection becomes a thrown error.' },
    { term: 'Event loop', def: 'Runs the script, then all microtasks (promise callbacks, code after await), then one task (a timer, an event), and repeats.' },
    { term: 'fetch / Response', def: '`fetch(url)` returns a promise of a Response with `status`, `ok` and body methods such as `json()` and `text()`.' },
    { term: 'Status code', def: '200–299 success (`ok` is true), 400–499 the request was wrong (404 not found), 500–599 the server failed.' },
  ],
  diagrams: [{
    title: 'One script, two queues (observed in the lab)',
    steps: [
      { label: 'the script', sub: "prints 'Shop open', 'Next customer'" },
      { label: 'microtasks', sub: "the .then callback: 'Promise: card paid'" },
      { label: 'tasks', sub: "the 0 ms timer: 'Timer: rye'", kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open today\'s menu. Each row says what to do and what the browser does.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/today.html`.', expected: '"Loading…" for a moment, then "3 loaves today": Rye, Sourdough, Croissant. Spelt is in the file but marked unavailable.' },
    { actor: 'You', screen: 'DevTools · Network', action: 'Press F12, open the Network tab and reload.', expected: 'A request for `menu.json` with status 200, made by `menu.js` after the page had already appeared.' },
    { actor: 'You', screen: 'DevTools · Console', action: "Type `await loadMenu('data/cakes.json')`.", expected: '`\'Menu unavailable (HTTP 404)\'`. The Network tab shows the 404: fetch fulfilled, `response.ok` was false, the code threw, catch answered.' },
    { actor: 'You', screen: 'DevTools · Console', action: "Type `await loadMenu('http://127.0.0.1:9/menu.json')`.", expected: '`\'Menu unavailable (Failed to fetch)\'`: nobody answered, so this time fetch itself was rejected.' },
    { actor: 'You', screen: 'DevTools · Console', action: "Paste the four lines from the question above and press Enter.", expected: 'Shop open, Next customer, Promise, Timer: the same order the lab recorded for its own version of these lines.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `await Promise.allSettled(ovens())`, then `await Promise.any(ovens())`.', expected: 'After about 300 ms, three outcomes (spelt rejected). After about 200 ms, `\'croissant\'`: the first oven that succeeded.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'JavaScript · lab/site/js/menu.js', text: `async function loadMenu(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
        const loaves = await response.json();
        return loaves.filter(l => l.available).map(l => l.name);
    } catch (err) {
        return \`Menu unavailable (\${err.message})\`;
    }
}` },
      { label: 'JavaScript · the same request with .then, and making your own promise', text: `fetch('data/menu.json')
    .then(response => response.json())
    .then(loaves => console.log(loaves.length))
    .catch(err => console.log(err.message))
    .finally(() => console.log('done'));

function bake(name, ms, ok = true) {
    return new Promise((resolve, reject) => {
        setTimeout(() => (ok ? resolve(name) : reject(new Error(\`\${name}: oven too cold\`))), ms);
    });
}` },
      { label: 'JavaScript · sending data instead of reading it', text: `const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loaf: 'rye', qty: 2 }),
});` },
    ],
    tables: [
      { caption: 'loadMenu with three addresses (observed in the lab)', head: ['Address', 'fetch', 'Result'], rows: [['`data/menu.json`', 'fulfilled, status 200', "`['Rye', 'Sourdough', 'Croissant']`"], ['`data/cakes.json`', 'fulfilled, status 404', '`Menu unavailable (HTTP 404)`'], ['`http://127.0.0.1:9/menu.json`', 'rejected: TypeError', '`Menu unavailable (Failed to fetch)`']] },
      { caption: 'Three ovens: rye 300 ms, spelt fails at 100 ms, croissant 200 ms (observed in the lab)', head: ['Combinator', 'Settles at', 'Outcome'], rows: [['`Promise.all`', '100 ms', 'rejected: spelt: oven too cold'], ['`Promise.allSettled`', '300 ms', 'fulfilled: three outcomes, spelt rejected'], ['`Promise.any`', '200 ms', "fulfilled: `'croissant'`"], ['`Promise.race`', '100 ms', 'rejected: spelt: oven too cold']] },
      { caption: 'What goes where in the event loop', head: ['Code', 'Runs'], rows: [['`console.log(…)`, ordinary statements', 'now, in order'], ['`.then(fn)`, `.catch(fn)`, code after `await`', 'as a microtask: right after the current code'], ['`setTimeout(fn, 0)`, events, `setInterval`', 'as a task: after all microtasks']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS],
    start: { head: ['In the lab', 'What it holds'], rows: [['`data/menu.json`', 'Rye 3.5, Spelt 4 (unavailable), Sourdough 4.5, Croissant 1.5'], ['`js/menu.js` · `loadMenu(url)`', 'fetch, `response.ok`, `response.json()`, try … catch'], ['`js/menu.js` · `ovens()`', "`bake('rye', 300)`, `bake('spelt', 100, false)`, `bake('croissant', 200)`"]] },
    steps: [
      { actor: 'You', do: 'Before you open the page, decide what `loadMenu` returns for each of the three addresses in the first table under "Under the hood".', predict: 'Is the fetch promise for `data/cakes.json` rejected?' },
      { actor: 'You', do: 'Open `today.html`, then call `await loadMenu(…)` in the Console for each address, with the Network tab open.' },
      { actor: 'You', do: 'Write down the printed order for the three event-loop scenarios (a 0 ms timer; a timer and a promise; `bake()` with an `await`) from the expected table, then paste each into the Console.', predict: 'Does a 0 ms timer run before an already resolved promise?' },
      { actor: 'You', do: 'Predict when and how each of the four combinators settles over `ovens()`, then try them with `await Promise.all(ovens())` and so on.' },
    ],
    expected: [
      { head: ['Check', 'Result'], rows: [['today.html', '3 loaves today: Rye, Sourdough, Croissant'], ["`loadMenu('data/cakes.json')`", '`Menu unavailable (HTTP 404)`'], ["log 'Order placed'; 0 ms timer logs 'Bread ready'; log 'Next customer'", 'Order placed, Next customer, Bread ready'], ["log 'Shop open'; 0 ms timer; resolved `.then`; log 'Next customer'", 'Shop open, Next customer, Promise: card paid, Timer: rye'], ["`bake()` with `await null`, then `console.log('Serving')`", 'Oven on, Serving, Loaf out'], ['`Promise.all(ovens())`', 'rejected after 100 ms: spelt: oven too cold'], ['`Promise.any(ovens())`', "`'croissant'` after 200 ms"]] },
    ],
    explain: 'The 404 request got an answer, so fetch fulfilled; `loadMenu` noticed `response.ok` was false and threw its own error. The timer prints last because the event loop empties the microtask queue (the `.then` callback) before it takes the next task. In `bake()`, `await` pauses only `bake`, so "Serving" prints before "Loaf out". `Promise.all` gives up at the first failure; `any` skips failures and takes the first success.',
  },
  checks: [
    { predict: true, q: "`setTimeout(() => log('Timer'), 0)` and then `Promise.resolve().then(() => log('Promise'))`. Which prints first?", options: ['Timer: it was scheduled first', 'Promise: microtasks run before the next task', 'It changes from run to run'], answer: 1, why: 'After the script, the event loop runs every microtask before any timer. The lab printed "Promise: card paid" before "Timer: rye".' },
    { q: '`fetch` asks for a file that does not exist and the server answers 404. What happens to the promise?', options: ['It is rejected', 'It is fulfilled with a Response whose ok is false', 'It stays pending'], answer: 1, why: 'fetch rejects only when no answer comes back. Check `response.ok` yourself.' },
    { q: 'Why does loading JSON with fetch need two awaits?', options: ['One for the headers (the Response), one for the body (`response.json()`)', 'The first one often fails', 'JSON is always loaded twice'], answer: 0, why: 'The Response arrives when the headers do; the body is read separately, and `json()` returns a promise too.' },
  ],
  misconception: {
    myth: '`await` makes the whole page wait, so the code after the async call runs only when the data is there.',
    truth: '`await` pauses only the async function it is written in. The code that called it carries on at once, which is why `bake(); console.log(\'Serving\')` prints "Serving" before "Loaf out". If code needs the result, it must be inside the async function after the `await`, or in a `.then`.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/js/menu.js',
  objectives: [
    'Explain why slow work is asynchronous in the browser.',
    'Predict the order of logs, timers, promises and awaits.',
    'Load JSON with fetch and await, and handle a 404 and a network failure.',
    'Choose between Promise.all, allSettled, any and race.',
  ],
  segments: [
    {
      id: 'one-thread', title: 'Why asynchronous?', setup: { kind: 'eventloop' },
      say: [
        'JavaScript in a page has one thread. While your code runs, the page cannot scroll, click or paint.',
        'So the browser never waits for slow things like timers or servers. It takes the job, and your code carries on with the next line.',
      ],
      beginner: ['It is like ordering at a bakery counter. You get a number, step aside, and the next customer is served while your bread is wrapped.'],
      outcome: 'Slow work is handed to the browser; your code keeps going.',
    },
    {
      id: 'timer', title: 'A timer of 0 ms', setup: { kind: 'eventloop' },
      say: ['First, a timer with no delay at all.'],
      run: { op: 'run', args: [0] },
      after: ['Even 0 milliseconds means: later, after the script. A timer can never interrupt code that is running.'],
      outcome: 'Order placed, Next customer, Bread ready.',
    },
    {
      id: 'microtasks', title: 'Promises go first', setup: { kind: 'eventloop' },
      say: ['Now a timer and a promise in the same script.'],
      run: { op: 'run', args: [1] },
      after: ['Promise callbacks are microtasks, and the event loop empties that queue before it takes the next timer.'],
      outcome: 'Shop open, Next customer, Promise: card paid, Timer: rye.',
    },
    {
      id: 'await', title: 'await pauses one function', setup: { kind: 'eventloop' },
      say: ['What does await really pause?'],
      run: { op: 'run', args: [2] },
      after: ['Only bake waited. The line after the call ran straight away. Code that needs the result belongs after the await, inside the async function.'],
      outcome: 'Oven on, Serving, Loaf out.',
    },
    {
      id: 'fetch-ok', title: 'fetch and two awaits', setup: { kind: 'fetch' },
      say: ['Crumb\'s menu page loads its loaves from a JSON file on the server with fetch.'],
      run: { op: 'load', args: [0] },
      after: ['Two awaits: one for the response, one for the body.'],
      code: { fn: 'async function loadMenu(url) {' },
      outcome: "loadMenu('data/menu.json') → Rye, Sourdough, Croissant.",
    },
    {
      id: 'fetch-404', title: 'A 404 is still an answer', setup: { kind: 'fetch' },
      say: ['Now a file that does not exist.'],
      run: { op: 'load', args: [1] },
      after: ['If the code forgot to check response.ok, it would try to read the 404 page as a menu.'],
      beginner: ['A status code is the server\'s short answer. 200 means here you are, 404 means I have nothing at that address.'],
      code: { fn: 'async function loadMenu(url) {' },
      outcome: 'fetch fulfils with 404; the code throws; catch answers.',
    },
    {
      id: 'fetch-down', title: 'Nobody answers', setup: { kind: 'fetch' },
      say: ['And an address where no server is listening.'],
      run: { op: 'load', args: [2] },
      after: ['Only now was the fetch promise itself rejected. try and catch handle both kinds of failure in one place.'],
      code: { fn: 'async function loadMenu(url) {' },
      outcome: 'No answer: fetch rejects with TypeError: Failed to fetch.',
    },
    {
      id: 'all', title: 'Waiting for every oven', setup: { kind: 'combine' },
      say: ['Crumb starts three ovens at once. Rye takes 300 milliseconds, croissant 200, and the spelt oven fails at 100. Promise dot all first.'],
      run: { op: 'wait', args: [0] },
      after: ['all needs every result, so one failure is enough to reject it.'],
      code: { fn: 'function bake(name, ms, ok = true) {' },
      outcome: 'Promise.all: rejected at 100 ms.',
    },
    {
      id: 'any', title: 'The first success', setup: { kind: 'combine' },
      say: ['And Promise dot any.'],
      run: { op: 'wait', args: [2] },
      after: ['allSettled would wait for all three and report each outcome. race takes whatever settles first, success or failure.'],
      outcome: "Promise.any: 'croissant' at 200 ms.",
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'eventloop' },
      say: [
        "Let's sum up.",
        'Slow work is asynchronous. The script runs to the end, then microtasks like promises, then timers.',
        'await pauses only its own async function, and try and catch handle the errors.',
        'fetch fails only when nobody answers, so check response.ok, and read the body with a second await. Well done.',
      ],
      outcome: 'Script → microtasks → tasks; await; check response.ok.',
    },
  ],
  quiz: [
    { q: 'Why is a server request asynchronous in the browser?', options: ['Servers are always slow', 'Waiting synchronously would freeze the page', 'JSON cannot be read synchronously', 'It is a rule of HTTP'], answer: 1, why: 'One thread: while it waits, nothing else on the page could happen.' },
    { q: 'What are the three states of a promise?', options: ['start, run, stop', 'pending, fulfilled, rejected', 'open, closed, error', 'waiting, done, failed'], answer: 1, why: '.then handles fulfilled, .catch handles rejected, .finally runs after either.' },
    { q: 'What does a function marked async always return?', options: ['undefined', 'A promise', 'The value it returns, directly', 'A Response'], answer: 1, why: 'The returned value becomes the promise\'s value; a thrown error rejects it.' },
    { q: 'Rye 300 ms, spelt fails at 100 ms, croissant 200 ms. What does Promise.race give?', options: ["'croissant'", "'rye'", 'rejected: spelt: oven too cold', 'all three results'], answer: 2, why: 'race takes whatever settles first, and the spelt failure comes first. The lab rejected after 100 ms.' },
    { q: 'Which check catches a 404 from fetch?', options: ['try … catch alone', 'if (!response.ok)', 'response.json()', 'fetch rejects by itself'], answer: 1, why: 'A 404 still fulfils the fetch promise. Throw when response.ok is false, and catch will handle it.' },
  ],
  predict: {
    setup: { kind: 'eventloop' },
    run: { op: 'run', args: [1] },
    pauseAtLine: 5,
    question: 'The script has finished. A .then callback is in the microtask queue and a 0 ms timer in the task queue. Which runs next?',
    options: ["The .then callback: 'Promise: card paid'", "The timer: 'Timer: rye'", 'Both at the same time'],
    answer: 0,
    why: 'The event loop empties the microtask queue before it takes the next task. The lab printed the promise line before the timer line.',
  },
  playground: {
    kinds: [
      { label: 'the event loop', setup: { kind: 'eventloop' } },
      { label: 'fetch', setup: { kind: 'fetch' } },
      { label: 'several promises', setup: { kind: 'combine' } },
    ],
  },
};
