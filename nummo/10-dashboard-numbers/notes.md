# Where do the dashboard numbers come from? (one-page cheat sheet)

## Definitions

## Key rules
- **Three sources, three rules:** Balance (`GET /api/me` → `balance` (stored)) → Received / Spent (`GET /api/transactions` → summed in `showStats()`: completed + this month) → Chart (`GET /api/me/spending` → `SUM … GROUP BY`: completed + sent + all time)

| After | Received | Spent | Chart |
|---|---|---|---|
| baseline | €20.00 | €48.40 | Shopping 35.90, Food 12.50 |
| €40 sent | €20.00 | €88.40 | Bills 40.00, Shopping 35.90, Food 12.50 |

## Common mistakes
1. “The spending chart shows this month’s spending, like the card next to it.” The chart adds up every completed payment you ever sent. The “Spent this month” card uses a month filter in the browser. On the first day of a new month the card drops to €0.00 while the chart stays full.
2. Trusting the README over the code: Two notes for instructors: - The README calls it “this month’s income and spending”, but the month is taken from the browser clock in **UTC** (`toISOString()`) and compared to `created_at` text from MySQL, which the lab container also stores in UTC. On a server in another time zone, payments made just after local midnight on the 1st can land in the wrong month. - Seed rows get the import time as `created_at`, so a reset always puts them in the current month.

## 3 practice questions
1. From the baseline, Amina completes the pending €40 bill. What does **Spent this month** show?
2. Which number on the dashboard ignores the month completely?
3. Does Amina’s payment to Bingo Market count in Tarik’s **Received this month**?

<details><summary>Answers</summary>

1. **€88.40** It becomes a completed row sent by Amina this month, so 12.50 + 35.90 + 40.00 = 88.40.
2. **The spending chart** The SQL in `getSpendingByCategory()` has no date condition, only sender and status.
3. **No, Tarik is not the receiver** Tarik cannot even see that row, and received only counts rows where he is `receiver_id`.

</details>
