#!/bin/bash
# Runs every walkthrough and lab in "Intro to dB" against the lab database and checks the results the lessons promise.
# Needs the lab running (./intro-db/lab/lab.sh start). It resets before each week and once at the end.
#   ./intro-db/lab/check-labs.sh
set -uo pipefail
cd "$(dirname "$0")"

pass=0; fail=0
check() { # label actual expected
  if [ "$2" == "$3" ]; then pass=$((pass+1)); printf '  ok    %s\n' "$1"
  else fail=$((fail+1)); printf '  FAIL  %s: got "%s", expected "%s"\n' "$1" "$2" "$3"; fi
}
reset() { ./lab.sh reset >/dev/null; }
# val "SQL" [db] -> the result as tab-separated lines, no headers; an error prints as "ERROR nnnn"
val() { docker exec -i introdb-lab mysql -uroot -plab-only-password --default-character-set=utf8mb4 -N -B "${2:-harmony}" -e "$1" 2>&1 | sed '/Using a password/d' | sed -E 's/^ERROR ([0-9]+).*/ERROR \1/'; }
as_reception() { docker exec -i introdb-lab mysql -ureception -plab-only-reception --default-character-set=utf8mb4 -N -B harmony -e "$1" 2>&1 | sed '/Using a password/d' | sed -E 's/^ERROR ([0-9]+).*/ERROR \1/'; }
joined() { tr '\n' ',' | sed 's/,$//'; }   # many rows -> "a,b,c"

echo "01 Understanding data and databases"; reset
check "6 databases" "$(val 'SHOW DATABASES' | wc -l | tr -d ' ')" "6"
check "4 tables" "$(val 'SHOW TABLES' | joined)" "instruments,lessons,students,teachers"
check "lesson 1 raw row" "$(val 'SELECT * FROM lessons WHERE id = 1')" "$(printf '1\t1\t1\t1\t2026-10-05 16:00:00\t45\t22.50\tdone')"
check "lessons has 8 columns, status defaults to booked" "$(val "SELECT COUNT(*), MAX(IF(column_name='status', column_default, NULL)) FROM information_schema.columns WHERE table_schema='harmony' AND table_name='lessons'")" "$(printf '8\tbooked')"
check "columns per table" "$(val "SELECT CONCAT(table_name, ' ', COUNT(*)) FROM information_schema.columns WHERE table_schema='harmony' GROUP BY table_name ORDER BY table_name" | joined)" "instruments 3,lessons 8,students 6,teachers 5"
check "3 FKs, all in lessons" "$(val "SELECT CONCAT(table_name, '.', column_name, '>', referenced_table_name) FROM information_schema.key_column_usage WHERE table_schema='harmony' AND referenced_table_name IS NOT NULL ORDER BY column_name" | joined)" "lessons.instrument_id>instruments,lessons.student_id>students,lessons.teacher_id>teachers"
check "3 students in Sarajevo" "$(val "SELECT COUNT(*) FROM students WHERE city = 'Sarajevo'")" "3"
check "22 columns in total" "$(val "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='harmony'")" "22"
check "piano is 4 of 10 lessons, the most" "$(val 'SELECT instrument_id, COUNT(*) FROM lessons GROUP BY instrument_id ORDER BY COUNT(*) DESC LIMIT 1')" "$(printf '1\t4')"

echo "02 Data modeling"; reset
./lab.sh sql "$(cat ../02-data-modeling/lesson-log.sql)" >/dev/null
check "sheet has 6 rows" "$(val 'SELECT COUNT(*) FROM lesson_log' sandbox)" "6"
check "2 cells hold a list" "$(val "SELECT COUNT(*) FROM lesson_log WHERE instruments LIKE '%,%'" sandbox)" "2"
check "Damir: 3 rows, 2 phones" "$(val "SELECT COUNT(*), COUNT(DISTINCT teacher_phone) FROM lesson_log WHERE teacher = 'Damir Kovač'" sandbox)" "$(printf '3\t2')"
check "Amar: 2 rows in the sheet" "$(val "SELECT COUNT(*) FROM lesson_log WHERE student = 'Amar Begić'" sandbox)" "2"
check "Damir: 1 row in harmony" "$(val "SELECT COUNT(*) FROM teachers WHERE full_name = 'Damir Kovač'")" "1"
check "lessons per student" "$(val 'SELECT CONCAT(s.first_name, " ", COUNT(l.id)) FROM students s LEFT JOIN lessons l ON l.student_id = s.id GROUP BY s.id, s.first_name ORDER BY s.id' | joined)" "Amar 3,Ena 2,Kenan 2,Lana 1,Mirza 1,Nina 1"

echo "03 Data types"; reset
val "CREATE TABLE type_test (age TINYINT UNSIGNED, code CHAR(5), day DATE, fee DECIMAL(5,2), zip INT, f FLOAT, d DECIMAL(4,1))" sandbox >/dev/null
check "300 -> TINYINT UNSIGNED" "$(val 'INSERT INTO type_test (age) VALUES (300)' sandbox)" "ERROR 1264"
check "SARAJEVO -> CHAR(5)" "$(val "INSERT INTO type_test (code) VALUES ('SARAJEVO')" sandbox)" "ERROR 1406"
check "2026-02-30 -> DATE" "$(val "INSERT INTO type_test (day) VALUES ('2026-02-30')" sandbox)" "ERROR 1292"
check "1234.5 -> DECIMAL(5,2)" "$(val 'INSERT INTO type_test (fee) VALUES (1234.5)' sandbox)" "ERROR 1264"
check "999.999 -> DECIMAL(5,2)" "$(val 'INSERT INTO type_test (fee) VALUES (999.999)' sandbox)" "ERROR 1264"
val "INSERT INTO type_test (fee) VALUES (123.456); INSERT INTO type_test (zip) VALUES ('07100'); INSERT INTO type_test (f, d) VALUES (0.1, 0.1), (0.1, 0.1), (0.1, 0.1)" sandbox >/dev/null
check "123.456 stored as 123.46" "$(val 'SELECT fee FROM type_test WHERE fee IS NOT NULL' sandbox)" "123.46"
check "07100 stored as 7100" "$(val 'SELECT zip FROM type_test WHERE zip IS NOT NULL' sandbox)" "7100"
check "FLOAT and DECIMAL sums" "$(val 'SELECT SUM(f), SUM(d) FROM type_test' sandbox)" "$(printf '0.30000000447034836\t0.3')"
check "= 0.1 finds 0 FLOAT, 3 DECIMAL rows" "$(val 'SELECT SUM(f = 0.1), SUM(d = 0.1) FROM type_test' sandbox)" "$(printf '0\t3')"
check "TIME, booleans, DECIMAL rounding" "$(val "SELECT TIME('1045'), TIME('10:45'), 7 IS TRUE, 0 IS TRUE, CAST(2.25 AS DECIMAL(3,1))")" "$(printf '00:10:45\t10:45:00\t1\t0\t2.3')"
val "CREATE TABLE ts (t TIMESTAMP NULL, dt DATETIME)" sandbox >/dev/null
check "2038-01-20 -> TIMESTAMP" "$(val "INSERT INTO ts (t) VALUES ('2038-01-20 00:00:00')" sandbox)" "ERROR 1292"
check "2038-01-20 -> DATETIME" "$(val "INSERT INTO ts (dt) VALUES ('2038-01-20 00:00:00'); SELECT dt FROM ts" sandbox)" "2038-01-20 00:00:00"
check "text sorts 10,100,25,9" "$(val "CREATE TABLE codes (c VARCHAR(5)); INSERT INTO codes VALUES ('10'), ('9'), ('100'), ('25'); SELECT c FROM codes ORDER BY c" sandbox | joined)" "10,100,25,9"

