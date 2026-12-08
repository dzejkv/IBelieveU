// Week 10 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 10).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-10', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-10'],   // the walkthrough, the playground and the predict challenge
  objective: 'Summarize many rows with **COUNT**, **SUM**, **AVG**, **MIN** and **MAX**, produce one row per group with **GROUP BY**, and filter those groups with **HAVING**, knowing exactly when each clause runs.',
  question: 'Why does `SELECT teacher_id FROM lessons WHERE SUM(price) > 50 GROUP BY teacher_id;` fail, and where does that condition belong?',
  explanation: `An **aggregate function** turns many rows into one value: \`COUNT(*)\` counts rows, \`SUM\` and \`AVG\` add and average a column, \`MIN\` and \`MAX\` pick the extremes. Without \`GROUP BY\` the whole table is one group, so Harmony's ten lessons collapse into one row: 10 lessons, 218.63 in total, an average of 21.863000 (MySQL gives an average of a \`DECIMAL(6,2)\` four extra decimals).

\`GROUP BY teacher_id\` makes one group per teacher, and the aggregates run once per group. Each result row describes a whole group, so every column in the SELECT must be either in GROUP BY or inside an aggregate; otherwise MySQL cannot know which row's value to show and refuses (Error 1055, \`ONLY_FULL_GROUP_BY\`).

The clauses take effect in this order: **FROM → WHERE → GROUP BY → aggregates → HAVING → SELECT → ORDER BY → LIMIT**.

That order answers the question. \`WHERE\` looks at single rows, before any group exists, so it cannot use \`SUM\` (Error 1111, invalid use of group function). A condition on a group's total belongs in \`HAVING\`, which runs after the aggregates: \`WHERE status = 'done' GROUP BY teacher_id HAVING SUM(price) > 50\` keeps Lejla (52.50) and Damir (68.75).`,
  terms: [
    { term: 'COUNT', def: '`COUNT(*)` counts rows; `COUNT(col)` counts rows where col is not NULL; `COUNT(DISTINCT col)` counts different values (3 teachers have lessons).' },
    { term: 'SUM, AVG', def: 'Add or average a column, skipping NULLs. AVG of a DECIMAL(6,2) has 6 decimals: 21.863000.' },
    { term: 'MIN, MAX', def: 'The smallest and largest value: 15.00 and 28.50 for the lesson prices. They work on dates and text too.' },
    { term: 'GROUP_CONCAT', def: 'Joins a group\'s values into one string: `GROUP_CONCAT(first_name ORDER BY first_name)` gives Amar,Kenan,Mirza for Sarajevo.' },
    { term: 'GROUP BY', def: 'One result row per distinct value: `GROUP BY teacher_id` gives 3 rows. Several columns make finer groups.' },
    { term: 'HAVING', def: 'Filters groups after the aggregates: `HAVING SUM(price) > 50`. WHERE filters rows before grouping.' },
    { term: 'ONLY_FULL_GROUP_BY', def: 'MySQL\'s default rule: a selected column that is neither grouped nor aggregated is refused (Error 1055).' },
    { term: 'Logical order', def: 'FROM → WHERE → GROUP BY → aggregates → HAVING → SELECT → ORDER BY → LIMIT.' },
  ],
  diagrams: [{
    title: 'When each clause runs',
    steps: [
      { label: 'WHERE', sub: 'rows: status = done (7 of 10)' },
      { label: 'GROUP BY', sub: 'one group per teacher (3)' },
      { label: 'SUM / COUNT', sub: '52.50 · 68.75 · 28.50', kind: 'db' },
      { label: 'HAVING', sub: 'groups: earned > 50 (2)', kind: 'ok' },
    ],
    note: 'WHERE never sees a group; HAVING never sees a single row.',
  }],
  walkthroughIntro: 'Reset the lab and open a prompt in `harmony` (`./intro-db/lab/lab.sh shell`).',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'The whole table: `SELECT COUNT(*), SUM(price), AVG(price), MIN(price), MAX(price) FROM lessons;`', expected: '10 · 218.63 · 21.863000 · 15.00 · 28.50.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Per teacher, finished lessons only: `SELECT teacher_id, COUNT(*), SUM(price) FROM lessons WHERE status = \'done\' GROUP BY teacher_id;`', expected: '1: 3, 52.50 · 2: 3, 68.75 · 3: 1, 28.50.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Try the total in WHERE: `SELECT teacher_id FROM lessons WHERE SUM(price) > 50 GROUP BY teacher_id;`', expected: '`ERROR 1111`: Invalid use of group function.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Move it to HAVING: `… WHERE status = \'done\' GROUP BY teacher_id HAVING SUM(price) > 50;`', expected: 'Teachers 1 and 2.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Select a column you did not group: `SELECT teacher_id, student_id, COUNT(*) FROM lessons GROUP BY teacher_id;`', expected: '`ERROR 1055`: … not in GROUP BY … incompatible with sql_mode=only_full_group_by.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Who lives where: `SELECT city, COUNT(*), GROUP_CONCAT(first_name ORDER BY first_name) FROM students GROUP BY city ORDER BY city;`', expected: '4 cities: Mostar 1 (Ena), Sarajevo 3 (Amar,Kenan,Mirza), Tuzla 1 (Lana), Zenica 1 (Nina).' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · grouping across a join, with names', text: `SELECT t.full_name, COUNT(*) AS lessons, SUM(l.price) AS earned
