# Why can a payment fail, and what does pending mean? (one-page cheat sheet)

## Definitions
- **Settlement** The moment money really moves from payer to payee. In Nummo it happens instantly, inside one database transaction, when a payment becomes `completed`. Real systems settle later and in batches (lesson 14).

## Key rules
- **What can happen to a payment request:** POST /api/transactions (checks: amount, receiver, category) → Rejected (400) (nothing stored, balances unchanged) → Stored: completed (balance checked, money moves now) → Stored: pending (no balance check, no money moves)
- **The life of a stored payment (`status`):** pending (edit note/category · delete · **Send now**) → completed (money moved · cannot edit (409) or delete (409)) → failed (only via the API · cannot change (409) · can delete)

| After step | Rows | Amina | Tarik | Notes |
|---|---|---|---|---|
| 1 (rejected) | 5 | €250.00 | €120.00 | 400 Insufficient balance |
| 2 (pending) | 6 | €250.00 | €120.00 | id 6 pending, no money moved |
| 3 (Send now, delete) | 5 | €250.00 | €120.00 | 400, stays pending; then deleted |
| 4 (€40 Send now) | 5 | €210.00 | €160.00 | id 5 completed |

## Common mistakes
1. “When a payment fails, Nummo stores it with the status “failed”.” A rejected payment stores nothing; the **Failed** filter on Transactions stays empty. `failed` is a status someone has to set on purpose through the API (`PUT {"status":"failed"}`); no screen does it.
2. Trusting the README over the code: The schema and the status filter offer `failed`, but no screen ever produces it. Once a payment is `failed` it cannot be changed (409) but can be deleted, which matches the OpenAPI summary “Delete a pending or failed transaction”.

## 3 practice questions
1. Amina (balance €250) saves a **pending** payment of €1000. What does the API answer?
2. After `400 {"error":"Insufficient balance"}`, what is in the database?
3. Amina clicks **Send now** on the €40 pending bill. Balances afterwards?

<details><summary>Answers</summary>

1. **201, stored as pending** `record()` only calls `moveMoney()` for completed payments, so a pending payment is never balance-checked when it is saved.
2. **Nothing new** The exception is thrown before the `INSERT`, and `create()` rolls the database transaction back. A rejected request leaves no row.
3. **Amina €210, Tarik €160** `update()` calls `moveMoney()`: −40 for Amina, +40 for Tarik, and the status becomes completed in the same commit.

</details>
