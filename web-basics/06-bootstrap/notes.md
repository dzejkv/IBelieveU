# Bootstrap: one-page cheat sheet

## Definitions
- **CSS framework:** ready-made, tested CSS (plus some JS) you style with by adding classes.
- **Bootstrap 5:** grid + components + utility classes, built on flexbox and media queries.
- **CDN:** `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css` (and `bootstrap.bundle.min.js` at the end of `<body>`). Always the full version.
- **Container:** `.container` (max-width per breakpoint), `.container-fluid` (always full width), `.container-md` (fluid below md).
- **Breakpoints:** sm 576 · md 768 · lg 992 · xl 1200 · xxl 1400 (pixels, **and wider**). Container max-widths: 540 · 720 · 960 · 1140 · 1320.

## Key rules
- Grid: `.container` > `.row` > `.col-*`; 12 columns per row; more than 12 wraps; `.col` alone shares space equally; only columns directly inside a row.
- `col-12 col-md-6 col-lg-4`: read small → large. 375px: 1 per line · 800px: 2 × 360 · 1000px: 3 × 320 · 1300px: 3 × 380.
- Gutters: `g-0` … `g-5` on the row.
- Spacing: **m**/**p** + side (**t b s e x y**, none = all) + size (**0 .25 .5 1 1.5 3 rem**, `auto`). `mt-3` = 16px top; `px-4` = 24px left and right; `mx-auto` centres. Other sides keep their values (a `<p>` keeps margin-bottom 16px).
- Colours by meaning: primary, secondary, success, danger, warning, info, light, dark (`text-`, `bg-`, `text-bg-`, `btn-`, `border-`).
- Text/display: `text-center`, `fw-bold`, `fst-italic`, `text-uppercase`, `fs-1…6`, `display-1…6`, `lead`, `d-none d-md-block`, `d-flex`, `justify-content-between`, `w-50`, `img-fluid`.
- Components: `btn btn-primary`, `btn-outline-*`, `btn-lg/sm`; `card` > `card-body` > `card-title`/`card-text`; `table table-striped`; `navbar navbar-expand-lg` + `navbar-toggler` + `collapse`; `form-control`, `form-select`, `form-check`; `modal`, `alert`, `badge`, `progress`.
- JavaScript is needed only by collapse, dropdowns, modals and closable alerts.
- Your own CSS goes **after** Bootstrap; don't edit Bootstrap's file.

## Common mistakes
1. Bootstrap 3/4 names: `col-xs-*`, `ml-auto`, `pl-3`, `text-left`, `data-toggle` (now `col-*`, `ms-auto`, `ps-3`, `text-start`, `data-bs-toggle`).
2. `border-primary` without `border` (no border to colour).
3. Columns outside a `.row`, or a row outside a container.
4. Forgetting the viewport meta tag.

## 3 practice questions
1. At 800px, how many `col-12 col-md-6 col-lg-4` cards fit per line, and how wide is each?
2. What do `my-2` and `ps-3` do?
3. Name two components that need the JavaScript bundle.

<details><summary>Answers</summary>

1. 2 per line, 360px each (720px container × 6 ÷ 12).
2. Margin top and bottom of 0.5rem (8px); padding at the start (left) of 1rem (16px).
3. Any two of: the collapsing navbar, dropdowns, modals, closable alerts.
</details>