echo "04 Database design"; reset
check "default collation order" "$(val 'SELECT GROUP_CONCAT(last_name ORDER BY last_name COLLATE utf8mb4_0900_ai_ci) FROM students')" "Begić,Ćosić,Cvijetić,Đurić,Džeko,Šarić"
check "Bosnian collation order" "$(val 'SELECT GROUP_CONCAT(last_name ORDER BY last_name COLLATE utf8mb4_bs_0900_ai_ci) FROM students')" "Begić,Cvijetić,Ćosić,Džeko,Đurić,Šarić"
check "binary order" "$(val 'SELECT GROUP_CONCAT(last_name ORDER BY last_name COLLATE utf8mb4_bin) FROM students')" "Begić,Cvijetić,Džeko,Ćosić,Đurić,Šarić"
check "cosic = ĆOSIĆ under four collations" "$(val "SELECT 'cosic' = 'ĆOSIĆ' COLLATE utf8mb4_0900_ai_ci, 'cosic' = 'ĆOSIĆ' COLLATE utf8mb4_0900_as_ci, 'cosic' = 'ĆOSIĆ' COLLATE utf8mb4_bs_0900_ai_ci, 'cosic' = 'cosic' COLLATE utf8mb4_bin")" "$(printf '1\t0\t0\t1')"
check "orphan lesson -> 1452" "$(val "INSERT INTO lessons (student_id, teacher_id, instrument_id, starts_at, minutes, price) VALUES (99, 1, 1, '2026-11-20 16:00:00', 45, 22.50)")" "ERROR 1452"
check "delete Amar -> 1451" "$(val 'DELETE FROM students WHERE id = 1')" "ERROR 1451"
val "CREATE TABLE rooms (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30) NOT NULL) ENGINE=InnoDB" sandbox >/dev/null
check "INT -> INT UNSIGNED -> 3780" "$(val 'CREATE TABLE bad_bookings (id INT PRIMARY KEY, room_id INT, CONSTRAINT bad_bookings_rooms_fk FOREIGN KEY (room_id) REFERENCES rooms (id)) ENGINE=InnoDB' sandbox)" "ERROR 3780"
check "MyISAM accepts an orphan" "$(val 'CREATE TABLE notes_my (id INT PRIMARY KEY, room_id INT UNSIGNED, FOREIGN KEY (room_id) REFERENCES rooms (id)) ENGINE=MyISAM; INSERT INTO notes_my VALUES (1, 42); SELECT room_id FROM notes_my' sandbox)" "42"
check "MyISAM kept no foreign key" "$(val "SELECT COUNT(*) FROM information_schema.referential_constraints WHERE constraint_schema='sandbox' AND table_name='notes_my'")" "0"
check "emoji into utf8mb3 -> 1366" "$(val "CREATE TABLE old_notes (v VARCHAR(10)) CHARACTER SET utf8mb3; INSERT INTO old_notes VALUES (CONCAT('ok ', _utf8mb4 0xF09F8EB5))" sandbox)" "ERROR 1366"
check "every table InnoDB + utf8mb4_0900_ai_ci" "$(val "SELECT DISTINCT CONCAT(engine, ' ', table_collation) FROM information_schema.tables WHERE table_schema='harmony'")" "InnoDB utf8mb4_0900_ai_ci"
reset
val "CREATE TABLE rooms (id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30) NOT NULL) ENGINE=InnoDB; CREATE TABLE room_bookings (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, room_id SMALLINT UNSIGNED NOT NULL, lesson_id INT UNSIGNED NOT NULL, CONSTRAINT room_bookings_rooms_fk FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE CASCADE, CONSTRAINT room_bookings_lessons_fk FOREIGN KEY (lesson_id) REFERENCES harmony.lessons (id)) ENGINE=InnoDB; INSERT INTO rooms (name) VALUES ('Blue'), ('Red'); INSERT INTO room_bookings (room_id, lesson_id) VALUES (1, 1), (1, 3), (2, 2)" sandbox >/dev/null
check "lab (a) booking for room 9 -> 1452" "$(val 'INSERT INTO room_bookings (room_id, lesson_id) VALUES (9, 1)' sandbox)" "ERROR 1452"
check "lab (b) delete room 1 cascades, 1 left" "$(val 'DELETE FROM rooms WHERE id = 1; SELECT COUNT(*) FROM room_bookings' sandbox)" "1"
check "lab (c) delete lesson 2 -> 1451" "$(val 'DELETE FROM lessons WHERE id = 2')" "ERROR 1451"

echo "05 DDL"; reset
val "CREATE TABLE rooms (id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30) NOT NULL) ENGINE=InnoDB; CREATE TABLE bookings (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, note VARCHAR(40)) ENGINE=InnoDB; ALTER TABLE bookings ADD room INT; ALTER TABLE bookings CHANGE room room_id SMALLINT UNSIGNED NULL; ALTER TABLE bookings ADD FOREIGN KEY (room_id) REFERENCES rooms (id)" sandbox >/dev/null
check "unnamed FK is bookings_ibfk_1" "$(val "SELECT constraint_name FROM information_schema.referential_constraints WHERE constraint_schema='sandbox' AND table_name='bookings'")" "bookings_ibfk_1"
check "index room_id stays after DROP FOREIGN KEY" "$(val "ALTER TABLE bookings DROP FOREIGN KEY bookings_ibfk_1; SELECT DISTINCT index_name FROM information_schema.statistics WHERE table_schema='sandbox' AND table_name='bookings' ORDER BY index_name" sandbox | joined)" "PRIMARY,room_id"
check "named FK replaces it" "$(val "ALTER TABLE bookings DROP INDEX room_id; ALTER TABLE bookings ADD CONSTRAINT bookings_rooms_fk FOREIGN KEY (room_id) REFERENCES rooms (id); SELECT constraint_name FROM information_schema.referential_constraints WHERE constraint_schema='sandbox' AND table_name='bookings'" sandbox)" "bookings_rooms_fk"
check "second MODIFY drops NOT NULL" "$(val "ALTER TABLE bookings MODIFY COLUMN note VARCHAR(80) NOT NULL; ALTER TABLE bookings MODIFY COLUMN note VARCHAR(100); SELECT CONCAT(column_type, ' ', is_nullable) FROM information_schema.columns WHERE table_schema='sandbox' AND table_name='bookings' AND column_name='note'" sandbox)" "varchar(100) YES"
check "DROP referenced table -> 3730" "$(val 'DROP TABLE rooms' sandbox)" "ERROR 3730"
check "TRUNCATE referenced table -> 1701" "$(val 'TRUNCATE TABLE rooms' sandbox)" "ERROR 1701"
check "FK follows RENAME TABLE" "$(val "RENAME TABLE rooms TO practice_rooms; SELECT referenced_table_name FROM information_schema.referential_constraints WHERE constraint_schema='sandbox' AND table_name='bookings'" sandbox)" "practice_rooms"
val "CREATE TABLE log (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, msg VARCHAR(20)); INSERT INTO log (msg) VALUES ('a'), ('b'), ('c')" sandbox >/dev/null
check "DELETE + ROLLBACK keeps 3 rows" "$(val 'START TRANSACTION; DELETE FROM log; ROLLBACK; SELECT COUNT(*) FROM log' sandbox)" "3"
check "id after DELETE is 4" "$(val "DELETE FROM log; INSERT INTO log (msg) VALUES ('d'); SELECT id FROM log" sandbox)" "4"
check "id after TRUNCATE is 1" "$(val "TRUNCATE TABLE log; INSERT INTO log (msg) VALUES ('e'); SELECT id FROM log" sandbox)" "1"
check "TRUNCATE + ROLLBACK leaves 0 rows" "$(val 'START TRANSACTION; TRUNCATE TABLE log; ROLLBACK; SELECT COUNT(*) FROM log' sandbox)" "0"
check "DROP IF EXISTS gives Note 1051" "$(val 'DROP TABLE IF EXISTS nothing_here; SHOW WARNINGS' sandbox | cut -f1,2)" "$(printf 'Note\t1051')"
check "DROP without IF EXISTS -> 1051" "$(val 'DROP TABLE nothing_here' sandbox)" "ERROR 1051"
check "one-statement DROP leaves log" "$(val 'DROP TABLE practice_rooms, bookings; SHOW TABLES' sandbox)" "log"

