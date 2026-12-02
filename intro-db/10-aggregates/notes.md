# Aggregate Functions: one-page cheat sheet

## Definitions
- `COUNT(*)` rows · `COUNT(col)` non-NULL values · `COUNT(DISTINCT col)` different values.
- `SUM`, `AVG`, `MIN`, `MAX` (skip NULLs) · `GROUP_CONCAT(col ORDER BY col)`.
- `GROUP BY col`: one row per value. `HAVING cond`: filter groups.

## Key rules
- Order: FROM → WHERE → GROUP BY → aggregates → HAVING → SELECT → ORDER BY → LIMIT.
- WHERE filters rows (no aggregates: Error 1111); HAVING filters groups.
- Every selected column is grouped or aggregated (ONLY_FULL_GROUP_BY, Error 1055).
- No GROUP BY = the whole table is one group: 10 lessons → 1 row.
- AVG of DECIMAL(6,2) has 6 decimals: 21.863000.
- After a LEFT JOIN count the right key: `COUNT(l.id)` is 0 for Tarik, `COUNT(*)` is 1.

## Common mistakes
1. An aggregate in WHERE.
2. Selecting a column that is neither grouped nor aggregated.
3. `COUNT(*)` where `COUNT(col)` was meant after an outer join.
4. Grouping by a name only (two people can share it): group by the id too.

## 3 practice questions
1. Total and average price of all lessons?
2. Teachers who earned more than 50 from finished lessons?
3. How many students per city?

<details><summary>Answers</summary>

1. `SELECT SUM(price), AVG(price) FROM lessons;` → 218.63, 21.863000.
2. `SELECT teacher_id, SUM(price) FROM lessons WHERE status = 'done' GROUP BY teacher_id HAVING SUM(price) > 50;` → 1 (52.50), 2 (68.75).
3. `SELECT city, COUNT(*) FROM students GROUP BY city;` → Mostar 1, Sarajevo 3, Tuzla 1, Zenica 1.
</details>
