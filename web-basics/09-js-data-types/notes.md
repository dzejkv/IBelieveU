# Advanced JavaScript data types: one-page cheat sheet

## Definitions
- **Primitive:** string, number, boolean, undefined, null, bigint, symbol. Copied by value; can't be changed, only replaced.
- **Object (reference type):** objects, arrays, functions, Date, Map, Set. Lives once; a variable holds a **reference** to it.
- **Object:** `const loaf = { name: 'Rye', price: 3.5 }` · `loaf.name` · `loaf['gluten free']` · `loaf[key]`.
- **Array:** ordered, from index 0: `const tray = ['rye', 'spelt']`, `tray.length`, `tray[0]`.
- **Set:** unique values: `new Set(list)`, `add`, `has`, `delete`, `size`.
- **Map:** key → value, any key type, insertion order: `new Map()`, `set`, `get`, `has`, `delete`, `size`.

## Key rules
- `b = a` with a primitive: two independent values. `copy = order` with an object: one object, two references; `copy.qty = 5` changes `order.qty`.
- Real (shallow) copies: `{ ...order }`, `[...tray]`, `structuredClone(order)` for a deep copy.
- `===` on objects compares identity: `{} === {}` is false; `order === copy` is true only for the same object.
- `const` stops reassignment, not changes: `const order = {…}; order.qty = 5` works. `Object.freeze` stops changes.
- Object: add `o.x = 1`, remove `delete o.x`, list `Object.keys / values / entries`, loop `for (const k in o)`. Display with `JSON.stringify(o)`; back with `JSON.parse`.
- Array: `push`/`pop` (end), `unshift`/`shift` (front), `includes`, `indexOf`, `slice`, `splice`, `join`, `map`, `filter`, `forEach`, `find`. `push` returns the new length, `pop` the removed value. `Array.isArray(x)` (since `typeof []` is `'object'`).
- Set: `new Set(['rye', 'spelt', 'rye']).size` → 2. Remove duplicates: `[...new Set(arr)]`. Loop: `for (const v of set)`.
- Map: count with `count.set(k, (count.get(k) ?? 0) + 1)`. Loop: `for (const [k, v] of map)`.
- Math: `round` (halves up: 2.5 → 3, −2.5 → −2), `floor`, `ceil`, `max`, `min`, `abs`, `sqrt`, `PI`, `random()` (0 ≤ x < 1): dice `Math.floor(Math.random() * 6) + 1`.
- Date: `new Date()` now · `new Date(2026, 11, 5)` = 5 December (months from 0) · `getFullYear`, `getMonth` (0–11), `getDate` (1–31), `getDay` (0 = Sunday) · subtracting dates gives milliseconds.

## Common mistakes
1. Copying an object with `=` and changing "the copy".
2. Comparing objects or arrays with `===` and expecting their contents to be compared.
3. Months: `new Date(2026, 12, 5)` is January 2027.
4. Thinking a spread copy is deep: objects inside it are still shared.

## 3 practice questions
1. `const a = [1, 2]; const b = a; b.push(3);` What is `a`?
2. How do you get the unique values of `['rye', 'spelt', 'rye']` as an array?
3. What do `new Date(2026, 0, 1).getMonth()` and `Math.round(4.5)` give?

<details><summary>Answers</summary>

1. `[1, 2, 3]`: `a` and `b` are the same array.
2. `[...new Set(['rye', 'spelt', 'rye'])]` → `['rye', 'spelt']`.
3. `0` (January) and `5`.
</details>
