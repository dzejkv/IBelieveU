// Lesson 08 of "How Nummo Works". Observed in the lab (check-labs.sh, section 08).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-08'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-08', course: 'nummo', notes: 'notes.md', module: 2,
  objective: 'Compare a merchant payment with a person-to-person payment field by field, explain where its category comes from, and show that no balance goes up anywhere.',
  question: 'Amina pays Bingo Market €20. Who has €20 more afterwards?',
  explanation: `Nobody. A merchant payment uses the same table and the same code as paying Tarik, with one difference: \`merchant_id\` is set and \`receiver_id\` is empty. Amina’s balance goes down by €20, and that is the only balance that changes.

Merchants in Nummo are just names in a list (\`merchants\`: name, category, contact email). They have **no balance column** and there is no payout. In the simulation the money simply leaves the system. In a real app this is where a payment provider would take over (lesson 14).

If you do not pick a category, the payment gets the **merchant’s** category: Bingo Market is filed under Shopping.`,
  terms: [],
  diagrams: [{
    title: 'Where the money goes',
    steps: [
      { label: 'Amina’s balance', sub: '250.00 → 230.00', kind: 'db' },
      { label: 'transactions row', sub: '`merchant_id 1`, `receiver_id NULL`' },
      { label: 'Bingo Market', sub: 'no balance column', kind: 'ext' },
      { label: 'Real payout', sub: 'not in Nummo', kind: 'stop' },
    ],
  }],
  walkthrough: [
    { actor: 'Amina', screen: 'Merchants', action: 'Open **Merchants**.', expected: 'Three merchants with their categories: Bingo Market (Shopping), Cinema City (Entertainment), GRAS Sarajevo (Transport). No buttons to add or edit: those are admin-only.' },
    { actor: 'Amina', screen: 'Transactions → New payment', action: 'Set **Pay to** to “A merchant”, choose **Bingo Market**, **Amount (EUR)** `20`, leave **Category** on “No category”, note `Lab groceries`, click **Send**.', expected: '“Payment sent”. New row: To **Bingo Market**, Category **Shopping**, completed, €20.00.' },
    { actor: 'Amina', screen: 'Dashboard', action: 'Open the dashboard.', expected: 'Balance **€230.00**, Spent this month **€68.40**, and the Shopping slice of the chart grows to €55.90.' },
    { actor: 'Tarik', screen: 'Dashboard', action: 'Reload Tarik’s dashboard.', expected: 'Unchanged: €120.00. He is not involved.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Set the **Category** filter to Shopping.', expected: 'Two rows: today’s €20.00 and the seed’s €35.90 “Groceries”, both at Bingo Market.' },
  ],
  appLink: { label: 'Open Merchants as Amina', hash: '/#merchants' },
  behind: {
    requests: [
      { method: 'GET', route: '/api/merchants', note: 'Any logged-in user can read the list; writing is admin-only.' },
      { method: 'POST', route: '/api/transactions', note: '`{"amount":"20","category_id":null,"note":"Lab groceries","status":"completed","merchant_id":"1"}` → `201`.' },
      { method: 'GET', route: '/api/transactions?category_id=3', note: 'The Shopping filter.' },
    ],
    code: [
      { file: 'frontend/js/pages/transactions.js', what: '`switchType()` shows the **Merchant** list instead of **Contact**; `create()` then sends `merchant_id` instead of `receiver_id`.' },
      { file: 'backend/services/TransactionService.php', what: '`validateNew()`: exactly one of `receiver_id` / `merchant_id` (both or neither → 400 “Set either receiver_id (pay a user) or merchant_id (pay a merchant)”), the merchant must exist, and `category_id ??= $merchant[\'category_id\']`.' },
      { file: 'backend/services/TransactionService.php', what: '`moveMoney()`: subtracts from the sender; adds to the receiver **only if** `receiver_id` is not null. For a merchant there is nobody to add to.' },
    ],
    db: [
      { op: 'SELECT', table: 'merchants', what: 'Bingo Market, to check it exists and read `category_id = 3`.' },
      { op: 'UPDATE', table: 'users', what: 'Amina 250.00 → 230.00. Only one balance update this time.' },
      { op: 'INSERT', table: 'transactions', what: 'id 6, `merchant_id 1`, `receiver_id NULL`, `category_id 3`.' },
    ],
    excerpts: [
      { label: 'Response · 201 Created', text: '{"id":6,"sender_id":2,"receiver_id":null,"merchant_id":1,"category_id":3,"amount":"20.00",\n "status":"completed","merchant_name":"Bingo Market","category_name":"Shopping", ...}' },
    ],
    tables: [
      { caption: 'Person payment (lesson 5) vs. merchant payment', head: ['', 'Amina → Tarik €12.50', 'Amina → Bingo Market €20'], rows: [['`receiver_id`', '3', 'NULL'], ['`merchant_id`', 'NULL', '1'], ['category', 'what she chose (Food)', 'Bingo Market’s own (Shopping) when none is chosen'], ['balance updates', '2 (−12.50, +12.50)', '1 (−20.00)'], ['who sees the row', 'Amina and Tarik', 'only Amina']] },
      { caption: '`merchants` table (no money column)', head: ['id', 'name', 'category_id', 'contact_email'], rows: [['1', 'Bingo Market', '3 (Shopping)', 'info@bingo.example'], ['2', 'GRAS Sarajevo', '2 (Transport)', 'info@gras.example'], ['3', 'Cinema City', '5 (Entertainment)', 'hello@cinemacity.example']] },
    ],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Amina at `http://localhost:8190`.'],
    start: { head: ['What', 'Value'], rows: [['Amina', '€250.00'], ['Amina’s Shopping payments', 'id 3, €35.90 at Bingo Market']] },
    steps: [
      { actor: 'Amina', do: 'Pay Bingo Market €20 with **No category**.', predict: 'The category on the new row, and every balance that changes.' },
      { actor: 'Amina', do: 'Filter **Transactions** by Shopping.' },
      { actor: 'You', do: 'Look for a merchant balance: `./nummo/lab/lab.sh sql "SHOW COLUMNS FROM merchants"`.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['New row', 'id 6, Bingo Market, **Shopping**, €20.00, completed'], ['Amina', '€230.00'], ['Tarik', '€120.00 (unchanged)'], ['Shopping filter', 'ids 6 and 3'], ['Merchant balance', 'none: `id, name, category_id, contact_email, created_at`']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["New row","id 6: receiver NULL, merchant 1, category 3 (Shopping), 20.00, completed"],["Amina / Tarik","230.00 / 120.00"],["Shopping filter","ids 6, 3"],["merchants columns","id, name, category_id, contact_email, created_at (no balance)"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["An explicitly chosen category (e.g. Food) overrides the merchant’s; the merchant category is only the fallback."],["Amina’s Spent this month becomes €68.40; the Shopping slice grows to €55.90."]]},
    ],
    explain: 'If Amina picks **Food** instead, the row gets Food: the merchant’s category is only the fallback.',
  },
  checks: [
    { predict: true, q: 'Amina pays Bingo Market €20 and leaves **Category** on “No category”. Which category does the stored row get?', options: ['None (NULL)', 'Shopping', 'Uncategorized'], answer: 1, why: '`validateNew()` fills an empty category with the merchant’s `category_id`, which is 3 (Shopping) for Bingo Market.' },
    { q: 'Whose balance goes up when Amina pays a merchant?', options: ['Bingo Market’s', 'The admin’s', 'Nobody’s'], answer: 2, why: '`moveMoney()` only credits `receiver_id`, which is NULL for merchant payments, and merchants have no balance column.' },
    { q: 'A request sends both `receiver_id: 3` and `merchant_id: 1`. What happens?', options: ['Both get paid', '400: set either receiver_id or merchant_id', 'Only Tarik gets paid'], answer: 1, why: 'Exactly one destination is allowed: `$hasReceiver === $hasMerchant` throws the 400.' },
  ],
  misconception: {
    myth: 'The merchant receives the money inside Nummo.',
    truth: 'Nummo only records that Amina paid Bingo Market. There is no merchant balance and no payout, so the €20 disappears from the simulation. Paying a real shop needs a payment provider and a settlement to the shop’s bank (lesson 14).',
  },
};
