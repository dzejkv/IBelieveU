// Week 7 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 07).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-07', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-07'],   // the walkthrough, the playground and the predict challenge
  objective: 'Write the four CRUD statements (**INSERT**, **SELECT**, **UPDATE**, **DELETE**), filter and sort exactly the rows you mean, and change data without touching the rows you did not.',
  question: 'Why does `WHERE starts_at BETWEEN \'2026-10-05\' AND \'2026-10-07\'` miss the lesson on the evening of 7 October?',
  explanation: `CRUD is the everyday work of a database: **C**reate rows with \`INSERT\`, **R**ead them with \`SELECT\`, **U**pdate them with \`UPDATE\`, and **D**elete them with \`DELETE\`. These are DML statements, so unlike DDL they can run inside a transaction and be rolled back.

The power, and the danger, is in \`WHERE\`. It decides which rows a statement touches. A \`SELECT\` with the wrong \`WHERE\` shows the wrong answer; an \`UPDATE\` or \`DELETE\` with the wrong \`WHERE\`, or none at all, changes rows you never meant to change. Run the \`WHERE\` as a \`SELECT\` first, then turn it into the \`UPDATE\`.

The question is a classic. \`'2026-10-07'\` compared with a \`DATETIME\` means **midnight** at the start of 7 October, so a lesson at 18:00 that day is outside the range. Either compare the date part, \`DATE(starts_at) BETWEEN …\`, or use a half-open range: \`starts_at >= '2026-10-05' AND starts_at < '2026-10-08'\`.`,
  terms: [
    { term: 'INSERT', def: 'Adds rows: `INSERT INTO t (cols) VALUES (…), (…);`. `LAST_INSERT_ID()` returns the id just generated; `ROW_COUNT()` how many rows the last statement changed.' },
    { term: 'SELECT', def: 'Reads rows. Clauses in order: `SELECT columns FROM table WHERE condition ORDER BY … LIMIT n OFFSET m`. `DISTINCT` removes duplicate rows; `AS` names a column.' },
    { term: 'WHERE operators', def: '`=`, `<>`, `<`, `>`, `BETWEEN a AND b` (inclusive), `IN (…)`, `LIKE \'C%\'` (`%` any text, `_` one character), `IS NULL`, combined with `AND`, `OR`, `NOT`.' },
    { term: 'Functions and aliases', def: 'A SELECT can compute: `CONCAT(first_name, \' \', last_name) AS full_name`, `UPPER(city)`, `YEAR(birth_date)`, `ROUND(x, 2)`. `AS` names the result column.' },
    { term: 'INSERT … SELECT', def: 'Inserts the rows a SELECT returns, so you can copy or reshape data in one statement: `INSERT INTO newsletter (email, city) SELECT email, city FROM students WHERE …;`' },
    { term: 'ON DUPLICATE KEY UPDATE', def: 'An **upsert**: insert the row, or, if a UNIQUE or primary key already has that value, update the existing row instead. `ROW_COUNT()` is 1 for an insert, 2 for an update, 0 if nothing changed.' },
    { term: 'UPDATE', def: '`UPDATE t SET col = value WHERE …;` Without WHERE it changes every row.' },
    { term: 'DELETE', def: '`DELETE FROM t WHERE …;` Removes rows, one by one, and can be rolled back. A parent row with children is protected by its foreign key.' },
    { term: 'Safe updates', def: '`SET sql_safe_updates = 1;` makes MySQL refuse an UPDATE or DELETE whose WHERE does not use a key column (Error 1175). DataGrip and Workbench can switch it on for you.' },
  ],
  diagrams: [{
    title: 'The order MySQL reads a SELECT',
    steps: [
      { label: 'FROM', sub: 'which table' },
      { label: 'WHERE', sub: 'which rows' },
      { label: 'SELECT', sub: 'which columns, computed values, aliases' },
      { label: 'ORDER BY', sub: 'in what order', kind: 'db' },
      { label: 'LIMIT / OFFSET', sub: 'how many', kind: 'ok' },
    ],
    note: 'That is why an alias made in SELECT can be used in ORDER BY but not in WHERE.',
  }],
  walkthroughIntro: 'Reset the lab and open a prompt in `harmony` (`./intro-db/lab/lab.sh shell`).',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Add a student: `INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES (\'Tarik\', \'Mehić\', \'tarik@mail.test\', \'2013-05-05\', \'Bihać\');` then `SELECT LAST_INSERT_ID();`', expected: '**7**: MySQL gave Tarik the next id.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Find the expensive finished lessons: `SELECT id, price FROM lessons WHERE status = \'done\' AND price > 20 ORDER BY price DESC, id;`', expected: '4 rows: 7 (28.50), 2 (25.00), 5 (25.00), 1 (22.50). The second sort key, `id`, decides between the two 25.00 lessons.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Lessons from 5 to 7 October: `SELECT id, starts_at FROM lessons WHERE starts_at BETWEEN \'2026-10-05\' AND \'2026-10-07\';`', expected: 'Only **3** rows (ids 1, 2, 3). Lesson 4, at 18:00 on 7 October, is missing.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Repeat with `WHERE DATE(starts_at) BETWEEN \'2026-10-05\' AND \'2026-10-07\'`.', expected: '**4** rows: lesson 4 is back.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Cancel one booked lesson by its key: `UPDATE lessons SET status = \'cancelled\' WHERE id = 10;` then `SELECT ROW_COUNT();`', expected: '**1**: exactly one row changed.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Turn on the guard and forget the WHERE: `SET sql_safe_updates = 1; UPDATE lessons SET price = 0;`', expected: '`ERROR 1175`: You are using safe update mode … without a WHERE that uses a KEY column. Nothing changed.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · a computed column, sorted by its alias', text: `SELECT id, minutes, price, ROUND(price / minutes * 60, 2) AS per_hour
