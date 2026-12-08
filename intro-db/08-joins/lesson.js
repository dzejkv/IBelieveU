// Week 8 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 08).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

const ADD = "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać');\nINSERT INTO instruments (name, family) VALUES ('Flute', 'winds');";

export default {
  id: 'intro-db-08', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-08'],   // the walkthrough, the playground and the predict challenge
  objective: 'Put normalized tables back together with **INNER**, **LEFT**, **RIGHT**, **CROSS** and **self** joins, predict how many rows each returns, and know when a condition belongs in `ON` and when in `WHERE`.',
  question: 'Every student and their booked lessons: why does `LEFT JOIN lessons l ON s.id = l.student_id WHERE l.status = \'booked\'` return only 2 rows instead of all 7 students?',
  explanation: `Normalizing (Week 2) stored every fact once: a lesson row holds \`student_id\`, not the student's name. A **join** puts the rows back together. Conceptually MySQL pairs every row of one table with every row of the other, then keeps the pairs where the \`ON\` condition is true, almost always *primary key = foreign key*.

What happens to a row that matches nothing decides the kind of join. **INNER JOIN** (or plain \`JOIN\`) drops it. **LEFT JOIN** keeps every row of the left table (the one in \`FROM\`) and fills the right table's columns with \`NULL\`. **RIGHT JOIN** is the mirror image; most people swap the tables and write a LEFT JOIN instead. **CROSS JOIN** has no condition at all and returns every combination, *n × m* rows. A **self join** uses one table twice under two aliases, to compare its rows with each other.

So count before you run: Harmony has 10 lessons, so students JOIN lessons gives 10 rows; LEFT JOIN gives 11, because Tarik, who has no lessons, is kept once with NULLs.

The question is the classic outer-join trap. \`WHERE\` runs **after** the join. The students without a booked lesson were kept with \`l.status = NULL\`, and \`NULL = 'booked'\` is never true, so WHERE removes them and the LEFT JOIN behaves like an INNER JOIN. Put the test in \`ON\` (\`ON s.id = l.student_id AND l.status = 'booked'\`): then it only decides which lessons match, and all 7 students stay.`,
  terms: [
    { term: 'JOIN … ON', def: '`FROM lessons l JOIN students s ON s.id = l.student_id`. The aliases `l` and `s` are short names; `s.id` says which table\'s `id`.' },
    { term: 'INNER JOIN', def: 'Only the pairs where ON is true. `JOIN` alone means INNER JOIN. Rows that match nothing, on either side, disappear.' },
    { term: 'LEFT JOIN', def: 'Every row of the left table, plus its matches. A left row with no match appears once, with NULL in all right-table columns.' },
    { term: 'RIGHT JOIN', def: 'Every row of the right table. `A RIGHT JOIN B` is the same as `B LEFT JOIN A`.' },
    { term: 'LEFT JOIN … IS NULL', def: 'Rows with no match: `WHERE l.id IS NULL`. Test the right table\'s key, which is only NULL when nothing matched.' },
    { term: 'CROSS JOIN', def: 'Every combination, no ON: 3 teachers × 5 instruments = 15 rows. Useful for timetables, dangerous on big tables.' },
    { term: 'Self join', def: 'One table under two aliases: `FROM students a JOIN students b ON a.city = b.city AND a.id < b.id`.' },
    { term: 'USING', def: 'A shortcut for ON when the column has the same name in both tables: `JOIN orders USING (customer_id)`. In Harmony the names differ (`id` vs `student_id`), so we write ON.' },
    { term: 'Ambiguous column', def: 'A column name that exists in both tables must be prefixed. `SELECT id FROM students JOIN lessons …` fails with Error 1052.' },
  ],
  diagrams: [{
    title: 'Same data, four joins (after adding Tarik)',
    steps: [
      { label: 'INNER', sub: '10 rows: one per lesson' },
      { label: 'LEFT', sub: '11 rows: + Tarik with NULLs', kind: 'db' },
      { label: 'LEFT … IS NULL', sub: '1 row: Tarik', kind: 'db' },
      { label: 'CROSS', sub: '3 teachers × 5 instruments = 15', kind: 'ok' },
    ],
    note: 'If you can predict the row count before running a join, you understand it.',
  }],
  walkthroughIntro: `Reset the lab, open a prompt (\`./intro-db/lab/lab.sh shell\`) and add a student with no lessons and an instrument nobody plays:\n\n\`\`\`sql\n${ADD}\n\`\`\``,
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Count the pairs: `SELECT COUNT(*) FROM students s JOIN lessons l ON s.id = l.student_id;`', expected: '**10**: one row per lesson. Tarik is not there.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Same with `LEFT JOIN`.', expected: '**11**: Tarik is kept once, with NULL in the lessons columns.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Who has no lessons? `SELECT s.first_name FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE l.id IS NULL;`', expected: '**Tarik**.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Booked lessons with all three names: `SELECT l.id, s.first_name, t.full_name, i.name FROM lessons l JOIN students s ON s.id = l.student_id JOIN teachers t ON t.id = l.teacher_id JOIN instruments i ON i.id = l.instrument_id WHERE l.status = \'booked\';`', expected: '2 rows: lesson 9, Amar, Lejla Hodžić, Piano; lesson 10, Kenan, Damir Kovač, Guitar.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Forget a prefix: `SELECT id FROM students JOIN lessons ON students.id = lessons.student_id;`', expected: '`ERROR 1052`: Column \'id\' in field list is ambiguous.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Every teacher with every instrument: `SELECT COUNT(*) FROM teachers CROSS JOIN instruments;`', expected: '**15** (3 × 5).' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · the outer-join trap and its fix', text: `-- WHERE runs after the join: the NULL rows fail and vanish
SELECT s.first_name, l.id
FROM students s LEFT JOIN lessons l ON s.id = l.student_id
WHERE l.status = 'booked';                         -- 2 rows

-- in ON, the test only decides which lessons match
SELECT s.first_name, l.id
FROM students s LEFT JOIN lessons l
  ON s.id = l.student_id AND l.status = 'booked';  -- 7 rows: Amar 9, Kenan 10, five students with NULL` },
      { label: 'SQL · a self join and a RIGHT JOIN', text: `SELECT a.first_name, b.first_name, a.city
FROM students a JOIN students b ON a.city = b.city AND a.id < b.id;
-- Amar–Kenan, Amar–Mirza, Kenan–Mirza (Sarajevo)

SELECT s.first_name, l.id
FROM students s RIGHT JOIN lessons l ON s.id = l.student_id;
-- 10 rows: lessons are preserved, Tarik is gone` },
    ],
    tables: [
      { caption: 'Row counts, as observed (after adding Tarik and Flute)', head: ['Query', 'Rows', 'Why'], rows: [['students JOIN lessons', '10', 'one per lesson; every lesson has a student'], ['students LEFT JOIN lessons', '11', '+ Tarik with NULLs'], ['students RIGHT JOIN lessons', '10', 'lessons preserved; Tarik dropped'], ['instruments LEFT JOIN lessons … IS NULL', '1 (Flute)', 'nobody plays it yet'], ['teachers CROSS JOIN instruments', '15', '3 × 5'], ['self join, same city, a.id < b.id', '3', 'all in Sarajevo']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Students (after adding Tarik)', '7'], ['Instruments (after adding Flute)', '5'], ['Lessons', '10']] },
    steps: [
      { actor: 'You', do: 'Reset, then add Tarik and Flute with the two INSERTs from the walkthrough.' },
      { actor: 'You', do: 'List every lesson as: lesson id, student first name, instrument name, ordered by lesson id.' },
      { actor: 'You', do: 'Find the instruments that have never had a lesson.' },
      { actor: 'You', do: 'List every student with their booked lessons, once with the status test in WHERE and once in ON.', predict: 'How many rows does each version return?' },
      { actor: 'You', do: 'Build a timetable grid of every teacher with every instrument.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Lessons with student and instrument', '10 rows, lesson 1 is Amar / Piano'], ['Instruments without lessons', 'Flute'], ['Status test in WHERE / in ON', '2 rows / 7 rows'], ['Teacher × instrument grid', '15 rows']] }],
    explain: 'The lesson list is an INNER JOIN of three tables, chained: lessons → students, then lessons → instruments. Flute needs a LEFT JOIN from instruments, because an inner join can never show a row that has no match.',
  },
  checks: [
    { predict: true, q: 'Students LEFT JOIN lessons, after adding Tarik. Amar has 3 lessons, Tarik none. How many rows in total?', options: ['7, one per student', '10, one per lesson', '11, one per lesson plus Tarik'], answer: 2, why: 'Observed: 11. Each matching pair is one row (10), and Tarik, who matches nothing, is kept once with NULLs.' },
    { q: 'Which query finds the instruments nobody has had a lesson in?', options: ['`instruments i JOIN lessons l ON … WHERE l.id IS NULL`', '`instruments i LEFT JOIN lessons l ON … WHERE l.id IS NULL`', '`instruments i LEFT JOIN lessons l ON … WHERE l.id = NULL`'], answer: 1, why: 'Only a LEFT JOIN keeps rows with no match, and only `IS NULL` can find them. Observed: Flute.' },
    { q: 'After a LEFT JOIN, you add `WHERE l.status = \'booked\'`. What happens to the students without a booked lesson?', options: ['They stay, with NULLs', 'They are removed: NULL = \'booked\' is not true', 'MySQL raises an error'], answer: 1, why: 'WHERE runs after the join, and a comparison with NULL is never true. Observed: 2 rows instead of 7. Put the test in ON to keep them.' },
  ],
  misconception: {
    myth: 'A join returns one row per row of the first table.',
    truth: 'A join returns one row per **matching pair**. Amar has three lessons, so he appears three times; Tarik has none, so an inner join shows him zero times and a left join once. Count the pairs, not the people.',
  },
};
