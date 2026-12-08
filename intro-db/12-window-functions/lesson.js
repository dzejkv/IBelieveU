// Week 12 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 12).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-12', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-12'],   // the walkthrough, the playground and the predict challenge
  objective: 'Compute values over a **window** of rows without collapsing them: `OVER (PARTITION BY … ORDER BY …)`, running totals, **ROW_NUMBER / RANK / DENSE_RANK**, **LAG / LEAD**, and the frame that decides which rows count.',
  question: '`SUM(price) OVER (ORDER BY price)`: why do the two 15.00 lessons both show a running total of 30.00, instead of 15.00 and then 30.00?',
  explanation: `GROUP BY answers "how much per teacher?" by collapsing each group into one row. A **window function** computes the same kind of value but **keeps every row** and writes the answer next to it, so a row can be compared with its group: this lesson cost 25.00, its teacher's total is 68.75.

\`OVER (…)\` defines the window of each row:
- \`PARTITION BY teacher_id\` splits the rows into groups; the calculation starts again in each one. Without it, the window is the whole result.
- \`ORDER BY\` inside OVER sets the order within the window. For SUM it turns a total into a **running total**; for ROW_NUMBER, RANK and LAG it is what "first" and "previous" mean.
- a **frame** (\`ROWS BETWEEN … AND …\`) narrows the window to some rows around the current one.

Window functions run after WHERE, GROUP BY and HAVING, just before ORDER BY, so you cannot filter on them in WHERE (Error 3593); wrap the query in a derived table and filter outside.

The question is about the frame. With ORDER BY and no frame, MySQL uses \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`, and RANGE treats all rows with the **same ORDER BY value** as one step. Lessons 3 and 8 both cost 15.00, so each sees both: 30.00. Write \`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` (and add a tie-breaker like \`id\` to the ORDER BY) to count row by row: 15.00, then 30.00.`,
  terms: [
    { term: 'Window function', def: 'A function with `OVER (…)`: it computes a value for each row from a set of rows, and keeps all rows.' },
    { term: 'PARTITION BY', def: 'Splits the rows into independent windows, like GROUP BY without collapsing. `SUM(price) OVER (PARTITION BY teacher_id)` puts 68.75 on each of Damir\'s rows.' },
    { term: 'ORDER BY in OVER', def: 'Orders each window. `SUM(price) OVER (ORDER BY starts_at)` is a running total: 22.50, 47.50, … 149.75.' },
    { term: 'ROW_NUMBER', def: '1, 2, 3 … within the window, even for ties (add a tie-breaker so the order is fixed).' },
    { term: 'RANK, DENSE_RANK', def: 'Ties share a rank. RANK then skips (1, 1, 3); DENSE_RANK does not (1, 1, 2).' },
    { term: 'LAG, LEAD', def: 'The value from the previous / next row of the window: `LAG(price) OVER (ORDER BY starts_at)`. The first row\'s LAG is NULL.' },
    { term: 'Frame', def: '`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` counts rows one by one. The default with ORDER BY is RANGE, which includes every row with the same value.' },
    { term: 'Named window', def: '`… OVER w … WINDOW w AS (PARTITION BY teacher_id ORDER BY price DESC)` reuses one definition for several functions.' },
  ],
  diagrams: [{
    title: 'Where window functions run',
    steps: [
      { label: 'FROM, WHERE', sub: 'finished lessons only (7)' },
      { label: 'GROUP BY, HAVING', sub: 'none here' },
      { label: 'OVER (…)', sub: 'every row gets its value', kind: 'db' },
      { label: 'ORDER BY, LIMIT', sub: 'then the final order', kind: 'ok' },
    ],
    note: 'That is why WHERE cannot use a window function (Error 3593).',
  }],
  walkthroughIntro: 'Reset the lab and open a prompt in `harmony` (`./intro-db/lab/lab.sh shell`). All queries use the 7 finished lessons.',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Each lesson with its teacher\'s total: `SELECT id, teacher_id, price, SUM(price) OVER (PARTITION BY teacher_id) AS teacher_total FROM lessons WHERE status = \'done\';`', expected: '7 rows (not 3): Lejla\'s three show 52.50, Damir\'s three 68.75, Sara\'s one 28.50.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Running total by date: `SELECT id, price, SUM(price) OVER (ORDER BY starts_at) AS running FROM lessons WHERE status = \'done\';`', expected: '22.50, 47.50, 62.50, 87.50, 106.25, 134.75, 149.75.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Ties: `SELECT id, teacher_id, price, RANK() OVER w, DENSE_RANK() OVER w FROM lessons WHERE status = \'done\' WINDOW w AS (PARTITION BY teacher_id ORDER BY price DESC);`', expected: 'Damir: lessons 2 and 5 (25.00) rank 1 and 1, lesson 6: RANK **3**, DENSE_RANK **2**.' },
    { actor: 'You', screen: 'mysql prompt', action: 'The previous lesson\'s price: `SELECT id, price, LAG(price) OVER (ORDER BY starts_at) AS previous FROM lessons WHERE status = \'done\';`', expected: 'NULL, 22.50, 25.00, 15.00, 25.00, 18.75, 28.50.' },
    { actor: 'You', screen: 'mysql prompt', action: 'The frame: `SELECT id, price, SUM(price) OVER (ORDER BY price) FROM lessons WHERE status = \'done\';`, then add `, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` after `ORDER BY price`.', expected: 'Lessons 3 and 8: 30.00 and 30.00 with the default RANGE frame; 15.00 and 30.00 with ROWS.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Filter on it in WHERE: `SELECT id FROM lessons WHERE RANK() OVER (ORDER BY price) = 1;`', expected: '`ERROR 3593`: You cannot use the window function \'rank\' in this context.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · the most expensive finished lesson of each teacher', text: `SELECT id, teacher_id, price
FROM (SELECT id, teacher_id, price,
             ROW_NUMBER() OVER (PARTITION BY teacher_id ORDER BY price DESC, id) AS rn
      FROM lessons WHERE status = 'done') AS ranked
WHERE rn = 1;
-- 1 (Lejla, 22.50), 2 (Damir, 25.00; id breaks the tie with lesson 5), 7 (Sara, 28.50)` },
      { label: 'SQL · each lesson as a share of its teacher\'s total', text: `SELECT id, price,
       ROUND(100 * price / SUM(price) OVER (PARTITION BY teacher_id), 1) AS pct
FROM lessons WHERE status = 'done' AND teacher_id = 2;
-- 2: 36.4 · 5: 36.4 · 6: 27.3` },
    ],
    tables: [
      { caption: 'Ranking Damir\'s finished lessons by price (observed)', head: ['Lesson', 'Price', 'ROW_NUMBER (…, id)', 'RANK', 'DENSE_RANK'], rows: [['2', '25.00', '1', '1', '1'], ['5', '25.00', '2', '1', '1'], ['6', '18.75', '3', '3', '2']] },
      { caption: 'Running total by price, two frames (observed)', head: ['Lesson', 'Price', 'RANGE (default)', 'ROWS … CURRENT ROW'], rows: [['3', '15.00', '30.00', '15.00'], ['8', '15.00', '30.00', '30.00'], ['6', '18.75', '48.75', '48.75'], ['1', '22.50', '71.25', '71.25'], ['2', '25.00', '121.25', '96.25'], ['5', '25.00', '121.25', '121.25'], ['7', '28.50', '149.75', '149.75']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Lessons', '10, of which 7 done'], ['Done revenue', '149.75'], ['Teachers', '1 Lejla, 2 Damir, 3 Sara']] },
    steps: [
      { actor: 'You', do: 'Number every student\'s lessons in date order (1, 2, 3 … per student).' },
      { actor: 'You', do: 'Show each finished lesson with the running total of its own teacher, in date order.' },
      { actor: 'You', do: 'Rank all finished lessons by price, most expensive first, with RANK and DENSE_RANK side by side.', predict: 'What RANK and DENSE_RANK does lesson 1 (22.50) get?' },
      { actor: 'You', do: 'For each finished lesson, show how much more or less it cost than the one before it.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Amar\'s lessons numbered', '1 → 1, 4 → 2, 9 → 3'], ['Lejla\'s running total', '22.50, 37.50, 52.50'], ['Lesson 1: RANK / DENSE_RANK', '4 / 3'], ['Lesson 2 compared with lesson 1', '+2.50']] }],
    explain: 'Three lessons cost more than 22.50 (28.50 and two at 25.00), so RANK puts lesson 1 fourth; DENSE_RANK counts distinct prices above it (28.50, 25.00), so third. The difference is `price - LAG(price) OVER (ORDER BY starts_at)`.',
  },
  checks: [
    { predict: true, q: 'Damir\'s finished lessons cost 25.00, 25.00 and 18.75. What RANK does the 18.75 lesson get, ordered by price DESC?', options: ['2', '3', '1'], answer: 1, why: 'The two 25.00 lessons share rank 1 and RANK skips: 3. DENSE_RANK would give 2. Observed.' },
    { q: 'How many rows does `SELECT id, SUM(price) OVER (PARTITION BY teacher_id) FROM lessons WHERE status = \'done\'` return?', options: ['3, one per teacher', '7, one per lesson', '1'], answer: 1, why: 'A window function never collapses rows. Observed: 7 rows, each with its teacher\'s total.' },
    { q: 'Why does `WHERE RANK() OVER (ORDER BY price) = 1` fail?', options: ['RANK needs PARTITION BY', 'Window functions are computed after WHERE (Error 3593)', 'RANK only works with GROUP BY'], answer: 1, why: 'Compute the rank in a derived table, then filter it in the outer query\'s WHERE.' },
  ],
  misconception: {
    myth: 'ORDER BY inside OVER sorts the result.',
    truth: 'It only orders the rows **inside each window**, for running totals, ranks and LAG. The order of the final result is decided by the query\'s own ORDER BY at the end. Without one, MySQL may return the rows in any order.',
  },
};