echo "06 DCL, constraints and indexes"; reset
val "CREATE USER 'reception'@'%' IDENTIFIED BY 'lab-only-reception'; GRANT SELECT ON harmony.* TO 'reception'@'%'" >/dev/null
check "grants: USAGE + SELECT" "$(val "SHOW GRANTS FOR 'reception'@'%'" | joined)" 'GRANT USAGE ON *.* TO `reception`@`%`,GRANT SELECT ON `harmony`.* TO `reception`@`%`'
check "reception reads 6 students" "$(as_reception 'SELECT COUNT(*) FROM students')" "6"
check "reception cannot UPDATE -> 1142" "$(as_reception "UPDATE lessons SET status = 'cancelled' WHERE id = 9")" "ERROR 1142"
val "GRANT UPDATE (status) ON harmony.lessons TO 'reception'@'%'" >/dev/null
check "status column allowed" "$(as_reception "UPDATE lessons SET status = 'cancelled' WHERE id = 9; SELECT status FROM lessons WHERE id = 9")" "cancelled"
check "price column denied -> 1143" "$(as_reception 'UPDATE lessons SET price = 0 WHERE id = 9')" "ERROR 1143"
val "REVOKE SELECT ON harmony.* FROM 'reception'@'%'" >/dev/null
check "after REVOKE -> 1142" "$(as_reception 'SELECT COUNT(*) FROM students')" "ERROR 1142"
reset
val "ALTER TABLE lessons ADD CONSTRAINT lessons_minutes_chk CHECK (minutes BETWEEN 15 AND 120)" >/dev/null
check "200 minutes -> 3819" "$(val "INSERT INTO lessons (student_id, teacher_id, instrument_id, starts_at, minutes, price) VALUES (2, 1, 1, '2026-11-20 16:00:00', 200, 50.00)")" "ERROR 3819"
check "45 minutes accepted, status defaults to booked" "$(val "INSERT INTO lessons (student_id, teacher_id, instrument_id, starts_at, minutes, price) VALUES (2, 1, 1, '2026-11-20 16:00:00', 45, 22.50); SELECT status FROM lessons WHERE id = LAST_INSERT_ID()")" "booked"
check "duplicate email -> 1062" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Test', 'Dup', 'amar@mail.test', '2010-01-01', 'Bihać')")" "ERROR 1062"
check "next id after a 1062 is 8" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać'); SELECT LAST_INSERT_ID()")" "8"
check "NULL last_name -> 1048" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Test', NULL, 'x@mail.test', '2010-01-01', 'Bihać')")" "ERROR 1048"
check "missing last_name -> 1364" "$(val "INSERT INTO students (first_name, email, birth_date, city) VALUES ('Test', 'y@mail.test', '2010-01-01', 'Bihać')")" "ERROR 1364"
check "a CHECK existing rows break -> 3819" "$(val "ALTER TABLE students ADD CONSTRAINT students_birth_chk CHECK (birth_date > '2027-01-01')")" "ERROR 3819"
check "city DEFAULT fills in" "$(val "ALTER TABLE students ALTER city SET DEFAULT 'Sarajevo'; INSERT INTO students (first_name, last_name, email, birth_date) VALUES ('Ena', 'Mehić', 'ena2@mail.test', '2013-05-05'); SELECT city FROM students WHERE email = 'ena2@mail.test'")" "Sarajevo"
reset
check "next id after a 1048 is 7" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('T', NULL, 'x@mail.test', '2010-01-01', 'B')" >/dev/null; val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać'); SELECT LAST_INSERT_ID()")" "7"
reset
check "indexes on lessons" "$(val "SELECT DISTINCT index_name FROM information_schema.statistics WHERE table_schema='harmony' AND table_name='lessons' ORDER BY index_name" | joined)" "lessons_instruments_fk,lessons_students_fk,lessons_teachers_fk,PRIMARY"
plan() { val "EXPLAIN $1" | cut -f5,7,10 | tr '\t' ' '; }   # type key rows
check "email: const via email" "$(plan "SELECT * FROM students WHERE email = 'ena@mail.test'")" "const email 1"
check "city, no index: ALL" "$(plan "SELECT * FROM students WHERE city = 'Sarajevo'")" "ALL NULL 6"
val "CREATE INDEX students_city_idx ON students (city); CREATE INDEX students_name_idx ON students (last_name, first_name)" >/dev/null
check "city, indexed: ref" "$(plan "SELECT * FROM students WHERE city = 'Sarajevo'")" "ref students_city_idx 3"
check "last_name uses the composite index" "$(plan "SELECT * FROM students WHERE last_name = 'Begić'")" "ref students_name_idx 1"
check "first_name alone does not" "$(plan "SELECT * FROM students WHERE first_name = 'Amar'")" "ALL NULL 6"
check "UPPER(city) does not" "$(plan "SELECT * FROM students WHERE UPPER(city) = 'SARAJEVO'")" "ALL NULL 6"
val "CREATE FULLTEXT INDEX students_name_ft ON students (first_name, last_name)" >/dev/null
check "FULLTEXT finds Amar" "$(val "SELECT CONCAT(first_name, ' ', last_name) FROM students WHERE MATCH (first_name, last_name) AGAINST ('Amar')")" "Amar Begić"
check "MATCH uses the fulltext index" "$(plan "SELECT * FROM students WHERE MATCH (first_name, last_name) AGAINST ('Amar')")" "fulltext students_name_ft 1"

