// Week 13 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 13),
// including the two-session results, which the checker runs as two real MySQL connections at the same time.
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

const WALLETS = `CREATE TABLE wallets (
  student_id INT UNSIGNED PRIMARY KEY,
  balance    DECIMAL(6,2) NOT NULL,
  CONSTRAINT wallets_students_fk FOREIGN KEY (student_id) REFERENCES students (id),
  CONSTRAINT wallets_not_negative CHECK (balance >= 0)
) ENGINE=InnoDB;
INSERT INTO wallets VALUES (1, 50.00), (3, 10.00);   -- Amar and Kenan prepaid some lessons`;

export default {
  id: 'intro-db-13', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-13'],   // the walkthrough, the playground and the predict challenge
  objective: 'Group statements into **transactions** with `START TRANSACTION`, `COMMIT` and `ROLLBACK`, undo part of one with **SAVEPOINT**, and explain **ACID** and isolation by watching two sessions work on the same row.',
  question: 'Kenan pays for lesson 10: the lesson is marked done, then the wallet update fails its CHECK. The transaction is still open. Is lesson 10 done or booked now, and what makes it right?',
  explanation: `Paying for a lesson is two changes: take the money from the wallet, mark the lesson done. If only one of them happens, the data lies. A **transaction** groups statements into one unit of work: \`START TRANSACTION\` opens it, \`COMMIT\` makes every change permanent at once, \`ROLLBACK\` throws them all away.

By default MySQL runs in **autocommit** mode: each statement is its own transaction and commits immediately. That is why a half-done payment without START TRANSACTION stays half done.

**ACID** names what a transaction promises:
- **Atomicity**: all or nothing.
- **Consistency**: the constraints hold before and after.
- **Isolation**: other sessions do not see your unfinished work.
- **Durability**: after COMMIT the change survives a crash.

Isolation is easiest to see with **two sessions**, two separate connections. While session A has changed Amar's balance and not committed, session B still reads the old 50.00 (no *dirty read*), and an UPDATE of the same row from B waits for A's lock and then fails (Error 1205). MySQL's default level, **REPEATABLE READ**, also keeps the snapshot of a transaction's first read, so B sees 50.00 again even after A commits, until B's own transaction ends. **READ COMMITTED** gives every read a fresh look.

The question: a statement that fails (here Error 3819, the CHECK) changes nothing itself, but it **does not end or undo the transaction**. The earlier \`UPDATE lessons\` is still there, so inside that session lesson 10 is done. \`ROLLBACK\` undoes it; \`COMMIT\` would have saved a lesson nobody paid for.`,
  terms: [
    { term: 'Transaction', def: 'A group of statements that succeed or fail together. `START TRANSACTION;` (or `BEGIN;`) … `COMMIT;` or `ROLLBACK;`.' },
    { term: 'Autocommit', def: 'The default (`@@autocommit = 1`): every statement outside START TRANSACTION commits on its own.' },
    { term: 'COMMIT / ROLLBACK', def: 'COMMIT makes the changes permanent and visible, ROLLBACK discards every change since START TRANSACTION. Both end the transaction and release its locks.' },
    { term: 'SAVEPOINT', def: '`SAVEPOINT paid;` … `ROLLBACK TO SAVEPOINT paid;` undoes only the changes after the savepoint; the transaction stays open.' },
    { term: 'COMMIT AND CHAIN', def: 'Commits and immediately starts a new transaction with the same settings.' },
    { term: 'ACID', def: 'Atomicity, Consistency, Isolation, Durability: the guarantees of a transaction.' },
    { term: 'Isolation levels', def: 'READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ (MySQL\'s default), SERIALIZABLE: how much a transaction sees of others\' work.' },
    { term: 'Row lock', def: 'A row changed in an open transaction is locked; another session\'s UPDATE of it waits, then fails with Error 1205 after `innodb_lock_wait_timeout` seconds.' },
    { term: 'Implicit commit', def: 'DDL (CREATE, ALTER, DROP, TRUNCATE) commits the open transaction first, so ROLLBACK cannot undo what came before it.' },
  ],
  diagrams: [{
    title: 'Paying for a lesson, all or nothing',
    steps: [
      { label: 'START TRANSACTION', sub: 'changes become private' },
      { label: 'UPDATE wallets', sub: '50.00 → 27.50, row locked' },
      { label: 'UPDATE lessons', sub: 'lesson 9 → done', kind: 'db' },
      { label: 'COMMIT', sub: 'both permanent, locks released', kind: 'ok' },
    ],
    note: 'If anything goes wrong before COMMIT, ROLLBACK puts both back.',
  }],
  walkthroughIntro: `Reset the lab and open **two** prompts in two terminals, A and B (\`./intro-db/lab/lab.sh shell\` in each: two separate connections). In A, create the wallets:\n\n\`\`\`sql\n${WALLETS}\n\`\`\``,
  walkthrough: [
    { actor: 'A', screen: 'mysql prompt A', action: '`START TRANSACTION; UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1; SELECT balance FROM wallets WHERE student_id = 1;`', expected: '**27.50**: A sees its own change.' },
    { actor: 'B', screen: 'mysql prompt B', action: '`SELECT balance FROM wallets WHERE student_id = 1;`', expected: '**50.00**: A has not committed, so B cannot see it.' },
    { actor: 'B', screen: 'mysql prompt B', action: '`SET innodb_lock_wait_timeout = 1; UPDATE wallets SET balance = balance + 1.00 WHERE student_id = 1;`', expected: 'B waits about a second, then `ERROR 1205`: Lock wait timeout exceeded.' },
    { actor: 'A', screen: 'mysql prompt A', action: '`UPDATE lessons SET status = \'done\' WHERE id = 9; COMMIT;`', expected: 'Both changes are permanent together.' },
    { actor: 'B', screen: 'mysql prompt B', action: '`SELECT balance FROM wallets WHERE student_id = 1; SELECT status FROM lessons WHERE id = 9;`', expected: '**27.50** and **done**.' },
    { actor: 'A', screen: 'mysql prompt A', action: 'Kenan pays 25.00 with 10.00: `START TRANSACTION; UPDATE lessons SET status = \'done\' WHERE id = 10; UPDATE wallets SET balance = balance - 25.00 WHERE student_id = 3; SELECT status FROM lessons WHERE id = 10; ROLLBACK; SELECT status FROM lessons WHERE id = 10;`', expected: '`ERROR 3819` (check constraint), then **done** (still inside the transaction), then after ROLLBACK **booked**.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · the payment, safely', text: `START TRANSACTION;
UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1;
UPDATE lessons SET status = 'done' WHERE id = 9;
COMMIT;                  -- or ROLLBACK; if any statement failed` },
      { label: 'SQL · SAVEPOINT and COMMIT AND CHAIN (Amar starts at 50.00)', text: `START TRANSACTION;
UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1;
SAVEPOINT paid;
UPDATE wallets SET balance = balance - 10.00 WHERE student_id = 1;
ROLLBACK TO SAVEPOINT paid;
COMMIT;                                   -- 27.50: the 10.00 was undone

-- from 50.00 again:
START TRANSACTION;
UPDATE wallets SET balance = balance - 10.00 WHERE student_id = 1;
COMMIT AND CHAIN;                         -- 40.00 saved, a new transaction is open
UPDATE wallets SET balance = balance - 5.00 WHERE student_id = 1;
ROLLBACK;                                 -- 40.00: only the 5.00 is undone` },
      { label: 'SQL · REPEATABLE READ vs READ COMMITTED, as two sessions', text: `-- B: START TRANSACTION; SELECT balance …;    50.00
-- A: UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1;   (autocommit)
-- B: SELECT balance …;                        50.00 under REPEATABLE READ, 27.50 under READ COMMITTED
-- B: COMMIT; SELECT balance …;                27.50` },
    ],
    tables: [
      { caption: 'Observed in the lab (two real connections for the last three rows)', head: ['Scene', 'Result'], rows: [['`@@autocommit`, `@@transaction_isolation`', '1, REPEATABLE-READ'], ['payment without START TRANSACTION, wallet fails', 'lesson 10 done, wallet still 10.00'], ['UPDATE, then `CREATE TABLE`, then ROLLBACK', 'the UPDATE stays (implicit commit)'], ['B reads while A has not committed', '50.00 (no dirty read)'], ['B updates the row A has locked', 'Error 1205 after 1 second'], ['B reads twice in one transaction while A commits', 'REPEATABLE READ 50.00, 50.00 · READ COMMITTED 50.00, 27.50']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'Open a second terminal for session B: `./intro-db/lab/lab.sh shell` again. Each prompt is its own connection.'],
    start: { head: ['What', 'Value'], rows: [['Wallets (after the CREATE in the walkthrough)', 'Amar 50.00, Kenan 10.00'], ['Booked lessons', '9 (Amar, 22.50), 10 (Kenan, 25.00)'], ['Isolation level', 'REPEATABLE READ']] },
    steps: [
      { actor: 'A', do: 'Reset, create the wallets, and run the failed Kenan payment from the walkthrough, but end it with COMMIT instead of ROLLBACK.', predict: 'What is committed for lesson 10 and Kenan\'s wallet?' },
      { actor: 'A', do: 'Reset and create the wallets again. In one transaction: pay lesson 9, set a savepoint, take another 10.00 from Amar, roll back to the savepoint, commit.' },
      { actor: 'B', do: 'In B: `START TRANSACTION;` and read Amar\'s balance. In A (autocommit) take 5.00 from Amar. In B read again, then `COMMIT;` and read once more.' },
      { actor: 'B', do: 'Repeat the previous step after `SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;` in B.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Failed payment + COMMIT', 'lesson 10 done, wallet 10.00: a lesson nobody paid for'], ['After the savepoint step', 'Amar 27.50, lesson 9 done'], ['B, REPEATABLE READ', '27.50, 27.50, then 22.50'], ['B, READ COMMITTED', '22.50, 17.50, then 17.50']] }],
    explain: 'COMMIT saves whatever the transaction still holds, including the half that worked. The isolation level decides only what a reading transaction sees of other sessions\' commits; it never lets anyone see uncommitted work in InnoDB\'s default levels. (The READ COMMITTED run starts at 22.50, because the previous step already took 5.00.)',
  },
  checks: [
    { predict: true, q: 'Inside a transaction, `UPDATE lessons … id = 10` worked and then `UPDATE wallets …` failed with Error 3819. What does the session see for lesson 10 before ROLLBACK?', options: ['booked, the error undid the transaction', 'done, the transaction is still open with the first change', 'The session is disconnected'], answer: 1, why: 'A failed statement changes nothing itself but does not roll back the transaction. Observed: done, then booked after ROLLBACK.' },
    { q: 'Session A has updated a row and not committed. Session B updates the same row. What happens?', options: ['B overwrites A', 'B waits for A\'s lock, then Error 1205', 'Both changes are merged'], answer: 1, why: 'Observed with innodb_lock_wait_timeout = 1: Error 1205 after about a second. After A commits or rolls back, B could try again.' },
    { q: 'Under REPEATABLE READ, B reads 50.00 in a transaction, then A commits 27.50. What does B\'s next read in the same transaction show?', options: ['27.50', '50.00', 'An error'], answer: 1, why: 'REPEATABLE READ keeps the snapshot of the first read until B\'s transaction ends. Observed: 50.00, then 27.50 after B commits.' },
  ],
  misconception: {
    myth: 'If one statement in a transaction fails, MySQL rolls the whole transaction back for you.',
    truth: 'Not for ordinary errors like a CHECK or a duplicate key: only that statement is cancelled, and the transaction stays open with the earlier changes. Your code must notice the error and run ROLLBACK, or a later COMMIT saves half the work.',
  },
};
