# Window Functions: one-page cheat sheet

## Definitions
- `fn(…) OVER (PARTITION BY p ORDER BY o [frame])`: a value per row, computed over its window; rows are kept.
- Aggregates as windows: `SUM`, `AVG`, `COUNT`, `MIN`, `MAX`.
- Ranking: `ROW_NUMBER()` (1, 2, 3), `RANK()` (1, 1, 3), `DENSE_RANK()` (1, 1, 2).
- Offsets: `LAG(col)` previous row, `LEAD(col)` next row (NULL at the edge).
- Frame: `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`; default with ORDER BY is RANGE (peers included).
- `WINDOW w AS (…)` names a window for reuse.

## Key rules
- GROUP BY collapses rows; a window keeps every row (7 in, 7 out).
- No PARTITION BY = one window over all rows. No ORDER BY in OVER = the whole partition (a total, not a running total).
- Window functions run after WHERE/GROUP BY/HAVING: filter on them in an outer query (WHERE gives Error 3593).
- Add a tie-breaker (`, id`) when the order must be unique (ROW_NUMBER, ROWS frames).
- ORDER BY inside OVER does not sort the result.

## Common mistakes
1. Expecting a running total to go 15, 30 with ties under the default RANGE frame.
2. Filtering a window function in WHERE.
3. ROW_NUMBER on ties without a tie-breaker (order not guaranteed).
4. Forgetting PARTITION BY, so the numbering does not restart per group.

## 3 practice questions
1. Running total of finished lessons by date?
2. Rank Damir's finished lessons by price with RANK and DENSE_RANK.
3. The most expensive finished lesson per teacher?

<details><summary>Answers</summary>

1. `SUM(price) OVER (ORDER BY starts_at)` → 22.50 … 149.75.
2. 25.00, 25.00, 18.75 → RANK 1, 1, 3 · DENSE_RANK 1, 1, 2.
3. `ROW_NUMBER() OVER (PARTITION BY teacher_id ORDER BY price DESC, id) AS rn` in a derived table, then `WHERE rn = 1` → 1, 2, 7.
</details>
