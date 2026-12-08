// Week 14 of "Intro to dB": revision for the final exam. Every result here was observed in the lab
// (intro-db/lab/check-labs.sh, section 14). The practice tasks are this site's own, on Harmony.
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-14', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-14'],   // the walkthrough, the playground and the predict challenge
  objective: 'Revise the whole course in one place: recall what each week taught, turn a question in words into one SELECT that combines **joins, functions, GROUP BY / HAVING, subqueries and window functions**, and avoid the mistakes that cost the most points.',
  question: '"For every city, how many lessons (not cancelled) did its students take, and what did they spend?" Which clause does each part of that sentence become?',
  explanation: `The exam questions are mostly **one query built from several weeks**. The safest way in is to translate the sentence part by part before you type:

- **"for every city"**: the groups, \`GROUP BY s.city\`. Every selected column is either grouped or inside an aggregate (Week 10).
- **"its students took"**: the city is in \`students\`, the lessons in \`lessons\`, so you need a JOIN on the key: \`lessons l JOIN students s ON s.id = l.student_id\` (Week 8).
- **"not cancelled"**: a condition on single rows, so \`WHERE l.status <> 'cancelled'\`, before grouping.
- **"how many … what did they spend"**: the aggregates, \`COUNT(*)\` and \`SUM(l.price)\`, with the names asked for (\`AS lessons\`, \`AS spent\`).
- a condition on a total ("only cities that spent more than 30") would go in \`HAVING\`; an order ("most first") in \`ORDER BY\`.

Answer on Harmony: Sarajevo 5 lessons, 103.75; Mostar 2, 40.00; Zenica 1, 28.50; Tuzla 1, 25.00.

Then **check before you hand in**: count the rows you expect, run the WHERE as a plain SELECT, and compare a total with a number you can add up by hand. Every week of the course is recapped below, with a link back to it, and the walkthrough is a set of exam-style practice tasks with worked answers.`,
  terms: [
    { term: 'Week 1 · Data and databases', def: 'Data with context becomes information; a DBMS stores it in tables of rows and columns. [Week 1](../01-data-and-databases/)' },
    { term: 'Week 2 · Data modeling', def: 'Entities, relationships, cardinality; 1NF, 2NF, 3NF store each fact once. [Week 2](../02-data-modeling/)' },
    { term: 'Week 3 · Data types', def: '`INT`, `DECIMAL(6,2)` for money (never FLOAT), `VARCHAR(n)`, `DATE`/`DATETIME`, `ENUM`. [Week 3](../03-data-types/)' },
    { term: 'Week 4 · Database design', def: 'Naming, utf8mb4 and collations, InnoDB, foreign keys with RESTRICT or CASCADE. [Week 4](../04-database-design/)' },
    { term: 'Week 5 · DDL', def: '`CREATE`, `ALTER`, `DROP`, `RENAME`, `TRUNCATE` (DDL commits on the spot). [Week 5](../05-ddl/)' },
    { term: 'Week 6 · DCL, constraints, indexes', def: '`GRANT`/`REVOKE`, `NOT NULL`, `UNIQUE`, `CHECK`, indexes and `EXPLAIN`. [Week 6](../06-dcl-constraints-indexes/)' },
    { term: 'Week 7 · CRUD', def: '`INSERT`, `SELECT … WHERE … ORDER BY … LIMIT`, `UPDATE`/`DELETE` with the WHERE you tested first. [Week 7](../07-crud/)' },
    { term: 'Week 8 · JOINs', def: 'INNER keeps pairs, LEFT keeps every left row (NULLs), CROSS is n × m, a self join uses two aliases. Right-table filters after a LEFT JOIN belong in ON. [Week 8](../08-joins/)' },
    { term: 'Week 9 · Merging queries, functions', def: '`UNION` (no duplicates) / `UNION ALL`, `INTERSECT`, `EXCEPT`; `CONCAT_WS`, `DATE_ADD`, `ROUND`, `CASE`, `COALESCE`. [Week 9](../09-queries-functions/)' },
    { term: 'Week 10 · Aggregates', def: '`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`; `GROUP BY`; `HAVING` filters groups, WHERE filters rows. [Week 10](../10-aggregates/)' },
    { term: 'Week 11 · Subqueries', def: 'Scalar `(SELECT AVG …)`, lists with `IN`/`ANY`/`ALL`, `EXISTS`, derived tables, correlated subqueries; `NOT IN` breaks on NULL. [Week 11](../11-subqueries/)' },
    { term: 'Week 12 · Window functions', def: '`OVER (PARTITION BY … ORDER BY …)` keeps every row: running totals, `ROW_NUMBER`/`RANK`/`DENSE_RANK`, `LAG`. [Week 12](../12-window-functions/)' },
    { term: 'Week 13 · Transactions', def: '`START TRANSACTION` … `COMMIT`/`ROLLBACK`, `SAVEPOINT`; ACID; a failed statement does not roll back for you. [Week 13](../13-transactions/)' },
  ],
  diagrams: [{
    title: 'Every clause, in the order MySQL runs it',
    steps: [
      { label: 'FROM + JOIN', sub: 'which rows exist (Week 8)' },
      { label: 'WHERE', sub: 'keep single rows (Week 7)' },
      { label: 'GROUP BY + aggregates', sub: 'one row per group (Week 10)', kind: 'db' },
      { label: 'HAVING', sub: 'keep groups (Week 10)', kind: 'db' },
      { label: 'window functions', sub: 'values over rows (Week 12)', kind: 'db' },
      { label: 'SELECT, ORDER BY, LIMIT', sub: 'names, order, how many', kind: 'ok' },
    ],
    note: 'A clause can only use what an earlier one produced: no aggregate in WHERE, no window function in WHERE or HAVING.',
  }],
  walkthroughIntro: 'Exam-style practice on the baseline. Reset the lab, open a prompt (`./intro-db/lab/lab.sh shell`), and try each task yourself before you read the query.',
  walkthrough: [
    { actor: 'Task 1', screen: 'join + WHERE + GROUP BY', action: 'For every city: lessons (not cancelled) and the amount spent, most first. `SELECT s.city, COUNT(*) AS lessons, SUM(l.price) AS spent FROM lessons l JOIN students s ON s.id = l.student_id WHERE l.status <> \'cancelled\' GROUP BY s.city ORDER BY spent DESC;`', expected: 'Sarajevo 5 · 103.75, Mostar 2 · 40.00, Zenica 1 · 28.50, Tuzla 1 · 25.00.' },
    { actor: 'Task 2', screen: 'LEFT JOIN + COALESCE + CASE', action: 'For every student: finished lessons, total spent on them, and a column `regular` that says yes when they spent more than 25. `SELECT s.first_name, COUNT(l.id) AS lessons, COALESCE(SUM(l.price), 0) AS spent, CASE WHEN SUM(l.price) > 25 THEN \'yes\' ELSE \'no\' END AS regular FROM students s LEFT JOIN lessons l ON l.student_id = s.id AND l.status = \'done\' GROUP BY s.id, s.first_name;`', expected: '6 rows; regular = yes only for Ena (2 lessons, 40.00) and Nina (1, 28.50).' },
    { actor: 'Task 3', screen: 'GROUP BY + window', action: 'For every instrument: lessons, average price, and its place by average price. `SELECT i.name, COUNT(*) AS lessons, AVG(l.price) AS avg_price, DENSE_RANK() OVER (ORDER BY AVG(l.price) DESC) AS place FROM instruments i JOIN lessons l ON l.instrument_id = i.id GROUP BY i.id, i.name ORDER BY place;`', expected: 'Drums 1 · 25.000000 · 1, Violin 2 · 24.940000 · 2, Guitar 3 · 22.916667 · 3, Piano 4 · 18.750000 · 4.' },
    { actor: 'Task 4', screen: 'aggregate inside a window', action: 'Revenue per month (not cancelled) with a running total. `SELECT DATE_FORMAT(starts_at, \'%Y-%m\') AS month, SUM(price) AS revenue, SUM(SUM(price)) OVER (ORDER BY DATE_FORMAT(starts_at, \'%Y-%m\')) AS running FROM lessons WHERE status <> \'cancelled\' GROUP BY month;`', expected: '2026-10 · 149.75 · 149.75, 2026-11 · 47.50 · 197.25.' },
    { actor: 'Task 5', screen: 'HAVING + COUNT(DISTINCT)', action: 'Students who learn more than one instrument. `SELECT s.first_name, COUNT(DISTINCT l.instrument_id) AS instruments FROM students s JOIN lessons l ON l.student_id = s.id GROUP BY s.id, s.first_name HAVING instruments > 1;`', expected: 'Amar, Ena, Kenan, with 2 each.' },
    { actor: 'Task 6', screen: 'correlated subquery', action: 'Lessons that cost more than the average lesson of the same instrument. `SELECT id, price FROM lessons o WHERE price > (SELECT AVG(price) FROM lessons i WHERE i.instrument_id = o.instrument_id);`', expected: '1, 2, 7, 9, 10.' },
    { actor: 'Task 7', screen: 'EXCEPT', action: 'Cities with no booked lesson. `SELECT city FROM students EXCEPT SELECT s.city FROM students s JOIN lessons l ON l.student_id = s.id WHERE l.status = \'booked\' ORDER BY city;`', expected: 'Mostar, Tuzla, Zenica.' },
  ],
  behind: {
    title: 'Common mistakes that cost points',
    excerpts: [
      { label: 'SQL · each mistake and what MySQL does (observed)', text: `SELECT teacher_id, student_id, COUNT(*) FROM lessons GROUP BY teacher_id;   -- ERROR 1055: student_id is not grouped
SELECT teacher_id FROM lessons WHERE SUM(price) > 50 GROUP BY teacher_id;    -- ERROR 1111: aggregate in WHERE
SELECT id FROM students JOIN lessons ON students.id = lessons.student_id;    -- ERROR 1052: which id?
SELECT first_name, email FROM students UNION SELECT full_name FROM teachers; -- ERROR 1222: column counts differ
SELECT id FROM lessons WHERE RANK() OVER (ORDER BY price) = 1;               -- ERROR 3593: window function in WHERE
SELECT first_name FROM students WHERE id = (SELECT student_id FROM lessons); -- ERROR 1242: more than one row` },
      { label: 'SQL · silent mistakes: no error, wrong answer', text: `-- a LEFT JOIN undone by WHERE (Week 8): 2 rows instead of every student
SELECT s.first_name, l.id FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE l.status = 'booked';
-- = NULL is never true (Week 7): 0 rows
SELECT COUNT(*) FROM lessons WHERE status = NULL;
-- BETWEEN on a DATETIME stops at midnight (Week 7): 3 rows, lesson 4 at 18:00 on the 7th is missing
SELECT COUNT(*) FROM lessons WHERE starts_at BETWEEN '2026-10-05' AND '2026-10-07';` },
    ],
    tables: [
      { caption: 'Which tool for which wording', head: ['The question says', 'Reach for', 'Week'], rows: [['"for every …"', 'GROUP BY', '10'], ['"only those with a total / count …"', 'HAVING', '10'], ['"including those with none"', 'LEFT JOIN + COALESCE / COUNT(col)', '8, 9, 10'], ['"more than the average (of its group)"', 'scalar or correlated subquery', '11'], ['"rank", "running total", "previous"', 'window function', '12'], ['"in both lists / in one but not the other"', 'INTERSECT / EXCEPT', '9'], ['"a column saying yes/no"', 'CASE or IF', '9'], ['"both changes or neither"', 'a transaction', '13']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Teachers / instruments / students / lessons', '3 / 4 / 6 / 10'], ['Lessons done / booked / cancelled', '7 / 2 / 1'], ['Time to aim for', '30 minutes, no notes']] },
    steps: [
      { actor: 'You', do: 'A mock exam on the baseline. Write each query without looking back, then compare with the expected results. 1) For every teacher (full name): lessons and total price of all their lessons, only teachers whose total is more than 50, highest total first.' },
      { actor: 'You', do: '2) For every student (first name): the date of their first and their last lesson.' },
      { actor: 'You', do: '3) The lessons that cost the same as the most expensive lesson of their teacher, with a correlated subquery.', predict: 'How many rows, and why can one teacher contribute more than one?' },
      { actor: 'You', do: '4) Number each teacher\'s lessons in date order, and show the price of that teacher\'s previous lesson next to each.' },
    ],
    expected: [{ head: ['Task', 'Expected'], rows: [['1 · teachers over 50', 'Damir Kovač 4 · 93.75, Lejla Hodžić 4 · 75.00 (Sara, 49.88, is left out)'], ['2 · Amar first / last', '2026-10-05 16:00:00 / 2026-11-16 16:00:00'], ['3 · top price per teacher', '6 rows: 1, 9 (Lejla 22.50), 2, 5, 10 (Damir 25.00), 7 (Sara 28.50)'], ['4 · Damir\'s lessons', '2, 5, 6, 10 numbered 1–4; previous price NULL, 25.00, 25.00, 18.75']] }],
    explain: 'Task 1 needs HAVING because 50 is a limit on a total. Task 3 returns every lesson that ties for its teacher\'s top price: Lejla has two at 22.50 and Damir three at 25.00. Task 4 is two window functions over the same window: `ROW_NUMBER() OVER w, LAG(price) OVER w … WINDOW w AS (PARTITION BY teacher_id ORDER BY starts_at)`.',
  },
  checks: [
    { predict: true, q: '"For every instrument, lessons and average price." How many rows does the result have on the baseline?', options: ['10, one per lesson', '4, one per instrument', '1'], answer: 1, why: '"For every instrument" is GROUP BY, one row per group. Observed: 4 rows (Piano, Guitar, Violin, Drums).' },
    { q: '"Only the teachers whose lessons add up to more than 50." Where does that condition go?', options: ['WHERE SUM(price) > 50', 'HAVING SUM(price) > 50', 'ON SUM(price) > 50'], answer: 1, why: 'It is about a group\'s total, which exists only after GROUP BY. In WHERE it is Error 1111.' },
    { q: 'You need every student, including those with no finished lesson, with their number of finished lessons. Which is right?', options: ['`JOIN … WHERE l.status = \'done\'` and `COUNT(*)`', '`LEFT JOIN … ON … AND l.status = \'done\'` and `COUNT(l.id)`', '`LEFT JOIN … WHERE l.status = \'done\'` and `COUNT(*)`'], answer: 1, why: 'The status test in ON keeps students without a match, and COUNT(l.id) gives them 0 where COUNT(*) would give 1 (Weeks 8 and 10).' },
  ],
  misconception: {
    myth: 'If the query runs without an error, the answer is right.',
    truth: 'The costly mistakes are silent: a LEFT JOIN turned into an INNER JOIN by WHERE, `= NULL`, a DATETIME BETWEEN that stops at midnight, COUNT(*) where COUNT(col) was meant, UNION where duplicates mattered. Before you hand in, predict the row count and check one total by hand.',
  },
};