echo "07 CRUD"; reset
check "LAST_INSERT_ID for Tarik is 7" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać'); SELECT LAST_INSERT_ID()")" "7"
check "two instruments, ROW_COUNT 2" "$(val "INSERT INTO instruments (name, family) VALUES ('Flute', 'winds'), ('Cello', 'strings'); SELECT ROW_COUNT()")" "2"
check "expensive finished lessons" "$(val "SELECT CONCAT(id, ':', price) FROM lessons WHERE status = 'done' AND price > 20 ORDER BY price DESC, id" | joined)" "7:28.50,2:25.00,5:25.00,1:22.50"
check "BETWEEN on DATETIME misses lesson 4" "$(val "SELECT id FROM lessons WHERE starts_at BETWEEN '2026-10-05' AND '2026-10-07' ORDER BY starts_at" | joined)" "1,2,3"
check "DATE() BETWEEN finds it" "$(val "SELECT id FROM lessons WHERE DATE(starts_at) BETWEEN '2026-10-05' AND '2026-10-07' ORDER BY starts_at" | joined)" "1,2,3,4"
check "Sarajevo by last name" "$(val "SELECT last_name FROM students WHERE city = 'Sarajevo' ORDER BY last_name" | joined)" "Begić,Ćosić,Cvijetić"
check "LIKE C% (default collation)" "$(val "SELECT last_name FROM students WHERE last_name LIKE 'C%' ORDER BY id" | joined)" "Ćosić,Cvijetić"
check "LIKE C% (binary)" "$(val "SELECT last_name FROM students WHERE last_name LIKE 'C%' COLLATE utf8mb4_bin" | joined)" "Cvijetić"
check "IN (strings, keys)" "$(val "SELECT name FROM instruments WHERE family IN ('strings', 'keys') AND id <= 4 ORDER BY name" | joined)" "Guitar,Piano,Violin"
check "status <> done" "$(val "SELECT COUNT(*) FROM lessons WHERE status <> 'done'")" "3"
check "page 2 (LIMIT 2 OFFSET 2)" "$(val 'SELECT first_name FROM students ORDER BY id LIMIT 2 OFFSET 2' | joined)" "Kenan,Lana"
check "= NULL vs IS NULL" "$(val "CREATE TABLE p (phone VARCHAR(20)); INSERT INTO p VALUES (NULL), ('061'); SELECT SUM(phone = NULL), SUM(phone IS NULL) FROM p" sandbox)" "$(printf 'NULL\t1')"
check "3 lessons at 30.00 per hour" "$(val "SELECT ROUND(price / minutes * 60, 2) FROM lessons WHERE status = 'done' ORDER BY 1 DESC LIMIT 3" | joined)" "30.00,30.00,30.00"
check "cancel lesson 10: 1 row" "$(val "UPDATE lessons SET status = 'cancelled' WHERE id = 10; SELECT ROW_COUNT()")" "1"
check "raise booked: 1 row, lesson 9 = 24.75" "$(val "UPDATE lessons SET price = price * 1.10 WHERE status = 'booked'; SELECT CONCAT(ROW_COUNT()); SELECT price FROM lessons WHERE id = 9" | joined)" "1,24.75"
check "safe updates -> 1175" "$(val 'SET sql_safe_updates = 1; UPDATE lessons SET price = 0')" "ERROR 1175"
check "distinct cities" "$(val 'SELECT DISTINCT city FROM students ORDER BY city' | joined)" "Bihać,Mostar,Sarajevo,Tuzla,Zenica"
check "delete Amar -> 1451" "$(val 'DELETE FROM students WHERE id = 1')" "ERROR 1451"
check "delete Tarik: 1 row, 6 left" "$(val "DELETE FROM students WHERE email = 'tarik@mail.test'; SELECT ROW_COUNT(); SELECT COUNT(*) FROM students" | joined)" "1,6"
reset
check "functions and aliases" "$(val "SELECT CONCAT(CONCAT(first_name, ' ', last_name), ' ', UPPER(city), ' ', YEAR(birth_date)) FROM students ORDER BY birth_date LIMIT 3" | joined)" "Nina Đurić ZENICA 2007,Kenan Ćosić SARAJEVO 2008,Amar Begić SARAJEVO 2009"
check "INSERT ... SELECT copies 3" "$(val "CREATE TABLE sandbox.newsletter (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(100) NOT NULL UNIQUE, city VARCHAR(50)); INSERT INTO sandbox.newsletter (email, city) SELECT email, city FROM students WHERE city = 'Sarajevo'; SELECT ROW_COUNT()")" "3"
UPSERT="INSERT INTO teachers (full_name, email, hired_on, hourly_rate) VALUES ('Damir Kovač', 'damir@harmony.test', '2021-02-15', 27.00) AS new ON DUPLICATE KEY UPDATE hourly_rate = new.hourly_rate; SELECT ROW_COUNT()"
check "upsert existing: ROW_COUNT 2, rate 27.00, 3 teachers" "$(val "$UPSERT; SELECT hourly_rate FROM teachers WHERE email = 'damir@harmony.test'; SELECT COUNT(*) FROM teachers" | joined)" "2,27.00,3"
check "same upsert again: ROW_COUNT 0" "$(val "$UPSERT")" "0"
check "new teacher: ROW_COUNT 1, id 6" "$(val "INSERT INTO teachers (full_name, email, hired_on, hourly_rate) VALUES ('Mia Lukić', 'mia@harmony.test', '2026-11-01', 26.00) AS new ON DUPLICATE KEY UPDATE hourly_rate = new.hourly_rate; SELECT ROW_COUNT(), LAST_INSERT_ID()" | tr '\t' ' ')" "1 6"
check "second ena@mail.test -> 1062" "$(val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Ena', 'Copy', 'ena@mail.test', '2011-01-01', 'Mostar')")" "ERROR 1062"

echo "08 JOINs"; reset
ADD8="INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać'); INSERT INTO instruments (name, family) VALUES ('Flute', 'winds')"
val "$ADD8" >/dev/null
check "Tarik is 7, Flute is 5" "$(val "SELECT id FROM students WHERE first_name = 'Tarik' UNION ALL SELECT id FROM instruments WHERE name = 'Flute'" | joined)" "7,5"
check "INNER JOIN: 10 rows" "$(val 'SELECT COUNT(*) FROM students s JOIN lessons l ON s.id = l.student_id')" "10"
check "LEFT JOIN: 11 rows" "$(val 'SELECT COUNT(*) FROM students s LEFT JOIN lessons l ON s.id = l.student_id')" "11"
check "RIGHT JOIN: 10 rows" "$(val 'SELECT COUNT(*) FROM students s RIGHT JOIN lessons l ON s.id = l.student_id')" "10"
check "LEFT JOIN ... IS NULL: Tarik" "$(val 'SELECT s.first_name FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE l.id IS NULL')" "Tarik"
check "instruments never taught: Flute" "$(val 'SELECT i.name FROM instruments i LEFT JOIN lessons l ON i.id = l.instrument_id WHERE l.id IS NULL')" "Flute"
check "status test in ON: 7 rows" "$(val "SELECT CONCAT(s.first_name, ':', IFNULL(l.id, 'NULL')) FROM students s LEFT JOIN lessons l ON s.id = l.student_id AND l.status = 'booked' ORDER BY s.id" | joined)" "Amar:9,Ena:NULL,Kenan:10,Lana:NULL,Mirza:NULL,Nina:NULL,Tarik:NULL"
check "status test in WHERE: 2 rows" "$(val "SELECT l.id FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE l.status = 'booked' ORDER BY l.id" | joined)" "9,10"
check "three-table join, booked" "$(val "SELECT CONCAT_WS(' ', l.id, s.first_name, t.full_name, i.name) FROM lessons l JOIN students s ON s.id = l.student_id JOIN teachers t ON t.id = l.teacher_id JOIN instruments i ON i.id = l.instrument_id WHERE l.status = 'booked' ORDER BY l.id" | joined)" "9 Amar Lejla Hodžić Piano,10 Kenan Damir Kovač Guitar"
check "lesson list: 10 rows, lesson 1 Amar Piano" "$(val "SELECT COUNT(*), MIN(IF(l.id = 1, CONCAT(s.first_name, ' ', i.name), NULL)) FROM lessons l JOIN students s ON s.id = l.student_id JOIN instruments i ON i.id = l.instrument_id" | tr '\t' ' ')" "10 Amar Piano"
check "ambiguous id -> 1052" "$(val 'SELECT id FROM students JOIN lessons ON students.id = lessons.student_id')" "ERROR 1052"
check "CROSS JOIN: 15 rows" "$(val 'SELECT COUNT(*) FROM teachers CROSS JOIN instruments')" "15"
check "self join: same-city pairs" "$(val "SELECT CONCAT(a.first_name, '+', b.first_name) FROM students a JOIN students b ON a.city = b.city AND a.id < b.id ORDER BY a.id, b.id" | joined)" "Amar+Kenan,Amar+Mirza,Kenan+Mirza"

