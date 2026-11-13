# Database Design: one-page cheat sheet

## Definitions
- **Character set:** symbols + byte encodings. Use **utf8mb4** (all of Unicode; utf8mb3 rejects emoji with Error 1366).
- **Collation:** comparison and sort rules. `_ai`/`_as` accents, `_ci`/`_cs` case, `_bin` raw bytes, `_bs_` Bosnian order (MySQL 8.0.30+). Default: `utf8mb4_0900_ai_ci`.
- **Storage engine:** InnoDB (default: transactions, row locks, **foreign keys**) vs MyISAM (none of those; a FK clause is silently ignored).
- **Referential integrity:** every FK value exists in the parent (or is NULL).

## Key rules: the six naming rules
1. lowercase, words joined by `_`
2. tables plural, columns singular
3. the primary key is `id`, auto-incremented
4. a foreign key = entity + `_id` (role first if needed: `substitute_teacher_id`)
5. no table prefix on columns (`students.email`)
6. an M:N table joins both names (`student_instruments`)

- Constraint names: `child_parent_fk`, e.g. `lessons_students_fk`.
- A FK needs InnoDB on both sides, an indexed parent column, and the **same type and sign**.
- Create parents first. Design → create → fill → validate → go back if needed.

## Common mistakes
1. Mixed naming (`StudentID`, `tblLessons`).
2. A `teacher_id` column with no FOREIGN KEY constraint.
3. INT referencing INT UNSIGNED (Error 3780).
4. ENGINE=MyISAM (foreign keys ignored).
5. CASCADE on records you must keep.

## 3 practice questions
1. Put these in Bosnian order: Džeko, Đurić, Cvijetić, Ćosić.
2. What does Error 1452 mean, and Error 1451?
3. `teachers.id` is SMALLINT UNSIGNED. Write the column for a cover teacher.

<details><summary>Answers</summary>

1. Cvijetić, Ćosić, Džeko, Đurić.
2. 1452: the child points at a parent that does not exist. 1451: the parent still has children (RESTRICT).
3. `substitute_teacher_id SMALLINT UNSIGNED NULL` plus `CONSTRAINT lessons_substitute_teachers_fk FOREIGN KEY (substitute_teacher_id) REFERENCES teachers (id)`.
</details>
