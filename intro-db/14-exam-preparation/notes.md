# Exam Preparation: one-page cheat sheet for the whole course

## Definitions
- **Design (Weeks 1–6):** data → information; entities, cardinality, 1NF–3NF; `DECIMAL` for money; utf8mb4, InnoDB, foreign keys; `CREATE/ALTER/DROP/TRUNCATE`; `GRANT`, `CHECK`, `UNIQUE`, indexes + `EXPLAIN`.
- **CRUD (Week 7):** `INSERT`, `SELECT … WHERE … ORDER BY … LIMIT`, `UPDATE`, `DELETE`.
- **Combining (Weeks 8–9):** `JOIN … ON`, `LEFT JOIN`, `CROSS JOIN`, self join; `UNION [ALL]`, `INTERSECT`, `EXCEPT`; `CASE`, `COALESCE`, `CONCAT_WS`, `DATE_ADD`, `ROUND`.
- **Summarizing (Weeks 10–12):** `COUNT/SUM/AVG/MIN/MAX` + `GROUP BY` + `HAVING`; subqueries (scalar, `IN`, `EXISTS`, correlated, derived table); `fn() OVER (PARTITION BY … ORDER BY …)`.
- **Transactions (Week 13):** `START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`; ACID; isolation levels.

## Key rules
- Order: FROM/JOIN → WHERE → GROUP BY → HAVING → window → SELECT → ORDER BY → LIMIT.
- "for every X" = GROUP BY X; a limit on a total = HAVING; "including those with none" = LEFT JOIN + `COUNT(col)` / `COALESCE`.
- Every selected column is grouped or aggregated (Error 1055). No aggregate in WHERE (1111), no window function in WHERE (3593).
- A right-table filter after a LEFT JOIN goes in ON, or the NULL rows vanish.
- `= NULL` is never true; `NOT IN` with a NULL returns nothing; `BETWEEN` on DATETIME stops at midnight.
- A failed statement does not roll back the transaction.

## Common mistakes
1. Writing before translating the sentence into clauses.
2. Grouping by a name only (group by the id too).
3. COUNT(*) after a LEFT JOIN where COUNT(col) was meant.
4. Not predicting the row count, so a silent mistake goes unnoticed.

## 3 practice questions
1. For every city: lessons (not cancelled) and money spent.
2. Lessons above the average of their instrument.
3. For every instrument: average price and its place.

<details><summary>Answers</summary>

1. `… FROM lessons l JOIN students s ON s.id = l.student_id WHERE l.status <> 'cancelled' GROUP BY s.city` → Sarajevo 5 · 103.75, Mostar 2 · 40.00, Zenica 1 · 28.50, Tuzla 1 · 25.00.
2. `… WHERE price > (SELECT AVG(price) FROM lessons i WHERE i.instrument_id = o.instrument_id)` → 1, 2, 7, 9, 10.
3. `GROUP BY i.id, i.name` with `DENSE_RANK() OVER (ORDER BY AVG(l.price) DESC)` → Drums 1, Violin 2, Guitar 3, Piano 4.
</details>
