# Video 08 · What changes when you pay a merchant?

**Length:** about 4–5 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` → Amina €250.00, Tarik €120.00.

## Browser setup
- Window A: Amina. Window B: Tarik (only to show nothing changes for him).
- Terminal: `./normal/lab/lab.sh sql "SHOW COLUMNS FROM merchants; SELECT id,receiver_id,merchant_id,category_id,amount FROM transactions WHERE id > 5"`.
- Editor: `TransactionService.php` (`validateNew` merchant branch, `moveMoney`).

## Show on screen
- The **Pay to → A merchant** switch in the form.
- `$transaction['category_id'] ??= $merchant['category_id'];`
- `if ($transaction['receiver_id'] !== null) { … }` in `moveMoney()`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Amina pays Bingo Market twenty euros. Who has twenty euros more afterwards?” | Merchants page. | Bingo Market (Shopping), Cinema City, GRAS Sarajevo. |
| 0:20 | “Merchants are a simple list: name, category, contact email. Amina can only read it; adding or editing is for admins.” | Merchants page (no buttons). | — |
| 0:35 | “New payment, Pay to: a merchant. Bingo Market. Twenty. Category: I’ll leave it on No category. Note: Lab groceries. Send.” | Fill and send. | New row: Bingo Market, **Shopping**, €20.00. |
| 1:00 | “Interesting: it says Shopping, but I chose nothing. validateNew fills an empty category with the merchant’s own category. Bingo Market is Shopping.” | `??=` line. | — |
| 1:25 | “Same POST as before, but merchant_id instead of receiver_id. You must send exactly one of them; both or neither is a four hundred.” | Payload; `$hasReceiver === $hasMerchant` check. | `"merchant_id":"1"`. |
| 1:50 | “Now the money. Amina: two thirty. Tarik: one twenty, untouched.” | Both dashboards. | 230.00 / 120.00. |
| 2:05 | “And Bingo Market? Let’s look at the merchants table. Id, name, category, contact email, created at. There is no balance column.” | `SHOW COLUMNS FROM merchants`. | No balance. |
| 2:25 | “moveMoney subtracts from the sender and only adds to a receiver if there is one. For a merchant there isn’t. So the twenty euros simply leave the simulation.” | `moveMoney()`. | The `if`. |
| 2:55 | “Compare it with the payment to Tarik: one balance update instead of two, receiver_id empty, merchant_id set, and only Amina sees the row.” | Lesson comparison table. | — |
| 3:20 | “Filter by Shopping, and you find both Bingo Market payments: today’s and the seed’s groceries.” | Category filter → Shopping. | Rows 6 and 3. |
| 3:40 | “In a real shop, this is where a payment provider would take the money and settle it to the shop’s bank. Normal stops here. That’s lesson fourteen.” | Lesson page. | — |

## Answer key
| Check | Expected |
|---|---|
| New row | id 6: receiver NULL, merchant 1, category 3 (Shopping), 20.00, completed |
| Amina / Tarik | 230.00 / 120.00 |
| Shopping filter | ids 6, 3 |
| merchants columns | id, name, category_id, contact_email, created_at (no balance) |

Knowledge checks: 1 → **Shopping** · 2 → **nobody’s** · 3 → **400**.

## Instructor notes
- An explicitly chosen category (e.g. Food) overrides the merchant’s; the merchant category is only the fallback.
- Amina’s Spent this month becomes €68.40; the Shopping slice grows to €55.90.
