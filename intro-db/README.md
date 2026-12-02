# Intro to dB

What a database is, how to design one, and the SQL to build, protect and query it: all 14 weeks of an introductory databases course, as written lessons with a hands-on MySQL lab.

Every lesson uses the same made-up database, **Harmony**, a small music school (`teachers`, `instruments`, `students`, `lessons`). The examples, exercises and wording are this site's own, not the course's lab sheets.

| Week | Lesson | You learn to |
|---|---|---|
| 1 | [Understanding Data and Databases](01-data-and-databases/) | tell data, information and knowledge apart; read MySQL's metadata |
| 2 | [Introduction to Data Modeling](02-data-modeling/) | find entities and cardinalities; normalize a messy sheet to 3NF |
| 3 | [Data Types](03-data-types/) | pick precise types; predict when MySQL refuses or quietly changes a value |
| 4 | [Database Design](04-database-design/) | name things consistently; choose charset, collation and engine; enforce foreign keys |
| 5 | [Data Definition Language](05-ddl/) | CREATE, ALTER, DROP, RENAME, TRUNCATE, and what each leaves behind |
| 6 | [DCL, Constraints and Indexes](06-dcl-constraints-indexes/) | least-privilege accounts, CHECK/UNIQUE/NOT NULL, reading EXPLAIN |
| 7 | [Introduction to SQL (CRUD)](07-crud/) | INSERT, SELECT, UPDATE, DELETE that touch exactly the rows you mean |
| 8 | [JOINs](08-joins/) | INNER, LEFT, RIGHT, CROSS and self joins; predict row counts; ON vs WHERE |
| 9 | [Merging Queries and Functions](09-queries-functions/) | UNION, INTERSECT, EXCEPT; string, date, math and CASE/COALESCE functions |
| 10 | [Aggregate Functions](10-aggregates/) | COUNT, SUM, AVG, GROUP BY and HAVING, in the order MySQL runs them |
| 11 | [Subqueries](11-subqueries/) | scalar, IN, ANY/ALL, EXISTS, derived tables, correlated subqueries, the NOT IN + NULL trap |
| 12 | [Window Functions](12-window-functions/) | OVER, PARTITION BY, running totals, ROW_NUMBER/RANK/DENSE_RANK, LAG, frames |
| 13 | [Transactions](13-transactions/) | COMMIT, ROLLBACK, SAVEPOINT, ACID, and isolation seen through two sessions |
| 14 | [Exam Preparation](14-exam-preparation/) | revise every week, turn a question into one query, exam-style practice with worked answers, a mock exam |

Each week folder has `lesson.js` (the lesson as data, rendered by `assets/written-lesson.js`), `index.html` and `notes.md` (a one-page cheat sheet). Weeks 8 onward start from the baseline and add what they need first (Tarik, a student with no lessons; Flute, an instrument nobody plays; Week 13's `wallets`), as each lesson's walkthrough shows.

## The lab
Needs Docker. A throwaway MySQL 8.4 on `127.0.0.1:3320` (container `introdb-lab`); it never touches your own MySQL.
```bash
./intro-db/lab/lab.sh start
```
```bash
./intro-db/lab/lab.sh shell
```
`reset` puts Harmony back to the baseline and empties the scratch database `sandbox`; `sql "…"` runs SQL; `reception "…"` runs SQL as the Week 6 account; `stop` removes the container. DataGrip: host `127.0.0.1`, port `3320`, user `root`, password `lab-only-password` (lab only).

## Checking the lessons
Every number a lesson shows was observed in the lab. `check-labs.sh` replays all of them (the count is printed at the end) and fails if MySQL answers differently:
```bash
./intro-db/lab/check-labs.sh
```
`npm test` checks the lesson structure and that no file names the university, the course code or the staff.

> For learning only. Quizzes and assignments in the real course are done in the lab without materials, so check the course's AI-use policy before using anything here for graded work.
