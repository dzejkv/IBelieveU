// Lesson 06 of "How Nummo Works". Observed in the lab (check-labs.sh, section 06).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-06'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-06', course: 'nummo', notes: 'notes.md', module: 2,
  objective: 'Tell a rejected request (an API error, nothing stored) apart from a stored payment with a status, and predict when Nummo checks the balance for each.',
  question: 'Amina tries to send €1000 she does not have. Does Nummo remember that she tried?',
  explanation: `No. A payment that fails its checks is **rejected**: the API answers \`400 {"error":"Insufficient balance"}\`, the database transaction is rolled back, and not a single row is written. There is no “failed payment” to look at afterwards.

A **pending** payment is the opposite: it *is* stored, with \`status = pending\`, but no money moves yet. Nummo does not even check the balance when you save it. The check happens later, at the moment someone clicks **Send now** and the status becomes \`completed\`.

In Nummo, \`completed\` means **settled**: both balances change in the same database transaction as the status. Nothing is held or reserved in between.`,
  terms: [
    { term: 'Settlement', def: 'The moment money really moves from payer to payee. In Nummo it happens instantly, inside one database transaction, when a payment becomes `completed`. Real systems settle later and in batches (lesson 14).' },
  ],
  diagrams: [
    {
      title: 'What can happen to a payment request',
      steps: [
        { label: 'POST /api/transactions', sub: 'checks: amount, receiver, category' },
        { label: 'Rejected (400)', sub: 'nothing stored, balances unchanged', kind: 'stop' },
        { label: 'Stored: completed', sub: 'balance checked, money moves now', kind: 'ok' },
        { label: 'Stored: pending', sub: 'no balance check, no money moves' },
      ],
    },
    {
      title: 'The life of a stored payment (`status`)',
      steps: [
        { label: 'pending', sub: 'edit note/category · delete · **Send now**' },
        { label: 'completed', sub: 'money moved · cannot edit (409) or delete (409)', kind: 'ok' },
        { label: 'failed', sub: 'only via the API · cannot change (409) · can delete', kind: 'stop' },
      ],
      note: '`pending → completed` re-checks the balance; if it is too low the answer is 400 and the payment simply stays pending.',
    },
  ],
  walkthrough: [
    { actor: 'Amina', screen: 'Transactions → New payment', action: 'Pay Tarik `1000` (no “Save as pending”) and click **Send**.', expected: 'A red message “Insufficient balance”. The form stays open. The list is unchanged: still 4 rows for Amina.' },
    { actor: 'Amina', screen: 'Transactions → New payment', action: 'Same amount, but tick **Save as pending (send later)**, note `Too big`, and click **Send**.', expected: '“Payment saved as pending”. A new row, €1,000.00, badge **pending**, with three buttons: ✓ (**Send now**), edit, delete.' },
    { actor: 'Amina', screen: 'Dashboard', action: 'Open the dashboard.', expected: 'Balance still **€250.00**. A pending payment moves nothing.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Click ✓ **Send now** on the €1,000 row.', expected: '“Insufficient balance” again. The row stays **pending**.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Delete the €1,000 row (trash button, confirm).', expected: '“Payment deleted”. Back to the 4 seed rows.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Click ✓ **Send now** on the seed’s pending €40.00 “Internet bill share”.', expected: '“Payment sent”. The row becomes **completed** and its buttons disappear. Balance **€210.00**.' },
  ],
  appLink: { label: 'Open Transactions as Amina', hash: '/#transactions' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/transactions', note: '`{"amount":"1000", …, "status":"completed"}` → `400 {"error":"Insufficient balance"}`. With `"status":"pending"` → `201`.' },
      { method: 'PUT', route: '/api/transactions/6', note: '**Send now** sends `{"status":"completed"}`. Too little money → `400`. Someone else’s payment → `403`.' },
      { method: 'DELETE', route: '/api/transactions/6', note: 'Pending or failed → `200 {"message":"Transaction deleted"}`. Completed → `409 {"error":"Completed transactions cannot be deleted"}`.' },
    ],
    code: [
      { file: 'backend/services/TransactionService.php', what: '`validateNew()` runs first (amount format, receiver exists, not yourself, category exists). These fail with 400 before any money is touched.' },
      { file: 'backend/services/TransactionService.php', what: '`record()` calls `moveMoney()` **only** when the status is `completed`. `moveMoney()` is where “Insufficient balance” is thrown.' },
      { file: 'backend/services/TransactionService.php', what: '`update()`: only the sender (or an admin), only while `pending` (else 409). Setting `completed` calls `moveMoney()`, inside a database transaction, so a failure rolls the status change back too.' },
      { file: 'frontend/js/pages/transactions.js', what: '`row()` shows ✓/edit/delete only for pending rows you sent. There is no button that sets `failed`.' },
    ],
    db: [
      { op: 'ROLLBACK', table: '', what: 'rejected payment: the `INSERT` never runs and nothing is kept.' },
      { op: 'INSERT', table: 'transactions', what: 'pending payment: one row with `status = pending`; `users` is not touched.' },
      { op: 'UPDATE', table: 'users ×2, transactions', what: '**Send now** on €40: Amina −40, Tarik +40, status → completed, all in one commit.' },
    ],
    excerpts: [
      { label: 'Rejected · 400', text: 'POST /api/transactions  {"receiver_id":3,"amount":1000}\n→ 400 {"error":"Insufficient balance"}        (no row, no balance change)' },
      { label: 'Stored as pending · 201', text: 'POST /api/transactions  {"receiver_id":3,"amount":1000,"status":"pending","note":"Too big"}\n→ 201 {"id":6,"sender_id":2,"receiver_id":3,"amount":"1000.00","note":"Too big","status":"pending", ...}' },
      { label: 'Other answers in this lesson', text: '403 {"error":"You do not have access to this transaction"}   Tarik tries to complete Amina’s pending row\n409 {"error":"Only pending transactions can be changed"}      editing a completed or failed row\n400 {"error":"amount must be a positive number with at most 2 decimals"}   12.555 or -5' },
    ],
    tables: [{ caption: 'Rejected vs. stored, side by side (from the baseline)', head: ['', 'Rejected €1000', 'Pending €1000', 'Seed pending €40 → Send now'], rows: [['API answer', '400', '201', '200'], ['Row stored?', 'no', 'yes, id 6, pending', 'id 5 → completed'], ['Amina balance', '€250.00', '€250.00', '€210.00'], ['Tarik balance', '€120.00', '€120.00', '€160.00'], ['Balance checked?', 'yes, failed', 'no', 'yes, passed']] }],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Amina at `http://localhost:8190`.'],
    start: { head: ['What', 'Value'], rows: [['Amina', '€250.00'], ['Tarik', '€120.00'], ['Pending rows', 'id 5: Amina → Tarik €40.00 “Internet bill share”']] },
    steps: [
      { actor: 'Amina', do: 'Send Tarik €1000 as a completed payment.', predict: 'Status code, and number of rows in `transactions` afterwards.' },
      { actor: 'Amina', do: 'Save the same €1000 as pending.', predict: 'Does the API accept it? Does Amina’s balance change?' },
      { actor: 'Amina', do: 'Click **Send now** on it, then delete it.' },
      { actor: 'Amina', do: 'Click **Send now** on the seed’s €40 pending row.', predict: 'Both balances afterwards.' },
      { actor: 'You', do: 'Check with `./nummo/lab/lab.sh sql "SELECT id,status,amount FROM transactions"` and `SELECT id,balance FROM users`.' },
    ],
    expected: [{ head: ['After step', 'Rows', 'Amina', 'Tarik', 'Notes'], rows: [['1 (rejected)', '5', '€250.00', '€120.00', '400 Insufficient balance'], ['2 (pending)', '6', '€250.00', '€120.00', 'id 6 pending, no money moved'], ['3 (Send now, delete)', '5', '€250.00', '€120.00', '400, stays pending; then deleted'], ['4 (€40 Send now)', '5', '€210.00', '€160.00', 'id 5 completed']] },
      {"caption":"Answer key","head":["After","Rows","Amina","Tarik","Notes"],"rows":[["€1000 completed","5","250.00","120.00","400 Insufficient balance"],["€1000 pending","6","250.00","120.00","id 6 pending"],["Send now on id 6, then delete","5","250.00","120.00","400, stays pending; deleted"],["Send now on id 5 (€40)","5","210.00","160.00","id 5 completed"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["Pending payments do not reserve funds, so two pending payments can together exceed the balance; only the first completion succeeds."],["`failed` is reachable only through `PUT /api/transactions/{id} {\"status\":\"failed\"}`; after that the row cannot change (409) but can be deleted."]]},
    ],
    explain: 'The only stored trace of a failed attempt is a line in the server’s `info.log` (`POST /api/transactions 400 user=2`). The database has none (lesson 13).',
  },
  checks: [
    { predict: true, q: 'Amina (balance €250) saves a **pending** payment of €1000. What does the API answer?', options: ['400 Insufficient balance', '201, stored as pending', '409'], answer: 1, why: '`record()` only calls `moveMoney()` for completed payments, so a pending payment is never balance-checked when it is saved.' },
    { q: 'After `400 {"error":"Insufficient balance"}`, what is in the database?', options: ['A row with status failed', 'A row with status pending', 'Nothing new'], answer: 2, why: 'The exception is thrown before the `INSERT`, and `create()` rolls the database transaction back. A rejected request leaves no row.' },
    { q: 'Amina clicks **Send now** on the €40 pending bill. Balances afterwards?', options: ['Amina €250, Tarik €120', 'Amina €210, Tarik €160', 'Amina €210, Tarik €120'], answer: 1, why: '`update()` calls `moveMoney()`: −40 for Amina, +40 for Tarik, and the status becomes completed in the same commit.' },
  ],
  misconception: {
    myth: 'When a payment fails, Nummo stores it with the status “failed”.',
    truth: 'A rejected payment stores nothing; the **Failed** filter on Transactions stays empty. `failed` is a status someone has to set on purpose through the API (`PUT {"status":"failed"}`); no screen does it.',
  },
  docsNote: 'The schema and the status filter offer `failed`, but no screen ever produces it. Once a payment is `failed` it cannot be changed (409) but can be deleted, which matches the OpenAPI summary “Delete a pending or failed transaction”.',
};
