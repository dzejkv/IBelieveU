# DCL, Constraints and Indexes: one-page cheat sheet

## Definitions
- **DCL:** `CREATE USER 'u'@'%' IDENTIFIED BY '…'`, `GRANT … ON db.table TO 'u'@'%'`, `REVOKE … FROM`, `SHOW GRANTS FOR`, `DROP USER`.
- **Least privilege:** each account gets only what its job needs. Rights can be global, per database, per table or per **column** (`UPDATE (status)`).
- **Constraints:** NOT NULL, UNIQUE, DEFAULT, CHECK, PRIMARY KEY, FOREIGN KEY.
- **Index:** a sorted B-tree for fast lookup. Made automatically for PRIMARY, UNIQUE and every FK. **FULLTEXT** indexes find words in text: `MATCH (cols) AGAINST ('word')`.
- **EXPLAIN:** `type` const (1 row by a unique key) · ref (index lookup) · range · **ALL** (full scan); `key` = the index used.

## Key rules
| Error | Means |
|---|---|
| 1142 / 1143 | command denied for a table / a column |
| 1048 / 1364 | NULL given / no value and no default for a NOT NULL column |
| 1062 | duplicate entry for a UNIQUE key |
| 3819 | CHECK constraint violated (also when you add a CHECK that existing rows break) |

- A composite index `(last_name, first_name)` serves `last_name` searches, **not** `first_name` alone (leftmost prefix).
- A function on the column (`UPPER(city) = …`) stops the index being used.
- AUTO_INCREMENT ids are unique, not gapless: a failed duplicate insert uses up an id.

## Common mistakes
1. One shared root account for every app and person.
2. Checking rules only in the application, not in the table.
3. Indexing every column (slower writes, more space).
4. Counting rows with `MAX(id)`.

## 3 practice questions
1. Let the receptionist change only `lessons.status`.
2. Add a rule: a lesson lasts 15–120 minutes.
3. Index `(last_name, first_name)`. Which searches use it: by last name? by first name?

<details><summary>Answers</summary>

1. `GRANT UPDATE (status) ON harmony.lessons TO 'reception'@'%';`
2. `ALTER TABLE lessons ADD CONSTRAINT lessons_minutes_chk CHECK (minutes BETWEEN 15 AND 120);`
3. By last name: yes (`ref`). By first name alone: no (`ALL`).
</details>
