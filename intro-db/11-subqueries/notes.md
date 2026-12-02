# Subqueries: one-page cheat sheet

## Definitions
- **Subquery**: `( SELECT … )` inside another statement.
- **Scalar**: one value, use with `= < >`. **List**: use `IN`, `ANY`, `ALL`. **Table**: in FROM, with an alias (derived table).
- `EXISTS (…)`: does it return any row? `NOT EXISTS`: none?
- **Correlated**: mentions the outer row (`i.student_id = o.id`), runs once per outer row.

## Key rules
- `=` with a subquery returning 2+ rows: Error 1242. Use `IN`.
- `IN` = `= ANY`. `< ALL (…)` = smaller than the smallest.
- `NOT IN` with a NULL in the list returns **nothing**. Prefer `NOT EXISTS`.
- A derived table needs an alias: `FROM (…) AS t`.
- Aggregates are fine inside a subquery in WHERE: `price > (SELECT AVG(price) FROM lessons)`.
- Many subqueries can be joins; compare row counts.

## Common mistakes
1. `= (subquery)` when it can return several rows.
2. `NOT IN` on a list that can contain NULL.
3. Forgetting the alias of a derived table.
4. A correlated subquery on a huge table where a join would do.

## 3 practice questions
1. Lessons above the average price?
2. Students with no lessons (Tarik added)?
3. Lessons cheaper than all of Damir's?

<details><summary>Answers</summary>

1. `SELECT id FROM lessons WHERE price > (SELECT AVG(price) FROM lessons);` → 1, 2, 5, 7, 9, 10.
2. `SELECT first_name FROM students o WHERE NOT EXISTS (SELECT 1 FROM lessons i WHERE i.student_id = o.id);` → Tarik.
3. `SELECT id FROM lessons WHERE price < ALL (SELECT price FROM lessons WHERE teacher_id = 2);` → 3, 8.
</details>