echo "09 Merging queries and functions"; reset
SET9() { val "SELECT student_id FROM lessons WHERE teacher_id = $2 $1 SELECT student_id FROM lessons WHERE teacher_id = $3 ORDER BY 1" | joined; }
check "UNION ALL: 8 rows" "$(SET9 'UNION ALL' 1 2)" "1,1,2,2,3,3,4,5"
check "UNION: 5 rows" "$(SET9 UNION 1 2)" "1,2,3,4,5"
check "INTERSECT: 2, 3" "$(SET9 INTERSECT 1 2)" "2,3"
check "EXCEPT Lejla - Damir: 1" "$(SET9 EXCEPT 1 2)" "1"
check "EXCEPT Damir - Lejla: 4, 5" "$(SET9 EXCEPT 2 1)" "4,5"
check "different column counts -> 1222" "$(val 'SELECT first_name, email FROM students UNION SELECT full_name FROM teachers')" "ERROR 1222"
check "contact list: 9 rows, names from the first SELECT" "$(val "CREATE TABLE sandbox.contacts AS SELECT first_name, email FROM harmony.students UNION ALL SELECT full_name, email FROM harmony.teachers; SELECT COUNT(*) FROM sandbox.contacts; SELECT GROUP_CONCAT(column_name ORDER BY ordinal_position) FROM information_schema.columns WHERE table_schema = 'sandbox' AND table_name = 'contacts'" | joined)" "9,first_name,email"
BAND="CASE WHEN price >= 25 THEN 'premium' WHEN price >= 20 THEN 'standard' ELSE 'short' END"
check "CASE bands by lesson" "$(val "SELECT $BAND FROM lessons ORDER BY id" | joined)" "standard,premium,short,standard,premium,short,premium,short,standard,premium"
check "CASE wrong order: no premium" "$(val "SELECT CONCAT(COUNT(*), ' ', b) FROM (SELECT CASE WHEN price >= 20 THEN 'standard' WHEN price >= 25 THEN 'premium' ELSE 'short' END AS b FROM lessons) x GROUP BY b ORDER BY b DESC" | joined)" "7 standard,3 short"
check "lesson 1: Monday, formatted, end time" "$(val "SELECT DAYNAME(starts_at), DATE_FORMAT(starts_at, '%d.%m.%Y %H:%i'), DATE_ADD(starts_at, INTERVAL minutes MINUTE) FROM lessons WHERE id = 1" | tr '\t' '|')" "Monday|05.10.2026 16:00|2026-10-05 16:45:00"
check "Đurić: 5 characters, 7 bytes" "$(val 'SELECT CHAR_LENGTH(last_name), LENGTH(last_name) FROM students WHERE id = 6' | tr '\t' ' ')" "5 7"
check "student 1: CONCAT_WS, SUBSTRING_INDEX, LPAD" "$(val "SELECT CONCAT_WS(', ', last_name, first_name), SUBSTRING_INDEX(email, '@', 1), LPAD(id, 4, '0') FROM students WHERE id = 1" | tr '\t' '|')" "Begić, Amar|amar|0001"
check "DATEDIFF lesson 9 - lesson 1: 42" "$(val 'SELECT DATEDIFF(b.starts_at, a.starts_at) FROM lessons a, lessons b WHERE a.id = 1 AND b.id = 9')" "42"
check "ROUND/TRUNCATE/CEIL/FLOOR of 18.75" "$(val 'SELECT ROUND(price, 1), TRUNCATE(price, 1), CEIL(price), FLOOR(price), MOD(10, 3) FROM lessons WHERE id = 6' | tr '\t' ' ')" "18.8 18.7 19 18 1"
check "IF paid/open: 7/3" "$(val "SELECT CONCAT(COUNT(*), ' ', x) FROM (SELECT IF(status = 'done', 'paid', 'open') AS x FROM lessons) t GROUP BY x ORDER BY x DESC" | joined)" "7 paid,3 open"
check "NULLIF(minutes, 60): 4 NULLs" "$(val 'SELECT SUM(NULLIF(minutes, 60) IS NULL) FROM lessons')" "4"
val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać')" >/dev/null
check "COALESCE on the LEFT JOIN: no lessons" "$(val "SELECT COALESCE(l.status, 'no lessons') FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE s.id = 7")" "no lessons"
check "FULL OUTER JOIN via UNION: 11 rows" "$(val 'SELECT COUNT(*) FROM (SELECT s.first_name, l.id FROM students s LEFT JOIN lessons l ON s.id = l.student_id UNION SELECT s.first_name, l.id FROM students s RIGHT JOIN lessons l ON s.id = l.student_id) x')" "11"

echo "10 Aggregate functions"; reset
check "whole table: 10, 218.63, 21.863000, 15.00, 28.50" "$(val 'SELECT COUNT(*), SUM(price), AVG(price), MIN(price), MAX(price) FROM lessons' | tr '\t' ' ')" "10 218.63 21.863000 15.00 28.50"
check "done: 149.75, 21.392857" "$(val "SELECT SUM(price), AVG(price) FROM lessons WHERE status = 'done'" | tr '\t' ' ')" "149.75 21.392857"
check "done per teacher" "$(val "SELECT CONCAT(teacher_id, ':', COUNT(*), ':', SUM(price)) FROM lessons WHERE status = 'done' GROUP BY teacher_id ORDER BY teacher_id" | joined)" "1:3:52.50,2:3:68.75,3:1:28.50"
check "average per teacher, done" "$(val "SELECT AVG(price) FROM lessons WHERE status = 'done' GROUP BY teacher_id ORDER BY teacher_id" | joined)" "17.500000,22.916667,28.500000"
check "HAVING > 50: teachers 1, 2" "$(val "SELECT teacher_id FROM lessons WHERE status = 'done' GROUP BY teacher_id HAVING SUM(price) > 50 ORDER BY teacher_id" | joined)" "1,2"
check "by name, HAVING, ORDER BY earned DESC" "$(val "SELECT CONCAT(t.full_name, ' ', COUNT(*), ' ', SUM(l.price)) FROM lessons l JOIN teachers t ON t.id = l.teacher_id WHERE l.status = 'done' GROUP BY t.id, t.full_name HAVING SUM(l.price) > 50 ORDER BY SUM(l.price) DESC" | joined)" "Damir Kovač 3 68.75,Lejla Hodžić 3 52.50"
check "aggregate in WHERE -> 1111" "$(val 'SELECT teacher_id FROM lessons WHERE SUM(price) > 50 GROUP BY teacher_id')" "ERROR 1111"
check "ungrouped column -> 1055" "$(val 'SELECT teacher_id, student_id, COUNT(*) FROM lessons GROUP BY teacher_id')" "ERROR 1055"
check "per status: count, minutes" "$(val "SELECT CONCAT(status, ' ', COUNT(*), ' ', SUM(minutes)) FROM lessons GROUP BY status ORDER BY CONCAT(status)" | joined)" "booked 2 105,cancelled 1 45,done 7 330"
check "minutes per student, top 3" "$(val "SELECT CONCAT(s.first_name, ' ', SUM(l.minutes)) FROM lessons l JOIN students s ON s.id = l.student_id GROUP BY s.id, s.first_name ORDER BY SUM(l.minutes) DESC, s.id LIMIT 3" | joined)" "Amar 135,Ena 90,Kenan 90"
check "COUNT(DISTINCT teacher_id): 3" "$(val 'SELECT COUNT(DISTINCT teacher_id) FROM lessons')" "3"
check "students per city, GROUP_CONCAT" "$(val "SELECT CONCAT(city, ' ', COUNT(*), ' ', GROUP_CONCAT(first_name ORDER BY first_name)) FROM students GROUP BY city ORDER BY city" | joined)" "Mostar 1 Ena,Sarajevo 3 Amar,Kenan,Mirza,Tuzla 1 Lana,Zenica 1 Nina"
val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać')" >/dev/null
check "Tarik: COUNT(*) 1, COUNT(l.id) 0" "$(val 'SELECT COUNT(*), COUNT(l.id) FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE s.id = 7 GROUP BY s.id' | tr '\t' ' ')" "1 0"

