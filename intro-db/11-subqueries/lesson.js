// Week 11 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 11).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-11', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-11'],   // the walkthrough, the playground and the predict challenge
  objective: 'Answer questions that need another question first: **scalar** subqueries, lists with **IN**, **ANY/ALL**, **EXISTS/NOT EXISTS**, subqueries in **FROM**, and **correlated** subqueries that run once per row.',
  question: 'Why does `SELECT first_name FROM students WHERE id NOT IN (SELECT student_id FROM lessons UNION SELECT NULL);` return no rows at all, not even Tarik?',
  explanation: `A **subquery** is a SELECT in brackets inside another statement. It answers the inner question so the outer query can use the answer. What it returns decides how you may use it:

- **one value** (a *scalar* subquery) goes where a value goes: \`WHERE price > (SELECT AVG(price) FROM lessons)\`. The average is 21.863000, and six lessons cost more.
- **a list** needs \`IN\`, \`ANY\` or \`ALL\`. With \`=\` MySQL refuses as soon as the list has two values (Error 1242).
- **a table** can stand in \`FROM\` as a *derived table*; it needs an alias.
- \`EXISTS\` only asks whether the subquery finds **any** row.

A plain subquery runs once. A **correlated** subquery mentions a column of the outer row (\`WHERE i.student_id = o.id\`), so it runs again for every outer row: seven times for seven students. Many subqueries can also be written as joins; choose the one you can read.

The question is the most famous subquery trap. \`id NOT IN (1, 2, …, NULL)\` means \`id <> 1 AND id <> 2 AND … AND id <> NULL\`, and \`id <> NULL\` is unknown, never true. So for every student the whole condition is unknown, and no row passes. If the list can contain a NULL, use \`NOT EXISTS\`, which only asks whether a matching row exists and finds Tarik.`,
  terms: [
    { term: 'Subquery', def: 'A SELECT in brackets inside another statement. The inner one is answered first (unless it is correlated).' },
    { term: 'Scalar subquery', def: 'Returns exactly one value: `(SELECT AVG(price) FROM lessons)` = 21.863000. More than one row with `=` is Error 1242.' },
    { term: 'IN / NOT IN', def: '`WHERE id IN (SELECT student_id FROM lessons WHERE status = \'booked\')` → Amar, Kenan. NOT IN with a NULL in the list returns nothing.' },
    { term: 'ANY / ALL', def: '`price < ALL (…)` beats every value (cheaper than all of Damir\'s lessons: 3 and 8). `> ANY (…)` beats at least one. `IN` = `= ANY`.' },
    { term: 'EXISTS / NOT EXISTS', def: 'True when the subquery returns at least one row / no row. The selected columns do not matter: `SELECT 1` is common.' },
    { term: 'Derived table', def: 'A subquery in FROM, with an alias: `FROM (SELECT student_id, COUNT(*) AS n FROM lessons GROUP BY student_id) AS per_student`.' },
    { term: 'Correlated subquery', def: 'Uses a column of the outer row, so it runs once per outer row. Example: each lesson against its own teacher\'s average.' },
    { term: 'Subquery or JOIN?', def: 'Both often give the same rows. JOINs show columns from both tables; subqueries read like the question. Check with the row count.' },
  ],
  diagrams: [{
    title: 'What the subquery returns decides where it can go',
    steps: [
      { label: 'One value', sub: '= < > … (scalar)' },
      { label: 'A list', sub: 'IN, ANY, ALL', kind: 'db' },
      { label: 'A table', sub: 'FROM ( … ) AS alias', kind: 'db' },
      { label: 'Anything?', sub: 'EXISTS / NOT EXISTS', kind: 'ok' },
    ],
    note: 'A correlated subquery mentions the outer row and runs once per row.',
  }],
  walkthroughIntro: "Reset the lab, open a prompt (`./intro-db/lab/lab.sh shell`) and add Tarik again, the student with no lessons:\n\n```sql\nINSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać');\n```",
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Above the average: `SELECT id, price FROM lessons WHERE price > (SELECT AVG(price) FROM lessons);`', expected: '6 rows: 1, 2, 5, 7, 9, 10. The inner query alone returns 21.863000.' },
    { actor: 'You', screen: 'mysql prompt', action: 'A list with =: `SELECT first_name FROM students WHERE id = (SELECT student_id FROM lessons WHERE status = \'booked\');`', expected: '`ERROR 1242`: Subquery returns more than 1 row.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Replace `=` with `IN`.', expected: 'Amar, Kenan.' },
    { actor: 'You', screen: 'mysql prompt', action: 'No lessons: `SELECT first_name FROM students o WHERE NOT EXISTS (SELECT 1 FROM lessons i WHERE i.student_id = o.id);`', expected: '**Tarik**.' },
    { actor: 'You', screen: 'mysql prompt', action: 'The NULL trap: `SELECT first_name FROM students WHERE id NOT IN (SELECT student_id FROM lessons UNION SELECT NULL);`', expected: '**0 rows**: Tarik is lost too.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Each finished lesson against its own teacher\'s average: `SELECT id, price FROM lessons o WHERE o.status = \'done\' AND o.price > (SELECT AVG(i.price) FROM lessons i WHERE i.teacher_id = o.teacher_id AND i.status = \'done\');`', expected: '3 rows: 1 (Lejla, average 17.50), 2 and 5 (Damir, average 22.92). Sara\'s only lesson equals her own average.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · a derived table: the average number of lessons per student', text: `SELECT AVG(n)
FROM (SELECT student_id, COUNT(*) AS n FROM lessons GROUP BY student_id) AS per_student;
-- 1.6667: 10 lessons over the 6 students who have any` },
      { label: 'SQL · the same question as a subquery and as a join', text: `SELECT first_name FROM students
WHERE id IN (SELECT student_id FROM lessons WHERE status = 'booked');      -- Amar, Kenan

SELECT DISTINCT s.first_name FROM students s
JOIN lessons l ON l.student_id = s.id WHERE l.status = 'booked';         -- Amar, Kenan` },
      { label: 'SQL · ALL and ANY', text: `SELECT id, price FROM lessons
WHERE price < ALL (SELECT price FROM lessons WHERE teacher_id = 2);     -- 3, 8 (15.00 < 18.75)
SELECT COUNT(*) FROM lessons
WHERE price > ANY (SELECT price FROM lessons WHERE teacher_id = 2);     -- 7 (more than 18.75)` },
    ],
    tables: [
      { caption: 'Subqueries, as observed (with Tarik added)', head: ['Query', 'Result'], rows: [['price > (SELECT AVG(price) …)', '6 rows'], ['id IN (… booked)', 'Amar, Kenan'], ['id = (… booked)', 'Error 1242'], ['NOT EXISTS (… lessons of this student)', 'Tarik'], ['NOT IN (… UNION SELECT NULL)', '0 rows'], ['price < ALL (Damir\'s prices)', '3, 8'], ['correlated: above own teacher\'s done average', '1, 2, 5']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Students (after adding Tarik)', '7'], ['Lessons', '10'], ['Average lesson price', '21.863000']] },
    steps: [
      { actor: 'You', do: 'Reset and add Tarik as in the walkthrough.' },
      { actor: 'You', do: 'List the teachers (by name) who have at least one booked lesson, using IN.' },
      { actor: 'You', do: 'Find the most expensive lesson with a scalar subquery (no ORDER BY, no LIMIT).' },
      { actor: 'You', do: 'Find the students without lessons, once with NOT IN (SELECT student_id FROM lessons) and once with NOT EXISTS.', predict: 'Do both find Tarik here? What changes if the list contained a NULL?' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Teachers with a booked lesson', 'Damir Kovač, Lejla Hodžić'], ['Most expensive lesson', '7 (28.50)'], ['NOT IN / NOT EXISTS here', 'Tarik / Tarik'], ['With a NULL in the list', 'NOT IN: 0 rows; NOT EXISTS still Tarik']] }],
    explain: '`lessons.student_id` is NOT NULL, so here NOT IN works. The moment the list can contain a NULL (a nullable column, a LEFT JOIN, a UNION with NULL) NOT IN silently returns nothing. NOT EXISTS is the safe habit.',
  },
  checks: [
    { predict: true, q: 'The average lesson price is 21.863. Lesson 4 costs 21.38. Is it in `WHERE price > (SELECT AVG(price) FROM lessons)`?', options: ['Yes', 'No', 'Error: AVG in WHERE'], answer: 1, why: '21.38 is less than 21.863. Observed: 6 rows, without lesson 4. An aggregate inside a subquery is fine in WHERE: it is computed by the inner query.' },
    { q: 'The subquery returns two student ids. Which comparison works?', options: ['`id = (…)`', '`id IN (…)`', '`id == (…)`'], answer: 1, why: '= needs exactly one value (Error 1242 with two). IN accepts a list.' },
    { q: 'Why is `NOT EXISTS` safer than `NOT IN` for "students without lessons"?', options: ['It is always faster', 'A NULL in the NOT IN list makes every comparison unknown, so no row passes', 'NOT IN cannot use a subquery'], answer: 1, why: 'Observed: NOT IN with a NULL in the list returns 0 rows; NOT EXISTS still finds Tarik.' },
  ],
  misconception: {
    myth: 'A subquery always runs once, before the outer query.',
    truth: 'Only an uncorrelated one does. A subquery that mentions the outer row (`i.student_id = o.id`) runs again for every outer row: seven runs for seven students. That is fine on Harmony and worth noticing on a big table.',
  },
};
