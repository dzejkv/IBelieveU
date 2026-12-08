// Lesson 09 of "How Nummo Works". Observed in the lab (check-labs.sh, section 09).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-09'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-09', course: 'nummo', notes: 'notes.md', module: 3,
  objective: 'Find the same payment in two people’s histories by its id, explain outgoing vs. incoming, and predict which rows a filter removes.',
  question: 'Amina has sent Tarik €12.50 twice. How do you tell the two payments apart?',
  explanation: `By the **id**, never by the amount. After lesson 5 there are two Amina → Tarik payments of €12.50: id 1 (the seed’s “Lunch”) and id 6 (the lab’s “Lab lunch”). The id is the one thing that identifies a payment.

Amina and Tarik do not have their own copies. Both histories are the **same rows**, read through a filter: “rows where I am the sender **or** the receiver”. The server adds that filter for every normal user, whatever the request asks for. Whether a row is outgoing or incoming only depends on who is looking.`,
  terms: [],
  diagrams: [{
    title: 'From the filter boxes to the rows',
    steps: [
      { label: 'Status · Category boxes', sub: 'change → `load()`' },
      { label: '`GET /api/transactions?status=…&category_id=…`', sub: 'empty boxes are left out' },
      { label: 'getFiltered()', sub: 'normal user → `user_id` forced to you' },
      { label: 'SQL', sub: '`(sender_id = you OR receiver_id = you) AND …` newest first', kind: 'db' },
    ],
  }],
  walkthrough: [
    { actor: 'Amina', screen: 'Transactions', action: 'Do lesson 5’s payment (Tarik, €12.50, Food, “Lab lunch”) from a fresh reset, then look at the list.', expected: 'Five rows, newest first. The top one is €12.50 “Lab lunch”; further down is the older €12.50 “Lunch”.' },
    { actor: 'Tarik', screen: 'Transactions', action: 'Open Tarik’s **Transactions**.', expected: 'Five rows too, but a different five: his bus ticket at GRAS Sarajevo is there; Amina’s Bingo Market groceries are not.' },
    { actor: 'Both', screen: 'Dashboard', action: 'Compare the “Recent transactions” box on both dashboards.', expected: 'For Amina, “Lab lunch” shows **−€12.50**; for Tarik it shows **+€12.50**. Same row, two signs.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Set **Status** to Completed.', expected: 'The pending €40.00 “Internet bill share” disappears; four rows remain.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Set **Status** back to All, **Category** to Food.', expected: 'Exactly the two €12.50 payments (ids 6 and 1).' },
  ],
  appLink: { label: 'Open Transactions as Amina', hash: '/#transactions' },
  behind: {
    requests: [
      { method: 'GET', route: '/api/transactions', note: 'No filters: all your rows, newest first (`created_at DESC, id DESC`).' },
      { method: 'GET', route: '/api/transactions?status=completed', note: 'Allowed values: `pending`, `completed`, `failed`. Anything else → 400 “status must be one of: pending, completed, failed”.' },
      { method: 'GET', route: '/api/transactions?category_id=1', note: 'One category.' },
      { method: 'GET', route: '/api/transactions?user_id=1', note: 'As a normal user this is silently **ignored**: you still get your own rows. Admins can use it.' },
    ],
    code: [
      { file: 'frontend/js/pages/transactions.js', what: 'a `change` on the filter form calls `load()`; `UI.formData()` turns the boxes into `{status, category_id}`.' },
      { file: 'frontend/js/services/services.js', what: '`TransactionService.getAll()` drops empty values before building the query string.' },
      { file: 'backend/services/TransactionService.php', what: '`getFiltered()`: `if (!isAdmin) $filters[\'user_id\'] = $user[\'id\']`, then validates each filter.' },
      { file: 'backend/dao/TransactionDao.php', what: '`getFiltered()` adds `AND (t.sender_id = :sender_id OR t.receiver_id = :receiver_id)` plus the optional status and category conditions, and joins names for sender, receiver, merchant and category.' },
      { file: 'frontend/js/pages/dashboard.js', what: '`showRecent()` decides the sign: `outgoing = t.sender_id === profile.id`.' },
    ],
    db: [
      { op: 'SELECT', table: 'transactions + users, merchants, categories', what: 'one query per filter change; nothing is written.' },
    ],
    excerpts: [
      { label: 'Amina vs. Tarik, same moment (ids returned)', text: 'Amina  GET /api/transactions                 → [6,5,3,2,1]\nTarik  GET /api/transactions                 → [6,5,4,2,1]\nAmina  GET /api/transactions?status=completed → [6,3,2,1]\nAmina  GET /api/transactions?user_id=1        → [6,5,3,2,1]   (filter ignored)' },
    ],
    tables: [{ caption: 'One row, two readings (row id 6)', head: ['Who looks', 'From', 'To', 'Dashboard sign', 'Direction'], rows: [['Amina (id 2)', 'Amina Hodzic', 'Tarik Begic', '−€12.50', 'outgoing'], ['Tarik (id 3)', 'Amina Hodzic', 'Tarik Begic', '+€12.50', 'incoming']] }],
  },
  lab: {
    prerequisites: ['Lab reset, then lesson 5’s payment (Amina → Tarik, €12.50, Food, “Lab lunch”).', 'Both sessions open.'],
    start: { head: ['id', 'From → To', 'Amount', 'Status', 'Category'], rows: [['6', 'Amina → Tarik', '12.50', 'completed', 'Food'], ['5', 'Amina → Tarik', '40.00', 'pending', 'Bills'], ['4', 'Tarik → GRAS Sarajevo', '1.80', 'completed', 'Transport'], ['3', 'Amina → Bingo Market', '35.90', 'completed', 'Shopping'], ['2', 'Tarik → Amina', '20.00', 'completed', 'Entertainment'], ['1', 'Amina → Tarik', '12.50', 'completed', 'Food']] },
    steps: [
      { actor: 'Both', do: 'Find row 6 in both histories (DevTools → Network → `transactions` → Response, look for `"id":6`).' },
      { actor: 'Amina', do: 'Choose **Status: Completed**.', predict: 'Which ids disappear from Amina’s list?' },
      { actor: 'Tarik', do: 'Choose **Category: Transport**.', predict: 'Which ids remain in Tarik’s list?' },
    ],
    expected: [{ head: ['Who / filter', 'Expected ids'], rows: [['Amina, none', '6, 5, 3, 2, 1'], ['Tarik, none', '6, 5, 4, 2, 1'], ['Amina, Completed', '6, 3, 2, 1 (5 is pending)'], ['Tarik, Transport', '4']] },
      {"caption":"Answer key","head":["Who / filter","ids"],"rows":[["Amina, none","6, 5, 3, 2, 1"],["Tarik, none","6, 5, 4, 2, 1"],["Amina, Completed","6, 3, 2, 1"],["Amina, Food","6, 1"],["Tarik, Transport","4"],["Amina, `?user_id=3`","6, 5, 3, 2, 1 (ignored)"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["The Transactions page shows amounts without a sign (From/To columns); only the dashboard’s recent list uses − and +."],["Admins see every row and may filter with `?user_id=` (lesson 12)."]]},
    ],
    explain: 'Amina never sees row 4 and Tarik never sees row 3: visibility comes from the logged-in account, before any filter you choose.',
  },
  checks: [
    { predict: true, q: 'Amina chooses **Status: Completed**. Which row disappears from her list?', options: ['Row 1, the oldest', 'Row 5, the pending €40', 'Row 2, because it is incoming'], answer: 1, why: 'The filter adds `AND t.status = \'completed\'`, and only row 5 is pending.' },
    { q: 'Amina types `?user_id=3` onto the API URL to read Tarik’s history. What does she get?', options: ['Tarik’s history', 'Her own history, unchanged', '403'], answer: 1, why: '`getFiltered()` overwrites `user_id` with the caller for non-admins, so the parameter has no effect.' },
    { q: 'Why does the dashboard show −€12.50 to Amina but +€12.50 to Tarik for the same payment?', options: ['There are two rows', 'The sign is decided in the browser by comparing `sender_id` with the viewer', 'The server stores a sign per user'], answer: 1, why: '`showRecent()` uses `t.sender_id === profile.id`. The stored `amount` is always positive.' },
  ],
  misconception: {
    myth: 'Each person keeps their own copy of a payment, so two €12.50 rows must be one payment seen twice.',
    truth: 'There is one row per payment, shared by both people. Two rows with the same amount are two payments, like ids 1 and 6 here. Always compare ids.',
  },
  docsNote: 'The **Transactions** page shows the amount without a sign and relies on the From/To columns; only the dashboard’s recent list shows − and +. The README’s screenshot of Transactions is the admin view, which lists everyone’s rows.',
};
