# PHP and the Three-Tier Backend: one-page cheat sheet

## Definitions
- **Server-side** PHP runs on the server once per request; the browser gets only the output.
- **Shared-nothing** every request starts with empty variables. Keep state in a database, session or token.
- **strict_types** `declare(strict_types=1);` first: typed calls made in that file refuse the wrong type (`TypeError`).
- **Tier** where code runs: browser, PHP server, MySQL server. **Layer** how backend code is split: routes, services, DAO.

## Key rules
| Write | Not | Because |
|---|---|---|
| `===` / `!==` | `==` | `"7" == 7` and `null == 0` are true |
| `match ($x) { … }` | `switch` without `break` | match returns a value and never falls through |
| `"Book $id"` | `'Book $id'` | single quotes do not interpolate |
| `$a . $b` | `$a + $b` | `+` is only for numbers |
| `$_GET['q'] ?? null` | `$_GET['q']` | no warning when the key is missing |

| Layer | Does | Never |
|---|---|---|
| Route | reads the request, calls one service method, answers JSON | SQL, rules |
| Service | validates, applies rules, calculates | SQL, `$_GET`, `echo`, status codes |
| DAO | runs prepared SQL, returns arrays or null | rules, JSON |

- `json_encode`: associative array → object, list → array, `2.0` → `2`.

## Common mistakes
1. Expecting a variable to survive to the next request.
2. Comparing form input with `==` (`"0" == false` is true).
3. Leaving out `strict_types` in the calling file, so `lateFee("10")` silently works.
4. SQL in a route or a rule in a DAO.

## 3 practice questions
1. Which of these are true: `"7" == 7`, `"7" === 7`, `"abc" == 0`?
2. With two days of grace and €0.25 a day (cap €5.00), what is the fee for 3 and for 40 days late?
3. Route, service or DAO: (a) `INSERT INTO loans …`, (b) a loan lasts 14 days, (c) reading the JSON body?

<details><summary>Answers</summary>

1. Only `"7" == 7`. `"abc" == 0` is false in PHP 8.
2. €0.25 and €5.00 (the cap).
3. (a) DAO, (b) service, (c) route.

</details>
