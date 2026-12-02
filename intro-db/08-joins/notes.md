# JOINs: one-page cheat sheet

## Definitions
- `FROM lessons l JOIN students s ON s.id = l.student_id`: aliases `l`, `s`; ON is usually PK = FK.
- **INNER JOIN** (= `JOIN`): only matching pairs. **LEFT JOIN**: every left row, NULLs where nothing matched. **RIGHT JOIN**: every right row.
- **CROSS JOIN**: every combination, no ON (n × m rows). **Self join**: one table, two aliases.
- `USING (col)` replaces ON when both tables call the column the same.

## Key rules
- One row per **matching pair**: Amar with 3 lessons appears 3 times.
- Unmatched rows: LEFT JOIN … `WHERE right.key IS NULL` (Harmony + Tarik: only Tarik; instruments + Flute: only Flute).
- WHERE runs **after** the join: a right-table test in WHERE removes the NULL rows (LEFT behaves like INNER). Put it in ON to keep them: 7 rows vs 2.
- `A RIGHT JOIN B` = `B LEFT JOIN A`.
- Chain joins for more tables: lessons → students, lessons → teachers, lessons → instruments.
- A column in both tables needs its prefix, or Error 1052 (ambiguous).
- Self join: add `a.id < b.id` so a pair is not listed twice, or with itself.

## Common mistakes
1. Using INNER JOIN to find rows with no match (it can never show them).
2. `WHERE l.id = NULL` instead of `IS NULL`.
3. Filtering the right table in WHERE after a LEFT JOIN.
4. Forgetting ON: you get every combination (a CROSS JOIN).

## 3 practice questions
1. Students LEFT JOIN lessons after adding Tarik: how many rows?
2. Which instruments have never been taught?
3. Pairs of students from the same city, each pair once.

<details><summary>Answers</summary>

1. 11 (10 lesson pairs + Tarik with NULLs).
2. `SELECT i.name FROM instruments i LEFT JOIN lessons l ON i.id = l.instrument_id WHERE l.id IS NULL;` → Flute.
3. `SELECT a.first_name, b.first_name FROM students a JOIN students b ON a.city = b.city AND a.id < b.id;` → Amar–Kenan, Amar–Mirza, Kenan–Mirza.
</details>
