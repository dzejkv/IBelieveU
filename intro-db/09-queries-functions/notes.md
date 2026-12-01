# Merging Queries and Functions: one-page cheat sheet

## Definitions
- `q1 UNION ALL q2`: both results stacked. `UNION`: stacked, duplicates removed. `INTERSECT`: in both. `EXCEPT`: in q1 and not in q2.
- Strings: `CONCAT_WS(sep, …)`, `SUBSTRING_INDEX(s, '@', 1)`, `CHAR_LENGTH` (characters) vs `LENGTH` (bytes), `UPPER`, `LPAD(s, n, '0')`.
- Dates: `DATEDIFF(a, b)`, `DATE_ADD(d, INTERVAL n MINUTE)`, `DAYNAME`, `DATE_FORMAT(d, '%d.%m.%Y %H:%i')`.
- Maths: `ROUND(x, n)`, `TRUNCATE(x, n)`, `CEIL`, `FLOOR`, `MOD`.
- Control flow: `IF(c, a, b)`, `CASE WHEN … THEN … ELSE … END`, `IFNULL(x, y)`, `COALESCE(a, b, …)`, `NULLIF(a, b)`.

## Key rules
- Every SELECT in a UNION returns the same number of columns (else Error 1222); names come from the first SELECT.
- UNION ALL is cheaper; UNION compares rows to drop duplicates.
- EXCEPT is not symmetric: Lejla − Damir = 1, Damir − Lejla = 4, 5.
- No FULL OUTER JOIN in MySQL: LEFT JOIN UNION RIGHT JOIN.
- CASE stops at the first true WHEN: most specific branch first.
- `LENGTH('Đurić')` = 7 bytes, `CHAR_LENGTH` = 5.
- `ROUND(18.75, 1)` = 18.8 but `TRUNCATE(18.75, 1)` = 18.7.

## Common mistakes
1. Using UNION when duplicates are wanted (or UNION ALL when they are not).
2. Different column counts in a UNION.
3. CASE branches in the wrong order.
4. `IF(x = NULL, …)` instead of `IFNULL` / `COALESCE` / `IS NULL`.

## 3 practice questions
1. Students of Lejla UNION students of Damir: how many rows?
2. Label lessons premium (≥ 25), standard (≥ 20), short.
3. When does lesson 1 end?

<details><summary>Answers</summary>

1. 5 (UNION ALL: 8).
2. `CASE WHEN price >= 25 THEN 'premium' WHEN price >= 20 THEN 'standard' ELSE 'short' END` → 4 / 3 / 3.
3. `DATE_ADD(starts_at, INTERVAL minutes MINUTE)` → 2026-10-05 16:45:00.
</details>
