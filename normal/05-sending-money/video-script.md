# Video 05 · What happens when Amina sends Tarik €12.50?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` → Amina €250.00, Tarik €120.00, 5 rows in `transactions`.

## Browser setup
- Side by side: window A `http://localhost:8190` (Amina, Dashboard), window B `http://127.0.0.1:8190` (Tarik, Dashboard).
- DevTools in window A: Network, filter `api`.
- Terminal: `./normal/lab/lab.sh sql "SELECT id,balance FROM users WHERE id IN (2,3); SELECT COUNT(*) FROM transactions"`.
- Editor: `TransactionService.php` (`create`, `record`, `moveMoney`) and `UserDao.php` (`changeBalance`).

## Show on screen
- Request payload `{"amount":"12.50","category_id":"1","note":"Lab lunch","status":"completed","receiver_id":"3"}` (no `sender_id`).
- `beginTransaction()` / `commit()` / `rollBack()` in `create()`.
- The before/after balance table from the lesson.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Amina sends Tarik twelve euros fifty. One click. How many things change in the database? Write your guess down now.” | Both dashboards. | €250.00 and €120.00. |
| 0:20 | “Before we click, the starting point: two fifty and one twenty, and five rows in transactions.” | Terminal query. | 250.00, 120.00, count 5. |
| 0:40 | “Amina opens Transactions, New payment. Pay to: a contact. Tarik. Twelve fifty. Food. Note: Lab lunch. Not pending. Send.” | Fill the form and click **Send**. | “Payment sent”; new top row, completed. |
| 1:10 | “One request went out: a POST to api-transactions. Look at the body: amount, category, note, status, receiver. There’s no sender in it.” | Network → payload. | The JSON without `sender_id`. |
| 1:35 | “The server decides who pays. In create, for every normal user, sender_id becomes the id from the token. You can’t pay with someone else’s money by editing the request.” | `create()`: `$data['sender_id'] = $user['id']`. | The line. |
| 2:00 | “Then validateNew checks the amount, the receiver, the category. And now the key part: beginTransaction.” | `validateNew()`, then `beginTransaction()`. | — |
| 2:20 | “Inside, record calls moveMoney. moveMoney reads Amina’s balance, checks she has enough, subtracts twelve fifty from her, adds twelve fifty to Tarik. Then record inserts one row. Then commit.” | `record()` and `moveMoney()`; `changeBalance()` SQL. | `UPDATE users SET balance = balance + :amount`. |
| 3:00 | “Three changes, grouped in one database transaction. If the insert failed after both updates, rollBack would undo them too. Nobody can lose money halfway.” | The `catch` / `rollBack()`. | — |
| 3:25 | “Careful with the word transaction: here it means a database transaction, a group of SQL statements. The table called transactions is Normal’s ledger: one row per payment.” | Lesson terms box. | Ledger / Database transaction. |
| 3:50 | “The response: two-oh-one, with the stored row. Id six, sender two, receiver three, completed.” | Network → Response. | The JSON. |
| 4:10 | “Amina’s dashboard: two thirty-seven fifty. And Tarik’s window? Still one twenty. Nothing pushes changes to other screens; he has to reload.” | Reload A; then B unchanged; reload B. | €237.50; Tarik €120.00 → €132.50 after reload. |
| 4:40 | “And the database: six rows. One new row, not two. Amina and Tarik read the same row; the minus or plus sign depends on who’s looking.” | Terminal query; both “Recent transactions” boxes. | count 6; −€12.50 vs +€12.50. |
| 5:10 | “So the answer: three changes in one database transaction: two balances and one row. In the lab, predict the three numbers first, then send it yourself.” | Lesson page, Lab. | — |

## Answer key
| Check | Expected |
|---|---|
| Amina | €237.50 (users.balance 237.50) |
| Tarik | €132.50 |
| Rows in `transactions` | 6; new row id 6: sender 2, receiver 3, category 1, 12.50, completed |
| Dashboards | Amina Spent €60.90 · Tarik Received €25.00 |

Knowledge checks: 1 → **1 row** · 2 → **€250.00, rolled back** · 3 → **ignored: the server uses the logged-in user**.

## Instructor notes
- The README says balances “update instantly”: true in the database, but other screens only update on reload.
- The seed already has an Amina → Tarik €12.50 (“Lunch”, id 1). Point at the ids so viewers don’t confuse the two (lesson 9 builds on this).
