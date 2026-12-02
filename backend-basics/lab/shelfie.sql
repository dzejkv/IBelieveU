-- Shelfie: a made-up neighbourhood book-swap library. Everyone and every loan here is invented.
-- Loaded by ./backend-basics/lab/lab.sh start and reset. The lab's "today" is 2026-11-13.
DROP DATABASE IF EXISTS shelfie;
CREATE DATABASE shelfie CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE shelfie;

CREATE TABLE members (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(80)  NOT NULL,
  email     VARCHAR(120) NOT NULL,
  joined_on DATE         NOT NULL,
  password_hash VARCHAR(255) NULL,                                 -- Week 7: NULL = joined at the desk, cannot log in
  role      ENUM('member', 'librarian') NOT NULL DEFAULT 'member', -- Week 8
  CONSTRAINT members_email_uq UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE books (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title   VARCHAR(150) NOT NULL,
  author  VARCHAR(100) NOT NULL,
  year    SMALLINT     NOT NULL,
  on_loan TINYINT(1)   NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE loans (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id   INT UNSIGNED NOT NULL,
  book_id     INT UNSIGNED NOT NULL,
  borrowed_on DATE NOT NULL,
  due_on      DATE NOT NULL,
  returned_on DATE NULL,
  CONSTRAINT loans_members_fk FOREIGN KEY (member_id) REFERENCES members (id),
  CONSTRAINT loans_books_fk   FOREIGN KEY (book_id)   REFERENCES books (id)
) ENGINE=InnoDB;

-- TEST-ONLY lab accounts: every seeded member's password is shelfie-lab-pass (never use it anywhere real).
-- Four bcrypt hashes of the same password, all different: each has its own random salt inside it.
INSERT INTO members (name, email, joined_on, password_hash, role) VALUES
  ('Lejla Hadžić',  'lejla@shelfie.test',  '2026-09-01', '$2y$12$DsW8XOiea89sZZuCNIivCui6UQNxtX/RwdoaCetO9qjKpXU1pjIs.', 'member'),
  ('Omar Kurtović', 'omar@shelfie.test',   '2026-09-14', '$2y$12$qj5v18AvzzTLXeE5UOANNenfERbjZiZnHObNvHAt7iIMVMVr8Wi.W', 'member'),
  ('Sara Jukić',    'sara@shelfie.test',   '2026-10-02', '$2y$12$CHsgl9q.hJUdjwGVLezwhOXMiwMABWnsHmclFc6cYgB/HPPAiDpKW', 'member'),
  ('Vedran Marić',  'vedran@shelfie.test', '2026-11-10', '$2y$12$RiAOnHw22GLc2gW.m32g4uP3h3U5QnHkvreVCg0UppLPAK.hUJIVW', 'librarian');

INSERT INTO books (title, author, year, on_loan) VALUES
  ('Dune',             'Frank Herbert',              1965, 1),
  ('The Hobbit',       'J. R. R. Tolkien',           1937, 0),
  ('Matilda',          'Roald Dahl',                 1988, 1),
  ('The Little Prince','Antoine de Saint-Exupéry',   1943, 0),
  ('Coraline',         'Neil Gaiman',                2002, 1),
  ('Frankenstein',     'Mary Shelley',               1818, 0);

INSERT INTO loans (member_id, book_id, borrowed_on, due_on, returned_on) VALUES
  (1, 1, '2026-11-01', '2026-11-15', NULL),           -- Lejla has Dune
  (1, 3, '2026-11-03', '2026-11-17', NULL),           -- Lejla has Matilda: she is at the limit of 2
  (2, 2, '2026-10-10', '2026-10-24', '2026-10-20'),   -- Omar returned The Hobbit
  (3, 5, '2026-10-20', '2026-11-03', NULL);           -- Sara has Coraline, 10 days late

-- The app connects as this account, not as root: it may read and change rows, nothing else.
CREATE USER IF NOT EXISTS 'shelfie_app'@'%' IDENTIFIED BY 'lab-only-app';
GRANT SELECT, INSERT, UPDATE, DELETE ON shelfie.* TO 'shelfie_app'@'%';
