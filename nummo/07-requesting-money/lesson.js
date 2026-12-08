// Lesson 07 of "How Nummo Works". Observed in the lab (check-labs.sh, section 07).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-07'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-07', course: 'nummo', notes: 'notes.md', module: 2,
  objective: 'Show that a payment request moves no money until the payer pays it, predict the sender and receiver of the resulting transaction, and state who may pay, decline, edit or delete a request.',
  question: 'Amina asks Tarik for €8. Is she €8 richer yet?',
  explanation: `No. A **payment request** is a message with an amount: one row in \`payment_requests\`, status \`pending\`. Balances do not change and no transaction exists yet.

Only when **Tarik** clicks **Pay** does money move. Then Nummo does two things in one database transaction: it creates a normal completed transaction **from Tarik to Amina** (the payer is the sender), and it marks the request \`paid\`. If Tarik clicks **Decline** instead, the request becomes \`declined\` and nothing else happens.`,
  terms: [],
  diagrams: [
    {
      title: 'A request’s states',
      steps: [
        { label: 'pending', sub: 'created by the requester; no money' },
        { label: 'paid', sub: 'payer clicked Pay → new transaction payer → requester', kind: 'ok' },
        { label: 'declined', sub: 'payer clicked Decline → nothing else', kind: 'stop' },
      ],
      note: 'Once paid or declined, any further change answers `409 {"error":"This request is already paid"}` (or “…already declined”).',
    },
    {
      title: 'Who may do what (`PaymentRequestService`)',
      steps: [
        { label: 'See', sub: 'requester and payer (admin: all)' },
        { label: 'Pay / Decline', sub: 'payer only', kind: 'ok' },
        { label: 'Change amount or note', sub: 'requester only, while pending (API only)' },
        { label: 'Delete', sub: 'requester only, in **any** status', kind: 'stop' },
      ],
    },
  ],
  walkthrough: [
    { actor: 'Amina', screen: 'Requests', action: 'Click **Request money**. **Who should pay?** Tarik, **Amount (EUR)** `8`, **Note** `Coffee`. Click **Send request**.', expected: '“Request sent”. A new top row: From Amina Hodzic, Who pays Tarik Begic, Coffee, **pending**, €8.00, with only a trash button for Amina.' },
    { actor: 'Amina + Tarik', screen: 'Dashboard', action: 'Reload both dashboards.', expected: 'Nothing changed: Amina €250.00, Tarik €120.00.' },
    { actor: 'Tarik', screen: 'Requests', action: 'Open Tarik’s **Requests**.', expected: 'The same row, but for him it has **Pay** and **Decline** buttons.' },
    { actor: 'Tarik', screen: 'Requests', action: 'Click **Pay** and confirm “Pay this request now?”.', expected: '“Request paid”; the badge turns **paid** and the buttons disappear.' },
    { actor: 'Tarik', screen: 'Transactions', action: 'Open **Transactions**.', expected: 'A new completed row: From Tarik Begic, To Amina Hodzic, no category, note “Payment request #3: Coffee”, €8.00.' },
    { actor: 'Amina', screen: 'Requests', action: 'Request €5 “Snacks” from Tarik. Tarik clicks **Decline**.', expected: 'Tarik sees “Request declined”; the badge is **declined**; no new transaction on either side.' },
  ],
  appLink: { label: 'Open Requests as Amina', hash: '/#requests' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/payment-requests', note: '`{"payer_id":"3","amount":"8","note":"Coffee"}`. The requester is always the caller. → `201`, status pending.' },
      { method: 'PUT', route: '/api/payment-requests/3', note: '**Pay** sends `{"status":"paid"}`, **Decline** sends `{"status":"declined"}`. Only the payer may send a status.' },
      { method: 'DELETE', route: '/api/payment-requests/3', note: 'Requester only. It works even after the request is paid.' },
    ],
    code: [
      { file: 'backend/services/PaymentRequestService.php', what: '`create()`: `requester_id` = caller (non-admins), not yourself, both users exist, status `pending`. No balance change.' },
      { file: 'backend/services/PaymentRequestService.php', what: '`update()`: 409 if not pending; `amount`/`note` need the requester; `status` needs the payer; then `beginTransaction()` → `pay()` (if paid) → update the request → `commit()`.' },
      { file: 'backend/services/PaymentRequestService.php', what: '`pay()` calls `TransactionService::validateNew()` and `record()` with `sender_id = payer_id`, `receiver_id = requester_id`, note “Payment request #<id>: <note>”, status completed.' },
      { file: 'frontend/js/pages/requests.js', what: '`row()` shows Pay/Decline only to the payer of a pending request, and a delete button to the requester (or an admin) otherwise. No edit button exists.' },
    ],
    db: [
      { op: 'INSERT', table: 'payment_requests', what: 'creating: one row, pending. `users` and `transactions` untouched.' },
      { op: 'UPDATE', table: 'users ×2', what: 'paying: Tarik −8.00, Amina +8.00.' },
      { op: 'INSERT', table: 'transactions', what: 'paying: id 6, sender 3 → receiver 2, `category_id` NULL.' },
      { op: 'UPDATE', table: 'payment_requests', what: 'paying: status → paid. Declining: status → declined, and that is all.' },
    ],
    excerpts: [
      { label: 'Response · Tarik pays (200)', text: '{"id":3,"requester_id":2,"payer_id":3,"amount":"8.00","note":"Coffee","status":"paid",\n "requester_name":"Amina Hodzic","payer_name":"Tarik Begic", ...}' },
      { label: 'Permission answers', text: 'Amina PUT {"status":"paid"} on her own request  → 403 {"error":"You do not have access to this payment request"}\nTarik PUT {"amount":1}                          → 403 (same message)\nTarik PUT {"status":"paid"} a second time        → 409 {"error":"This request is already paid"}' },
    ],
    tables: [
      { caption: 'The request and the transaction it created, side by side', head: ['payment_requests #3', '', 'transactions #6', ''], rows: [['requester_id', '2 (Amina)', 'sender_id', '3 (Tarik)'], ['payer_id', '3 (Tarik)', 'receiver_id', '2 (Amina)'], ['amount', '8.00', 'amount', '8.00'], ['status', 'pending → paid', 'status', 'completed'], ['note', 'Coffee', 'note', 'Payment request #3: Coffee']] },
    ],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Amina at `http://localhost:8190`, Tarik at `http://127.0.0.1:8190`.'],
    start: { head: ['What', 'Value'], rows: [['Amina', '€250.00'], ['Tarik', '€120.00'], ['Requests', '#1 Pizza night €15 (Amina asks Tarik, pending), #2 Taxi €8 (Tarik asked Amina, paid)'], ['Transactions', '5 rows']] },
    steps: [
      { actor: 'Amina', do: 'Request €8 “Coffee” from Tarik.', predict: 'Both balances after creating it.' },
      { actor: 'Tarik', do: 'Pay it.', predict: 'The `sender_id` and `receiver_id` of the new transaction.' },
      { actor: 'Amina', do: 'Request €5 “Snacks” from Tarik.' },
      { actor: 'Tarik', do: 'Decline it.', predict: 'Balances and the number of transactions afterwards.' },
      { actor: 'You', do: '`./nummo/lab/lab.sh sql "SELECT id,requester_id,payer_id,amount,status FROM payment_requests"` and `SELECT id,sender_id,receiver_id,amount,note FROM transactions WHERE id > 5`.' },
    ],
    expected: [
      { head: ['After', 'Amina', 'Tarik', 'Transactions', 'Requests'], rows: [['creating #3', '€250.00', '€120.00', '5', '#3 pending'], ['Tarik pays #3', '€258.00', '€112.00', '6 (id 6: 3 → 2, €8.00)', '#3 paid'], ['#4 created + declined', '€258.00', '€112.00', '6', '#4 declined']] },
      {"caption":"Answer key","head":["After","Amina","Tarik","Transactions","Requests"],"rows":[["create #3","250.00","120.00","5","#3 pending"],["Tarik pays #3","258.00","112.00","6 (id 6: sender 3 → receiver 2, 8.00, “Payment request #3: Coffee”, category NULL)","#3 paid"],["#4 created + declined","258.00","112.00","6","#4 declined"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["Paying twice → `409 {\"error\":\"This request is already paid\"}`."],["The requester can delete a request in any status, even after it is paid; the transaction stays, and its note then points to a deleted request."],["The seed’s request #2 is “paid” but has no matching transaction: seed data written directly, not through the app (good for the reconciliation discussion in lesson 14)."]]},
    ],
    explain: 'Settlement goes from the **payer** to the **requester**: `sender_id = 3`, `receiver_id = 2`. A declined request leaves only its own row behind.',
    links: [{ label: 'Amina: Requests', hash: '/#requests' }, { label: 'Tarik: Requests', hash: '/#requests', as: 'tarik' }],
  },
  checks: [
    { predict: true, q: 'Tarik pays Amina’s €8 request. What are the `sender_id` and `receiver_id` of the new transaction?', options: ['sender 2 (Amina), receiver 3 (Tarik)', 'sender 3 (Tarik), receiver 2 (Amina)', 'There is no transaction, only the request changes'], answer: 1, why: '`pay()` records `sender_id = payer_id` (Tarik, 3) and `receiver_id = requester_id` (Amina, 2). The money flows from the person paying.' },
    { q: 'Who can decline Amina’s request to Tarik?', options: ['Amina or Tarik', 'Only Tarik (the payer)', 'Only Amina (the requester)'], answer: 1, why: 'Setting a status calls `assertCanAccess($user, payer_id === you)`. Amina gets 403.' },
    { q: 'Tarik has €0 and clicks **Pay** on a €8 request. What happens?', options: ['The request becomes paid and his balance goes to −8', '400 Insufficient balance; the request stays pending', 'The request is declined automatically'], answer: 1, why: '`pay()` goes through `record()` → `moveMoney()`, which throws, and the whole database transaction (including the status change) is rolled back.' },
  ],
  misconception: {
    myth: 'Requesting money is the same as receiving it, just slower.',
    truth: 'A request is only a row that says “please pay me”. Amina’s balance stays at €250.00 until Tarik pays, and if he declines it never changes. The money always comes from a separate transaction the payer creates by clicking **Pay**.',
  },
  docsNote: `Three things the docs do not say:
1. A request and its transaction are linked only by the note text (“Payment request #3”). There is no foreign key.
2. The requester can delete a request even after it is paid. The transaction stays, and its note then points to a request that no longer exists.
3. The seed’s request #2 (“Taxi”, €8, paid) has no matching transaction in the seed data; it was written straight into the table. Editing the amount or note works only through the API, since the screen has no edit button.`,
};
