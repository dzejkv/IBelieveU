// Week 5 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 05).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-05', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-05'],   // the walkthrough, the playground and the predict challenge
  objective: 'Build and change tables with the five DDL statements, find the real name of every constraint, and pick **DELETE**, **TRUNCATE** or **DROP** knowing what each one leaves behind.',
  question: 'You emptied a table and rolled back. Why are the rows back after `DELETE` but gone for good after `TRUNCATE`?',
  explanation: `SQL statements come in families. **DDL** (Data Definition Language) shapes the structure: \`CREATE\`, \`ALTER\`, \`DROP\`, \`RENAME\`, \`TRUNCATE\`. **DML** works with rows: \`SELECT\`, \`INSERT\`, \`UPDATE\`, \`DELETE\`. **DCL** decides who may do what (Week 6).

A DDL statement **commits by itself**. That is the answer to the question: \`DELETE\` is DML, so inside a transaction it can be rolled back; \`TRUNCATE\` is DDL, so it commits the moment it runs and \`ROLLBACK\` has nothing to undo. It also resets the \`AUTO_INCREMENT\` counter.

Two habits make DDL safe. **Name every constraint**, so you never have to look up \`bookings_ibfk_1\` before you can drop it. And **write the complete definition** in \`MODIFY\` and \`CHANGE\`: they replace the whole column, so a \`NOT NULL\` you forget to repeat is silently removed.`,
  terms: [
    { term: 'DDL / DML / DCL', def: 'Structure (CREATE, ALTER, DROP, RENAME, TRUNCATE) / rows (SELECT, INSERT, UPDATE, DELETE) / privileges (GRANT, REVOKE).' },
    { term: 'ALTER TABLE', def: '`ADD` a column, `MODIFY COLUMN` (new definition, same name), `CHANGE` (new name and definition), `RENAME COLUMN` (name only), `DROP COLUMN`; also `ADD CONSTRAINT` and `DROP FOREIGN KEY`.' },
    { term: 'SHOW CREATE TABLE', def: 'Prints the exact statement that would recreate a table, including names MySQL generated, such as `bookings_ibfk_1`.' },
    { term: 'TRUNCATE', def: 'Removes all rows at once, keeps the structure, resets AUTO_INCREMENT, cannot be rolled back, and refuses a table that another table references.' },
    { term: 'Primary key kinds', def: 'Surrogate `AUTO_INCREMENT` id (course default), UUID (`CHAR(36) DEFAULT (UUID())`, unique across servers but larger), natural key (a real value that never changes), composite key (several columns together).' },
  ],
  diagrams: [{
    title: 'Order of a rebuildable script',
    steps: [
      { label: '`DROP DATABASE IF EXISTS`', sub: 'start clean, so it can run twice' },
      { label: 'Parents first', sub: '`rooms` before `bookings`' },
      { label: 'Named constraints', sub: '`bookings_rooms_fk`', kind: 'db' },
      { label: 'Check', sub: '`SHOW CREATE TABLE`', kind: 'ok' },
    ],
    note: 'Dropping runs the other way: children first, or all tables in one `DROP TABLE a, b;`.',
  }],
  walkthroughIntro: 'Reset the lab, open a prompt (`./intro-db/lab/lab.sh shell`) and run `USE sandbox;`. Create the two tables from **Under the hood** step by step.',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Create `rooms` and `bookings`, add `room INT`, then fix it: `ALTER TABLE bookings CHANGE room room_id SMALLINT UNSIGNED NULL;`', expected: 'Both succeed. `CHANGE` renamed the column and gave it the exact type of `rooms.id`, which the foreign key needs.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Add a foreign key **without** a name, then `SHOW CREATE TABLE bookings\\G`.', expected: '`CONSTRAINT bookings_ibfk_1 FOREIGN KEY (room_id) …` plus an index `KEY room_id`, both named by MySQL.' },
    { actor: 'You', screen: 'mysql prompt', action: '`ALTER TABLE bookings DROP FOREIGN KEY bookings_ibfk_1;` then `SHOW INDEX FROM bookings;`', expected: 'The constraint is gone, but the index **`room_id` is still there**. Drop it separately: `ALTER TABLE bookings DROP INDEX room_id;`' },
    { actor: 'You', screen: 'mysql prompt', action: 'Make `note` required, then widen it and forget the rule: `MODIFY COLUMN note VARCHAR(80) NOT NULL;` then `MODIFY COLUMN note VARCHAR(100);`', expected: '`SHOW COLUMNS FROM bookings LIKE \'note\'` shows `varchar(100)`, Null **YES**. The second MODIFY silently dropped `NOT NULL`.' },
    { actor: 'You', screen: 'mysql prompt', action: 'With `bookings_rooms_fk` in place, try `DROP TABLE rooms;` and `TRUNCATE TABLE rooms;`', expected: '`ERROR 3730` (cannot drop a referenced table) and `ERROR 1701` (cannot truncate a referenced table).' },
    { actor: 'You', screen: 'mysql prompt', action: '`RENAME TABLE rooms TO practice_rooms;` then `SHOW CREATE TABLE bookings\\G`.', expected: 'The foreign key now says `REFERENCES practice_rooms (id)`: it followed the new name.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · the walkthrough tables (in sandbox)', text: `CREATE TABLE rooms (
  id   SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE bookings (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  note VARCHAR(40)
) ENGINE=InnoDB;
ALTER TABLE bookings ADD room INT;
ALTER TABLE bookings CHANGE room room_id SMALLINT UNSIGNED NULL;
ALTER TABLE bookings ADD FOREIGN KEY (room_id) REFERENCES rooms (id);          -- unnamed: bookings_ibfk_1
-- later, the named way:
ALTER TABLE bookings ADD CONSTRAINT bookings_rooms_fk FOREIGN KEY (room_id) REFERENCES rooms (id);` },
      { label: 'SQL · DELETE vs TRUNCATE, observed', text: `INSERT INTO log (msg) VALUES ('a'), ('b'), ('c');
DELETE FROM log;           INSERT INTO log (msg) VALUES ('d');   -- new id: 4
TRUNCATE TABLE log;        INSERT INTO log (msg) VALUES ('e');   -- new id: 1
START TRANSACTION; TRUNCATE TABLE log; ROLLBACK;                 -- rows left: 0` },
    ],
    tables: [
      { caption: 'DELETE, TRUNCATE or DROP?', head: ['', 'DELETE', 'TRUNCATE TABLE', 'DROP TABLE'], rows: [['Family', 'DML', 'DDL', 'DDL'], ['Removes', 'rows, all or by WHERE', 'all rows at once', 'the rows and the table'], ['Structure', 'kept', 'kept', 'gone'], ['ROLLBACK', 'yes, in a transaction', 'no', 'no'], ['AUTO_INCREMENT', 'continues (next id 4)', 'resets (next id 1)', '–'], ['Referenced by a FK', 'only rows no child needs', 'refused (1701)', 'refused (3730)']] },
      { caption: 'Renaming things', head: ['Object', 'Statement'], rows: [['table', '`RENAME TABLE a TO b;`'], ['column', '`ALTER TABLE t RENAME COLUMN a TO b;`'], ['index', '`ALTER TABLE t RENAME INDEX a TO b;`'], ['function, trigger', 'cannot be renamed: drop and create again']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'In the prompt: `USE sandbox;`'],
    start: { head: ['What', 'Value'], rows: [['Tables in `sandbox`', '0']] },
    steps: [
      { actor: 'You', do: 'Create `log (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, msg VARCHAR(20))` and insert three rows.' },
      { actor: 'You', do: 'Predict, then run the three blocks from **DELETE vs TRUNCATE, observed**.', predict: 'The id of `d`, the id of `e`, and the row count after `TRUNCATE` + `ROLLBACK`.' },
      { actor: 'You', do: '`DROP TABLE IF EXISTS nothing_here;` then `SHOW WARNINGS;` Then run it without `IF EXISTS`.' },
      { actor: 'You', do: 'Write the drop order for `rooms` and `bookings`, then do it in one statement: `DROP TABLE practice_rooms, bookings;`' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['id of `d` (after DELETE)', '4'], ['id of `e` (after TRUNCATE)', '1'], ['Rows after TRUNCATE + ROLLBACK', '0'], ['With `IF EXISTS`', 'a Note 1051, no error'], ['Without', 'Error 1051: Unknown table'], ['One-statement DROP', 'both tables gone; `log` remains']] }],
    explain: 'Use `IF EXISTS` at the top of a script you run many times. In a live database, think twice before `TRUNCATE` or `DROP`: neither asks for confirmation in a console, and neither can be rolled back.',
  },
  checks: [
    { predict: true, q: '`note VARCHAR(80) NOT NULL`. You run `ALTER TABLE bookings MODIFY COLUMN note VARCHAR(100);` Is `note` still required?', options: ['Yes, MODIFY only changes the length', 'No, MODIFY replaces the whole definition', 'Error: you must repeat NOT NULL'], answer: 1, why: 'Observed: after the second MODIFY, `Null` is YES. Write the full definition every time.' },
    { q: 'You dropped `bookings_ibfk_1`. What is left behind?', options: ['Nothing', 'The index MySQL created for the foreign key', 'The data in room_id is deleted'], answer: 1, why: 'Observed in `SHOW INDEX`: `room_id` stays until `ALTER TABLE … DROP INDEX room_id`.' },
    { q: 'Which statement can you undo with ROLLBACK?', options: ['TRUNCATE TABLE log', 'DROP TABLE log', 'DELETE FROM log'], answer: 2, why: 'DELETE is DML and runs inside the transaction. TRUNCATE and DROP are DDL and commit at once.' },
  ],
  misconception: {
    myth: 'TRUNCATE is just a faster DELETE.',
    truth: 'It is faster, but it is a different kind of statement. It commits immediately, resets the counter, ignores `WHERE`, and is refused on any table another table references. DELETE removes rows; TRUNCATE recreates the table empty.',
  },
};
