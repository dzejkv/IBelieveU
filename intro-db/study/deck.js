// Intro to dB study deck: flashcards and drills for study/?course=intro-db (format in assets/study.js).
// Drill answers are computed from the Harmony baseline in ../lab/harmony.js, the same rows as harmony.sql.
import { ROWS } from '../lab/harmony.js';
import { pick, shuffle } from '../../assets/study-engine.js';

const lessons = ROWS.lessons;

export default {
  cards: [
    { id: 'idb-01-dbms', week: 1, core: true, front: 'What is a **DBMS**?', back: 'The software that stores the data and enforces its rules (types, keys, permissions) for many users at once, e.g. MySQL. A client such as DataGrip only sends it statements.' },
    { id: 'idb-04-1nf', week: 4, core: true, front: 'When is a table in **1NF**?', back: 'Every cell holds one atomic value, and there are no repeating groups of columns.' },
    { id: 'idb-08-inner-left', week: 8, core: true, front: '`INNER JOIN` vs `LEFT JOIN`?', back: '`INNER JOIN` keeps only rows that match on both sides. `LEFT JOIN` keeps every row of the left table and fills the right side with `NULL` where nothing matches.' },
    { id: 'idb-10-where-having', week: 10, core: true, front: '`WHERE` vs `HAVING`?', back: '`WHERE` filters rows **before** grouping; `HAVING` filters groups **after** `GROUP BY`, so it can use aggregates such as `COUNT(*)`.' },
    { id: 'idb-10-order', week: 10, core: true, front: 'In what order does MySQL logically run a SELECT?', back: '`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. That is why a `SELECT` alias cannot be used in `WHERE`.' },
    { id: 'idb-13-acid', week: 13, core: true, front: 'What does **ACID** stand for?', back: 'Atomicity (all or nothing), Consistency (rules hold before and after), Isolation (concurrent transactions do not see each other half-done), Durability (committed data survives a crash).' },
  ],
  drills: [
    {
      id: 'idb-count-where', week: 7, title: 'Count the rows a WHERE returns',
      make(r) {
        const status = pick(r, ['done', 'booked', 'cancelled']);
        const min = pick(r, [30, 45, 60]);
        const op = pick(r, ['>=', '=', '<']);
        const test = { '>=': m => m >= min, '=': m => m === min, '<': m => m < min }[op];
        const n = lessons.filter(l => l.status === status && test(l.minutes)).length;
        return {
          prompt: 'How many rows does this query return on the Harmony baseline?',
          code: `SELECT * FROM lessons\nWHERE status = '${status}' AND minutes ${op} ${min};`,
          answer: String(n), placeholder: 'A number',
          why: `Rows with status '${status}' and minutes ${op} ${min}: ${n}.`,
        };
      },
    },
    {
      id: 'idb-join-kind', week: 8, title: 'Which JOIN keeps these rows?',
      make(r) {
        const cases = [
          ['every student, even those with no lessons (their lesson columns are NULL)', 'LEFT JOIN from students to lessons'],
          ['only students who have at least one lesson', 'INNER JOIN'],
          ['every pair of a student and an instrument, matching or not', 'CROSS JOIN'],
          ['each student next to another student from the same city', 'a self join of students'],
        ];
        const [want, right] = pick(r, cases);
        const options = shuffle(cases.map(c => c[1]), r);
        return { prompt: `You want ${want}. Which join?`, options, answer: options.indexOf(right), why: `${right}.` };
      },
    },
    {
      id: 'idb-group-count', week: 10, title: 'GROUP BY: lessons per student',
      make(r) {
        const s = pick(r, ROWS.students);
        const n = lessons.filter(l => l.student_id === s.id && l.status !== 'cancelled').length;
        return {
          prompt: `What is \`n\` in the row for **${s.first_name}** (student ${s.id})? Type 0 if there is no row.`,
          code: `SELECT student_id, COUNT(*) AS n\nFROM lessons\nWHERE status <> 'cancelled'\nGROUP BY student_id;`,
          answer: String(n), placeholder: 'A number',
          why: n ? `${s.first_name} has ${n === 1 ? '1 lesson that is' : `${n} lessons that are`} not cancelled.` : `${s.first_name} has none, so GROUP BY gives no row for them at all (not a row with 0).`,
        };
      },
    },
  ],
};