FROM lessons l JOIN teachers t ON t.id = l.teacher_id
WHERE l.status = 'done'
GROUP BY t.id, t.full_name
HAVING earned > 50
ORDER BY earned DESC;
-- Damir Kovač 3 68.75 · Lejla Hodžić 3 52.50` },
      { label: 'SQL · COUNT(*) or COUNT(column)? (after adding Tarik)', text: `SELECT s.first_name, COUNT(*) AS star, COUNT(l.id) AS lessons
FROM students s LEFT JOIN lessons l ON s.id = l.student_id
GROUP BY s.id, s.first_name;
-- Tarik: star 1, lessons 0. COUNT(*) counts his NULL-padded row; COUNT(l.id) skips the NULL.` },
    ],
    tables: [
      { caption: 'Groups, as observed', head: ['Query', 'Result'], rows: [['lessons per status (count, minutes)', 'booked 2, 105 · cancelled 1, 45 · done 7, 330'], ['minutes per student, most first', 'Amar 135, then Ena and Kenan 90'], ['`COUNT(DISTINCT teacher_id)`', '3'], ['average done lesson', '21.392857'], ['average per teacher, done', '17.500000 · 22.916667 · 28.500000']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Lessons', '10 (7 done, 2 booked, 1 cancelled)'], ['Teachers', '3'], ['Students', '6']] },
    steps: [
      { actor: 'You', do: 'Find the total and the average price of the finished lessons.' },
      { actor: 'You', do: 'For each teacher, by name, count their finished lessons and add up what they earned.' },
      { actor: 'You', do: 'Keep only the teachers who earned more than 50.', predict: 'Which teachers are left?' },
      { actor: 'You', do: 'Count the minutes every student has booked or played, most minutes first.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Done lessons: total / average', '149.75 / 21.392857'], ['Per teacher', 'Lejla 3 · 52.50, Damir 3 · 68.75, Sara 1 · 28.50'], ['Earned more than 50', 'Damir, Lejla'], ['Most minutes', 'Amar, 135']] }],
    explain: 'Grouping by `t.id, t.full_name` (not just the name) keeps two teachers with the same name apart and satisfies ONLY_FULL_GROUP_BY. The 50 test is about a group\'s total, so it can only go in HAVING.',
  },
  checks: [
    { predict: true, q: 'Done lessons per teacher: Lejla 52.50, Damir 68.75, Sara 28.50. How many rows does `HAVING SUM(price) > 50` return?', options: ['3', '2', '1'], answer: 1, why: 'Observed: 2 (Lejla and Damir). HAVING drops Sara\'s group after the sums are made.' },
    { q: 'Why does `WHERE SUM(price) > 50` fail?', options: ['SUM only works in HAVING', 'WHERE runs on single rows, before any group exists (Error 1111)', 'price is DECIMAL'], answer: 1, why: 'WHERE comes before GROUP BY, so there is no sum yet. Aggregates can appear in SELECT, HAVING and ORDER BY.' },
    { q: 'After a LEFT JOIN, Tarik has no lessons. What do `COUNT(*)` and `COUNT(l.id)` give for him?', options: ['0 and 0', '1 and 0', '1 and 1'], answer: 1, why: 'COUNT(*) counts the NULL-padded row; COUNT(l.id) skips NULLs. Observed: 1 and 0.' },
  ],
  misconception: {
    myth: 'HAVING is just another WHERE; use whichever you like.',
    truth: 'WHERE filters **rows** before grouping and cannot see aggregates; HAVING filters **groups** after them. Filter rows in WHERE whenever you can: fewer rows go into the groups, and the meaning is clearer.',
  },
};