FROM lessons
WHERE status = 'done'
ORDER BY per_hour DESC
LIMIT 3;
-- 3 lessons tie at 30.00 per hour` },
      { label: 'SQL · functions, INSERT … SELECT and an upsert', text: `SELECT CONCAT(first_name, ' ', last_name) AS full_name, UPPER(city) AS city, YEAR(birth_date) AS born
FROM students ORDER BY born LIMIT 3;          -- Nina Đurić 2007, Kenan Ćosić 2008, Amar Begić 2009

INSERT INTO sandbox.newsletter (email, city)
SELECT email, city FROM students WHERE city = 'Sarajevo';   -- 3 rows copied

INSERT INTO teachers (full_name, email, hired_on, hourly_rate)
VALUES ('Damir Kovač', 'damir@harmony.test', '2021-02-15', 27.00) AS new
ON DUPLICATE KEY UPDATE hourly_rate = new.hourly_rate;      -- email exists: his rate becomes 27.00` },
      { label: 'SQL · the safe way to change rows', text: `-- 1. see exactly which rows you will touch
SELECT id, price FROM lessons WHERE status = 'booked';
-- 2. same WHERE, now as the change
UPDATE lessons SET price = price * 1.10 WHERE status = 'booked';
SELECT ROW_COUNT();   -- how many rows changed` },
    ],
    tables: [
      { caption: 'Filtering, as observed on the baseline', head: ['WHERE', 'Rows', 'Note'], rows: [['`city = \'Sarajevo\'`', '3', 'sorted by last_name: Begić, Ćosić, Cvijetić'], ['`last_name LIKE \'C%\'`', '2 (Ćosić, Cvijetić)', 'the default collation treats Ć as C'], ['`… LIKE \'C%\' COLLATE utf8mb4_bin`', '1 (Cvijetić)', 'byte comparison'], ['`family IN (\'strings\', \'keys\')`', '3 (Guitar, Piano, Violin)', 'shorter than three ORs'], ['`status <> \'done\'`', '3', '2 booked + 1 cancelled'], ['`ORDER BY id LIMIT 2 OFFSET 2`', '2 (Kenan, Lana)', 'skip 2, take 2: page 2'], ['`phone = NULL` (vs `IS NULL`)', '0 (vs 1)', 'NULL is never equal to anything, not even NULL']] },
      { caption: 'Upserting a teacher by email (observed)', head: ['Run', 'ROW_COUNT()', 'What happened'], rows: [['Damir, rate 27.00 (was 25.00)', '2', 'the existing row was updated; still 3 teachers'], ['the same statement again', '0', 'nothing to change'], ['Mia Lukić, a new email', '1', 'inserted, but with id **6**: the two upserts above used up ids 4 and 5']] },
      { caption: 'When MySQL says no to a change', head: ['Statement', 'Result'], rows: [['`DELETE FROM students WHERE id = 1;`', 'Error 1451: Amar has lessons (foreign key)'], ['`INSERT` a second `ena@mail.test`', 'Error 1062: email is UNIQUE'], ['`UPDATE lessons SET price = 0;` with safe updates on', 'Error 1175'], ['`DELETE FROM students WHERE email = \'tarik@mail.test\';`', '1 row: Tarik has no lessons yet']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Students', '6'], ['Instruments', '4'], ['Lessons booked / done / cancelled', '2 / 7 / 1']] },
    steps: [
      { actor: 'You', do: 'Add Flute (winds) and Cello (strings) in **one** INSERT, then `SELECT ROW_COUNT();`' },
      { actor: 'You', do: 'Cancel lesson 10, then raise every remaining booked lesson by 10% using the SELECT-first pattern from **Under the hood**.', predict: 'How many rows does the price UPDATE change, and what is the new price of lesson 9?' },
      { actor: 'You', do: 'List every city once, alphabetically, after adding Tarik from the walkthrough.' },
      { actor: 'You', do: 'Delete Tarik by email, then try to delete Amar by id.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['ROW_COUNT after the two instruments', '2'], ['Rows changed by the price UPDATE', '1 (lesson 10 is no longer booked)'], ['New price of lesson 9', '24.75 (22.50 × 1.10)'], ['Distinct cities', 'Bihać, Mostar, Sarajevo, Tuzla, Zenica'], ['Delete Tarik / Amar', '1 row / Error 1451']] }],
    explain: 'The order of the two updates matters: cancelling lesson 10 first means only lesson 9 is still `booked`, so only it gets the raise. `price` is `DECIMAL(6,2)`, so 24.75 is stored exactly, with no rounding drift.',
  },
  checks: [
    { predict: true, q: 'Lesson 4 starts at `2026-10-07 18:00:00`. Does `WHERE starts_at BETWEEN \'2026-10-05\' AND \'2026-10-07\'` return it?', options: ['Yes, BETWEEN is inclusive', 'No: \'2026-10-07\' means midnight at the start of that day', 'Only with ORDER BY'], answer: 1, why: 'Observed: 3 rows without it, 4 with `DATE(starts_at)`. Inclusive, but of 00:00:00.' },
    { q: 'Which query finds students with no phone stored?', options: ['`WHERE phone = NULL`', '`WHERE phone IS NULL`', '`WHERE phone = \'\'`'], answer: 1, why: 'Comparing with NULL gives NULL (unknown), never true. Observed: `= NULL` 0 rows, `IS NULL` 1.' },
    { q: 'You run `UPDATE lessons SET status = \'done\';` and forget the WHERE. How many rows change?', options: ['None, MySQL asks first', 'All of them', 'Only the booked ones'], answer: 1, why: 'Without WHERE, UPDATE touches every row. Only `sql_safe_updates` (Error 1175) or a transaction you roll back can save you.' },
  ],
  misconception: {
    myth: 'SELECT * is fine, the database returns the rows in the order I inserted them.',
    truth: 'A table has no order. Without `ORDER BY` MySQL may return rows in any order it finds convenient, and that order can change as the table grows. Name the columns you need and always sort when order matters.',
  },
};