echo "11 Subqueries"; reset
val "INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('Tarik', 'Mehić', 'tarik@mail.test', '2013-05-05', 'Bihać')" >/dev/null
check "AVG(price) = 21.863000" "$(val 'SELECT AVG(price) FROM lessons')" "21.863000"
check "above the average: 6 rows" "$(val 'SELECT id FROM lessons WHERE price > (SELECT AVG(price) FROM lessons) ORDER BY id' | joined)" "1,2,5,7,9,10"
check "= with a list -> 1242" "$(val "SELECT first_name FROM students WHERE id = (SELECT student_id FROM lessons WHERE status = 'booked')")" "ERROR 1242"
check "IN booked: Amar, Kenan" "$(val "SELECT first_name FROM students WHERE id IN (SELECT student_id FROM lessons WHERE status = 'booked') ORDER BY id" | joined)" "Amar,Kenan"
check "same as a join" "$(val "SELECT DISTINCT s.first_name FROM students s JOIN lessons l ON l.student_id = s.id WHERE l.status = 'booked' ORDER BY s.first_name" | joined)" "Amar,Kenan"
check "NOT EXISTS: Tarik" "$(val 'SELECT first_name FROM students o WHERE NOT EXISTS (SELECT 1 FROM lessons i WHERE i.student_id = o.id)')" "Tarik"
check "EXISTS: 6 students" "$(val 'SELECT COUNT(*) FROM students o WHERE EXISTS (SELECT 1 FROM lessons i WHERE i.student_id = o.id)')" "6"
check "NOT IN without NULL: Tarik" "$(val 'SELECT first_name FROM students WHERE id NOT IN (SELECT student_id FROM lessons)')" "Tarik"
check "NOT IN with a NULL: 0 rows" "$(val 'SELECT COUNT(*) FROM students WHERE id NOT IN (SELECT student_id FROM lessons UNION SELECT NULL)')" "0"
check "correlated: above own teacher's done average" "$(val "SELECT id FROM lessons o WHERE o.status = 'done' AND o.price > (SELECT AVG(i.price) FROM lessons i WHERE i.teacher_id = o.teacher_id AND i.status = 'done') ORDER BY id" | joined)" "1,2,5"
check "< ALL of Damir: 3, 8" "$(val 'SELECT id FROM lessons WHERE price < ALL (SELECT price FROM lessons WHERE teacher_id = 2) ORDER BY id' | joined)" "3,8"
check "> ANY of Damir: 7" "$(val 'SELECT COUNT(*) FROM lessons WHERE price > ANY (SELECT price FROM lessons WHERE teacher_id = 2)')" "7"
check "derived table: 1.6667 lessons per student" "$(val 'SELECT AVG(n) FROM (SELECT student_id, COUNT(*) AS n FROM lessons GROUP BY student_id) AS per_student')" "1.6667"
check "teachers with a booked lesson" "$(val "SELECT full_name FROM teachers WHERE id IN (SELECT teacher_id FROM lessons WHERE status = 'booked') ORDER BY full_name" | joined)" "Damir Kovač,Lejla Hodžić"
check "most expensive lesson by subquery" "$(val 'SELECT CONCAT(id, " ", price) FROM lessons WHERE price = (SELECT MAX(price) FROM lessons)')" "7 28.50"

echo "12 Window functions"; reset
D="FROM lessons WHERE status = 'done'"
check "teacher total on every row: 7 rows" "$(val "SELECT CONCAT(id, ':', SUM(price) OVER (PARTITION BY teacher_id)) $D ORDER BY id" | joined)" "1:52.50,2:68.75,3:52.50,5:68.75,6:68.75,7:28.50,8:52.50"
check "running total by date" "$(val "SELECT SUM(price) OVER (ORDER BY starts_at) $D ORDER BY starts_at" | joined)" "22.50,47.50,62.50,87.50,106.25,134.75,149.75"
check "RANK / DENSE_RANK per teacher" "$(val "SELECT CONCAT(id, ':', RANK() OVER w, '/', DENSE_RANK() OVER w) $D WINDOW w AS (PARTITION BY teacher_id ORDER BY price DESC) ORDER BY teacher_id, price DESC, id" | joined)" "1:1/1,3:2/2,8:2/2,2:1/1,5:1/1,6:3/2,7:1/1"
check "ROW_NUMBER with tie-breaker" "$(val "SELECT CONCAT(id, ':', ROW_NUMBER() OVER (PARTITION BY teacher_id ORDER BY price DESC, id)) $D ORDER BY teacher_id, price DESC, id" | joined)" "1:1,3:2,8:3,2:1,5:2,6:3,7:1"
check "LAG(price) by date" "$(val "SELECT IFNULL(LAG(price) OVER (ORDER BY starts_at), 'NULL') $D ORDER BY starts_at" | joined)" "NULL,22.50,25.00,15.00,25.00,18.75,28.50"
check "by price, default RANGE frame" "$(val "SELECT CONCAT(id, ':', SUM(price) OVER (ORDER BY price)) $D ORDER BY price, id" | joined)" "3:30.00,8:30.00,6:48.75,1:71.25,2:121.25,5:121.25,7:149.75"
check "by price, ROWS frame" "$(val "SELECT CONCAT(id, ':', SUM(price) OVER (ORDER BY price, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)) $D ORDER BY price, id" | joined)" "3:15.00,8:30.00,6:48.75,1:71.25,2:96.25,5:121.25,7:149.75"
check "window function in WHERE -> 3593" "$(val 'SELECT id FROM lessons WHERE RANK() OVER (ORDER BY price) = 1')" "ERROR 3593"
check "top lesson per teacher" "$(val "SELECT id FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY teacher_id ORDER BY price DESC, id) AS rn $D) AS ranked WHERE rn = 1 ORDER BY id" | joined)" "1,2,7"
check "share of Damir's total" "$(val "SELECT CONCAT(id, ':', ROUND(100 * price / SUM(price) OVER (PARTITION BY teacher_id), 1)) $D AND teacher_id = 2 ORDER BY id" | joined)" "2:36.4,5:36.4,6:27.3"
check "Amar's lessons numbered" "$(val "SELECT CONCAT(id, ':', ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY starts_at)) FROM lessons WHERE student_id = 1 ORDER BY starts_at" | joined)" "1:1,4:2,9:3"
check "Lejla's running total" "$(val "SELECT SUM(price) OVER (PARTITION BY teacher_id ORDER BY starts_at) $D AND teacher_id = 1 ORDER BY starts_at" | joined)" "22.50,37.50,52.50"
check "lesson 1: RANK 4, DENSE_RANK 3" "$(val "SELECT CONCAT(r, '/', d) FROM (SELECT id, RANK() OVER (ORDER BY price DESC) r, DENSE_RANK() OVER (ORDER BY price DESC) d $D) x WHERE id = 1")" "4/3"
check "lesson 2 vs lesson 1: +2.50" "$(val "SELECT diff FROM (SELECT id, price - LAG(price) OVER (ORDER BY starts_at) AS diff $D) x WHERE id = 2")" "2.50"

