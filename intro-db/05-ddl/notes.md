# Data Definition Language: one-page cheat sheet

## Definitions
- **DDL** structure: CREATE, ALTER, DROP, RENAME, TRUNCATE (each commits at once). **DML** rows: SELECT, INSERT, UPDATE, DELETE. **DCL** rights: GRANT, REVOKE.
- **Primary key kinds:** surrogate AUTO_INCREMENT (default), UUID (`CHAR(36) DEFAULT (UUID())`), natural, composite.
- **SHOW CREATE TABLE:** the real DDL, including generated names (`bookings_ibfk_1`).

## Key rules
| Clause | Does | Remember |
|---|---|---|
| `ADD col …` | new column | existing rows get NULL or the DEFAULT |
| `MODIFY COLUMN col …` | new definition | **write it all**, or NOT NULL/DEFAULT vanish |
| `CHANGE old new …` | rename + redefine | old name, new name, full definition |
| `RENAME COLUMN a TO b` | rename only | the safe rename |
| `DROP COLUMN col` | removes it and its data | no undo |
| `ADD CONSTRAINT x FOREIGN KEY …` | links tables | name it |
| `DROP FOREIGN KEY x` | removes the link | the **index stays**: `DROP INDEX` too |

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| ROLLBACK | yes | no | no |
| AUTO_INCREMENT | continues | resets | – |
| on a referenced table | only rows no child needs | Error 1701 | Error 3730 |

- A rebuildable script: `DROP DATABASE IF EXISTS` → parents → children → `SHOW CREATE TABLE`. Drop children first.

## Common mistakes
1. Half a definition in MODIFY.
2. Unnamed FKs (`…_ibfk_1`).
3. TRUNCATE when you meant `DELETE … WHERE`.
4. A DROP on the wrong database: check `SELECT DATABASE();` first.

## 3 practice questions
1. Rows 1–3 removed with DELETE: what is the next id? And after TRUNCATE?
2. You dropped `bookings_ibfk_1`. What else must you drop to clean up?
3. Can `START TRANSACTION; TRUNCATE TABLE log; ROLLBACK;` bring the rows back?

<details><summary>Answers</summary>

1. 4; 1.
2. The index MySQL made for it (`ALTER TABLE bookings DROP INDEX room_id`).
3. No: TRUNCATE commits by itself.
</details>
