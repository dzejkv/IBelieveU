# CSS and Sass: one-page cheat sheet

## Definitions
- **Rule:** `selector { property: value; }`. Comments `/* … */`.
- **Ways to add CSS:** external file `<link rel="stylesheet" href="css/style.css">` (use this), `<style>` in the head, inline `style="…"`.
- **Selectors:** `p` · `.class` · `#id` · `p.note` · `h1, h2` (group) · `nav a` (descendant) · `a:hover`, `:focus`, `:visited` · `*` · `[type="email"]`.
- **Specificity** (ids-classes-elements): `#today` 1-0-0 · `.menu .special` 0-2-0 · `h2.special` 0-1-1 · `.special` 0-1-0 · `h2` 0-0-1. Inline style beats all; `!important` beats even that.
- **Box model:** content → padding → border → margin.
- **Sass (SCSS):** variables `$crust`, nesting with `&`, partials `_name.scss` + `@use`, `@mixin` / `@include`, `@extend`, functions. Compiled to CSS.

## Key rules
- Cascade: specificity first, then **order** (later wins) only between equals. Your CSS beats the browser default.
- Inherited: `color`, `font-*`, `line-height`, `text-align`. Not inherited: `margin`, `padding`, `border`, `width`, `background`.
- `width: 300px; padding: 20px; border: 5px` → **350px** on screen (content-box), **300px** with `box-sizing: border-box`.
- Shorthand clockwise: `margin: top right bottom left`; `margin: 0 auto` centres a block that has a width.
- `display`: `block`, `inline` (ignores width/height), `inline-block`, `none` (takes no space), `flex`. `visibility: hidden` keeps the space.
- Flexbox: `display: flex` on the **parent**; `justify-content` (flex-start, center, flex-end, space-between, space-around, space-evenly), `align-items`, `gap`, `flex-wrap`, `flex: 1`.
- `position`: static, relative, absolute (to the nearest positioned ancestor), fixed (to the window), sticky.
- Responsive: viewport meta + `@media (min-width: 768px) { … }`; write the phone layout first.
- Units: `px`, `%`, `rem` (root font, 16px), `em`, `vw`/`vh`; `0` needs no unit. Colours: name, `#rrggbb`, `rgb()`, `rgba()`, `hsl()`.
- `url()` in CSS is relative to the **CSS file**. Link the compiled `.css`, never the `.scss`.

## Common mistakes
1. A missing `;` or `}` silently kills the rules after it.
2. Expecting the last rule to beat a more specific one.
3. `display: flex` on the children instead of the parent.
4. Forgetting padding and border when calculating a width.
5. Editing the generated CSS by hand when using Sass.

## 3 practice questions
1. `.menu .special` and `h2.special` both match. Which wins?
2. How wide is `.box { width: 300px; padding: 20px; border: 5px solid; }` with the default box-sizing?
3. Three 120px items, 600px row, `space-around`: where does each start?

<details><summary>Answers</summary>

1. `.menu .special` (0-2-0 beats 0-1-1).
2. 350px.
3. 40, 240, 440.
</details>
