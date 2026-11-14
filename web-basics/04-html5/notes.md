# HTML5 Advanced Features: one-page cheat sheet

## Definitions
- **Semantic elements:** `<header>`, `<nav>`, `<main>` (once), `<section>`, `<article>`, `<aside>`, `<footer>`, `<figure>`/`<figcaption>`, `<time>`.
- **API:** ready-made browser commands JavaScript can call (`localStorage`, `navigator.geolocation`, drag and drop, canvas).
- **Event:** something that happens (click, dragstart, drop) that a handler reacts to. `ev.preventDefault()` cancels the browser's default.
- **localStorage:** key/value text per site, until deleted. **sessionStorage:** the same, until the tab closes.

## Key rules
- `<audio controls>` / `<video controls width height poster>` with one or more `<source>`; the first supported format plays. `<track kind="subtitles">`.
- `autoplay` is allowed only with `muted`. YouTube is embedded with an `<iframe>`.
- `<canvas>`: (0, 0) is top left, y grows **down**; `getContext('2d')`, `fillRect`, `arc`, `fillText`, then `fill()` / `stroke()`.
- Drag and drop: `draggable="true"` · **dragstart** `setData('text', id)` · **dragover** `preventDefault()` (or the drop is refused) · **drop** `getData` + `appendChild` (moves, not copies).
- Storage: `setItem(k, v)`, `getItem(k)` (missing → `null`), `removeItem(k)`, `clear()`. Values are **text**: `"1" + 1 = "11"`; use `Number()`. Lists: `JSON.stringify` / `JSON.parse`.
- Storage belongs to one site on one device, about 5 MB. Never store passwords or card numbers.
- Geolocation: `getCurrentPosition(success, error)`, needs permission and HTTPS or localhost; always handle the error.

## Common mistakes
1. An empty dragover handler (drop never fires).
2. Doing maths on `getItem` without `Number()`.
3. Confusing `<head>` (metadata), `<header>` (visible container) and `<h1>` (heading).
4. A `<script>` at the top of the page, before the elements it looks for.

## 3 practice questions
1. Which handler must call `preventDefault()` for a drop to work?
2. After `setItem('visits', 1)`, what is `getItem('visits') + 1`, and how do you get 2?
3. You want the chosen language remembered next week. Which storage?

<details><summary>Answers</summary>

1. `dragover`.
2. `"11"`; `Number(getItem('visits')) + 1` gives 2.
3. `localStorage`.
</details>
