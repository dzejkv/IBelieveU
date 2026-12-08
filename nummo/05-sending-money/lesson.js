// Lesson 05 of "How Nummo Works". Every number here was observed in the lab (nummo/lab/check-labs.sh, section 05).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-05'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-05', course: 'nummo', notes: 'notes.md', module: 2,
  objective: 'Predict the two balance changes and the one new `transactions` row a payment creates, then trace the request from the **New payment** form to the database and back.',
  question: 'When Amina sends Tarik €12.50, how many things change in the database?',
  explanation: `On screen it is one click on **Send**. Behind it, the server makes three changes: it takes €12.50 from Amina's balance, adds €12.50 to Tarik's balance, and stores one row in \`transactions\` that describes the payment.

Those three changes are wrapped in one **database transaction**, so they succeed or fail together. If anything goes wrong halfway, MySQL undoes all of them and nobody gains or loses money.`,
  terms: [
    { term: 'Ledger', def: 'A record of every money movement. In Nummo the `transactions` table plays this role: one row per payment, never edited once completed. The balances themselves live separately in `users.balance`.' },
    { term: 'Database transaction', def: 'A group of SQL statements that MySQL commits together or rolls back together. Not the same thing as a payment, even though the table is also called `transactions`.' },
  ],
  diagrams: [{
    title: 'One payment, from click to commit',
    steps: [
      { label: 'New payment form', sub: '`transactions.js` create()' },
      { label: '`POST /api/transactions`', sub: 'with the JWT in the header' },
      { label: 'AuthMiddleware', sub: 'who is calling? → Amina (id 2)' },
      { label: 'TransactionService', sub: 'validate, then BEGIN' },
      { label: 'UPDATE ×2 · INSERT ×1', sub: 'balances, then the row', kind: 'db' },
      { label: 'COMMIT', sub: '201 + the stored row', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab first. Amina uses `http://localhost:8190`, Tarik uses `http://127.0.0.1:8190` (two addresses keep two separate logins).',
  walkthrough: [
    { actor: 'Amina', screen: 'Dashboard', action: 'Log in as `amina@nummo.com` and read the **Balance** card.', expected: '**€250.00**. Spent this month: **€48.40**.' },
    { actor: 'Tarik', screen: 'Dashboard', action: 'In the second address, log in as `tarik@nummo.com` and read the **Balance** card.', expected: '**€120.00**, with a converted line like “≈ US$132.97” under it, because his display currency is USD. Received this month: **€12.50**.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Open **Transactions** and click **New payment**.', expected: 'A **New payment** form. **Pay to** is “A contact”, and the **Contact** list offers “Tarik Begic (tarik@nummo.com)”.' },
    { actor: 'Amina', screen: 'New payment', action: 'Choose Tarik, type `12.50` in **Amount (EUR)**, pick **Food**, write the note `Lab lunch`, leave **Save as pending (send later)** unticked and click **Send**.', expected: 'A “Payment sent” message, and a new top row: Amina Hodzic → Tarik Begic, Food, Lab lunch, **completed**, €12.50.' },
    { actor: 'Amina', screen: 'Dashboard', action: 'Open the **Dashboard** again.', expected: 'Balance **€237.50**. Spent this month **€60.90**.' },
    { actor: 'Tarik', screen: 'Dashboard', action: 'Reload Tarik’s dashboard.', expected: 'Balance **€132.50**, Received this month **€25.00**, and a recent row “Amina Hodzic · Food · +€12.50”. Nothing changed on his screen until he reloaded.' },
  ],
  appLink: { label: 'Open Transactions as Amina', hash: '/#transactions' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/transactions', note: 'Sent by the **Send** button. Answer: `201 Created` with the stored row.' },
      { method: 'GET', route: '/api/transactions', note: 'The list reloads right after, so the new row appears.' },
    ],
    code: [
      { file: 'frontend/js/pages/transactions.js', what: '`create()` builds `{ amount, category_id, note, status, receiver_id }` from the form. It does not send a `sender_id`.' },
      { file: 'frontend/js/api.js', what: 'adds `Authorization: Bearer <token>` and sends the JSON.' },
      { file: 'backend/routes/transactions.php', what: '`POST /api/transactions` runs `loggedIn()` middleware, then hands the body and `Flight::get(\'user\')` to the service.' },
      { file: 'backend/services/TransactionService.php', what: '`create()` sets `sender_id` to the logged-in user, runs `validateNew()`, then `beginTransaction()` → `record()` → `commit()`. `record()` calls `moveMoney()` first, which checks the balance and changes both balances.' },
      { file: 'backend/dao/UserDao.php', what: '`changeBalance()` runs `UPDATE users SET balance = balance + :amount`, once with −12.50 and once with +12.50.' },
      { file: 'backend/dao/BaseDao.php', what: '`insert()` writes the row with a prepared statement and returns the new id.' },
    ],
    db: [
      { op: 'SELECT', table: 'users, categories', what: 'checks that sender, receiver and category exist, and reads Amina’s balance.' },
      { op: 'UPDATE', table: 'users', what: 'Amina 250.00 → 237.50.' },
      { op: 'UPDATE', table: 'users', what: 'Tarik 120.00 → 132.50.' },
      { op: 'INSERT', table: 'transactions', what: 'one row, id 6, `status = completed`.' },
      { op: 'COMMIT', table: '', what: 'all three become visible together.' },
    ],
    excerpts: [
      { label: 'Request (token redacted)', text: `POST /api/transactions
Authorization: Bearer <redacted>
Content-Type: application/json

{"amount":"12.50","category_id":"1","note":"Lab lunch","status":"completed","receiver_id":"3"}` },
      { label: 'Response · 201 Created', text: `{"id":6,"sender_id":2,"receiver_id":3,"merchant_id":null,"category_id":1,
 "amount":"12.50","currency":"EUR","note":"Lab lunch","status":"completed",
 "sender_name":"Amina Hodzic","receiver_name":"Tarik Begic","merchant_name":null,"category_name":"Food", ...}` },
    ],
    tables: [
      { caption: 'Balances, before and after', head: ['User', 'Before', 'After', 'Change'], rows: [['Amina (id 2)', '€250.00', '€237.50', '−12.50'], ['Tarik (id 3)', '€120.00', '€132.50', '+12.50']] },
      { caption: 'The one new row in `transactions`', head: ['id', 'sender_id', 'receiver_id', 'merchant_id', 'category_id', 'amount', 'status'], rows: [['6', '2', '3', 'NULL', '1 (Food)', '12.50', 'completed']] },
    ],
  },
  lab: {
    prerequisites: [
      'The lab is running: `./nummo/lab/lab.sh start /path/to/nummo-webapp`.',
      'Reset it: `./nummo/lab/lab.sh reset`.',
      'Amina logged in at `http://localhost:8190`, Tarik at `http://127.0.0.1:8190` (password `User123!` for both).',
    ],
    start: { head: ['What', 'Value'], rows: [['Amina balance', '€250.00'], ['Tarik balance', '€120.00 (display currency USD)'], ['Rows in `transactions`', '5 (ids 1–5)']] },
    steps: [
      { actor: 'You', do: 'Write down your predictions before touching the app.', predict: 'Amina’s balance, Tarik’s balance, and how many new rows `transactions` gets.' },
      { actor: 'Amina', do: 'Send Tarik €12.50 (Food, note “Lab lunch”) from **Transactions → New payment**.' },
      { actor: 'Amina + Tarik', do: 'Reload both dashboards and read the balances.' },
      { actor: 'You', do: 'Count the rows: `./nummo/lab/lab.sh sql "SELECT COUNT(*) FROM transactions"`.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Amina balance', '€237.50'], ['Tarik balance', '€132.50'], ['Rows in `transactions`', '6 (one new row, id 6)']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["Amina","€237.50 (users.balance 237.50)"],["Tarik","€132.50"],["Rows in `transactions`","6; new row id 6: sender 2, receiver 3, category 1, 12.50, completed"],["Dashboards","Amina Spent €60.90 · Tarik Received €25.00"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["The README says balances “update instantly”: true in the database, but other screens only update on reload."],["The seed already has an Amina → Tarik €12.50 (“Lunch”, id 1). Do not confuse the two (lesson 9 builds on this)."]]},
    ],
    explain: 'One payment is **one** row. Nummo does not store a separate “debit” row for Amina and “credit” row for Tarik: both of them read the same row, and the sign (− or +) depends on who is looking.',
    links: [{ label: 'Amina: Transactions', hash: '/#transactions' }, { label: 'Tarik: Dashboard', hash: '/#dashboard', as: 'tarik' }],
  },
  checks: [
    { predict: true, q: 'From the baseline, Amina sends Tarik €12.50. How many new rows appear in `transactions`?', options: ['0, only balances change', '1', '2, one for each person', '3, one per SQL statement'], answer: 1, why: 'One payment is stored as one row. Each side reads that same row; the balances change in `users`.' },
    { q: 'Suppose the `INSERT` failed after both balance `UPDATE`s had run. What would Amina’s balance be?', options: ['€237.50, the money is gone', '€250.00, the database transaction rolls everything back', '€262.50, she gets it back twice'], answer: 1, why: '`create()` catches the error and calls `rollBack()`, so the two `UPDATE`s are undone too. That is the point of grouping them.' },
    { q: 'Amina edits the request in DevTools and adds `"sender_id": 3` to send Tarik’s money to someone else. What does the server do?', options: ['Sends Tarik’s money', 'Ignores it: for normal users the service sets `sender_id` to the logged-in user', 'Returns 500'], answer: 1, why: 'In `TransactionService::create()`, non-admins always get `sender_id = Flight::get(\'user\')[\'id\']`. The JWT decides who pays, not the request body.' },
  ],
  misconception: {
    myth: 'The browser moves the money: it subtracts €12.50 from the balance it shows.',
    truth: 'The browser only sends one request. The server checks the balance, does both updates and stores the row. The dashboard shows the new balance because it asks the server again (`GET /api/me`). That is also why Tarik sees nothing new until he reloads.',
  },
  docsNote: 'The README says balances “update instantly”. That is true in the database (one commit), but other people’s screens do not update by themselves: Nummo has no live push, so Tarik has to reload.',
};
