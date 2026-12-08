// Extra practice-test questions for Intro to dB (the test also uses every lesson's own `checks`), so each week
// has at least 10. Harmony numbers are the ones the lab answered (intro-db/lab/check-labs.sh).
const Q = (week, q, options, answer, why) => ({ week, q, options, answer, why });

export const questions = [
  // Week 1
  Q(1, 'Which of these is **information** rather than data?', ['`45`', '`Mostar`', '“Ena had a 60-minute guitar lesson on 5 October”', '`2026-10-05`'], 2, 'Information is data put in context so it answers a question.'),
  Q(1, 'What does the DBMS do that a client like DataGrip does not?', ['Shows results in a grid', 'Stores the data and enforces types, keys and permissions', 'Highlights SQL syntax', 'Exports CSV files'], 1, 'The server (MySQL) stores and protects the data; the client only sends statements.'),
  Q(1, 'In relational theory, a **tuple** is…', ['a table', 'a row', 'a column', 'a data type'], 1, 'Relation = table, tuple = row, attribute = column, domain = allowed values.'),
  Q(1, 'Where does MySQL keep the description of every table and column?', ['`mysql.user`', '`information_schema`', '`performance_schema.tables`', 'In each table\'s first row'], 1, 'Metadata (data about data) lives in information_schema.'),
  Q(1, 'Which table holds all three foreign keys in Harmony?', ['students', 'teachers', 'lessons', 'instruments'], 2, 'A lesson connects a student, a teacher and an instrument.'),
  Q(1, 'The same email typed in three department files, and one copy is out of date. Which two problems is that?', ['Redundancy and inconsistency', 'Granularity and relevance', 'Atomicity and durability', 'Security and accessibility'], 0, 'Repeated facts (redundancy) drift apart (inconsistency). A DBMS stores the fact once.'),
  Q(1, 'Which column is **quantitative**?', ['`students.city`', '`lessons.minutes`', '`students.email`', '`lessons.status`'], 1, 'You calculate with minutes; the others are labels or categories.'),
  Q(1, 'Which data-quality characteristic fails when `Sarajevo`, `sarajevo` and `SA` are counted as three cities?', ['Timeliness', 'Consistency', 'Granularity', 'Relevance'], 1, 'The same thing written in different ways is a consistency problem.'),

  // Week 2
  Q(2, 'A teacher can be stored only once they have their first lesson. Which anomaly is that?', ['Update anomaly', 'Insert anomaly', 'Delete anomaly', 'No anomaly'], 1, 'You cannot insert a fact (a teacher) without an unrelated one (a lesson).'),
  Q(2, 'Deleting the last lesson of a teacher also loses their phone number. Which anomaly?', ['Update', 'Insert', 'Delete', 'Referential'], 2, 'Removing one fact removes another that was stored in the same row.'),
  Q(2, 'Key `(student_id, instrument_id)`, and `student_city` depends on `student_id` only. Which form is broken?', ['1NF', '2NF', '3NF', 'None'], 1, 'A column depending on part of a composite key is a partial dependency: 2NF.'),
  Q(2, '`lessons (id, teacher_id, teacher_phone)`: why is it not in 3NF?', ['teacher_phone depends on teacher_id, a non-key column', 'id is not atomic', 'It has a composite key', 'teacher_id is a foreign key'], 0, 'id → teacher_id → teacher_phone is a transitive dependency: move the phone to teachers.'),
  Q(2, 'A functional dependency comes from…', ['the sample rows you happen to see', 'the business rules', 'the order of the columns', 'the data types'], 1, 'Sample rows can mislead; the rules decide what determines what.'),
  Q(2, 'In crow\'s-foot notation, a circle next to a crow\'s foot means…', ['exactly one', 'one or many', 'zero or many', 'zero or one'], 2, 'The circle is the minimum (zero, optional); the crow\'s foot is the maximum (many).'),
  Q(2, 'What is a surrogate key?', ['A real-world value such as an email', 'A key invented by the DBMS, such as an AUTO_INCREMENT id', 'A key made of two columns', 'A foreign key to the same table'], 1, 'Natural keys exist in the real world; surrogate keys are made up. The course uses surrogate ids and makes natural keys UNIQUE.'),
  Q(2, 'Which ON DELETE fits the lines of a booking when the booking is deleted?', ['RESTRICT', 'CASCADE', 'SET NULL', 'NO ACTION on the parent'], 1, 'The lines mean nothing without their booking, so they go with it.'),

  // Week 3
  Q(3, '`DECIMAL(6,2)` can hold at most…', ['999.99', '9999.99', '999999.99', '99.99'], 1, '6 digits, 2 after the point, so 4 before it: 9999.99.'),
  Q(3, 'Three `FLOAT` values of 0.1 are summed. The result is…', ['exactly 0.3', '0.30000000447034836', 'an error', '0.1'], 1, 'FLOAT is approximate binary; money needs DECIMAL.'),
  Q(3, '300 into a `TINYINT UNSIGNED` column in strict mode:', ['stored as 255', 'stored as 44', 'Error 1264: out of range', 'stored as 300'], 2, 'TINYINT UNSIGNED stops at 255; strict mode refuses instead of clipping.'),
  Q(3, '`\'07100\'` into an `INT` column:', ['Error 1366', 'stored as 07100', 'stored as 7100, no error', 'stored as NULL'], 2, 'The quiet kind of mistake: the leading zero is gone for good.'),
  Q(3, 'Which type is right for a value that must be exactly one of booked, done, cancelled?', ['SET', 'ENUM', 'VARCHAR(255)', 'JSON'], 1, 'ENUM: one value from a short fixed list. SET allows combinations.'),
  Q(3, 'How do the text values `\'10\', \'9\', \'100\', \'25\'` sort?', ['9, 10, 25, 100', '10, 100, 25, 9', '100, 25, 10, 9', '25, 10, 9, 100'], 1, 'Text sorts character by character.'),
  Q(3, 'What is `BOOLEAN` in MySQL?', ['A separate true/false type', 'TINYINT(1)', 'CHAR(1)', 'BIT(8)'], 1, 'Only 0 is false; `7 IS TRUE` gives 1.'),
  Q(3, '`TIME(\'1045\')` gives…', ['10:45:00', '00:10:45', 'Error 1292', '10:04:50'], 1, 'Without a colon MySQL fills from the right: seconds first.'),

  // Week 4
  Q(4, 'Which collation is MySQL 8\'s default?', ['utf8mb4_bin', 'utf8mb4_0900_ai_ci', 'latin1_swedish_ci', 'utf8mb4_bs_0900_ai_ci'], 1, 'Accent- and case-insensitive utf8mb4.'),
  Q(4, 'With the default collation, `\'cosic\' = \'ĆOSIĆ\'` gives…', ['0', '1', 'NULL', 'Error'], 1, 'ai_ci ignores accents and case.'),
  Q(4, 'Which engine enforces foreign keys?', ['MyISAM', 'InnoDB', 'Both', 'Neither'], 1, 'MyISAM accepts the clause and silently ignores it.'),
  Q(4, 'A lesson for student 99 (who does not exist) is refused with…', ['Error 1451', 'Error 1452', 'Error 1062', 'Error 3780'], 1, '1452: cannot add a child row; 1451 is deleting a parent with children.'),
  Q(4, 'Which name follows the course\'s naming rules for a teacher who covers a lesson?', ['`CoverTeacher`', '`substitute_teacher_id`', '`teacher2`', '`lessons_substitute_teacher`'], 1, 'Rule 4: role first, then entity + `_id`, lowercase with underscores.'),
  Q(4, 'Why can `utf8mb3` not store an emoji?', ['It is case-insensitive', 'It uses at most 3 bytes per character; emoji need 4', 'It only stores Latin letters', 'Emoji need a BLOB'], 1, 'utf8mb4 uses 1–4 bytes and covers all of Unicode.'),
  Q(4, 'In the Bosnian collation, which order is right?', ['Ćosić, Cvijetić', 'Cvijetić, Ćosić', 'They are equal', 'Depends on case'], 1, 'C comes before Ć in the Bosnian alphabet.'),
  Q(4, 'A foreign key error names `lessons_students_fk`. What does the name tell you?', ['The engine', 'The child table (lessons) and the parent (students) of the rule that refused the row', 'The column type', 'The index size'], 1, 'Named constraints make every error message self-explaining.'),

  // Week 5
  Q(5, 'Which statement is DDL?', ['UPDATE', 'TRUNCATE', 'DELETE', 'INSERT'], 1, 'TRUNCATE recreates the table empty: DDL, implicit commit.'),
  Q(5, 'After `TRUNCATE TABLE log;` and one insert, the new id is…', ['the old maximum + 1', '1', '0', 'NULL'], 1, 'TRUNCATE resets AUTO_INCREMENT.'),
  Q(5, 'Which statement renames a column and changes its type in one go?', ['`ALTER TABLE t RENAME COLUMN a TO b`', '`ALTER TABLE t CHANGE a b SMALLINT UNSIGNED`', '`ALTER TABLE t MODIFY a SMALLINT`', '`RENAME TABLE a TO b`'], 1, 'CHANGE takes the old name, the new name and the full definition.'),
  Q(5, 'You create a foreign key without a name on `bookings`. MySQL calls it…', ['`fk_1`', '`bookings_ibfk_1`', '`bookings_rooms_fk`', 'It has no name'], 1, 'That is why the course names every constraint.'),
  Q(5, '`DROP TABLE rooms;` while `bookings` references it:', ['Works, bookings lose their link', 'Error 3730', 'Drops both tables', 'Error 1452'], 1, 'A referenced table cannot be dropped; drop the child first or both in one statement.'),
  Q(5, '`DROP TABLE IF EXISTS nothing_here;` when the table does not exist gives…', ['Error 1051', 'a Note 1051 and no error', 'Error 1146', 'nothing at all, not even a note'], 1, 'IF EXISTS turns the error into a note, so a script can run twice.'),
  Q(5, 'Which is true of `DELETE FROM log;`?', ['It resets AUTO_INCREMENT', 'It can be rolled back inside a transaction', 'It is DDL', 'It drops the table'], 1, 'DELETE is DML: rows only, counter continues, ROLLBACK works.'),
  Q(5, 'Which primary key is unique across many servers without coordination?', ['AUTO_INCREMENT INT', 'UUID', 'a natural email key', 'a TINYINT'], 1, 'UUIDs are globally unique, but larger than an integer id.'),

  // Week 6
  Q(6, 'A fresh account shows only `GRANT USAGE ON *.*`. What can it do?', ['Everything', 'Log in, nothing else', 'Read every database', 'Create users'], 1, 'USAGE means "no privileges" beyond connecting.'),
  Q(6, 'Which statement takes a right away?', ['`GRANT … FROM`', '`REVOKE … FROM`', '`DENY … TO`', '`DROP GRANT`'], 1, 'GRANT … TO gives, REVOKE … FROM takes back.'),
  Q(6, 'A second student with `amar@mail.test` is refused with…', ['1048', '1062', '3819', '1452'], 1, 'Duplicate entry for a UNIQUE column.'),
  Q(6, 'Inserting a student without `last_name` (NOT NULL, no DEFAULT) gives…', ['1062', '1364', '3819', '1142'], 1, '1364: field doesn\'t have a default value. Explicit NULL would be 1048.'),
  Q(6, 'Which indexes does MySQL create automatically?', ['On every column', 'For the primary key, UNIQUE columns and foreign keys', 'Only for the primary key', 'None'], 1, 'SHOW INDEX FROM lessons lists PRIMARY plus one per foreign key.'),
  Q(6, '`EXPLAIN` shows `type = ALL`. What does that mean?', ['All indexes were used', 'Every row is read: no index used', 'One row via the primary key', 'The query returns all rows'], 1, 'ALL is a full table scan.'),
  Q(6, 'Which search can use an index on `(last_name, first_name)`?', ['`WHERE first_name = \'Amar\'`', '`WHERE last_name = \'Begić\'`', '`WHERE UPPER(last_name) = \'BEGIĆ\'`', '`WHERE first_name LIKE \'%mar\'`'], 1, 'Only the leftmost column(s) of a composite index, with no function on them.'),
  Q(6, 'Why not index every column?', ['MySQL allows only one index', 'Every index costs space and slows INSERT, UPDATE and DELETE', 'Indexes make SELECT slower', 'Indexes break foreign keys'], 1, 'Index what you search, join or sort on, and check with EXPLAIN.'),

  // Week 7
  Q(7, 'Which clause can use an alias defined in SELECT?', ['WHERE', 'ORDER BY', 'FROM', 'ON'], 1, 'SELECT runs after WHERE but before ORDER BY.'),
  Q(7, '`LIKE \'_a%\'` matches names whose…', ['first letter is a', 'second letter is a', 'last letter is a', 'name contains exactly one a'], 1, '`_` is exactly one character, `%` any text.'),
  Q(7, 'On the baseline, how many lessons have `status <> \'done\'`?', ['2', '3', '7', '10'], 1, '2 booked + 1 cancelled.'),
  Q(7, 'What does `ROW_COUNT()` return after an upsert that updated an existing row?', ['0', '1', '2', 'the new id'], 2, '1 for an insert, 2 for an update, 0 when nothing changed.'),
  Q(7, 'Which removes duplicate rows from a SELECT\'s result?', ['UNIQUE', 'DISTINCT', 'GROUP', 'LIMIT 1'], 1, '`SELECT DISTINCT city FROM students`.'),
  Q(7, 'Safe updates are on. `UPDATE lessons SET price = 0;` gives…', ['every price 0', 'Error 1175', 'Error 1451', 'a warning only'], 1, 'Without a WHERE on a key column, safe-update mode refuses.'),
  Q(7, '`WHERE city = \'Sarajevo\' OR city = \'Mostar\' AND birth_date > \'2010-01-01\'` is read as…', ['(city = Sarajevo OR city = Mostar) AND born after 2010', 'city = Sarajevo OR (city = Mostar AND born after 2010)', 'an error', 'only Mostar students'], 1, 'AND binds tighter than OR: add brackets when you mix them.'),
  Q(7, 'Which copies rows from one table into another in one statement?', ['`INSERT … VALUES`', '`INSERT … SELECT`', '`UPDATE … SET`', '`SELECT … INTO OUTFILE`'], 1, '`INSERT INTO newsletter (email, city) SELECT email, city FROM students WHERE …`.'),

  // Week 8
  Q(8, 'Harmony with Tarik: `students RIGHT JOIN lessons` returns how many rows?', ['7', '10', '11', '70'], 1, 'Lessons are preserved (10); Tarik matches no lesson and is dropped.'),
  Q(8, '3 teachers CROSS JOIN 4 instruments returns…', ['3', '4', '7', '12'], 3, 'Every combination: 3 × 4.'),
  Q(8, '`SELECT id FROM students JOIN lessons ON students.id = lessons.student_id;` gives…', ['the student ids', 'the lesson ids', 'Error 1052: ambiguous column', 'both ids'], 2, 'Both tables have `id`: prefix it.'),
  Q(8, 'The self join `students a JOIN students b ON a.city = b.city AND a.id < b.id` on the baseline returns…', ['3 rows (the Sarajevo pairs)', '6 rows', '9 rows', '0 rows'], 0, 'Amar–Kenan, Amar–Mirza, Kenan–Mirza; a.id < b.id drops self-pairs and mirror pairs.'),
  Q(8, 'How do you write a FULL OUTER JOIN in MySQL?', ['FULL JOIN', 'LEFT JOIN UNION RIGHT JOIN', 'OUTER JOIN', 'CROSS JOIN WHERE …'], 1, 'MySQL has no FULL OUTER JOIN.'),
  Q(8, 'In a LEFT JOIN, which column should `IS NULL` test to find left rows with no match?', ['any left-table column', 'the right table\'s primary key', 'the ON column of the left table', 'COUNT(*)'], 1, 'The right key is NULL only when nothing matched.'),
  Q(8, '`A RIGHT JOIN B` is the same as…', ['`A LEFT JOIN B`', '`B LEFT JOIN A`', '`A JOIN B`', '`A CROSS JOIN B`'], 1, 'Swap the tables and use LEFT.'),
  Q(8, 'What does `JOIN orders USING (customer_id)` require?', ['A column called customer_id in both tables', 'A foreign key named USING', 'An index on orders', 'A CROSS JOIN'], 0, 'USING is a shortcut for ON when the names match.'),

  // Week 9
  Q(9, 'In a UNION, where do the result\'s column names come from?', ['The last SELECT', 'The first SELECT', 'They are numbered', 'The longest column'], 1, 'First query names the columns.'),
  Q(9, 'Lejla\'s students (1, 3, 2, 1) INTERSECT Damir\'s (2, 4, 5, 3) gives…', ['1', '2, 3', '1, 2, 3, 4, 5', '4, 5'], 1, 'Students in both lists.'),
  Q(9, 'Damir\'s students EXCEPT Lejla\'s gives…', ['1', '2, 3', '4, 5', 'none'], 2, 'EXCEPT is not symmetric; Lejla − Damir would be 1.'),
  Q(9, '`COALESCE(NULL, NULL, \'x\', \'y\')` returns…', ['NULL', '\'x\'', '\'y\'', 'an error'], 1, 'The first non-NULL argument.'),
  Q(9, '`NULLIF(60, 60)` returns…', ['60', '0', 'NULL', '1'], 2, 'NULL when both are equal.'),
  Q(9, '`CHAR_LENGTH(\'Đurić\')` and `LENGTH(\'Đurić\')` are…', ['5 and 5', '5 and 7', '7 and 5', '7 and 7'], 1, 'Characters vs bytes: Đ and ć take 2 bytes each.'),
  Q(9, 'Which gives the end time of a lesson?', ['`starts_at + minutes`', '`DATE_ADD(starts_at, INTERVAL minutes MINUTE)`', '`DATEDIFF(starts_at, minutes)`', '`TIME(minutes)`'], 1, 'DATE_ADD with an INTERVAL; lesson 1 ends at 16:45.'),
  Q(9, 'A CASE has no ELSE and no WHEN is true. The result is…', ['0', '\'\'', 'NULL', 'an error'], 2, 'Without ELSE, CASE returns NULL.'),

  // Week 10
  Q(10, 'On the baseline, `SELECT COUNT(*), SUM(price) FROM lessons` gives…', ['10 and 218.63', '7 and 149.75', '10 and 149.75', '6 and 218.63'], 0, 'No WHERE, no GROUP BY: one group of all 10 lessons.'),
  Q(10, '`SELECT teacher_id, student_id, COUNT(*) FROM lessons GROUP BY teacher_id;` gives…', ['3 rows', 'Error 1055', 'Error 1111', '10 rows'], 1, 'student_id is neither grouped nor aggregated (ONLY_FULL_GROUP_BY).'),
  Q(10, 'Which is the correct logical order?', ['WHERE → HAVING → GROUP BY', 'GROUP BY → WHERE → HAVING', 'WHERE → GROUP BY → HAVING', 'HAVING → WHERE → GROUP BY'], 2, 'Rows are filtered, then grouped, then the groups are filtered.'),
  Q(10, '`COUNT(DISTINCT teacher_id)` on lessons is…', ['10', '3', '1', '7'], 1, 'Three different teachers have lessons.'),
  Q(10, 'AVG of a column with values 10, NULL, 20 is…', ['10', '15', '30', 'NULL'], 1, 'AVG skips NULLs: (10 + 20) / 2.'),
  Q(10, 'Lessons per city need columns from two tables. What comes first?', ['GROUP BY city, then JOIN', 'JOIN lessons with students, then GROUP BY s.city', 'HAVING city', 'A UNION'], 1, 'FROM/JOIN builds the rows, then GROUP BY groups them.'),
  Q(10, 'Which query lists Sarajevo students\' names in one cell?', ['`GROUP_CONCAT(first_name)` with GROUP BY city', '`CONCAT(first_name)` with GROUP BY city', '`COUNT(first_name)`', '`UNION ALL`'], 0, 'GROUP_CONCAT joins a group\'s values: Amar,Kenan,Mirza.'),
  Q(10, 'Average price of the done lessons on the baseline?', ['21.863000', '21.392857', '22.916667', '17.500000'], 1, '149.75 over 7 lessons; MySQL shows 6 decimals for AVG of DECIMAL(6,2).'),

  // Week 11
  Q(11, 'A subquery returns a table. Where can it go?', ['After `=`', 'In FROM, with an alias', 'Only in HAVING', 'Nowhere'], 1, 'A derived table must be named: `FROM (…) AS per_student`.'),
  Q(11, '`IN (subquery)` is the same as…', ['`= ALL (subquery)`', '`= ANY (subquery)`', '`<> ANY (subquery)`', '`EXISTS`'], 1, 'IN = "equal to at least one".'),
  Q(11, 'How many times does a correlated subquery run for 7 outer rows?', ['once', '7 times', '49 times', 'never'], 1, 'Once per outer row.'),
  Q(11, '`price < ALL (SELECT price FROM lessons WHERE teacher_id = 2)` on the baseline returns lessons…', ['3, 8', '6', '2, 5, 10', 'none'], 0, 'Damir\'s cheapest is 18.75; only the 15.00 lessons are below all of his.'),
  Q(11, 'What does the SELECT list of an EXISTS subquery matter?', ['It must be one column', 'It does not matter; `SELECT 1` is common', 'It must be `*`', 'It must match the outer query'], 1, 'EXISTS only asks whether any row is found.'),
  Q(11, 'Average number of lessons per student who has any (derived table on the baseline)?', ['1.6667', '1.4286', '2', '10'], 0, '10 lessons over the 6 students with lessons.'),
  Q(11, 'Which is safe when the subquery\'s column can be NULL?', ['NOT IN', 'NOT EXISTS', '<> ALL', 'Both NOT IN and <> ALL'], 1, 'NOT IN (and <> ALL) become unknown with a NULL in the list.'),
  Q(11, 'Which finds the most expensive lesson without ORDER BY or LIMIT?', ['`WHERE price = MAX(price)`', '`WHERE price = (SELECT MAX(price) FROM lessons)`', '`HAVING MAX(price)`', '`WHERE price > ALL (SELECT price FROM lessons)`'], 1, 'MAX in WHERE is Error 1111; `> ALL` includes itself and finds nothing.'),

  // Week 12
  Q(12, 'Prices 30, 25, 25, 20 ordered DESC. DENSE_RANK of the 20?', ['3', '4', '2', '1'], 0, '30 → 1, 25 → 2, 20 → 3: no gaps.'),
  Q(12, 'Same prices. RANK of the 20?', ['3', '4', '2', '1'], 1, 'RANK skips after the tie: 1, 2, 2, 4.'),
  Q(12, 'What does `LAG(price)` give on the first row of a window?', ['0', 'the same price', 'NULL', 'the last row\'s price'], 2, 'There is no previous row.'),
  Q(12, 'Which keeps every row and adds the teacher\'s total next to it?', ['`GROUP BY teacher_id`', '`SUM(price) OVER (PARTITION BY teacher_id)`', '`SUM(price) OVER ()` with GROUP BY', '`HAVING SUM(price)`'], 1, 'A window function never collapses rows.'),
  Q(12, 'Running total by date of Harmony\'s done lessons ends at…', ['218.63', '149.75', '197.25', '68.75'], 1, 'The 7 done lessons add up to 149.75.'),
  Q(12, 'How do you filter on a window function\'s result?', ['In WHERE', 'In HAVING', 'In an outer query around a derived table', 'With QUALIFY in MySQL'], 2, 'Window functions run after WHERE and HAVING (Error 3593); MySQL has no QUALIFY.'),
  Q(12, 'What does a `WINDOW w AS (…)` clause do?', ['Creates a view', 'Names a window definition reused by several functions', 'Limits the rows', 'Partitions the table on disk'], 1, '`RANK() OVER w, DENSE_RANK() OVER w`.'),
  Q(12, '`ROW_NUMBER() OVER (ORDER BY price)` with two equal prices…', ['gives both the same number', 'numbers them 1 and 2 in an arbitrary order unless you add a tie-breaker', 'raises an error', 'skips a number'], 1, 'Add `, id` to the ORDER BY so the numbering is repeatable.'),

  // Week 13
  Q(13, 'MySQL\'s default isolation level is…', ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], 2, '`SELECT @@transaction_isolation` → REPEATABLE-READ.'),
  Q(13, 'Which isolation level allows dirty reads?', ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], 0, 'Only the weakest level shows uncommitted work.'),
  Q(13, '`UPDATE …; CREATE TABLE x (…); ROLLBACK;` inside a transaction. Is the UPDATE undone?', ['Yes', 'No: CREATE TABLE committed it first', 'Only if autocommit is on', 'MySQL refuses the CREATE'], 1, 'DDL causes an implicit commit.'),
  Q(13, '`SAVEPOINT s; UPDATE …; ROLLBACK TO SAVEPOINT s;` — is the transaction still open?', ['No, it ended', 'Yes, only the change after s is undone', 'Yes, but every change is undone', 'It is committed'], 1, 'ROLLBACK TO SAVEPOINT keeps the transaction and the earlier changes.'),
  Q(13, 'With autocommit on and no START TRANSACTION, each UPDATE…', ['waits for COMMIT', 'is committed immediately', 'is rolled back at disconnect', 'is locked forever'], 1, 'Each statement is its own transaction.'),
  Q(13, 'Two transactions each hold a lock the other needs. InnoDB…', ['waits forever', 'detects the deadlock and rolls one back (Error 1213)', 'merges them', 'commits both'], 1, 'The victim gets Error 1213 and should retry.'),
  Q(13, 'Reading a row twice in one transaction and getting two different committed values is a…', ['dirty read', 'non-repeatable read', 'phantom read', 'deadlock'], 1, 'READ COMMITTED allows it; REPEATABLE READ prevents it.'),
  Q(13, 'Which statement locks the rows it reads for a later update?', ['`SELECT … FOR UPDATE`', '`SELECT … LOCK`', '`SELECT DISTINCT`', '`SELECT … WITH ROLLUP`'], 0, 'FOR UPDATE takes exclusive row locks until the transaction ends; FOR SHARE takes shared ones.'),

  // Week 14
  Q(14, 'A query runs without an error. Is the answer right?', ['Yes, MySQL checks it', 'Not necessarily: predict the row count and check one total by hand', 'Only if it uses GROUP BY', 'Only with ORDER BY'], 1, 'The costly mistakes (LEFT JOIN turned INNER, = NULL, BETWEEN at midnight) are silent.'),
  Q(14, '“For every city, lessons (not cancelled) and money spent.” Where does “not cancelled” go?', ['HAVING', 'WHERE', 'GROUP BY', 'ORDER BY'], 1, 'It filters single rows before grouping.'),
  Q(14, 'On the baseline, how much did Sarajevo students spend on lessons that are not cancelled?', ['103.75', '125.13', '40.00', '149.75'], 0, 'Sarajevo 5 lessons · 103.75 (Task 1 of the revision).'),
  Q(14, 'Which students learn more than one instrument on the baseline?', ['Amar, Ena, Kenan', 'Amar only', 'Lana, Mirza, Nina', 'Everyone'], 0, '`COUNT(DISTINCT l.instrument_id) … HAVING instruments > 1`.'),
  Q(14, 'Which clause can never contain a window function?', ['SELECT', 'ORDER BY', 'WHERE', 'A derived table\'s SELECT'], 2, 'WHERE and HAVING run before window functions.'),
  Q(14, '“Including those with none” in a task usually means…', ['INNER JOIN', 'LEFT JOIN, and COUNT(col) or COALESCE', 'CROSS JOIN', 'UNION ALL'], 1, 'Keep the rows with no match and count only real matches.'),
  Q(14, 'Revenue per month (not cancelled) with a running total. Which expression?', ['`SUM(price) OVER (ORDER BY month)` with GROUP BY month', '`SUM(SUM(price)) OVER (ORDER BY month)` with GROUP BY month', '`RUNNING_SUM(price)`', '`SUM(price) HAVING month`'], 1, 'The window sums the monthly SUMs: 149.75, then 197.25.'),
];
