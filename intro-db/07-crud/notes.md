# Introduction to SQL (CRUD): one-page cheat sheet

## Definitions
- **C**reate `INSERT INTO t (cols) VALUES (…), (…);` · **R**ead `SELECT` · **U**pdate `UPDATE t SET … WHERE …;` · **D**elete `DELETE FROM t WHERE …;`
- `LAST_INSERT_ID()` the new id · `ROW_COUNT()` the rows changed by the last statement.
- `SELECT cols FROM t WHERE … ORDER BY … LIMIT n OFFSET m;` · `DISTINCT` · `AS` for an alias.
- Functions: `CONCAT`, `UPPER`, `YEAR`, `ROUND`, named with `AS`. `INSERT INTO t (cols) SELECT …` copies rows. `INSERT … AS new ON DUPLICATE KEY UPDATE col = new.col` upserts (ROW_COUNT 1 insert, 2 update, 0 no change).
- Operators: `= <> < > <= >=`, `BETWEEN a AND b` (inclusive), `IN (…)`, `LIKE` (`%` any text, `_` one character), `IS NULL`, `AND OR NOT`.

## Key rules
- Logical order: FROM → WHERE → SELECT → ORDER BY → LIMIT (so an alias works in ORDER BY, not in WHERE).
- `BETWEEN '2026-10-05' AND '2026-10-07'` on a DATETIME stops at **00:00 on the 7th**. Use `DATE(col)` or `col >= '2026-10-05' AND col < '2026-10-08'`.
- `= NULL` is never true; use `IS NULL` / `IS NOT NULL`.
- No `ORDER BY` means no guaranteed order.
- Run the WHERE as a SELECT first, then the UPDATE or DELETE with the same WHERE.
- `SET sql_safe_updates = 1;` refuses an UPDATE/DELETE without a key in the WHERE (Error 1175).
- LIKE follows the collation: under `ai_ci`, `'C%'` also matches `Ćosić`.

## Common mistakes
1. UPDATE or DELETE without WHERE.
2. `WHERE phone = NULL`.
3. Relying on insert order without ORDER BY.
4. Deleting a parent that has children (Error 1451): delete or reassign the children first.

## 3 practice questions
1. Show page 2 of the students, 2 per page, ordered by id.
2. Raise every booked lesson by 10%, safely.
3. Why did a DATETIME `BETWEEN` miss a row on its last day?

<details><summary>Answers</summary>

1. `SELECT id, first_name FROM students ORDER BY id LIMIT 2 OFFSET 2;` (Kenan, Lana)
2. `SELECT id, price FROM lessons WHERE status = 'booked';` then `UPDATE lessons SET price = price * 1.10 WHERE status = 'booked';`
3. The end date means midnight at the start of that day.
</details>
