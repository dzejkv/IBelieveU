# Where does Nummo end and real payment processing begin? (one-page cheat sheet)

## Definitions
- **Authorization (payments)** The payer’s bank approves a charge and holds the money, but nothing moves yet. Not the same as authorization in lesson 3 (permission to access a record).
- **Settlement** The actual movement of funds between banks, usually in batches a day or more later. In Nummo it is the instant `COMMIT`.
- **Provider events** Messages the provider sends your server after the fact (often webhooks): payment succeeded, failed, refunded, disputed.
- **Reconciliation** Matching every record in your ledger with the provider’s and the bank’s reports, and investigating every difference.

## Key rules
- **What Nummo does when a payment completes (implemented):** Check balance (`moveMoney()`) → Sender −amount (`UPDATE users`) → Receiver +amount (only for a user receiver) → One ledger row (`INSERT transactions`) → COMMIT (done, instantly)
- **Industry example: a card payment through a provider (NOT in Nummo, conceptual only):** Checkout (payer enters a card) → Authorization (bank approves + holds) → Capture (merchant confirms the charge) → Settlement (funds move, days later) → Provider events (webhooks: succeeded, refunded, disputed) → Reconciliation (ledger vs. provider report)

| Check | Expected |
|---|---|
| Amina | €225.50 |
| Tarik | €124.50 |
| New rows | 6: 2 → 3 12.50 · 7: 3 → 2 8.00 · 8: 2 → merchant 1 20.00 |
| Request #3 | paid |
| Rows in `transactions` | 8 |

## Common mistakes
1. “Because the balances changed, real money moved.” Only rows in Nummo’s MySQL changed. The euros are simulated, merchants receive nothing, and the converted values are display-only. Connecting to real money would add authorization, delayed settlement, provider events and reconciliation, none of which exists here.
2. Trusting the README over the code: Nummo’s `transactions` table is a single-entry ledger (one row per movement, balances stored separately in `users`). Balances can therefore drift from history (seed values, admin edits, cascading deletes), which is exactly what reconciliation exists to catch.

## 3 practice questions
1. After the capstone (12.50 to Tarik, Tarik pays an €8 request, 20 to Bingo Market), what are the balances?
2. Which of these does Nummo implement?
3. “Authorization” in lesson 3 and in this lesson mean…

<details><summary>Answers</summary>

1. **Amina €225.50, Tarik €124.50** Amina 250 − 12.50 + 8 − 20 = 225.50; Tarik 120 + 12.50 − 8 = 124.50. The €20 leaves the system.
2. **A balance check and an instant database “settlement”** `moveMoney()` checks the balance and both balance updates commit together. There is no provider, no hold and no event.
3. **lesson 3: permission to access a record; here: a bank approving a charge** Same word, two fields: access control in software, and the approval step of a card payment.

</details>
