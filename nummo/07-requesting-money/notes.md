# What is the difference between requesting money and receiving it? (one-page cheat sheet)

## Definitions

## Key rules
- **A request’s states:** pending (created by the requester; no money) → paid (payer clicked Pay → new transaction payer → requester) → declined (payer clicked Decline → nothing else)
- **Who may do what (`PaymentRequestService`):** See (requester and payer (admin: all)) → Pay / Decline (payer only) → Change amount or note (requester only, while pending (API only)) → Delete (requester only, in **any** status)

| After | Amina | Tarik | Transactions | Requests |
|---|---|---|---|---|
| creating #3 | €250.00 | €120.00 | 5 | #3 pending |
| Tarik pays #3 | €258.00 | €112.00 | 6 (id 6: 3 → 2, €8.00) | #3 paid |
| #4 created + declined | €258.00 | €112.00 | 6 | #4 declined |

## Common mistakes
1. “Requesting money is the same as receiving it, just slower.” A request is only a row that says “please pay me”. Amina’s balance stays at €250.00 until Tarik pays, and if he declines it never changes. The money always comes from a separate transaction the payer creates by clicking **Pay**.
2. Trusting the README over the code: Three things the docs do not say: 1. A request and its transaction are linked only by the note text (“Payment request #3”). There is no foreign key. 2. The requester can delete a request even after it is paid. The transaction stays, and its note then points to a request that no longer exists. 3. The seed’s request #2 (“Taxi”, €8, paid) has no matching transaction in the seed data; it was written straight into the table. Editing the amount or note works only through the API, since the screen has no edit button.

## 3 practice questions
1. Tarik pays Amina’s €8 request. What are the `sender_id` and `receiver_id` of the new transaction?
2. Who can decline Amina’s request to Tarik?
3. Tarik has €0 and clicks **Pay** on a €8 request. What happens?

<details><summary>Answers</summary>

1. **sender 3 (Tarik), receiver 2 (Amina)** `pay()` records `sender_id = payer_id` (Tarik, 3) and `receiver_id = requester_id` (Amina, 2). The money flows from the person paying.
2. **Only Tarik (the payer)** Setting a status calls `assertCanAccess($user, payer_id === you)`. Amina gets 403.
3. **400 Insufficient balance; the request stays pending** `pay()` goes through `record()` → `moveMoney()`, which throws, and the whole database transaction (including the status change) is rolled back.

</details>
