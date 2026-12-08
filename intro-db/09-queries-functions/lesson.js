// Week 9 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 09).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-09', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-09'],   // the walkthrough, the playground and the predict challenge
  objective: 'Combine query results with **UNION**, **UNION ALL**, **INTERSECT** and **EXCEPT**, and transform values row by row with string, date, math and control-flow functions (`CASE`, `IF`, `COALESCE`).',
  question: 'Why does a `CASE` that tests `price >= 20` before `price >= 25` never label any lesson \'premium\'?',
  explanation: `Last week a join put columns **side by side**. This week the set operators put whole results **on top of each other**. Both queries must return the same number of columns (otherwise Error 1222), and the column names come from the first query.

- \`UNION ALL\` stacks both results exactly as they are.
- \`UNION\` does the same, then removes duplicate rows (extra work, so use UNION ALL when duplicates are impossible or wanted).
- \`INTERSECT\` keeps the rows that are in both results, \`EXCEPT\` the rows of the first that are not in the second. MySQL has had both since 8.0.31.

MySQL has no \`FULL OUTER JOIN\`; you build one as a LEFT JOIN \`UNION\` a RIGHT JOIN of the same tables.

The second half of the week is **functions**, which compute a value for every row: strings (\`CONCAT_WS\`, \`SUBSTRING_INDEX\`, \`CHAR_LENGTH\`, \`LPAD\`), dates (\`DATEDIFF\`, \`DATE_ADD\`, \`DAYNAME\`, \`DATE_FORMAT\`), maths (\`ROUND\`, \`TRUNCATE\`, \`CEIL\`, \`FLOOR\`) and control flow (\`IF\`, \`CASE\`, \`IFNULL\`, \`COALESCE\`, \`NULLIF\`). They nest: the inner call runs first.

The question is about control flow. \`CASE\` tests its \`WHEN\` branches **from the top and stops at the first true one**. A 25.00 lesson already passes \`price >= 20\`, so it is labelled standard and the premium branch is never reached. Order the branches from the most specific to the most general.`,
  terms: [
    { term: 'UNION ALL', def: 'Stacks two results, duplicates included. Lejla\'s students (1, 3, 2, 1) UNION ALL Damir\'s (2, 4, 5, 3) = 8 rows.' },
    { term: 'UNION', def: 'Stacks and removes duplicate rows: the same two lists give 5 students. Same number of columns in both queries, names from the first.' },
    { term: 'INTERSECT', def: 'Rows in both results: students 2 and 3 learn with both teachers.' },
    { term: 'EXCEPT', def: 'Rows of the first result that are not in the second: student 1. Not symmetric: swapped, the answer is 4 and 5.' },
    { term: 'String functions', def: '`CONCAT_WS(\', \', last_name, first_name)` joins with a separator; `SUBSTRING_INDEX(email, \'@\', 1)` cuts at a character; `CHAR_LENGTH` counts characters, `LENGTH` bytes; `LPAD(id, 4, \'0\')` pads.' },
    { term: 'Date functions', def: '`DATEDIFF(a, b)` days between; `DATE_ADD(starts_at, INTERVAL minutes MINUTE)` end time; `DAYNAME`, `DATE_FORMAT(d, \'%d.%m.%Y\')`.' },
    { term: 'Math functions', def: '`ROUND(18.75, 1)` = 18.8, `TRUNCATE(18.75, 1)` = 18.7, `CEIL` = 19, `FLOOR` = 18, `MOD(10, 3)` = 1.' },
    { term: 'IF and CASE', def: '`IF(cond, a, b)` for two outcomes; `CASE WHEN … THEN … WHEN … THEN … ELSE … END` for more. The first true WHEN wins.' },
    { term: 'IFNULL, COALESCE, NULLIF', def: '`IFNULL(x, y)`: y when x is NULL. `COALESCE(a, b, c)`: the first non-NULL. `NULLIF(a, b)`: NULL when a = b.' },
  ],
  diagrams: [{
    title: 'Joins go sideways, set operators go down',
    steps: [
      { label: 'JOIN', sub: 'more columns: rows matched side by side' },
      { label: 'UNION ALL', sub: 'more rows: 4 + 4 = 8', kind: 'db' },
      { label: 'UNION', sub: 'duplicates removed: 5', kind: 'db' },
      { label: 'INTERSECT / EXCEPT', sub: 'in both: 2 · only in the first: 1', kind: 'ok' },
    ],
    note: 'Every query in a UNION must return the same number of columns.',
  }],
  walkthroughIntro: 'Reset the lab and open a prompt in `harmony` (`./intro-db/lab/lab.sh shell`).',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Lejla\'s students, then Damir\'s: `SELECT student_id FROM lessons WHERE teacher_id = 1 UNION ALL SELECT student_id FROM lessons WHERE teacher_id = 2 ORDER BY 1;`', expected: '8 rows: 1, 1, 2, 2, 3, 3, 4, 5.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Replace `UNION ALL` with `UNION`, then with `INTERSECT`, then with `EXCEPT`.', expected: '1, 2, 3, 4, 5 · then 2, 3 · then 1.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Mismatched columns: `SELECT first_name, email FROM students UNION SELECT full_name FROM teachers;`', expected: '`ERROR 1222`: The used SELECT statements have a different number of columns.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Label the lessons: `SELECT id, price, CASE WHEN price >= 25 THEN \'premium\' WHEN price >= 20 THEN \'standard\' ELSE \'short\' END AS band FROM lessons;`', expected: '4 premium (2, 5, 7, 10), 3 standard (1, 4, 9), 3 short (3, 6, 8).' },
    { actor: 'You', screen: 'mysql prompt', action: 'Lesson 1 in detail: `SELECT DAYNAME(starts_at), DATE_FORMAT(starts_at, \'%d.%m.%Y %H:%i\'), DATE_ADD(starts_at, INTERVAL minutes MINUTE) FROM lessons WHERE id = 1;`', expected: 'Monday · 05.10.2026 16:00 · 2026-10-05 16:45:00.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Characters or bytes? `SELECT last_name, CHAR_LENGTH(last_name), LENGTH(last_name) FROM students WHERE id = 6;`', expected: 'Đurić · **5** characters · **7** bytes (Đ and ć take two bytes each in utf8mb4).' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · one contact list from two tables', text: `SELECT first_name, email FROM students
UNION ALL
SELECT full_name, email FROM teachers;
-- 9 rows; the columns are called first_name and email, from the first SELECT` },
      { label: 'SQL · FULL OUTER JOIN, built from two halves', text: `SELECT s.first_name, l.id FROM students s LEFT JOIN lessons l ON s.id = l.student_id
UNION
SELECT s.first_name, l.id FROM students s RIGHT JOIN lessons l ON s.id = l.student_id;
-- after adding Tarik: 11 rows. Every lesson has a student, so the right half adds nothing new.` },
      { label: 'SQL · NULL helpers on the Week 8 LEFT JOIN', text: `SELECT s.first_name, COALESCE(l.status, 'no lessons') AS status
FROM students s LEFT JOIN lessons l ON s.id = l.student_id
WHERE s.id = 7;                       -- Tarik · no lessons` },
    ],
    tables: [
      { caption: 'Functions, as observed', head: ['Expression', 'Result'], rows: [['`CONCAT_WS(\', \', last_name, first_name)` for student 1', 'Begić, Amar'], ['`SUBSTRING_INDEX(email, \'@\', 1)` for student 1', 'amar'], ['`LPAD(id, 4, \'0\')` for student 1', '0001'], ['`DATEDIFF` lesson 9 − lesson 1', '42 days'], ['`ROUND / TRUNCATE / CEIL / FLOOR` of 18.75', '18.8 / 18.7 / 19 / 18'], ['`IF(status = \'done\', \'paid\', \'open\')`', '7 paid, 3 open'], ['`NULLIF(minutes, 60)`', 'NULL for the 4 one-hour lessons']] },
      { caption: 'Set operators on Lejla\'s and Damir\'s students (observed)', head: ['Operator', 'Rows', 'Values'], rows: [['UNION ALL', '8', '1, 1, 2, 2, 3, 3, 4, 5'], ['UNION', '5', '1, 2, 3, 4, 5'], ['INTERSECT', '2', '2, 3'], ['EXCEPT (Lejla − Damir)', '1', '1'], ['EXCEPT (Damir − Lejla)', '2', '4, 5']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Students / teachers', '6 / 3'], ['Lessons', '10'], ['Teachers', '1 Lejla, 2 Damir, 3 Sara']] },
    steps: [
      { actor: 'You', do: 'Build one list of everyone at Harmony: students\' first names and teachers\' full names, with their email.' },
      { actor: 'You', do: 'Find the students who learn with Damir but never with Lejla.', predict: 'Which student ids, and does the order of the two SELECTs matter?' },
      { actor: 'You', do: 'Show each lesson\'s id, its end time, and the label paid/open from its status.' },
      { actor: 'You', do: 'Show every student as `Last, First` with only the part of their email before the @.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Everyone at Harmony', '9 rows'], ['Damir but not Lejla', '4, 5 (Lana, Mirza); swapped it is 1'], ['End time of lesson 1', '2026-10-05 16:45:00'], ['paid / open', '7 / 3'], ['Student 1', 'Begić, Amar · amar']] }],
    explain: 'EXCEPT keeps what is in the first result and not in the second, so swapping the queries asks a different question. The end time is a function of two columns of the same row, `DATE_ADD(starts_at, INTERVAL minutes MINUTE)`, so it never needs to be stored.',
  },
  checks: [
    { predict: true, q: 'Lejla\'s students are 1, 3, 2, 1 and Damir\'s are 2, 4, 5, 3. How many rows does UNION return?', options: ['8', '5', '2'], answer: 1, why: 'Observed: 5 (1, 2, 3, 4, 5). UNION ALL would give 8, INTERSECT 2.' },
    { q: '`SELECT first_name, email FROM students UNION SELECT full_name FROM teachers;` What happens?', options: ['The missing column is NULL', 'Error 1222: different number of columns', 'It returns only first_name'], answer: 1, why: 'Every SELECT in a UNION must return the same number of columns.' },
    { q: 'After a LEFT JOIN, Tarik\'s lesson status is NULL. Which expression shows \'no lessons\' instead?', options: ['`NULLIF(l.status, \'no lessons\')`', '`COALESCE(l.status, \'no lessons\')`', '`IF(l.status = NULL, \'no lessons\', l.status)`'], answer: 1, why: 'COALESCE returns its first non-NULL argument. `= NULL` is never true, and NULLIF does the opposite job.' },
  ],
  misconception: {
    myth: 'UNION and UNION ALL are the same; ALL is just longer to type.',
    truth: 'UNION removes duplicate rows and UNION ALL does not: 5 rows against 8 on the same two lists. Removing duplicates means comparing rows, so UNION ALL is also cheaper when you know duplicates cannot happen or you want them.',
  },
};
