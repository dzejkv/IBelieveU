// Week 2 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 02).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-02', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-02'],   // the walkthrough, the playground and the predict challenge
  objective: 'Find the entities and relationships in a description, place every foreign key, and normalize a messy table to **3NF** one question at a time.',
  question: 'A receptionist keeps every lesson in one sheet. What goes wrong, and which tables should it become?',
  explanation: `A **data model** is the plan of a database, drawn before any table exists. You read the business rules ("every lesson has one teacher", "a student can take many lessons"), pick out the **entities** (the nouns the school must remember), their **attributes**, and the **relationships** between them, with their **cardinality**: at least how many, at most how many, in each direction.

**Normalization** then checks the plan. One wide table that describes several things at once repeats facts, and repeated facts drift apart. In the lab's \`lesson_log\`, Damir's phone is written three times, and one copy is already different. The cure is always the same move: give each fact one home, and let other tables point at it by id.

The three normal forms are three questions. **1NF**: is every cell one value? **2NF**: does every non-key column depend on the **whole** key? **3NF**: does any non-key column depend on another non-key column? Harmony itself is the 3NF answer to the sheet.`,
  terms: [
    { term: 'Entity', def: 'A thing the business must remember (student, teacher, lesson). It becomes a table.' },
    { term: 'Cardinality', def: 'How many instances can relate on each side: one-to-one (1:1), one-to-many (1:N) or many-to-many (M:N), each with a minimum (0 or 1).' },
    { term: 'Junction table', def: 'A table that resolves an M:N relationship: one row per pair, two foreign keys, plus any attribute of the pair. `lessons` is one.' },
    { term: 'Functional dependency', def: '`A → B`: one value of A always determines one value of B, such as `teacher → teacher_phone`. It comes from the business rules, not from the sample rows.' },
    { term: 'Anomalies', def: '**Update**: a fact repeated in many rows must be changed everywhere. **Insert**: a new teacher cannot be stored before their first lesson. **Delete**: removing the last lesson loses the teacher\'s phone.' },
    { term: 'Candidate, surrogate, natural key', def: 'A candidate key could identify rows; the chosen one is the primary key. A natural key exists in the real world (an email); a surrogate key is invented by the DBMS (`id`). This course uses a surrogate `id` everywhere and protects natural keys with UNIQUE.' },
  ],
  diagrams: [{
    title: 'From one sheet to Harmony',
    steps: [
      { label: 'The sheet', sub: 'lists in a cell, phones repeated' },
      { label: '1NF', sub: 'one instrument per row; key (log_id, instrument)' },
      { label: '2NF', sub: 'lesson facts move to a table keyed by log_id' },
      { label: '3NF', sub: 'city goes with the student, phone with the teacher', kind: 'db' },
      { label: 'Harmony', sub: 'students, teachers, instruments, lessons', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab, then load the messy sheet into `sandbox` with `./intro-db/lab/lab.sh sql "$(cat intro-db/02-data-modeling/lesson-log.sql)"`. Run the queries in a prompt (`./intro-db/lab/lab.sh shell`).',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Look at the whole sheet: `SELECT * FROM sandbox.lesson_log;`', expected: '6 rows. Two of them hold `Guitar, Theory` in one cell, and Amar Begić with his city appears twice.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Count the cells that hold a list: `SELECT COUNT(*) FROM sandbox.lesson_log WHERE instruments LIKE \'%,%\';`', expected: '**2**. Those rows break 1NF: a query cannot count Theory lessons, because the database sees one string.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Check whether each teacher has one phone: `SELECT teacher, COUNT(*), COUNT(DISTINCT teacher_phone) FROM sandbox.lesson_log GROUP BY teacher;`', expected: 'Damir Kovač: 3 rows, **2 phones** (`062 300 400` and `062 300 499`). That is the update anomaly: one copy was changed and the others were not.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Now look at the designed version. How often is Damir stored in Harmony? `SELECT COUNT(*) FROM harmony.teachers WHERE full_name = \'Damir Kovač\';`', expected: '**1** row. Every lesson of his stores only `teacher_id = 2`.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Read the 1:N relationship between students and lessons (query below).', expected: 'Amar 3, Ena 2, Kenan 2, Lana 1, Mirza 1, Nina 1. Each lesson has exactly one student; a student has many lessons, so the key sits on the "many" side: `lessons.student_id`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · lessons per student (1:N)', text: `SELECT s.first_name, COUNT(l.id) AS lessons
FROM harmony.students s
LEFT JOIN harmony.lessons l ON l.student_id = s.id
GROUP BY s.id, s.first_name
ORDER BY s.id;` },
      { label: 'The dependencies in the sheet', text: `log_id   →  student, teacher, day
student  →  student_city
teacher  →  teacher_phone
(log_id, instrument) identifies one row once the lists are split (1NF)` },
    ],
    tables: [
      { caption: 'Normalizing the sheet, one question at a time', head: ['Step', 'Question', 'What breaks it', 'The fix'], rows: [['1NF', 'Is every cell one value?', '`Guitar, Theory` in one cell', 'One instrument per row; the key becomes (log_id, instrument)'], ['2NF', 'Does every non-key column need the whole key?', 'student, teacher, day depend on log_id alone', 'Move them to a table keyed by log_id; keep (log_id, instrument) as its own table'], ['3NF', 'Does a non-key column depend on another one?', 'log_id → student → city, log_id → teacher → phone', 'City moves to `students`, phone to `teachers`; the lesson keeps only their ids']] },
      { caption: 'Where the foreign key goes', head: ['Relationship', 'Harmony example', 'Foreign key'], rows: [['1:N', 'a teacher gives many lessons; a lesson has one teacher', 'on the "many" side: `lessons.teacher_id`'], ['M:N', 'students and teachers (each student can have several teachers)', 'nowhere directly: the junction `lessons` holds both'], ['1:1', 'a teacher has at most one locker', 'on either side, marked UNIQUE']] },
      { caption: 'What happens to children when a parent row is deleted', head: ['ON DELETE', 'Effect', 'Use it for'], rows: [['RESTRICT (default)', 'refuse while children exist', 'records you must keep: lessons, invoices'], ['CASCADE', 'delete the children too', 'rows meaningless alone: the lines of a deleted booking'], ['SET NULL', 'keep the children, clear the link', 'optional links: a student\'s favourite teacher']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'Load the sheet: `./intro-db/lab/lab.sh sql "$(cat intro-db/02-data-modeling/lesson-log.sql)"`.'],
    start: { head: ['What', 'Value'], rows: [['Rows in `sandbox.lesson_log`', '6'], ['Teachers in the sheet', '3 (Lejla, Damir, Sara)'], ['Tables in `harmony`', '4']] },
    steps: [
      { actor: 'You', do: 'On paper, list the functional dependencies of `lesson_log`.', predict: 'Which column decides `student_city`? Which decides `teacher_phone`?' },
      { actor: 'You', do: 'Count Amar\'s rows: `SELECT COUNT(*) FROM sandbox.lesson_log WHERE student = \'Amar Begić\';`. If he moved city, how many cells would you have to change?' },
      { actor: 'You', do: 'Normalize the sheet to 3NF on paper. Then compare your tables with Harmony\'s: `SHOW TABLES FROM harmony;`' },
      { actor: 'You', do: 'Decide where "Theory" belongs: Harmony has no row for it. Is it an instrument, or does it need its own table?' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['`student` decides', '`student_city` (so city moves to `students`)'], ['`teacher` decides', '`teacher_phone` (so phone moves to `teachers`)'], ['Amar\'s rows in the sheet', '2, so a move means 2 edits; in Harmony it is 1'], ['3NF tables', 'students, teachers, instruments, lessons (+ one for the second instrument of a lesson, if lessons can have two)']] }],
    explain: 'Harmony made a design choice: **one instrument per lesson**. "Guitar, Theory" becomes two things: guitar is the lesson\'s instrument, and theory is either a second lesson or a subject in its own table, such as `lesson_topics (lesson_id, topic)`. Normalization does not decide that for you; the business rule does.',
  },
  checks: [
    { predict: true, q: 'In `lesson_log`, Damir appears in 3 rows. Normalized to 3NF, how many rows hold his phone?', options: ['3', '1, in `teachers`', '0, phones are not stored'], answer: 1, why: '`teacher → teacher_phone` is a dependency, so the phone moves to the teacher\'s own row and lessons keep only `teacher_id`.' },
    { q: 'A table has a one-column primary key and every cell is atomic. Which normal form does it already satisfy, without checking further?', options: ['1NF only', '2NF', '3NF'], answer: 1, why: 'A partial dependency needs a composite key. With a single-column key, 1NF already implies 2NF; 3NF still needs the transitive check.' },
    { q: 'Students and teachers are many-to-many. Where does the foreign key go?', options: ['`students.teacher_id`', '`teachers.student_id`', 'In a junction table that holds both (`lessons`)'], answer: 2, why: 'One column cannot hold "many". A junction table stores one row per pair and turns M:N into two 1:N relationships.' },
  ],
  misconception: {
    myth: 'Normalizing means making as many small tables as possible.',
    truth: 'Normalization moves a column only when a dependency says it describes something else. `lessons.price` stays in `lessons`, because it belongs to that lesson, not to the teacher or the instrument. Splitting further adds joins and protects nothing.',
  },
};
