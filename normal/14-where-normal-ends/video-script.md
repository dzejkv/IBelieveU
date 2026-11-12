# Video 14 · Where does Normal end and real payment processing begin? (capstone)

**Length:** about 9–10 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` → Amina €250.00, Tarik €120.00, 5 transactions, requests #1 pending and #2 paid.

## Browser setup
- Side by side: Amina (window A) and Tarik (window B).
- Terminal: `./normal/lab/lab.sh sql "SELECT id,balance FROM users; SELECT id,sender_id,receiver_id,merchant_id,amount,status FROM transactions WHERE id > 5; SELECT id,status FROM payment_requests WHERE id=3"`.
- The lesson’s two diagrams and three tables, ready to show.

## Show on screen
- The “What Normal does” diagram (solid boxes) and the industry diagram (dashed boxes), clearly labelled.
- The balance reconciliation table, filled in step by step.
- The “Who implements what” table.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Normal sends money. So which bank was involved? None. Let’s prove it, then see what a real payment system adds.” | Both dashboards. | €250.00 / €120.00. |
| 0:20 | “First, what Normal does when a payment completes. Check the balance. Subtract from the sender. Add to the receiver, if it’s a person. Insert one row. Commit. That’s all.” | Solid diagram. | Five boxes. |
| 0:55 | “Now the capstone. Three payments, and I want you to predict the final balances before each one. Pause the video and fill in the table.” | Empty reconciliation table. | — |
| 1:15 | “One: Amina sends Tarik twelve fifty, Food, Lab lunch.” | Window A, New payment. | Row 6. |
| 1:35 | “Two: Amina requests eight euros for coffee. No money moves.” | Request money. | Request #3 pending. |
| 1:50 | “Tarik pays it. That creates row seven, from Tarik to Amina.” | Window B, Pay. | Request paid; row 7. |
| 2:10 | “Three: Amina pays Bingo Market twenty euros, no category.” | New payment, merchant. | Row 8, Shopping. |
| 2:30 | “Reconcile. Amina: two fifty, minus twelve fifty, plus eight, minus twenty. Two twenty-five fifty. Tarik: one twenty, plus twelve fifty, minus eight. One twenty-four fifty.” | Fill the table. | 225.50 / 124.50. |
| 3:00 | “Check the app and the database.” | Dashboards; terminal. | 225.50 / 124.50; rows 6, 7, 8; request 3 paid. |
| 3:20 | “Records: three new rows. Amina sees all three. Tarik sees six and seven, but not eight; he wasn’t part of the merchant payment. The twenty euros left the system: no merchant balance.” | Records table. | — |
| 3:50 | “That’s the whole of Normal’s money movement: numbers in its own database. Now the industry picture. This is a conceptual example; none of it exists in Normal.” | Dashed diagram. | Six dashed boxes. |
| 4:15 | “At checkout, a payment provider asks the payer’s bank for authorization. The bank approves and holds the money, but nothing has moved yet. Careful: this authorization is not lesson three’s authorization. That was permission to see a record. This is a bank approving a charge.” | Box 2. | — |
| 4:55 | “The merchant captures the charge. Later, often days later and in batches, comes settlement: money actually moves between banks. In Normal, settlement is the instant commit.” | Boxes 3–4. | — |
| 5:30 | “Then the provider sends events to the shop’s server: succeeded, refunded, disputed. Usually as webhooks. Normal has none.” | Box 5. | — |
| 5:55 | “And finally reconciliation: matching every row in your own ledger against the provider’s and the bank’s reports, and investigating every difference.” | Box 6. | — |
| 6:20 | “We just did a tiny reconciliation by hand. And Normal’s seed data would fail a real one: Amina’s two fifty isn’t the sum of her payments, and request two is marked paid with no matching transaction.” | Seed rows. | — |
| 6:50 | “Here’s the honest comparison. Normal has a ledger, but a single-entry one. It has a balance check, which is a bit like an authorization decision, made instantly. And it settles inside one database transaction. It has no provider, no holds, no events, no refunds or disputes, no fees and no payout to merchants.” | Who-implements-what table. | — |
| 7:40 | “And currencies: Normal stores euros and only displays conversions. Real systems convert at payment time and charge for it.” | Table row. | — |
| 8:00 | “Your final task: explain the whole capstone in five sentences to someone who has never opened the code. What changed, where, in which order, and what a real payment provider would add.” | Lesson Lab, last step. | — |
| 8:30 | “That’s How Normal Works. From the first click to the rows in MySQL, and where a real payment system would take over.” | Course home. | — |

## Answer key
| Check | Expected |
|---|---|
| Amina | €225.50 |
| Tarik | €124.50 |
| New transactions | 6: 2 → 3 12.50 · 7: 3 → 2 8.00 (“Payment request #3: Coffee”) · 8: 2 → merchant 1 20.00 (Shopping) |
| Request #3 | paid |
| Total rows | 8 |
| Visibility | Amina: 6, 7, 8 · Tarik: 6, 7 |

Model five-sentence explanation: “Amina pressed Send, so the browser asked Normal’s server to move €12.50 to Tarik. The server checked who she was from her login token and that she had enough money, then in one database transaction took €12.50 from her balance, added it to Tarik’s and wrote one record of the payment. A request only stored a ‘please pay me’ note until Tarik paid it, which created a second payment from him to her. Paying Bingo Market lowered Amina’s balance, but no shop account received anything, because Normal has no connection to real banks. A real app would add a payment provider to authorize and settle the money, send events back, and reconcile its records against the provider’s reports.”

Knowledge checks: 1 → **Amina €225.50, Tarik €124.50** · 2 → **a balance check and an instant database settlement** · 3 → **different meanings**.

## Instructor notes
- `./normal/lab/check-labs.sh` section 14 runs the same capstone through the API and checks every number above.
- Keep the two diagrams visually distinct (solid vs. dashed) so nobody thinks Normal talks to a bank.
