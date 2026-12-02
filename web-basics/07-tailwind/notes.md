# Tailwind CSS: one-page cheat sheet

## Definitions
- **Utility-first framework:** each class sets (about) one property; you combine classes in the HTML instead of writing CSS or using ready-made components.
- **Browser build (learning, prototypes):** `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.3"></script>`. Always a full version.
- **Real project:** `npm install tailwindcss @tailwindcss/cli`, an input file with `@import "tailwindcss";`, then `npx @tailwindcss/cli -i ./src/input.css -o ./src/output.css --watch` and link `output.css`.
- **Preflight:** Tailwind's reset: no default margins, plain headings, no list bullets, `box-sizing: border-box`.
- **Theme:** the named values (colours, `text-lg`, `rounded-lg`, breakpoints). Extend it in CSS with `@theme { --color-crust: #c8843f; }`. Tailwind 3 tutorials use `tailwind.config.js` and `@tailwind base;` instead.

## Key rules
- Scale: number × 0.25rem = number × 4px. `p-4` 16px · `mt-8` 32px · `px-6` 24px left and right · `w-64` 256px · `gap-4` 16px.
- Sides: `t r b l`, `x` (left + right), `y` (top + bottom), none = all four. `mx-auto` centres a block with a width.
- Text: `text-sm` 14px · `text-base` 16 · `text-lg` 18 (line-height 28) · `text-xl` 20 · `text-2xl` 24 … `font-bold`, `italic`, `uppercase`, `tracking-wide`, `text-center`.
- Colour: `bg-amber-600`, `text-white`, `border-gray-300`, shades 50–950, opacity `bg-amber-500/50`.
- Boxes: `border`, `border-2`, `rounded`, `rounded-lg` (8px), `rounded-full`, `shadow`, `shadow-lg`, `opacity-50`.
- Layout: `flex`, `flex-col`, `items-center`, `justify-between`, `grid grid-cols-3 gap-4`, `col-span-2`, `relative`/`absolute`, `top-0`.
- Mobile first: no prefix = every width. `sm:` 640 · `md:` 768 · `lg:` 1024 · `xl:` 1280 · `2xl:` 1536, each **and wider**. Only one range: `md:max-lg:…`.
- `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`: 375px → 1 × 375 · 800px → 2 × 392 · 1100px → 3 × 356 (gaps come off first).
- States: `hover:`, `focus:`, `active:`, `disabled:`, `focus:ring-4 focus:ring-amber-300`. Dark mode: `dark:` (follows the system setting).
- One-off values: `w-[300px]`, `bg-[#c8843f]`.

## Common mistakes
1. Phone styles in `sm:` classes. `sm:` starts at 640px; phones use the classes without a prefix.
2. Expecting default margins. Preflight removed them: add `mb-4`, `space-y-2` or `gap-4` yourself.
3. Building class names in pieces (`'bg-' + colour`). The build only finds complete class names written in the files.
4. Using the browser build on a real site, or Tailwind 3 instructions (`@tailwind base;`, `tailwind.config.js`) with Tailwind 4.

## 3 practice questions
1. How many pixels are `py-3` and `w-80`?
2. At 900px, which of `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` applies, and how wide is each card with `gap-4`?
3. Write the classes for a button that is amber-600, turns amber-700 on hover and gets a 4px amber-300 ring on focus.

<details><summary>Answers</summary>

1. `py-3`: 12px top and bottom; `w-80`: 320px.
2. `sm:grid-cols-2` (900 ≥ 640 but < 1024): (900 − 16) ÷ 2 = 442px.
3. `bg-amber-600 hover:bg-amber-700 focus:ring-4 focus:ring-amber-300`.
</details>
