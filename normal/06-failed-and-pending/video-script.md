# Video 06 · Why can a payment fail, and what does pending mean?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` → Amina €250.00, Tarik €120.00, row 5 is a pending €40.00 bill.

## Browser setup
- Window A: Amina on Transactions, DevTools → Network.
- Terminal: `./normal/lab/lab.sh sql "SELECT id,status,amount FROM transactions; SELECT id,balance FROM users WHERE id IN (2,3)"`.
- Editor: `TransactionService.php` (`record`, `moveMoney`, `update`, `deleteFor`).

## Show on screen
- `400 {"error":"Insufficient balance"}` in the Network panel.
- `if ($transaction['status'] === 'completed') { $this->moveMoney(...) }` in `record()`.
- The two state diagrams from the lesson.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Amina has two hundred fifty euros. She tries to send a thousand. Does Normal remember that she tried?” | Amina’s Transactions. | — |
| 0:20 | “New payment: Tarik, one thousand, not pending. Send.” | Fill and send. | Red “Insufficient balance”; the form stays open. |
| 0:40 | “Network: four hundred, with the reason in the error field. And the database?” | Network row; terminal query. | 5 rows, 250.00 / 120.00. |
| 1:00 | “Nothing. Five rows, same balances. A rejected request stores nothing. moveMoney threw before the insert, and create rolled the database transaction back.” | `moveMoney()` throw; `rollBack()`. | — |
| 1:30 | “Now the same thousand euros, but with Save as pending ticked.” | Tick **Save as pending**, note `Too big`, **Send**. | “Payment saved as pending”; row €1,000.00 pending with ✓, edit, delete. |
| 1:55 | “It was accepted. Two-oh-one. Why didn’t it fail? Look at record: moveMoney only runs when the status is completed. A pending payment isn’t balance-checked at all.” | Response `201`; `record()`. | The `if`. |
| 2:30 | “Balance? Still two fifty. Pending moves nothing.” | Dashboard. | €250.00. |
| 2:45 | “Now Send now, the tick button.” | Click ✓ on the €1,000 row. | “Insufficient balance”; still pending. |
| 3:00 | “The check happens now, at completion. It fails, so the whole update is rolled back and the row stays pending. Let’s delete it: pending payments can be deleted.” | `update()`; delete the row. | “Payment deleted”. |
| 3:30 | “The seed has a real pending bill: forty euros, internet. Send now.” | ✓ on row 5. | “Payment sent”; completed; buttons gone. |
| 3:50 | “Balances: Amina two-ten, Tarik one-sixty. The status change and both balance updates committed together. In Normal, completed means settled: the money moved in that same commit.” | Terminal query. | 210.00 / 160.00. |
| 4:20 | “Can she take it back? Edit: four-oh-nine, only pending transactions can be changed. Delete: four-oh-nine, completed transactions cannot be deleted.” | Swagger PUT / DELETE on 5. | The two 409s. |
| 4:45 | “There’s also a status called failed. No screen ever sets it; you’d need the API. So a rejected payment is not a ‘failed’ row. It’s no row at all.” | Status filter → Failed. | “No transactions found”. |
| 5:10 | “Two different things: an API error, which stores nothing, and a stored payment with a status. In the lab, compare them step by step.” | Lesson page, Lab. | — |

## Answer key
| After | Rows | Amina | Tarik | Notes |
|---|---|---|---|---|
| €1000 completed | 5 | 250.00 | 120.00 | 400 Insufficient balance |
| €1000 pending | 6 | 250.00 | 120.00 | id 6 pending |
| Send now on id 6, then delete | 5 | 250.00 | 120.00 | 400, stays pending; deleted |
| Send now on id 5 (€40) | 5 | 210.00 | 160.00 | id 5 completed |

Knowledge checks: 1 → **201, stored as pending** · 2 → **nothing new** · 3 → **Amina €210, Tarik €160**.

## Instructor notes
- Pending payments do not reserve funds, so two pending payments can together exceed the balance; only the first completion succeeds.
- `failed` is reachable only through `PUT /api/transactions/{id} {"status":"failed"}`; after that the row cannot change (409) but can be deleted.