echo "13 Transactions"; reset
# --force keeps going after an error, like an open prompt does (it only works with the SQL on stdin, not with -e);
# results and errors are read separately.
out_f() { echo "$1" | docker exec -i introdb-lab mysql -uroot -plab-only-password --default-character-set=utf8mb4 --force -N -B harmony 2>/dev/null; }
err_f() { echo "$1" | docker exec -i introdb-lab mysql -uroot -plab-only-password --default-character-set=utf8mb4 --force -N -B harmony 2>&1 >/dev/null | sed '/Using a password/d' | sed -E 's/^ERROR ([0-9]+).*/ERROR \1/'; }
W13="CREATE TABLE wallets (student_id INT UNSIGNED PRIMARY KEY, balance DECIMAL(6,2) NOT NULL, CONSTRAINT wallets_students_fk FOREIGN KEY (student_id) REFERENCES students (id), CONSTRAINT wallets_not_negative CHECK (balance >= 0)) ENGINE=InnoDB; INSERT INTO wallets VALUES (1, 50.00), (3, 10.00)"
FRESH="UPDATE wallets SET balance = 50.00 WHERE student_id = 1; UPDATE wallets SET balance = 10.00 WHERE student_id = 3; UPDATE lessons SET status = 'booked' WHERE id IN (9, 10)"
BAL="SELECT balance FROM wallets WHERE student_id = 1"
val "$W13" >/dev/null
check "autocommit 1, REPEATABLE-READ" "$(val 'SELECT @@autocommit, @@transaction_isolation' | tr '\t' ' ')" "1 REPEATABLE-READ"
check "payment in one transaction" "$(val "START TRANSACTION; UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1; SELECT balance FROM wallets WHERE student_id = 1; UPDATE lessons SET status = 'done' WHERE id = 9; COMMIT; SELECT status FROM lessons WHERE id = 9" | joined)" "27.50,done"
val "$FRESH" >/dev/null
FAIL="START TRANSACTION; UPDATE lessons SET status = 'done' WHERE id = 10; UPDATE wallets SET balance = balance - 25.00 WHERE student_id = 3; SELECT status FROM lessons WHERE id = 10;"
check "failed payment: Error 3819" "$(err_f "$FAIL ROLLBACK")" "ERROR 3819"
check "failed payment: done inside, booked after ROLLBACK" "$(out_f "$FAIL ROLLBACK; SELECT status FROM lessons WHERE id = 10" | joined)" "done,booked"
out_f "$FAIL COMMIT" >/dev/null
check "failed payment + COMMIT: lesson 10 done, wallet 10.00" "$(val "SELECT status FROM lessons WHERE id = 10; SELECT balance FROM wallets WHERE student_id = 3" | joined)" "done,10.00"
val "$FRESH" >/dev/null
out_f "UPDATE lessons SET status = 'done' WHERE id = 10; UPDATE wallets SET balance = balance - 25.00 WHERE student_id = 3" >/dev/null
check "autocommit: lesson 10 done, wallet 10.00" "$(val "SELECT status FROM lessons WHERE id = 10; SELECT balance FROM wallets WHERE student_id = 3" | joined)" "done,10.00"
val "$FRESH" >/dev/null
check "SAVEPOINT: 27.50, lesson 9 done" "$(val "START TRANSACTION; UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1; UPDATE lessons SET status = 'done' WHERE id = 9; SAVEPOINT paid; UPDATE wallets SET balance = balance - 10.00 WHERE student_id = 1; ROLLBACK TO SAVEPOINT paid; COMMIT; $BAL; SELECT status FROM lessons WHERE id = 9" | joined)" "27.50,done"
val "$FRESH" >/dev/null
check "COMMIT AND CHAIN: 40.00" "$(val "START TRANSACTION; UPDATE wallets SET balance = balance - 10.00 WHERE student_id = 1; COMMIT AND CHAIN; UPDATE wallets SET balance = balance - 5.00 WHERE student_id = 1; ROLLBACK; $BAL")" "40.00"
val "$FRESH" >/dev/null
check "DDL commits first: 40.00" "$(val "START TRANSACTION; UPDATE wallets SET balance = balance - 10.00 WHERE student_id = 1; CREATE TABLE sandbox.notes (id INT); ROLLBACK; $BAL")" "40.00"
# Two real sessions. A runs in the background and keeps its transaction open with DO SLEEP; B works meanwhile.
val "$FRESH" >/dev/null
( val "START TRANSACTION; UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1; DO SLEEP(4); COMMIT" >/dev/null ) &
sleep 1
B1=$(val "$BAL"); B2=$(val "SET innodb_lock_wait_timeout = 1; UPDATE wallets SET balance = balance + 1.00 WHERE student_id = 1"); wait; B3=$(val "$BAL")
check "two sessions: no dirty read, Error 1205, then 27.50" "$B1,$B2,$B3" "50.00,ERROR 1205,27.50"
TMP13=$(mktemp)
twice() { # level A-amount -> B's three reads while A commits in the middle
  ( val "SET SESSION TRANSACTION ISOLATION LEVEL $1; START TRANSACTION; $BAL; DO SLEEP(3); $BAL; COMMIT; $BAL" | joined > "$TMP13" ) &
  sleep 1.5; val "UPDATE wallets SET balance = balance - $2 WHERE student_id = 1" >/dev/null; wait; cat "$TMP13"
}
val "$FRESH" >/dev/null
check "REPEATABLE READ keeps the snapshot" "$(twice 'REPEATABLE READ' 22.50)" "50.00,50.00,27.50"
val "$FRESH" >/dev/null
check "READ COMMITTED reads fresh" "$(twice 'READ COMMITTED' 22.50)" "50.00,27.50,27.50"
val "UPDATE wallets SET balance = 27.50 WHERE student_id = 1" >/dev/null
check "lab: REPEATABLE READ, A takes 5.00" "$(twice 'REPEATABLE READ' 5.00)" "27.50,27.50,22.50"
check "lab: then READ COMMITTED, A takes 5.00" "$(twice 'READ COMMITTED' 5.00)" "22.50,17.50,17.50"
rm -f "$TMP13"

