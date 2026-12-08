# What happens when Amina sends Tarik €12.50? (one-page cheat sheet)

## Definitions
- **Ledger** A record of every money movement. In Nummo the `transactions` table plays this role: one row per payment, never edited once completed. The balances themselves live separately in `users.balance`.
- **Database transaction** A group of SQL statements that MySQL commits together or rolls back together. Not the same thing as a payment, even though the table is also called `transactions`.

## Key rules
- **One payment, from click to commit:** New payment form (`transactions.js` create()) → `POST /api/transactions` (with the JWT in the header) → AuthMiddleware (who is calling? → Amina (id 2)) → TransactionService (validate, then BEGIN) → UPDATE ×2 · INSERT ×1 (balances, then the row) → COMMIT (201 + the stored row)

| Check | Expected |
|---|---|
| Amina balance | €237.50 |
| Tarik balance | €132.50 |
| Rows in `transactions` | 6 (one new row, id 6) |

## Common mistakes
1. “The browser moves the money: it subtracts €12.50 from the balance it shows.” The browser only sends one request. The server checks the balance, does both updates and stores the row. The dashboard shows the new balance because it asks the server again (`GET /api/me`). That is also why Tarik sees nothing new until he reloads.
2. Trusting the README over the code: The README says balances “update instantly”. That is true in the database (one commit), but other people’s screens do not update by themselves: Nummo has no live push, so Tarik has to reload.

## 3 practice questions
1. From the baseline, Amina sends Tarik €12.50. How many new rows appear in `transactions`?
2. Suppose the `INSERT` failed after both balance `UPDATE`s had run. What would Amina’s balance be?
3. Amina edits the request in DevTools and adds `"sender_id": 3` to send Tarik’s money to someone else. What does the server do?

<details><summary>Answers</summary>

1. **1** One payment is stored as one row. Each side reads that same row; the balances change in `users`.
2. **€250.00, the database transaction rolls everything back** `create()` catches the error and calls `rollBack()`, so the two `UPDATE`s are undone too. That is the point of grouping them.
3. **Ignores it: for normal users the service sets `sender_id` to the logged-in user** In `TransactionService::create()`, non-admins always get `sender_id = Flight::get('user')['id']`. The JWT decides who pays, not the request body.

</details>
