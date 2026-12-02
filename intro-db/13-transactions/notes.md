# Transactions: one-page cheat sheet

## Definitions
- **Transaction**: statements that succeed or fail together. `START TRANSACTION;` (`BEGIN;`) … `COMMIT;` / `ROLLBACK;`.
- **Autocommit** (default, `@@autocommit = 1`): each statement outside a transaction commits immediately.
- `SAVEPOINT s;` · `ROLLBACK TO SAVEPOINT s;` (partial undo) · `COMMIT AND CHAIN;` (commit, then a new transaction).
- **ACID**: Atomicity, Consistency, Isolation, Durability.
- Isolation levels: READ UNCOMMITTED, READ COMMITTED, **REPEATABLE READ** (MySQL default), SERIALIZABLE.

## Key rules
- A failed statement (e.g. Error 3819, 1062) does **not** end or undo the transaction: ROLLBACK yourself.
- Uncommitted changes are invisible to other sessions (no dirty reads).
- A changed row stays locked until COMMIT/ROLLBACK; another session's UPDATE waits, then Error 1205.
- REPEATABLE READ: a transaction keeps the snapshot of its first read. READ COMMITTED: every read is fresh.
- DDL (CREATE, ALTER, DROP, TRUNCATE) commits the open transaction first.
- Keep transactions short: locks are held until the end.

## Common mistakes
1. Doing a two-step change (pay + mark done) in autocommit mode.
2. Committing after an error instead of rolling back.
3. Leaving a transaction open in a client, so other sessions wait on its locks.
4. Expecting ROLLBACK to undo a CREATE or TRUNCATE.

## 3 practice questions
1. Pay lesson 9 from Amar's wallet so that both changes happen or neither.
2. A sees 27.50 uncommitted; what does B read?
3. Undo only the last of two updates inside a transaction.

<details><summary>Answers</summary>

1. `START TRANSACTION; UPDATE wallets SET balance = balance - 22.50 WHERE student_id = 1; UPDATE lessons SET status = 'done' WHERE id = 9; COMMIT;`
2. 50.00: uncommitted work is invisible.
3. `SAVEPOINT paid;` before the second update, then `ROLLBACK TO SAVEPOINT paid;`.
</details>
