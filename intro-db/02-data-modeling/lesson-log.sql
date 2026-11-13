-- Week 2: the lesson log as a receptionist might keep it in one sheet, before any design.
-- Load it with: ./intro-db/lab/lab.sh sql "$(cat intro-db/02-data-modeling/lesson-log.sql)"
USE sandbox;
DROP TABLE IF EXISTS lesson_log;
CREATE TABLE lesson_log (
  log_id        INT,
  student       VARCHAR(40),
  student_city  VARCHAR(30),
  teacher       VARCHAR(40),
  teacher_phone VARCHAR(20),
  instruments   VARCHAR(60),
  day           DATE
);
INSERT INTO lesson_log VALUES
  (1, 'Amar Begić',     'Sarajevo', 'Lejla Hodžić', '061 100 200', 'Piano',          '2026-10-05'),
  (2, 'Ena Šarić',      'Mostar',   'Damir Kovač',  '062 300 400', 'Guitar, Theory', '2026-10-05'),
  (3, 'Kenan Ćosić',    'Sarajevo', 'Lejla Hodžić', '061 100 200', 'Piano',          '2026-10-06'),
  (4, 'Lana Džeko',     'Tuzla',    'Damir Kovač',  '062 300 400', 'Drums',          '2026-10-08'),
  (5, 'Mirza Cvijetić', 'Sarajevo', 'Damir Kovač',  '062 300 499', 'Guitar, Theory', '2026-10-12'),
  (6, 'Amar Begić',     'Sarajevo', 'Sara Čolić',   '063 500 600', 'Violin',         '2026-10-07');
