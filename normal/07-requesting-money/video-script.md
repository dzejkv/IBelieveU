# Video 07 · What is the difference between requesting money and receiving it?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` → Amina €250.00, Tarik €120.00, requests #1 (pending) and #2 (paid).

## Browser setup
- Side by side: window A Amina on **Requests**, window B Tarik on **Requests**.
- Terminal: `./normal/lab/lab.sh sql "SELECT id,requester_id,payer_id,amount,status FROM payment_requests; SELECT id,sender_id,receiver_id,amount,note FROM transactions WHERE id > 5"`.
- Editor: `PaymentRequestService.php` (`create`, `update`, `pay`).

## Show on screen
- Both views of the same request (Amina: trash only; Tarik: Pay / Decline).
- The side-by-side table of request #3 and transaction #6.
- `sender_id => $request['payer_id'], receiver_id => $request['requester_id']` in `pay()`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Amina asks Tarik for eight euros. Is she eight euros richer yet?” | Both Requests pages. | — |
| 0:15 | “Request money. Who should pay: Tarik. Eight. Coffee. Send request.” | Window A form. | “Request sent”; row #3 pending; trash button. |
| 0:40 | “Balances: unchanged. And transactions: still five. A request is just a row in payment_requests: requester Amina, payer Tarik, pending.” | Dashboards; terminal. | 250 / 120; request #3. |
| 1:05 | “Tarik’s view of the same row is different: he gets Pay and Decline. Amina only gets delete. The buttons depend on who you are.” | Window B row. | Pay / Decline. |
| 1:25 | “What if Amina calls the API to mark her own request paid? Four-oh-three. Only the payer can set the status.” | Swagger as Amina `PUT … {"status":"paid"}`. | `403`. |
| 1:45 | “And if Tarik tries to lower the amount to one euro? Also four-oh-three. Only the requester can change the amount or note, and only while it’s pending. There’s no edit button on screen; it’s API only.” | Swagger as Tarik `PUT … {"amount":1}`. | `403`. |
| 2:15 | “Tarik clicks Pay.” | Window B **Pay** → confirm. | “Request paid”; badge paid. |
| 2:30 | “Two things happened in one database transaction. pay creates a normal completed transaction, from the payer to the requester: sender three, Tarik; receiver two, Amina. Then the request becomes paid.” | `pay()` and `update()`. | The two id mappings. |
| 3:05 | “Side by side: the request, and the transaction it created. Note the transaction’s note: ‘Payment request number three: Coffee’. That text is the only link between them.” | Terminal output / lesson table. | #3 paid; #6 3 → 2, 8.00. |
| 3:35 | “Balances: Amina two fifty-eight, Tarik one-twelve.” | Dashboards. | 258.00 / 112.00. |
| 3:50 | “A second request: five euros, snacks. This time Tarik declines.” | Create in A; **Decline** in B. | “Request declined”; badge declined. |
| 4:10 | “Declined changes only the request. No transaction, no balance change.” | Terminal. | still 6 transactions; 258 / 112. |
| 4:30 | “And if Tarik had zero euros and clicked Pay? Insufficient balance, and the request would stay pending, because the status change is rolled back with everything else.” | Lesson check 3. | — |
| 4:55 | “Requesting is asking. Receiving happens only when the payer creates a payment. In the lab, predict the sender and receiver ids before Tarik pays.” | Lesson page, Lab. | — |

## Answer key
| After | Amina | Tarik | Transactions | Requests |
|---|---|---|---|---|
| create #3 | 250.00 | 120.00 | 5 | #3 pending |
| Tarik pays #3 | 258.00 | 112.00 | 6 (id 6: sender 3 → receiver 2, 8.00, “Payment request #3: Coffee”, category NULL) | #3 paid |
| #4 created + declined | 258.00 | 112.00 | 6 | #4 declined |

Knowledge checks: 1 → **sender 3, receiver 2** · 2 → **only Tarik** · 3 → **400, stays pending**.

## Instructor notes
- Paying twice → `409 {"error":"This request is already paid"}`.
- The requester can delete a request in any status, even after it is paid; the transaction stays, and its note then points to a deleted request.
- The seed’s request #2 is “paid” but has no matching transaction: seed data written directly, not through the app (good for the reconciliation discussion in lesson 14).
