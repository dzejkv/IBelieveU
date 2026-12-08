// Lesson 10 of "How Nummo Works". Observed in the lab (check-labs.sh, section 10) and in frontend/js/pages/dashboard.js.
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-10'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-10', course: 'nummo', notes: 'notes.md', module: 3,
  objective: 'Recalculate Balance, Received this month, Spent this month and the spending chart by hand from a small dataset, and explain each difference with the exact rule the app uses.',
  question: 'The dashboard says Amina spent €48.40 this month. Which payments count, and which do not?',
  explanation: `The four dashboard numbers come from three different places, and they use **different rules**:

- **Balance** is stored (\`users.balance\`). Nothing is added up.
- **Received this month** and **Spent this month** are added up **in your browser** from the transaction list: only \`completed\` rows whose date starts with the current month.
- The **Spending by category** chart is added up **by MySQL**: completed payments you sent, grouped by category, for **all time**. No month limit.

So the cards and the chart can disagree, and both are right by their own rule.`,
  terms: [],
  diagrams: [{
    title: 'Three sources, three rules',
    steps: [
      { label: 'Balance', sub: '`GET /api/me` → `balance` (stored)', kind: 'db' },
      { label: 'Received / Spent', sub: '`GET /api/transactions` → summed in `showStats()`: completed + this month' },
      { label: 'Chart', sub: '`GET /api/me/spending` → `SUM … GROUP BY`: completed + sent + all time', kind: 'db' },
    ],
  }],
  walkthrough: [
    { actor: 'Amina', screen: 'Dashboard', action: 'From a fresh reset, read the three cards and the chart.', expected: 'Balance €250.00 · Received €20.00 · Spent €48.40 · chart: Shopping €35.90, Food €12.50.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Open **Transactions** and sort the rows in your head: completed vs. pending, sent vs. received.', expected: 'Sent and completed: €12.50 (Food) and €35.90 (Shopping). Received and completed: €20.00. Pending: €40.00.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Click ✓ **Send now** on the pending €40.00 “Internet bill share”, then go back to the Dashboard.', expected: 'Balance **€210.00**, Spent **€88.40**, and a new **Bills** slice of €40.00 in the chart.' },
    { actor: 'Tarik', screen: 'Dashboard', action: 'Reload Tarik’s dashboard.', expected: 'Received **€52.50** (12.50 + 40.00), Spent €21.80, chart unchanged (Entertainment €20.00, Transport €1.80): the chart only counts what he *sent*.' },
  ],
  appLink: { label: 'Open the Dashboard as Amina', hash: '/#dashboard' },
  behind: {
    requests: [
      { method: 'GET', route: '/api/me', note: 'Balance.' },
      { method: 'GET', route: '/api/transactions', note: 'The raw rows for the two cards.' },
      { method: 'GET', route: '/api/me/spending', note: 'The chart’s rows, already summed.' },
    ],
    code: [
      { file: 'frontend/js/pages/dashboard.js', what: '`showStats()`: `thisMonth = new Date().toISOString().slice(0, 7)` (e.g. "2026-11", in **UTC**); keep rows where `status === \'completed\'` and `created_at.startsWith(thisMonth)`; add to **received** if you are `receiver_id`, to **spent** if you are `sender_id`.' },
      { file: 'backend/dao/TransactionDao.php', what: '`getSpendingByCategory()`: `SELECT COALESCE(c.name, \'Uncategorized\') AS category, SUM(t.amount) … WHERE t.sender_id = :user_id AND t.status = \'completed\' GROUP BY category ORDER BY total DESC`.' },
      { file: 'frontend/js/pages/dashboard.js', what: '`showChart()` hands those rows to Chart.js as a doughnut.' },
    ],
    db: [
      { op: 'SELECT', table: 'users', what: 'the stored balance.' },
      { op: 'SELECT', table: 'transactions', what: 'all your rows, no sum (the browser sums).' },
      { op: 'SELECT … SUM … GROUP BY', table: 'transactions', what: 'the chart, summed by MySQL.' },
    ],
    excerpts: [
      { label: 'Spending query result, Tarik, after paying a €8 request', text: '[{"category":"Entertainment","total":"20.00"},\n {"category":"Uncategorized","total":"8.00"},\n {"category":"Transport","total":"1.80"}]' },
    ],
    tables: [{ caption: 'Sample dataset: Amina at the baseline (reconcile by hand)', head: ['id', 'Row', 'Status', 'Received?', 'Spent?', 'In chart?'], rows: [['1', 'Amina → Tarik 12.50 Food', 'completed', '—', '12.50', 'Food 12.50'], ['2', 'Tarik → Amina 20.00 Entertainment', 'completed', '20.00', '—', 'no (not sent by her)'], ['3', 'Amina → Bingo 35.90 Shopping', 'completed', '—', '35.90', 'Shopping 35.90'], ['5', 'Amina → Tarik 40.00 Bills', 'pending', 'no', 'no', 'no'], ['', '**Totals**', '', '**20.00**', '**48.40**', 'Shopping 35.90 · Food 12.50']] }],
  },
  lab: {
    prerequisites: ['Lab reset (the seed rows get today’s date, so they all count as “this month”).', 'Amina at `http://localhost:8190`.'],
    start: { head: ['Card', 'Your calculation (fill in)', 'App'], rows: [['Received this month', '?', '€20.00'], ['Spent this month', '?', '€48.40'], ['Chart', '?', 'Shopping €35.90, Food €12.50']] },
    steps: [
      { actor: 'You', do: 'Using the sample dataset table, calculate Received and Spent for Amina by hand.', predict: 'Both totals, before you open the app.' },
      { actor: 'Amina', do: 'Compare with the dashboard.' },
      { actor: 'Amina', do: '**Send now** the pending €40 bill.', predict: 'The new Spent total and the new chart slices.' },
      { actor: 'You', do: 'Explain any difference between the cards and the chart using the rules above.' },
    ],
    expected: [{ head: ['After', 'Received', 'Spent', 'Chart'], rows: [['baseline', '€20.00', '€48.40', 'Shopping 35.90, Food 12.50'], ['€40 sent', '€20.00', '€88.40', 'Bills 40.00, Shopping 35.90, Food 12.50']] },
      {"caption":"Answer key","head":["After","Received","Spent","Chart"],"rows":[["Baseline (Amina)","€20.00","€48.40","Shopping 35.90, Food 12.50"],["€40 bill completed","€20.00","€88.40","Bills 40.00, Shopping 35.90, Food 12.50"],["Tarik after the €40","€52.50","€21.80","Entertainment 20.00, Transport 1.80"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["The README says “this month’s income and spending”: the month is the browser’s UTC month, compared to `created_at` from MySQL (UTC in the lab container). Other server time zones can shift payments made right after midnight on the 1st."],["Seed rows take the import time as `created_at`; resetting always makes them “this month”."]]},
    ],
    explain: `Two real differences you can explain with the rules:
- **Month boundary.** Reset the lab on 30 November and open the dashboard on 1 December: both cards show €0.00 (no row starts with "2026-12"), while the chart still shows everything.
- **Paid requests.** They have no category, so they appear as “Uncategorized” in the payer’s chart.`,
  },
  checks: [
    { predict: true, q: 'From the baseline, Amina completes the pending €40 bill. What does **Spent this month** show?', options: ['€48.40', '€88.40', '€40.00'], answer: 1, why: 'It becomes a completed row sent by Amina this month, so 12.50 + 35.90 + 40.00 = 88.40.' },
    { q: 'Which number on the dashboard ignores the month completely?', options: ['Spent this month', 'Received this month', 'The spending chart'], answer: 2, why: 'The SQL in `getSpendingByCategory()` has no date condition, only sender and status.' },
    { q: 'Does Amina’s payment to Bingo Market count in Tarik’s **Received this month**?', options: ['Yes', 'No, Tarik is not the receiver', 'Only if the category is Shopping'], answer: 1, why: 'Tarik cannot even see that row, and received only counts rows where he is `receiver_id`.' },
  ],
  misconception: {
    myth: 'The spending chart shows this month’s spending, like the card next to it.',
    truth: 'The chart adds up every completed payment you ever sent. The “Spent this month” card uses a month filter in the browser. On the first day of a new month the card drops to €0.00 while the chart stays full.',
  },
  docsNote: `Two notes for instructors:
- The README calls it “this month’s income and spending”, but the month is taken from the browser clock in **UTC** (\`toISOString()\`) and compared to \`created_at\` text from MySQL, which the lab container also stores in UTC. On a server in another time zone, payments made just after local midnight on the 1st can land in the wrong month.
- Seed rows get the import time as \`created_at\`, so a reset always puts them in the current month.`,
};
