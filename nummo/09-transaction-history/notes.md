# How do you read a transaction history? (one-page cheat sheet)

## Definitions

## Key rules
- **From the filter boxes to the rows:** Status · Category boxes (change → `load()`) → `GET /api/transactions?status=…&category_id=…` (empty boxes are left out) → getFiltered() (normal user → `user_id` forced to you) → SQL (`(sender_id = you OR receiver_id = you) AND …` newest first)

| Who / filter | Expected ids |
|---|---|
| Amina, none | 6, 5, 3, 2, 1 |
| Tarik, none | 6, 5, 4, 2, 1 |
| Amina, Completed | 6, 3, 2, 1 (5 is pending) |
| Tarik, Transport | 4 |

## Common mistakes
1. “Each person keeps their own copy of a payment, so two €12.50 rows must be one payment seen twice.” There is one row per payment, shared by both people. Two rows with the same amount are two payments, like ids 1 and 6 here. Always compare ids.
2. Trusting the README over the code: The **Transactions** page shows the amount without a sign and relies on the From/To columns; only the dashboard’s recent list shows − and +. The README’s screenshot of Transactions is the admin view, which lists everyone’s rows.

## 3 practice questions
1. Amina chooses **Status: Completed**. Which row disappears from her list?
2. Amina types `?user_id=3` onto the API URL to read Tarik’s history. What does she get?
3. Why does the dashboard show −€12.50 to Amina but +€12.50 to Tarik for the same payment?

<details><summary>Answers</summary>

1. **Row 5, the pending €40** The filter adds `AND t.status = 'completed'`, and only row 5 is pending.
2. **Her own history, unchanged** `getFiltered()` overwrites `user_id` with the caller for non-admins, so the parameter has no effect.
3. **The sign is decided in the browser by comparing `sender_id` with the viewer** `showRecent()` uses `t.sender_id === profile.id`. The stored `amount` is always positive.

</details>