echo "14 Exam preparation"; reset
check "task 1: per city, not cancelled" "$(val "SELECT CONCAT(s.city, ' ', COUNT(*), ' ', SUM(l.price)) FROM lessons l JOIN students s ON s.id = l.student_id WHERE l.status <> 'cancelled' GROUP BY s.city ORDER BY SUM(l.price) DESC" | joined)" "Sarajevo 5 103.75,Mostar 2 40.00,Zenica 1 28.50,Tuzla 1 25.00"
check "task 2: done per student, regular flag" "$(val "SELECT CONCAT(s.first_name, ' ', COUNT(l.id), ' ', COALESCE(SUM(l.price), 0), ' ', CASE WHEN SUM(l.price) > 25 THEN 'yes' ELSE 'no' END) FROM students s LEFT JOIN lessons l ON l.student_id = s.id AND l.status = 'done' GROUP BY s.id, s.first_name ORDER BY s.id" | joined)" "Amar 1 22.50 no,Ena 2 40.00 yes,Kenan 1 15.00 no,Lana 1 25.00 no,Mirza 1 18.75 no,Nina 1 28.50 yes"
check "task 3: per instrument, DENSE_RANK by average" "$(val "SELECT CONCAT(i.name, ' ', COUNT(*), ' ', AVG(l.price), ' ', DENSE_RANK() OVER (ORDER BY AVG(l.price) DESC)) FROM instruments i JOIN lessons l ON l.instrument_id = i.id GROUP BY i.id, i.name ORDER BY AVG(l.price) DESC" | joined)" "Drums 1 25.000000 1,Violin 2 24.940000 2,Guitar 3 22.916667 3,Piano 4 18.750000 4"
check "task 4: revenue per month, running (the lesson's query)" "$(val "SELECT DATE_FORMAT(starts_at, '%Y-%m') AS month, SUM(price) AS revenue, SUM(SUM(price)) OVER (ORDER BY DATE_FORMAT(starts_at, '%Y-%m')) AS running FROM lessons WHERE status <> 'cancelled' GROUP BY month" | tr '\t' ' ' | joined)" "2026-10 149.75 149.75,2026-11 47.50 197.25"
check "task 5: more than one instrument" "$(val "SELECT CONCAT(s.first_name, ' ', COUNT(DISTINCT l.instrument_id)) FROM students s JOIN lessons l ON l.student_id = s.id GROUP BY s.id, s.first_name HAVING COUNT(DISTINCT l.instrument_id) > 1 ORDER BY s.id" | joined)" "Amar 2,Ena 2,Kenan 2"
exp14() { # what kind column -> the expected result (the same numbers tests/table-engine.test.mjs asserts)
  case "$1 $2" in
    "above instrument_id") echo "1,2,7,9,10" ;;
    "above teacher_id") echo "1,2,5,7,9,10" ;;
    "above student_id") echo "1,2,9,10" ;;
    "group instrument_id") echo "1:4:18.750000,2:3:22.916667,3:2:24.940000,4:1:25.000000" ;;
    "group teacher_id") echo "1:4:18.750000,2:4:23.437500,3:2:24.940000" ;;
    "group student_id") echo "1:3:22.126667,2:2:20.000000,3:2:20.000000,4:1:25.000000,5:1:18.750000,6:1:28.500000" ;;
    "rank instrument_id") echo "1:1,9:1,3:3,8:3,2:1,10:1,6:3,7:1,4:2,5:1" ;;
    "rank teacher_id") echo "1:1,9:1,3:3,8:3,2:1,5:1,10:1,6:4,7:1,4:2" ;;
    "rank student_id") echo "1:1,9:1,4:3,2:1,8:2,10:1,3:2,5:1,6:1,7:1" ;;
  esac
}
for c in instrument_id teacher_id student_id; do
  check "above own $c average" "$(val "SELECT id FROM lessons o WHERE price > (SELECT AVG(price) FROM lessons i WHERE i.$c = o.$c) ORDER BY id" | joined)" "$(exp14 above $c)"
  check "count and average per $c" "$(val "SELECT CONCAT($c, ':', COUNT(*), ':', AVG(price)) FROM lessons GROUP BY $c ORDER BY $c" | joined)" "$(exp14 group $c)"
  check "RANK inside each $c" "$(val "SELECT CONCAT(id, ':', RANK() OVER (PARTITION BY $c ORDER BY price DESC)) FROM lessons ORDER BY $c, price DESC, id" | joined)" "$(exp14 rank $c)"
done
check "task 7: cities with no booked lesson" "$(val "SELECT city FROM students EXCEPT SELECT s.city FROM students s JOIN lessons l ON l.student_id = s.id WHERE l.status = 'booked' ORDER BY city" | joined)" "Mostar,Tuzla,Zenica"
check "mock 1: teachers over 50" "$(val "SELECT CONCAT(t.full_name, ' ', COUNT(*), ' ', SUM(l.price)) FROM teachers t JOIN lessons l ON l.teacher_id = t.id GROUP BY t.id, t.full_name HAVING SUM(l.price) > 50 ORDER BY SUM(l.price) DESC" | joined)" "Damir Kovač 4 93.75,Lejla Hodžić 4 75.00"
check "mock 1: Sara's total 49.88" "$(val 'SELECT SUM(price) FROM lessons WHERE teacher_id = 3')" "49.88"
check "mock 2: Amar first / last" "$(val "SELECT CONCAT(MIN(l.starts_at), ' / ', MAX(l.starts_at)) FROM students s JOIN lessons l ON l.student_id = s.id WHERE s.id = 1 GROUP BY s.id")" "2026-10-05 16:00:00 / 2026-11-16 16:00:00"
check "mock 3: top price per teacher, 6 rows" "$(val 'SELECT id FROM lessons o WHERE price = (SELECT MAX(price) FROM lessons i WHERE i.teacher_id = o.teacher_id) ORDER BY id' | joined)" "1,2,5,7,9,10"
check "mock 4: Damir numbered, previous price" "$(val "SELECT CONCAT(id, ':', ROW_NUMBER() OVER w, ':', IFNULL(LAG(price) OVER w, 'NULL')) FROM lessons WHERE teacher_id = 2 WINDOW w AS (PARTITION BY teacher_id ORDER BY starts_at) ORDER BY starts_at" | joined)" "2:1:NULL,5:2:25.00,6:3:25.00,10:4:18.75"
check "silent: LEFT JOIN undone by WHERE, = NULL, BETWEEN" "$(val "SELECT COUNT(*) FROM students s LEFT JOIN lessons l ON s.id = l.student_id WHERE l.status = 'booked'; SELECT COUNT(*) FROM lessons WHERE status = NULL; SELECT COUNT(*) FROM lessons WHERE starts_at BETWEEN '2026-10-05' AND '2026-10-07'" | joined)" "2,0,3"
check "= with a many-row subquery -> 1242" "$(val 'SELECT first_name FROM students WHERE id = (SELECT student_id FROM lessons)')" "ERROR 1242"
check "start: 3/4/6/10, 7/2/1" "$(val "SELECT CONCAT((SELECT COUNT(*) FROM teachers), '/', (SELECT COUNT(*) FROM instruments), '/', (SELECT COUNT(*) FROM students), '/', COUNT(*), ' ', SUM(status = 'done'), '/', SUM(status = 'booked'), '/', SUM(status = 'cancelled')) FROM lessons")" "3/4/6/10 7/2/1"

reset
echo; echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
