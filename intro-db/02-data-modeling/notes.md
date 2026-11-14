# Introduction to Data Modeling: one-page cheat sheet

## Definitions
- **Data model:** the plan of a database. **Conceptual** (things and links), **logical** (+ attributes, PKs, FKs), **physical** (+ types, indexes, engine).
- **Entity** → table, **attribute** → column, **relationship** → foreign key or junction table.
- **Cardinality:** min/max on each side. 1:1, 1:N, M:N.
- **Attribute kinds:** simple, composite (split into parts), multi-valued (own table), derived (compute, don't store), key.
- **Keys:** candidate (could identify), primary (chosen), alternate (not chosen, add UNIQUE), composite (several columns), natural (real-world), surrogate (`id AUTO_INCREMENT`, the course default).
- **Functional dependency** `A → B`: A determines exactly one B. It comes from the business rules.

## Key rules
- 1:N → FK on the **many** side. 1:1 → FK on either side, UNIQUE. M:N → **junction table** with two FKs (+ attributes of the pair).
- **1NF:** every cell atomic, no repeating columns. **2NF:** no column depends on part of a composite key. **3NF:** no non-key column depends on another non-key column.
- "The key, the whole key, and nothing but the key."
- A one-column key + 1NF means the table is already in 2NF.
- ON DELETE: RESTRICT (default, keep records), CASCADE (children meaningless alone), SET NULL (optional link; the column must allow NULL).

## Common mistakes
1. A list in a cell (`Guitar, Theory`) or `phone1, phone2` columns.
2. The FK on the "one" side of 1:N.
3. M:N with a single foreign key.
4. A name instead of an id as the FK.
5. Storing derived values such as age.

## 3 practice questions
1. Where does the FK go: a teacher gives many lessons, each lesson has one teacher?
2. `lesson_log(log_id, student, student_city, …)`: which dependency breaks 3NF?
3. Students and instruments are M:N. Name the junction table by the course rule.

<details><summary>Answers</summary>

1. `lessons.teacher_id`.
2. `log_id → student → student_city` (transitive). Move the city to `students`.
3. `student_instruments`.
</details>
