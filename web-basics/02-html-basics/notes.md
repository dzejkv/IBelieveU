# HTML Basics: one-page cheat sheet

## Definitions
- **HTML:** the markup language for the **structure** of a page. CSS = looks, JavaScript = behaviour.
- **Tag** `<p>` · **element** `<p>Hi</p>` · **attribute** `href="menu.html"` (in the opening tag, value in quotes).
- **Void element:** no content, no end tag: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`.
- **DOM:** the tree the browser builds from your HTML (DevTools → Elements shows it after repairs).
- **Block** (`p`, `h1`–`h6`, `ul`, `ol`, `li`, `table`, `div`): new line, full width. **Inline** (`a`, `strong`, `em`, `span`, `img`): stays in the line.
- **Relative path:** from the current page's folder (`images/x.png`, `../menu.html`). **Root path:** `/images/x.png`. **Absolute URL:** `https://…`.

## Key rules
- Skeleton: `<!DOCTYPE html>`, `<html lang="en">`, `<head>` (`<meta charset="UTF-8">`, viewport, `<title>`), `<body>`.
- Close elements in the reverse order you opened them. The browser silently repairs mistakes: `<p>Fresh <strong>bread</p></strong>` → `<p>Fresh <strong>bread</strong></p>`.
- A block start tag closes an open `<p>`: `<p>Rye<p>Spelt` → two paragraphs.
- One `<h1>` per page; don't skip heading levels; choose elements for meaning, not size.
- The browser collapses spaces and line breaks in your code. Use `<p>`, `<br>` or `<pre>`.
- Every `<img>` needs `alt` (`alt=""` for decoration) and ideally `width`/`height`.
- Other sites need `https://` in `href`. Inside `pages/`, reach the root with `../`.
- `<ul>` order irrelevant, `<ol>` numbered (`type`, `start`), `<dl>` term + description. Only `<li>` directly inside `<ul>`/`<ol>`.
- Tables are for data: `<caption>`, `<thead>`, `<tbody>`, `<th>`, `<td>`, `colspan`, `rowspan`.
- Entities: `&lt;` `&gt;` `&amp;` `&copy;` `&nbsp;`.

## Common mistakes
1. Overlapping end tags (`<b><i>…</b></i>`).
2. `href="www.site.com"` without `https://`, which becomes a local path.
3. `images/x.png` written in a page inside a subfolder (needs `../`).
4. Capital letters or spaces in file names.
5. Using headings or `<br>` for size and spacing instead of CSS.

## 3 practice questions
1. What does the browser keep for `<ul><li>Rye</li><li>Spelt</li></ul><img src="loaf.svg" alt="A loaf">`?
2. In `pages/visit.html`, which address does `menu.html` request, and what is the status?
3. Give two reasons an image needs `alt`.

<details><summary>Answers</summary>

1. Exactly the same: it is valid, and `<img>` has no end tag.
2. `/pages/menu.html`, 404. Use `../menu.html`.
3. Screen readers read it; it shows when the image fails to load (and search engines read it).
</details>
