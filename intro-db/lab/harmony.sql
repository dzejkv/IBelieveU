-- Harmony: a small, made-up music school. The baseline every Intro to dB lab starts from.
-- Loaded by ./intro-db/lab/lab.sh reset. It also empties `sandbox`, the scratch database the labs build in,
-- and removes the `reception` account that Week 6 creates.
DROP USER IF EXISTS 'reception'@'%';
DROP DATABASE IF EXISTS sandbox;
CREATE DATABASE sandbox CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
DROP DATABASE IF EXISTS harmony;
CREATE DATABASE harmony CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE harmony;

CREATE TABLE teachers (
  id          SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(80)  NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  hired_on    DATE         NOT NULL,
  hourly_rate DECIMAL(6,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE instruments (
  id     TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name   VARCHAR(40) NOT NULL UNIQUE,
  family ENUM('strings','keys','winds','percussion') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE students (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50)  NOT NULL,
  last_name  VARCHAR(50)  NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  birth_date DATE         NOT NULL,
  city       VARCHAR(50)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE lessons (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id    INT UNSIGNED      NOT NULL,
  teacher_id    SMALLINT UNSIGNED NOT NULL,
  instrument_id TINYINT UNSIGNED  NOT NULL,
  starts_at     DATETIME          NOT NULL,
  minutes       SMALLINT UNSIGNED NOT NULL,
  price         DECIMAL(6,2)      NOT NULL,
  status        ENUM('booked','done','cancelled') NOT NULL DEFAULT 'booked',
  CONSTRAINT lessons_students_fk    FOREIGN KEY (student_id)    REFERENCES students (id),
  CONSTRAINT lessons_teachers_fk    FOREIGN KEY (teacher_id)    REFERENCES teachers (id),
  CONSTRAINT lessons_instruments_fk FOREIGN KEY (instrument_id) REFERENCES instruments (id)
) ENGINE=InnoDB;

INSERT INTO teachers (full_name, email, hired_on, hourly_rate) VALUES
  ('Lejla Hodžić',  'lejla@harmony.test', '2019-09-01', 30.00),
  ('Damir Kovač',   'damir@harmony.test', '2021-02-15', 25.00),
  ('Sara Čolić',    'sara@harmony.test',  '2023-10-01', 28.50);

INSERT INTO instruments (name, family) VALUES
  ('Piano', 'keys'), ('Guitar', 'strings'), ('Violin', 'strings'), ('Drums', 'percussion');

INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES
  ('Amar',  'Begić',    'amar@mail.test',  '2009-04-12', 'Sarajevo'),
  ('Ena',   'Šarić',    'ena@mail.test',   '2011-11-30', 'Mostar'),
  ('Kenan', 'Ćosić',    'kenan@mail.test', '2008-01-05', 'Sarajevo'),
  ('Lana',  'Džeko',    'lana@mail.test',  '2012-07-19', 'Tuzla'),
  ('Mirza', 'Cvijetić', 'mirza@mail.test', '2010-03-02', 'Sarajevo'),
  ('Nina',  'Đurić',    'nina@mail.test',  '2007-09-23', 'Zenica');

INSERT INTO lessons (student_id, teacher_id, instrument_id, starts_at, minutes, price, status) VALUES
  (1, 1, 1, '2026-10-05 16:00:00', 45, 22.50, 'done'),
  (2, 2, 2, '2026-10-05 17:00:00', 60, 25.00, 'done'),
  (3, 1, 1, '2026-10-06 15:30:00', 30, 15.00, 'done'),
  (1, 3, 3, '2026-10-07 18:00:00', 45, 21.38, 'cancelled'),
  (4, 2, 4, '2026-10-08 16:00:00', 60, 25.00, 'done'),
  (5, 2, 2, '2026-10-12 17:00:00', 45, 18.75, 'done'),
  (6, 3, 3, '2026-10-13 16:30:00', 60, 28.50, 'done'),
  (2, 1, 1, '2026-10-14 15:00:00', 30, 15.00, 'done'),
  (1, 1, 1, '2026-11-16 16:00:00', 45, 22.50, 'booked'),
  (3, 2, 2, '2026-11-17 17:00:00', 60, 25.00, 'booked');
