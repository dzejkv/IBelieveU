// Week 6 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 06).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-06', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-06'],   // the walkthrough, the playground and the predict challenge
  objective: 'Give an account exactly the rights it needs, add the constraints that make bad rows impossible, and use `EXPLAIN` to see whether an index is used.',
  question: 'The receptionist should mark lessons as cancelled but never change a price. How do you make MySQL itself enforce that?',
  explanation: `Three tools this week, all about keeping the data right without trusting people to be careful.

**DCL** (Data Control Language) manages accounts: \`CREATE USER\`, \`GRANT\`, \`REVOKE\`. The rule is **least privilege**: give each account only what its job needs. MySQL can grant down to a single column, so the receptionist can be allowed \`UPDATE (status)\` on \`lessons\` and nothing else.

**Constraints** are rules on the table itself. \`NOT NULL\` requires a value, \`UNIQUE\` forbids duplicates, \`DEFAULT\` fills in a missing value, and \`CHECK\` tests any condition you write, such as "a lesson is 15 to 120 minutes". Every application that writes to the table is held to the same rules.

**Indexes** are sorted lookup structures that let MySQL jump to matching rows instead of reading the whole table. \`EXPLAIN\` shows the plan: \`type = ALL\` means every row is read; \`ref\` or \`const\` means an index was used. Indexes speed up reads but cost space and slow down writes, so add them for the columns you actually search on.`,
  terms: [
    { term: 'Least privilege', def: 'Each account gets only the rights its job needs, so a mistake or a stolen password can do limited damage.' },
    { term: 'GRANT / REVOKE', def: '`GRANT SELECT ON harmony.* TO \'reception\'@\'%\';` gives a right; `REVOKE` takes it back. Rights can be global, per database, per table or per column.' },
    { term: 'NOT NULL, UNIQUE, DEFAULT, CHECK', def: 'A value is required; no two rows share it; this value is used when none is given; this condition must be true. Errors 1048/1364, 1062, –, 3819.' },
    { term: 'Index', def: 'A sorted structure (a B-tree in InnoDB) on one or more columns. MySQL creates one automatically for every primary key, UNIQUE column and foreign key.' },
    { term: 'Index types', def: '**B-tree** indexes (PRIMARY, UNIQUE, ordinary and composite) find exact values, ranges and prefixes. A **FULLTEXT** index finds words inside text with `MATCH (cols) AGAINST (\'word\')`; `LIKE \'%word%\'` cannot use a B-tree index.' },
    { term: 'Composite index', def: 'An index on several columns, such as `(last_name, first_name)`. It works for a search on the leftmost column(s), not on the second column alone.' },
    { term: 'EXPLAIN', def: 'Shows how MySQL will run a query: which index (`key`), how (`type`: const, ref, range, ALL) and about how many rows it expects to read.' },
  ],
  diagrams: [{
    title: 'Who may change a lesson, layer by layer',
    steps: [
      { label: 'Account', sub: '`reception` · password' },
      { label: 'GRANT', sub: '`SELECT` on harmony, `UPDATE (status)` on lessons' },
      { label: 'CHECK / NOT NULL / UNIQUE', sub: 'the row itself must make sense', kind: 'db' },
      { label: 'Foreign keys', sub: 'it must point at real rows (Week 4)', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab. Run the admin statements as root with `./intro-db/lab/lab.sh sql "…"`, and the receptionist\'s with `./intro-db/lab/lab.sh reception "…"`.',
  walkthrough: [
    { actor: 'Admin', screen: 'root', action: 'Create the account and let it read Harmony: `CREATE USER \'reception\'@\'%\' IDENTIFIED BY \'lab-only-reception\'; GRANT SELECT ON harmony.* TO \'reception\'@\'%\';`', expected: '`SHOW GRANTS FOR \'reception\'@\'%\'` lists `GRANT USAGE ON *.*` (may log in) and `GRANT SELECT ON harmony.*`.' },
    { actor: 'Receptionist', screen: 'reception', action: 'Read, then try to cancel lesson 9: `SELECT COUNT(*) FROM students;` then `UPDATE lessons SET status = \'cancelled\' WHERE id = 9;`', expected: 'The count works (**6**). The update fails: `ERROR 1142`: UPDATE command denied to user \'reception\' for table \'lessons\'.' },
    { actor: 'Admin', screen: 'root', action: 'Allow only the status column: `GRANT UPDATE (status) ON harmony.lessons TO \'reception\'@\'%\';`', expected: 'Now the cancel works, but `UPDATE lessons SET price = 0 WHERE id = 9` fails with `ERROR 1143`: denied for **column** \'price\'.' },
    { actor: 'Admin', screen: 'root', action: 'Add a rule to the table: `ALTER TABLE lessons ADD CONSTRAINT lessons_minutes_chk CHECK (minutes BETWEEN 15 AND 120);` then insert a 200-minute lesson.', expected: '`ERROR 3819`: Check constraint \'lessons_minutes_chk\' is violated. A 45-minute lesson goes in, with `status` filled in by its DEFAULT: `booked`.' },
    { actor: 'Admin', screen: 'root', action: '`EXPLAIN SELECT * FROM students WHERE city = \'Sarajevo\';`', expected: '`type = ALL`, `key = NULL`, rows 6: no index, so every row is read.' },
    { actor: 'Admin', screen: 'root', action: '`CREATE INDEX students_city_idx ON students (city);` and run the same EXPLAIN.', expected: '`type = ref`, `key = students_city_idx`, rows 3: MySQL now reads only the Sarajevo rows.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · least privilege for the receptionist', text: `CREATE USER 'reception'@'%' IDENTIFIED BY 'lab-only-reception';
GRANT SELECT ON harmony.* TO 'reception'@'%';
GRANT UPDATE (status) ON harmony.lessons TO 'reception'@'%';
SHOW GRANTS FOR 'reception'@'%';
-- later: REVOKE SELECT ON harmony.* FROM 'reception'@'%';  DROP USER 'reception'@'%';` },
      { label: 'SQL · constraints and an index', text: `ALTER TABLE lessons  ADD CONSTRAINT lessons_minutes_chk CHECK (minutes BETWEEN 15 AND 120);
ALTER TABLE students ALTER city SET DEFAULT 'Sarajevo';
CREATE INDEX students_city_idx ON students (city);
CREATE INDEX students_name_idx ON students (last_name, first_name);
SHOW INDEX FROM lessons;   -- PRIMARY plus one index per foreign key, made automatically
CREATE FULLTEXT INDEX students_name_ft ON students (first_name, last_name);
SELECT first_name, last_name FROM students WHERE MATCH (first_name, last_name) AGAINST ('Amar');   -- Amar Begić` },
    ],
    tables: [
      { caption: 'Each constraint saying no (observed)', head: ['Try', 'Error', 'Rule'], rows: [['a 200-minute lesson', '3819 Check constraint violated', '`CHECK (minutes BETWEEN 15 AND 120)`'], ['a second student with `amar@mail.test`', '1062 Duplicate entry', '`email UNIQUE`'], ['`last_name = NULL`', '1048 Column cannot be null', '`NOT NULL`'], ['no `last_name` at all', '1364 Field doesn\'t have a default value', '`NOT NULL`, no DEFAULT'], ['adding `CHECK (birth_date > \'2027-01-01\')`', '3819 on the ALTER itself', 'existing rows must pass a new CHECK']] },
      { caption: 'What EXPLAIN said (6 students)', head: ['Query', 'type', 'key', 'rows'], rows: [['`WHERE email = …` (UNIQUE)', 'const', 'email', '1'], ['`WHERE city = …`, no index', 'ALL', 'NULL', '6'], ['`WHERE city = …`, with `students_city_idx`', 'ref', 'students_city_idx', '3'], ['`WHERE last_name = …`, index (last_name, first_name)', 'ref', 'students_name_idx', '1'], ['`WHERE first_name = …`, same index', 'ALL', 'NULL', '6'], ['`WHERE UPPER(city) = …`', 'ALL', 'NULL', '6'], ['`WHERE MATCH (first_name, last_name) AGAINST (\'Amar\')`, FULLTEXT index', 'fulltext', 'students_name_ft', '1']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Accounts besides root', 'none (`reset` removes `reception`)'], ['Constraints on `lessons`', 'PRIMARY + 3 foreign keys'], ['Indexes on `students`', 'PRIMARY, email']] },
    steps: [
      { actor: 'You', do: 'Predict the next id, then try a duplicate email and right after it a valid new student.', predict: 'After the duplicate fails, which id does the new student get: 7 or 8?' },
      { actor: 'You', do: 'Reset, then repeat with a `NULL` last name instead of a duplicate email.' },
      { actor: 'You', do: '`REVOKE SELECT ON harmony.* FROM \'reception\'@\'%\';` and let the receptionist count students again.' },
      { actor: 'You', do: 'Create the composite index `students_name_idx` and EXPLAIN a search by last name, then by first name only.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['id after a failed duplicate (1062)', '**8**: the duplicate used up 7'], ['id after a failed NULL (1048)', '7: nothing was used up'], ['Count after REVOKE', 'Error 1142: SELECT command denied'], ['Search by last_name', '`ref`, students_name_idx'], ['Search by first_name only', '`ALL`, no index']] }],
    explain: 'AUTO_INCREMENT promises unique ids, not gapless ones: InnoDB hands out the number before it finds the duplicate, and never takes it back. Never use the id to count rows. The composite index is sorted by last name first, so it is like a phone book: easy to find "Begić", useless for finding every "Amar".',
  },
  checks: [
    { predict: true, q: '`reception` has `UPDATE (status)` on lessons. What happens with `UPDATE lessons SET price = 0 WHERE id = 9`?', options: ['It works: they have UPDATE', 'Error 1143: denied for column \'price\'', 'It updates status instead'], answer: 1, why: 'The right was granted for one column only. Observed: Error 1143.' },
    { q: 'You add `CHECK (birth_date > \'2027-01-01\')` to `students`. What happens?', options: ['It applies to new rows only', 'The ALTER fails with 3819, because existing rows break it', 'MySQL ignores CHECK'], answer: 1, why: 'MySQL 8 enforces CHECK and validates the rows already in the table when you add it.' },
    { q: 'An index exists on `city`. Which WHERE can use it?', options: ['`UPPER(city) = \'SARAJEVO\'`', '`city = \'Sarajevo\'`', 'both'], answer: 1, why: 'A function on the column hides it from the index. Observed: `UPPER(city)` gave `type = ALL`.' },
  ],
  misconception: {
    myth: 'An index on every column makes the database fast.',
    truth: 'Every index must be updated on each INSERT, UPDATE and DELETE, and takes space. Index the columns you search, join or sort on, check with EXPLAIN, and drop the ones it never uses.',
  },
};
