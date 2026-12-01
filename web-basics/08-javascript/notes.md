# JavaScript fundamentals: one-page cheat sheet

## Definitions
- **Where it goes:** `<script src="js/app.js"></script>` at the end of `<body>`, or in `<head>` with `defer`. Inline `onclick="…"` works but mixes behaviour into HTML.
- **Output:** `console.log(x)` (DevTools Console), `el.textContent = '…'` (the page). Avoid `document.write` and `alert` for real pages.
- **Variables:** `const` (never reassigned), `let` (changes). Avoid `var`. Case-sensitive, camelCase, cannot start with a digit.
- **Types:** primitives string, number, boolean, undefined, null, bigint, symbol; everything else is an object. `typeof x`.
- **Falsy:** `0`, `''`, `null`, `undefined`, `NaN`, `false`. Everything else is truthy.
- **Function:** `function name(a, b = 1) { return a + b; }` · arrow `const name = (a, b) => a + b;`.

## Key rules
- `+` with a string joins text: `'2' + 1` → `'21'`. `* - /` convert to numbers: `'2' * 3` → `6`. Convert form values with `Number(…)`.
- `0.1 + 0.2` → `0.30000000000000004`; show money with `total.toFixed(2)`.
- Use `===` / `!==` (no conversion). `2 == '2'` true, `2 === '2'` false.
- `a || b`: first truthy (`0 || 5` → 5). `a ?? b`: only replaces null/undefined (`0 ?? 5` → 0). `x ??= 5` assigns only if x is null/undefined.
- `typeof null` → `'object'` (an old quirk).
- if / else if / else: the first true branch runs; `return` ends the function. `switch (x) { case 1: …; break; default: … }`.
- Loops: `for (let i = 0; i < n; i++)`, `for (const v of array)`, `for (const k in object)`, `while`, `do … while` (runs at least once). `continue` skips a round, `break` ends the loop.
- Events: `el.addEventListener('click', () => { … })`. Others: input, change, submit (`ev.preventDefault()`), keydown, DOMContentLoaded.
- Errors: `throw new RangeError('…')`; `try { … } catch (err) { err.name, err.message } finally { … }`. Names: ReferenceError, TypeError, SyntaxError, RangeError.
- Crumb: `basketTotal(BASKET)` = 3.5 × 2 + 1.5 × 3 = 11.5 (Spelt qty 0 skipped); `deliveryFee`: 8 → 4, 11.5 → 2, 25 → 0.

## Common mistakes
1. `input.value + 1` joins text. Use `Number(input.value) + 1`.
2. `=` (assign) in a condition instead of `===` (compare).
3. A script in `<head>` without `defer`: `getElementById` returns null because the element does not exist yet.
4. Reassigning a `const` (TypeError) or a typo in a name (ReferenceError).

## 3 practice questions
1. What do `'5' - 2`, `'5' + 2` and `5 === '5'` give?
2. `let n = 0; n = n || 10; let m = 0; m = m ?? 10;` What are `n` and `m`?
3. In `basketTotal`, what would happen if `continue` were `break`?

<details><summary>Answers</summary>

1. `3`, `'52'`, `false`.
2. `n` is 10 (0 is falsy), `m` is 0 (0 is not null or undefined).
3. The loop would stop at Spelt, so Croissant is never added: the total would be 7.
</details>
