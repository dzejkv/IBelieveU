# Asynchronous JavaScript: one-page cheat sheet

## Definitions
- **Asynchronous:** started now, finished later; the page keeps working meanwhile (one thread, so waiting would freeze it).
- **Callback:** a function handed over to be called later: `setTimeout(fn, ms)`, `addEventListener('click', fn)`. Nested callbacks get hard to read ("callback hell").
- **Promise:** a future result. **pending** → **fulfilled** (value) or **rejected** (error). `.then(fn)` success · `.catch(fn)` failure · `.finally(fn)` either way; each returns a new promise.
- **async / await:** `async function f()` always returns a promise. `await p` pauses only `f` until `p` settles; a rejection is thrown, so use `try … catch … finally`.
- **Event loop:** script → **all microtasks** (`.then` callbacks, code after `await`) → **one task** (timer, event) → repeat.
- **fetch:** `fetch(url, options)` → promise of a **Response** (`status`, `ok`, `json()`, `text()`).

## Key rules
- `setTimeout(fn, 0)` runs after the script **and** after already-resolved promises: Shop open, Next customer, Promise: card paid, Timer: rye.
- `async function bake() { log('Oven on'); await null; log('Loaf out'); } bake(); log('Serving');` → Oven on, Serving, Loaf out.
- fetch is **rejected only when no answer comes back** (`TypeError: Failed to fetch`). A 404/500 fulfils: check `if (!response.ok) throw new Error(\`HTTP ${response.status}\`)`.
- Two awaits for JSON: `const response = await fetch(url); const data = await response.json();`.
- Status codes: 200–299 ok · 400–499 your request (404 not found) · 500–599 the server.
- Send data: `fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })`.
- Make a promise: `new Promise((resolve, reject) => { … resolve(value) … reject(new Error('…')) })`.
- Several at once (rye 300 ms, spelt fails at 100 ms, croissant 200 ms): `Promise.all` → rejected at 100 · `allSettled` → three outcomes at 300 · `any` → 'croissant' at 200 · `race` → rejected at 100.
- `fetch` cannot read files from a page opened as `file://`: serve the folder (the lab, or VS Code's Live Server).

## Common mistakes
1. Forgetting `await`: `const data = response.json()` is a pending promise, not the data.
2. Not checking `response.ok`, then reading an error page as data.
3. Using the result after the async call instead of inside the async function (it is not there yet).
4. `await` in a normal function (a SyntaxError); it needs `async` (or a module's top level).

## 3 practice questions
1. What is printed: `log(1); setTimeout(() => log(2)); Promise.resolve().then(() => log(3)); log(4);`?
2. `fetch('missing.json')` gets a 404. Does `catch` run without any extra code?
3. Which combinator do you use to show every oven's outcome, failures included?

<details><summary>Answers</summary>

1. 1, 4, 3, 2.
2. No. fetch fulfils with `ok: false`; throw when `!response.ok` so that `catch` runs.
3. `Promise.allSettled`.
</details>
