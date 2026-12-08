// Lesson 14 (capstone) of "How Nummo Works". The capstone numbers are checked by check-labs.sh, section 14.
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-14'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-14', course: 'nummo', notes: 'notes.md', module: 4,
  objective: 'Say exactly what Nummo changes when a simulated payment completes, place it next to how a real payment provider works (authorization, settlement, provider events, reconciliation), and reconcile a three-payment capstone by hand.',
  question: 'Nummo “sends money”. Which bank was involved?',
  explanation: `None. When a payment completes, Nummo changes numbers in its own MySQL database and nothing else: one or two \`UPDATE users SET balance …\`, one \`INSERT INTO transactions\`, one \`COMMIT\`. The euros are simulated. No card is charged, no bank is contacted, and merchants receive nothing.

Real payment processing starts exactly where Nummo stops. A provider (a payment service such as a card processor) asks the payer’s bank for **authorization**, moves the money later in **settlement**, reports what happened through **provider events**, and the business **reconciles** those reports against its own ledger. Nummo does none of these four. Its single database transaction plays the role of all of them at once, instantly.`,
  terms: [
    { term: 'Authorization (payments)', def: 'The payer’s bank approves a charge and holds the money, but nothing moves yet. Not the same as authorization in lesson 3 (permission to access a record).' },
    { term: 'Settlement', def: 'The actual movement of funds between banks, usually in batches a day or more later. In Nummo it is the instant `COMMIT`.' },
    { term: 'Provider events', def: 'Messages the provider sends your server after the fact (often webhooks): payment succeeded, failed, refunded, disputed.' },
    { term: 'Reconciliation', def: 'Matching every record in your ledger with the provider’s and the bank’s reports, and investigating every difference.' },
  ],
  diagrams: [
    {
      title: 'What Nummo does when a payment completes (implemented)',
      steps: [
        { label: 'Check balance', sub: '`moveMoney()`', kind: 'ok' },
        { label: 'Sender −amount', sub: '`UPDATE users`', kind: 'db' },
        { label: 'Receiver +amount', sub: 'only for a user receiver', kind: 'db' },
        { label: 'One ledger row', sub: '`INSERT transactions`', kind: 'db' },
        { label: 'COMMIT', sub: 'done, instantly', kind: 'ok' },
      ],
    },
    {
      title: 'Industry example: a card payment through a provider (NOT in Nummo, conceptual only)',
      steps: [
        { label: 'Checkout', sub: 'payer enters a card', kind: 'ext' },
        { label: 'Authorization', sub: 'bank approves + holds', kind: 'ext' },
        { label: 'Capture', sub: 'merchant confirms the charge', kind: 'ext' },
        { label: 'Settlement', sub: 'funds move, days later', kind: 'ext' },
        { label: 'Provider events', sub: 'webhooks: succeeded, refunded, disputed', kind: 'ext' },
        { label: 'Reconciliation', sub: 'ledger vs. provider report', kind: 'ext' },
      ],
      note: 'Dashed boxes are the industry example. None of them exists in Nummo: no provider, no holds, no webhooks, no refunds or disputes, no fees.',
    },
  ],
  walkthrough: [
    { actor: 'Amina', screen: 'Transactions → New payment', action: 'From a fresh reset: pay **Tarik €12.50**, Food, “Lab lunch”.', expected: 'Row id 6, completed.' },
    { actor: 'Amina', screen: 'Requests', action: 'Request **€8** “Coffee” from Tarik.', expected: 'Request #3, pending. No balance changes.' },
    { actor: 'Tarik', screen: 'Requests', action: 'Pay request #3.', expected: 'Request #3 paid; row id 7, Tarik → Amina, €8.00, “Payment request #3: Coffee”.' },
    { actor: 'Amina', screen: 'Transactions → New payment', action: 'Pay **Bingo Market €20**, no category, “Lab groceries”.', expected: 'Row id 8, Shopping, completed.' },
    { actor: 'Both', screen: 'Dashboard', action: 'Reload both dashboards.', expected: 'Amina **€225.50**, Tarik **€124.50**.' },
  ],
  appLink: { label: 'Start the capstone as Amina', hash: '/#transactions' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/transactions', note: 'Amina → Tarik €12.50 → row 6.' },
      { method: 'POST', route: '/api/payment-requests', note: 'Amina asks Tarik for €8 → request 3 (no money).' },
      { method: 'PUT', route: '/api/payment-requests/3', note: 'Tarik `{"status":"paid"}` → row 7 + request paid, one commit.' },
      { method: 'POST', route: '/api/transactions', note: 'Amina → Bingo Market €20 → row 8.' },
    ],
    code: [
      { file: 'backend/services/TransactionService.php', what: '`record()` + `moveMoney()`: the whole “settlement” Nummo has.' },
      { file: 'backend/services/PaymentRequestService.php', what: '`pay()` reuses the same `record()`.' },
      { file: 'backend/services/ExchangeRateService.php', what: 'the only call that leaves Nummo, and it is only for display.' },
    ],
    db: [
      { op: 'UPDATE', table: 'users', what: '5 balance updates in total (2 + 2 + 1).' },
      { op: 'INSERT', table: 'transactions', what: 'rows 6, 7, 8.' },
      { op: 'INSERT / UPDATE', table: 'payment_requests', what: 'request 3: pending → paid.' },
    ],
    tables: [
      { caption: 'Capstone reconciliation: balances', head: ['Step', 'Amina', 'Tarik'], rows: [['Start (seed)', '250.00', '120.00'], ['Row 6: Amina → Tarik 12.50', '−12.50 = 237.50', '+12.50 = 132.50'], ['Request #3 created', '237.50', '132.50'], ['Row 7: Tarik → Amina 8.00', '+8.00 = 245.50', '−8.00 = 124.50'], ['Row 8: Amina → Bingo Market 20.00', '−20.00 = **225.50**', '**124.50**']] },
      { caption: 'Capstone reconciliation: records', head: ['Record', 'sender → receiver', 'amount', 'status', 'Amina sees it', 'Tarik sees it'], rows: [['transactions #6', '2 → 3', '12.50', 'completed', 'yes (out)', 'yes (in)'], ['transactions #7', '3 → 2', '8.00', 'completed', 'yes (in)', 'yes (out)'], ['transactions #8', '2 → merchant 1', '20.00', 'completed', 'yes (out)', 'no'], ['payment_requests #3', 'requester 2, payer 3', '8.00', 'paid', 'yes', 'yes']] },
      { caption: 'Who implements what', head: ['Concept', 'Nummo', 'Industry example'], rows: [['A ledger of movements', 'yes: `transactions` (single row, not double-entry)', 'double-entry ledger'], ['Balance check before moving money', 'yes: `moveMoney()`', 'authorization by the payer’s bank'], ['Settlement', 'instant, inside one `COMMIT`', 'batched, days later, between banks'], ['Provider events', 'no', 'webhooks from the provider'], ['Reconciliation', 'no (you do it by hand in this lesson)', 'automated matching against reports'], ['Merchant payout', 'no (no merchant balance)', 'settlement to the merchant’s bank'], ['Currency', 'EUR stored; other currencies only displayed', 'conversion at payment time, with fees']] },
    ],
  },
  lab: {
    prerequisites: ['Lab reset (`./nummo/lab/lab.sh reset`).', 'Amina at `http://localhost:8190`, Tarik at `http://127.0.0.1:8190`.', 'Optional automatic check: `./nummo/lab/check-labs.sh` (section 14) runs the same capstone through the API.'],
    start: { head: ['What', 'Value'], rows: [['Amina', '€250.00'], ['Tarik', '€120.00'], ['Rows in `transactions`', '5'], ['Requests', '#1 pending, #2 paid']] },
    steps: [
      { actor: 'You', do: 'Fill in both reconciliation tables (balances and records) **before** running anything.', predict: 'Final balances, new row ids, who sees each row.' },
      { actor: 'Amina', do: 'Send Tarik €12.50 (Food, “Lab lunch”).' },
      { actor: 'Amina → Tarik', do: 'Amina requests €8 “Coffee”; Tarik pays it.' },
      { actor: 'Amina', do: 'Pay Bingo Market €20 with no category.' },
      { actor: 'You', do: 'Check: `./nummo/lab/lab.sh sql "SELECT id,balance FROM users; SELECT id,sender_id,receiver_id,merchant_id,amount,status FROM transactions WHERE id > 5; SELECT id,status FROM payment_requests WHERE id=3"`.' },
      { actor: 'You', do: 'Explain the whole flow in five sentences to someone who has never seen the code. Say which parts would need a real payment provider.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Amina', '€225.50'], ['Tarik', '€124.50'], ['New rows', '6: 2 → 3 12.50 · 7: 3 → 2 8.00 · 8: 2 → merchant 1 20.00'], ['Request #3', 'paid'], ['Rows in `transactions`', '8']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["Amina","€225.50"],["Tarik","€124.50"],["New transactions","6: 2 → 3 12.50 · 7: 3 → 2 8.00 (“Payment request #3: Coffee”) · 8: 2 → merchant 1 20.00 (Shopping)"],["Request #3","paid"],["Total rows","8"],["Visibility","Amina: 6, 7, 8 · Tarik: 6, 7"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["A model five-sentence answer: “Amina pressed Send, so the browser asked Nummo’s server to move €12.50 to Tarik. The server checked who she was from her login token and that she had enough money, then in one database transaction took €12.50 from her balance, added it to Tarik’s and wrote one record of the payment. A request only stored a ‘please pay me’ note until Tarik paid it, which created a second payment from him to her. Paying Bingo Market lowered Amina’s balance, but no shop account received anything, because Nummo has no connection to real banks. A real app would add a payment provider to authorize and settle the money, send events back, and reconcile its records against the provider’s reports.”"],["`./nummo/lab/check-labs.sh` section 14 runs the same capstone through the API and checks every number above."]]},
    ],
    explain: 'Bonus reconciliation: the **seed** does not reconcile. Amina’s €250.00 is not the sum of her seed payments, and request #2 is “paid” with no matching transaction. A real reconciliation process would flag both as breaks to investigate.',
    links: [{ label: 'Amina: Transactions', hash: '/#transactions' }, { label: 'Tarik: Requests', hash: '/#requests', as: 'tarik' }],
  },
  checks: [
    { predict: true, q: 'After the capstone (12.50 to Tarik, Tarik pays an €8 request, 20 to Bingo Market), what are the balances?', options: ['Amina €217.50, Tarik €132.50', 'Amina €225.50, Tarik €124.50', 'Amina €245.50, Tarik €124.50'], answer: 1, why: 'Amina 250 − 12.50 + 8 − 20 = 225.50; Tarik 120 + 12.50 − 8 = 124.50. The €20 leaves the system.' },
    { q: 'Which of these does Nummo implement?', options: ['Webhooks from a payment provider', 'A balance check and an instant database “settlement”', 'Holds that are released after a few days'], answer: 1, why: '`moveMoney()` checks the balance and both balance updates commit together. There is no provider, no hold and no event.' },
    { q: '“Authorization” in lesson 3 and in this lesson mean…', options: ['the same thing', 'lesson 3: permission to access a record; here: a bank approving a charge', 'both mean logging in'], answer: 1, why: 'Same word, two fields: access control in software, and the approval step of a card payment.' },
  ],
  misconception: {
    myth: 'Because the balances changed, real money moved.',
    truth: 'Only rows in Nummo’s MySQL changed. The euros are simulated, merchants receive nothing, and the converted values are display-only. Connecting to real money would add authorization, delayed settlement, provider events and reconciliation, none of which exists here.',
  },
  docsNote: 'Nummo’s `transactions` table is a single-entry ledger (one row per movement, balances stored separately in `users`). Balances can therefore drift from history (seed values, admin edits, cascading deletes), which is exactly what reconciliation exists to catch.',
};
