// Week 4 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 04).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-04', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-04'],   // the walkthrough, the playground and the predict challenge
  objective: 'Turn a design into real MySQL tables that follow one naming convention, store every letter correctly, and **enforce** their relationships with named foreign keys.',
  question: 'Why does `Ćosić` sort before `Cvijetić` in one query and after it in another, and what stops a lesson for a student who does not exist?',
  explanation: `A design only protects the data once it is built into the database. Three choices decide that.

**Names.** One convention, used everywhere, so anyone can guess a name without looking it up: lowercase with underscores, plural tables, singular columns, \`id\` as the primary key, \`entity_id\` for a foreign key, and a junction table named after the two tables it joins.

**Characters.** A **character set** says how each letter is stored as bytes; a **collation** says how letters are compared and sorted. Use \`utf8mb4\`, which stores every Unicode character. The collation is a real choice: the MySQL default ignores accents, so it treats Ć as C, while the Bosnian collation sorts C, Č, Ć as separate letters.

**Engine and keys.** \`InnoDB\` enforces foreign keys; \`MyISAM\` accepts the \`FOREIGN KEY\` clause and silently ignores it. A foreign key only works when both columns have exactly the same type and sign.`,
  terms: [
    { term: 'Character set', def: 'The symbols a column can store and their byte encodings. `utf8mb4` uses 1–4 bytes per character and covers all of Unicode; the older `utf8mb3` cannot store 4-byte characters such as emoji.' },
    { term: 'Collation', def: 'The rules for comparing and sorting text. `utf8mb4_0900_ai_ci` (MySQL 8 default) is accent- and case-insensitive; `_as` is accent-sensitive, `_cs` case-sensitive, `_bin` compares raw bytes, `_bs_` follows Bosnian alphabet order (MySQL 8.0.30+).' },
    { term: 'Storage engine', def: 'The part of MySQL that writes rows to disk. InnoDB (default): transactions, row locks, foreign keys. MyISAM: none of those.' },
    { term: 'Referential integrity', def: 'Every foreign-key value matches an existing parent row (or is NULL). No orphans.' },
    { term: 'Constraint name', def: 'In this course: child table, parent table, `_fk`, e.g. `lessons_students_fk`. The name appears in every error message, so a good name tells you at once which rule refused the row.' },
  ],
  diagrams: [{
    title: 'From the plan to a protected database',
    steps: [
      { label: 'Entities & relationships', sub: 'Week 2' },
      { label: 'Names', sub: 'the six rules below' },
      { label: 'Types', sub: 'Week 3' },
      { label: 'CREATE parents, then children', sub: 'utf8mb4 · InnoDB · named FKs', kind: 'db' },
      { label: 'Validate with data', sub: 'good rows in, bad rows refused', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab and open a prompt in `harmony` (`./intro-db/lab/lab.sh shell`).',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Sort the surnames with the default collation: `SELECT GROUP_CONCAT(last_name ORDER BY last_name COLLATE utf8mb4_0900_ai_ci) FROM students;`', expected: 'Begić, **Ćosić, Cvijetić**, Đurić, Džeko, Šarić. Ć counts as C, so Ćosić sorts as "Cosic".' },
    { actor: 'You', screen: 'mysql prompt', action: 'Repeat with `COLLATE utf8mb4_bs_0900_ai_ci`, then with `COLLATE utf8mb4_bin`.', expected: 'Bosnian: Begić, **Cvijetić, Ćosić, Džeko, Đurić**, Šarić (C before Ć, Dž before Đ). Binary: Begić, Cvijetić, Džeko, Ćosić, Đurić, Šarić (every accented letter after all plain ones).' },
    { actor: 'You', screen: 'mysql prompt', action: 'Try a lesson for student 99, who does not exist (query below).', expected: '`ERROR 1452`: Cannot add or update a child row … CONSTRAINT `lessons_students_fk`. The name tells you which rule said no.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Try to delete Amar, who has lessons: `DELETE FROM students WHERE id = 1;`', expected: '`ERROR 1451`: Cannot delete or update a parent row. The default action, RESTRICT, protects his lesson history.' },
    { actor: 'You', screen: 'mysql prompt', action: 'In `sandbox`, create `rooms (id INT UNSIGNED …)` and a child whose `room_id` is plain `INT` with a foreign key to it.', expected: '`ERROR 3780`: Referencing column \'room_id\' and referenced column \'id\' … are incompatible. INT and INT UNSIGNED are different types.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Create the same child with `ENGINE=MyISAM`, insert `room_id = 42` (no such room) and run `SHOW CREATE TABLE`.', expected: 'The insert **succeeds**, and the table shows only `KEY room_id`: MyISAM kept an index and dropped the foreign key without a word.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · an orphan lesson (refused)', text: `INSERT INTO lessons (student_id, teacher_id, instrument_id, starts_at, minutes, price)
VALUES (99, 1, 1, '2026-11-20 16:00:00', 45, 22.50);
-- ERROR 1452 ... CONSTRAINT \`lessons_students_fk\` FOREIGN KEY (\`student_id\`) REFERENCES \`students\` (\`id\`)` },
      { label: 'SQL · a named foreign key, as Harmony declares it', text: `CREATE TABLE lessons (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT UNSIGNED NOT NULL,            -- same type and sign as students.id
  ...
  CONSTRAINT lessons_students_fk FOREIGN KEY (student_id) REFERENCES students (id)
) ENGINE=InnoDB;` },
    ],
    tables: [
      { caption: 'The six naming rules', head: ['#', 'Rule', 'Right', 'Wrong'], rows: [['1', 'lowercase, words joined by `_`', '`lesson_topics`', '`LessonTopics`'], ['2', 'tables plural, columns singular', '`students.city`', '`student.cities`'], ['3', 'the primary key is `id`, auto-incremented', '`id`', '`student_no`'], ['4', 'a foreign key is entity + `_id` (role first if needed)', '`teacher_id`, `substitute_teacher_id`', '`teacher`'], ['5', 'no table prefix on columns', '`students.email`', '`students.student_email`'], ['6', 'an M:N table joins both names', '`student_instruments`', '`link_table`']] },
      { caption: 'One comparison, four collations (observed)', head: ['Expression', 'Result', 'Why'], rows: [['`\'cosic\' = \'ĆOSIĆ\' COLLATE utf8mb4_0900_ai_ci`', '1', 'ignores accents and case'], ['… `COLLATE utf8mb4_0900_as_ci`', '0', 'accents matter'], ['… `COLLATE utf8mb4_bs_0900_ai_ci`', '0', 'Ć is its own letter in Bosnian'], ['`\'cosic\' = \'cosic\' COLLATE utf8mb4_bin`', '1', 'identical bytes']] },
      { caption: 'InnoDB vs MyISAM', head: ['', 'InnoDB (default)', 'MyISAM'], rows: [['Transactions', 'yes (commit, rollback, crash recovery)', 'no'], ['Locking', 'per row', 'whole table'], ['Foreign keys', 'enforced', 'accepted, then ignored'], ['Use it for', 'everything in this course', 'read-only archives, at most']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Tables in `sandbox`', '0'], ['Lessons in `harmony`', '10'], ['Engine of every Harmony table', 'InnoDB, `utf8mb4_0900_ai_ci`']] },
    steps: [
      { actor: 'You', do: 'Create the two tables below in `sandbox` and add the sample rows.' },
      { actor: 'You', do: 'Predict each result, then run it.', predict: '(a) a booking for room 9; (b) `DELETE FROM rooms WHERE id = 1;` and how many bookings remain; (c) `DELETE FROM harmony.lessons WHERE id = 2;`' },
      { actor: 'You', do: 'Explain why (b) and (c) behave differently, using the two `ON DELETE` choices in the script.' },
      { actor: 'You', do: 'Add a column for the teacher who covers a lesson when the usual one is ill. Name it by rule 4.' },
    ],
    expected: [
      { caption: 'The lab tables (run in `sandbox`)', head: ['Statement'], rows: [['`CREATE TABLE rooms (id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30) NOT NULL) ENGINE=InnoDB;`'], ['`CREATE TABLE room_bookings (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, room_id SMALLINT UNSIGNED NOT NULL, lesson_id INT UNSIGNED NOT NULL, CONSTRAINT room_bookings_rooms_fk FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE CASCADE, CONSTRAINT room_bookings_lessons_fk FOREIGN KEY (lesson_id) REFERENCES harmony.lessons (id)) ENGINE=InnoDB;`'], ['`INSERT INTO rooms (name) VALUES (\'Blue\'), (\'Red\'); INSERT INTO room_bookings (room_id, lesson_id) VALUES (1, 1), (1, 3), (2, 2);`']] },
      { head: ['Check', 'Expected'], rows: [['(a) booking for room 9', 'Error 1452 (`room_bookings_rooms_fk`)'], ['(b) delete room 1', 'accepted; its 2 bookings go with it, **1** booking remains'], ['(c) delete lesson 2', 'Error 1451 (`room_bookings_lessons_fk`)'], ['Cover-teacher column', '`substitute_teacher_id SMALLINT UNSIGNED NULL`, FK `lessons_substitute_teachers_fk`']] },
    ],
    explain: 'A booking means nothing without its room, so `CASCADE` is right there. A lesson is a record the school must keep, so its key uses the default `RESTRICT`. The same table can, and usually does, use both. Note that the cover-teacher column must match `teachers.id` exactly: `SMALLINT UNSIGNED`.',
  },
  checks: [
    { predict: true, q: 'With the Bosnian collation, which comes first: `Džeko` or `Đurić`?', options: ['Đurić', 'Džeko', 'They are equal'], answer: 1, why: 'The Bosnian alphabet runs D, Dž, Đ. Observed: …Cvijetić, Ćosić, Džeko, Đurić, Šarić.' },
    { q: 'A table was created with `ENGINE=MyISAM` and a `FOREIGN KEY` clause. What protects it from orphans?', options: ['The foreign key', 'Nothing: MyISAM ignores it', 'An automatic trigger'], answer: 1, why: 'Observed: the orphan insert succeeded and `SHOW CREATE TABLE` listed only an index. Write `ENGINE=InnoDB` on every table.' },
    { q: '`teachers.id` is `SMALLINT UNSIGNED`. Which column can reference it?', options: ['`teacher_id INT UNSIGNED`', '`teacher_id SMALLINT`', '`teacher_id SMALLINT UNSIGNED`'], answer: 2, why: 'Type and sign must match exactly, or MySQL stops with Error 3780.' },
  ],
  misconception: {
    myth: 'Naming `teacher_id` is enough to link lessons to teachers.',
    truth: 'A name is only a hint to people. Without `CONSTRAINT … FOREIGN KEY … REFERENCES teachers (id)` the column accepts any number, including teachers who never existed. The constraint is what turns the design into a rule.',
  },
};
