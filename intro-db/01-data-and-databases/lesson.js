// Week 1 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 01).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-01', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-01'],   // the walkthrough, the playground and the predict challenge
  objective: 'Tell **data**, **information** and **knowledge** apart, name the parts of a relational table, and ask MySQL for the facts it keeps about its own tables.',
  question: 'Is `22.50` data or information? And where does MySQL write down how its tables look?',
  explanation: `On its own, \`22.50\` is **data**: a raw value with no context. Is it a price, a temperature, a time? You can't tell. Put it in context, as "Amar paid €22.50 for a 45-minute piano lesson on 5 October", and it becomes **information**. Analyse many such rows and you get **knowledge**: "piano is our busiest instrument". Knowledge is what a decision rests on.

A **database** is an organised collection of related data, kept so that it can be turned into information. The software that stores it, checks it and answers questions about it is the **DBMS** (here MySQL). A **relational** database keeps everything in tables that refer to each other through shared values.

The lab database, **Harmony**, is a small music school: \`teachers\`, \`instruments\`, \`students\` and \`lessons\`. Each lesson row only stores the ids of its student, teacher and instrument, so a student's email lives in exactly one place.`,
  terms: [
    { term: 'Data', def: 'Raw facts with no context, such as `22.50`, `Mostar` or `45`.' },
    { term: 'Information', def: 'Data put in context, so it answers a question.' },
    { term: 'Knowledge', def: 'Information aggregated and analysed until it supports a decision.' },
    { term: 'DBMS', def: 'Database management system: the software (MySQL) that stores the data, enforces its rules and runs queries. The data lives on the **server**; a client such as DataGrip only sends SQL and shows the answer.' },
    { term: 'Table, row, column', def: 'A table holds one kind of thing. Each row (record) is one instance; each column (field) is one attribute with one data type.' },
    { term: 'Primary key', def: 'A column whose value is unique and never empty, so it identifies each row. In Harmony it is always `id`.' },
    { term: 'Foreign key', def: 'A column that holds the primary key of a row in another table, such as `lessons.student_id`.' },
    { term: 'Metadata', def: 'Data about data: table names, column types, keys. MySQL keeps it in the schema `information_schema`.' },
  ],
  diagrams: [{
    title: 'The information ladder, in Harmony',
    steps: [
      { label: 'Data', sub: '`22.50`' },
      { label: 'Information', sub: 'Amar paid €22.50 for a piano lesson on 5 Oct' },
      { label: 'Knowledge', sub: 'piano is 4 of the 10 lessons, the most of any instrument', kind: 'db' },
      { label: 'Decision', sub: 'hire a second piano teacher first', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab, open a prompt (`./intro-db/lab/lab.sh shell`) and type each statement. Every row says what to type and what MySQL answers.',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'List the databases on the server: `SHOW DATABASES;`', expected: 'Six names: **harmony** and **sandbox** (the lab), plus four that MySQL keeps for itself: `information_schema`, `mysql`, `performance_schema`, `sys`.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Pick Harmony and list its tables: `USE harmony;` then `SHOW TABLES;`', expected: 'Four tables: `instruments`, `lessons`, `students`, `teachers`.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Read one raw row: `SELECT * FROM lessons WHERE id = 1;`', expected: '`1 | 1 | 1 | 1 | 2026-10-05 16:00:00 | 45 | 22.50 | done`. Without the column names this is just data.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Ask what the columns mean: `DESCRIBE lessons;`', expected: '8 columns. `id` is **PRI** (primary key), `student_id`, `teacher_id` and `instrument_id` are **MUL** (indexed, because they are foreign keys), and `status` defaults to `booked`.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Read the metadata: count each table\'s columns in `information_schema.columns` (query below).', expected: '`instruments` 3, `lessons` 8, `students` 6, `teachers` 5.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Find the foreign keys in `information_schema.key_column_usage` (query below).', expected: 'Three, all in `lessons`: `instrument_id` → `instruments`, `student_id` → `students`, `teacher_id` → `teachers`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · columns per table (metadata)', text: `SELECT table_name, COUNT(*) AS columns_count
FROM information_schema.columns
WHERE table_schema = 'harmony'
GROUP BY table_name
ORDER BY table_name;` },
      { label: 'SQL · which columns point at other tables', text: `SELECT column_name, referenced_table_name
FROM information_schema.key_column_usage
WHERE table_schema = 'harmony' AND referenced_table_name IS NOT NULL
ORDER BY column_name;` },
    ],
    tables: [
      { caption: 'Three vocabularies for the same thing', head: ['Theory', 'SQL practice', 'Spreadsheet'], rows: [['Relation', 'Table', 'Sheet'], ['Tuple', 'Row, record', 'Row'], ['Attribute', 'Column, field', 'Column'], ['Domain', 'Data type and allowed values', 'Cell format']] },
      { caption: 'Why one shared database beats a file per department', head: ['Problem with separate files', 'What the DBMS does instead'], rows: [['The same email typed in three files (redundancy)', 'Store it once; other tables keep only the id'], ['The files disagree (inconsistency)', 'One copy cannot get out of sync'], ['A lesson for a student who does not exist', 'A foreign key rejects it'], ['Two people overwrite each other', 'Many users work at once, safely'], ['Everyone with the file sees everything', 'Each user gets only the rights they need (Week 6)']] },
      { caption: 'The eight characteristics of good data', head: ['Characteristic', 'A Harmony example of it going wrong'], rows: [['Accuracy', 'A 45-minute lesson stored as 450'], ['Completeness', 'A student with no email, so no reminder can be sent'], ['Consistency', '`Sarajevo`, `sarajevo` and `SA` counted as three cities'], ['Timeliness', 'A cancelled lesson still shown as booked'], ['Relevance', 'Storing every student\'s shoe size'], ['Granularity', 'Only monthly totals, so a busy Tuesday is invisible'], ['Accessibility', 'Only one person can open the timetable'], ['Security', 'Students\' birth dates readable by anyone']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Tables in `harmony`', '4'], ['Rows in `students`', '6'], ['Rows in `lessons`', '10']] },
    steps: [
      { actor: 'You', do: 'Write down three predictions before typing anything.', predict: 'How many students live in Sarajevo? How many columns does Harmony have in total? Which table holds every foreign key?' },
      { actor: 'You', do: 'Count the Sarajevo students: `SELECT COUNT(*) FROM students WHERE city = \'Sarajevo\';`' },
      { actor: 'You', do: 'Count all columns: `SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = \'harmony\';`' },
      { actor: 'You', do: 'Run the foreign-key query from **Under the hood** and note the table name in each row.' },
      { actor: 'You', do: 'Classify `minutes`, `price`, `city` and `email` as quantitative (you calculate with it) or qualitative (a label or category).' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Students in Sarajevo', '3'], ['Columns in Harmony', '22 (3 + 8 + 6 + 5)'], ['Table with the foreign keys', '`lessons` (3 of them)'], ['Quantitative', '`minutes`, `price`'], ['Qualitative', '`city`, `email`']] }],
    explain: 'All three foreign keys sit in `lessons`, because a lesson is the thing that **connects** a student, a teacher and an instrument. The other three tables describe one kind of thing each and refer to nobody.',
  },
  checks: [
    { predict: true, q: 'Amar has 3 lessons. How many times is his email stored in Harmony?', options: ['3, once per lesson', '1, in `students`', '0, it is computed'], answer: 1, why: 'Each lesson stores only `student_id = 1`. The email lives once, in his `students` row, so changing it is one update.' },
    { q: 'Is the postal code `71000` quantitative data?', options: ['Yes, it is a number', 'No, it is a label: averaging postal codes means nothing', 'Only if stored as INT'], answer: 1, why: 'Digits do not make a value quantitative. You never add or average postal codes, phone numbers or ids.' },
    { q: 'You close DataGrip. Where is the Harmony data now?', options: ['Gone until you reopen it', 'On the MySQL server, unchanged', 'In a DataGrip cache file'], answer: 1, why: 'DataGrip is only a client. The server (`mysqld`, here in Docker) stores the data and keeps running.' },
  ],
  misconception: {
    myth: 'A database is just a big spreadsheet.',
    truth: 'A sheet and a table look alike, but the DBMS adds what a spreadsheet does not: every column has one type, keys reject duplicates and orphans, many users can write at once, and each user can be limited to what they need. Week 3 onward shows each of these refusing bad data.',
  },
};
