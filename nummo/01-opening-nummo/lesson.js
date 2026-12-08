// Lesson 01 of "How Nummo Works". Observed in the lab (check-labs.sh, section 01) and in the browser Network panel.
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-01'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-01', course: 'nummo', notes: 'notes.md', module: 1,
  objective: 'Name the three parts of Nummo (the single-page app, the REST API and MySQL) and match one number on the dashboard to the exact JSON field it came from.',
  question: 'When the dashboard says “€250.00”, where did that number come from?',
  explanation: `Nummo is three programs working together. The **single-page app** runs in your browser and draws the screens. The **REST API** runs on the server and answers questions like “who am I and what is my balance?”. **MySQL** stores the data.

The browser never reads the database. It asks the API, the API asks MySQL, and the answer travels back as JSON. You can watch every one of those questions in the browser's **Network** panel.`,
  terms: [
    { term: 'Single-page app (SPA)', def: 'One HTML page (`frontend/index.html`) that swaps screens with JavaScript instead of loading new pages. In Nummo, `router.js` reads the part after `#` (like `#dashboard`) and loads `views/dashboard.html` into `<main id="app">`.' },
    { term: 'REST API', def: 'A set of URLs under `/api` that the app calls with HTTP methods (GET to read, POST to create, PUT to change, DELETE to remove). Each answer is JSON.' },
    { term: 'Exchange rate', def: 'How many units of one currency one unit of another buys, e.g. 1 EUR = 1.1081 USD on 12 Nov 2026. The dashboard converter asks an outside service for it. Lesson 11 goes deeper.' },
  ],
  diagrams: [{
    title: 'The three parts, and who talks to whom',
    steps: [
      { label: 'Browser: SPA', sub: '`views/*.html` + `js/pages/*.js`' },
      { label: '`js/api.js`', sub: 'the only code that calls `fetch()`' },
      { label: 'REST API', sub: 'FlightPHP routes under `/api`' },
      { label: 'Service + DAO', sub: 'rules, then SQL' },
      { label: 'MySQL', sub: '`nummo_db`', kind: 'db' },
    ],
    note: 'The converter card is the one exception that leaves Nummo: the API calls an outside exchange-rate service for it.',
  }],
  walkthrough: [
    { actor: 'Amina', screen: 'Log in', action: 'Open `http://localhost:8190`, log in as `amina@nummo.com` / `User123!`.', expected: 'The **Dashboard**: “Hi, Amina Hodzic”, Balance **€250.00**, Received this month **€20.00**, Spent this month **€48.40**, a **Spending by category** chart (Shopping, Food) and a **Currency converter** that already shows “100.00 EUR = … USD”.' },
    { actor: 'Amina', screen: 'Transactions', action: 'Click **Transactions** in the top menu.', expected: 'A table (Date, From, To, Category, Note, Status, Amount) with 4 rows. The €40.00 “Internet bill share” row is **pending**.' },
    { actor: 'Amina', screen: 'Requests', action: 'Click **Requests**.', expected: 'The **Payment requests** page with 2 requests: Pizza night €15.00 (pending, Tarik pays) and Taxi €8.00 (paid, Amina paid it).' },
    { actor: 'Amina', screen: 'Contacts', action: 'Click **Contacts**.', expected: 'One contact: Tarik Begic, tarik@nummo.com, **accepted**.' },
    { actor: 'Amina', screen: 'Profile', action: 'Click her name (**Amina Hodzic**) at the top right.', expected: 'Her profile: role **user**, “Balance: €250.00”, Display currency **EUR**.' },
    { actor: 'Amina', screen: 'Dashboard + DevTools', action: 'Open DevTools → **Network**, filter by `api`, then go back to the Dashboard.', expected: 'Exactly four API calls: `rates/convert?amount=100&from=EUR&to=USD`, `me`, `transactions` and `me/spending`. Everything else (`views/dashboard.html`, scripts) is the app’s own files.' },
  ],
  appLink: { label: 'Open the Dashboard as Amina', hash: '/#dashboard' },
  behind: {
    requests: [
      { method: 'GET', route: '/api/me', note: 'The logged-in user: `id`, `name`, `email`, `role`, `balance`, `currency`. Fills the **Balance** card.' },
      { method: 'GET', route: '/api/transactions', note: 'Every payment Amina sent or received. The browser adds up this month’s completed ones for **Received** and **Spent**.' },
      { method: 'GET', route: '/api/me/spending', note: 'Totals per category for the chart, calculated by MySQL.' },
      { method: 'GET', route: '/api/rates/convert?amount=100&from=EUR&to=USD', note: 'The converter card. Public: it needs no login.' },
    ],
    code: [
      { file: 'frontend/js/router.js', what: 'turns `#dashboard` into `views/dashboard.html` and runs `Pages.dashboard.init()`. Pages marked `access: \'user\'` send you to `#login` first.' },
      { file: 'frontend/js/pages/dashboard.js', what: '`init()` asks for profile, transactions and spending at the same time (`Promise.all`), then `showStats()` fills the cards.' },
      { file: 'frontend/js/services/services.js', what: '`ProfileService.get()` → `Api.get(\'/me\')`. Pages never call `fetch()` directly.' },
      { file: 'backend/routes/auth.php', what: '`GET /api/me` → `UserService::getById()` with the id from the token.' },
      { file: 'backend/dao/UserDao.php', what: 'selects only public columns: `id, name, email, role, balance, currency, created_at`. The password hash never leaves the server.' },
    ],
    db: [
      { op: 'SELECT', table: 'users', what: 'Amina’s row for `/api/me`.' },
      { op: 'SELECT', table: 'transactions', what: 'joined with `users`, `merchants` and `categories` for readable names.' },
      { op: 'SELECT', table: 'transactions', what: '`SUM(amount)` per category for the chart.' },
    ],
    excerpts: [
      { label: 'Response · GET /api/me', text: '{"id":2,"name":"Amina Hodzic","email":"amina@nummo.com","role":"user",\n "balance":"250.00","currency":"EUR","created_at":"2026-11-12 19:35:33"}' },
      { label: 'Response · GET /api/me/spending', text: '[{"category":"Shopping","total":"35.90"},{"category":"Food","total":"12.50"}]' },
    ],
    tables: [{ caption: 'Which card comes from where', head: ['On screen', 'Comes from', 'Calculated by'], rows: [['Balance €250.00', '`balance` in `GET /api/me`', 'stored in MySQL'], ['Received this month €20.00', '`GET /api/transactions`', 'the browser (`dashboard.js`)'], ['Spent this month €48.40', '`GET /api/transactions`', 'the browser (`dashboard.js`)'], ['Spending chart', '`GET /api/me/spending`', 'MySQL (`SUM … GROUP BY`)'], ['Converter result', '`GET /api/rates/convert`', 'the API, using an outside rate']] }],
  },
  lab: {
    prerequisites: ['The lab is running and reset (`./nummo/lab/lab.sh reset`).', 'A browser with DevTools (Chrome, Edge, Firefox or Safari with the Develop menu on).'],
    start: { head: ['Who', 'Balance', 'Display currency'], rows: [['Amina (`amina@nummo.com`)', '€250.00', 'EUR']] },
    steps: [
      { actor: 'Amina', do: 'Log in at `http://localhost:8190` and open DevTools → **Network** → filter `api`.' },
      { actor: 'Amina', do: 'Reload the dashboard. Click the `me` request and open its **Response** tab.' },
      { actor: 'You', do: 'Pick one number on the screen and find it in a response.', predict: 'Which request holds “€250.00”, and which request holds “€48.40”?' },
    ],
    expected: [{ head: ['Number on screen', 'Where you find it'], rows: [['€250.00', '`"balance":"250.00"` in `me`'], ['€48.40', 'in no response: the browser adds 12.50 + 35.90 from `transactions`']] },
      {"caption":"Answer key","head":["Number on screen","Where it comes from"],"rows":[["€250.00","`GET /api/me` → `\"balance\":\"250.00\"` (stored in `users.balance`)"],["€20.00 received","calculated in the browser from `GET /api/transactions`: row 2 (Tarik → Amina, completed)"],["€48.40 spent","calculated in the browser: rows 1 (12.50) + 3 (35.90); row 5 (40.00) is pending and excluded"],["Chart","`GET /api/me/spending` → Shopping 35.90, Food 12.50 (summed by MySQL)"],["Converter","`GET /api/rates/convert?amount=100&from=EUR&to=USD` (live rate, changes daily)"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["`GET /api` on the deployed image returns `{\"error\":\"Endpoint not found\"}`; the API’s welcome route only answers at `/` when the backend runs on its own."],["The converter result will differ from the lesson text because the rate is live."]]},
    ],
    explain: 'The balance is stored. “Spent this month” is never stored anywhere: it is worked out in your browser every time the dashboard loads. Lesson 10 shows the exact rules.',
  },
  checks: [
    { predict: true, q: 'Amina reloads the dashboard. How many requests to `/api/...` does the Network panel show?', options: ['1', '3', '4', '9, one per script'], answer: 2, why: '`rates/convert`, `me`, `transactions` and `me/spending`. The scripts and `views/dashboard.html` are files, not API calls.' },
    { q: 'Which part of Nummo runs the SQL query for the spending chart?', options: ['The browser', 'The REST API (its DAO)', 'Chart.js'], answer: 1, why: '`TransactionDao::getSpendingByCategory()` runs `SUM(t.amount) … GROUP BY category` on the server. Chart.js only draws the result.' },
    { q: 'Why does the URL change to `#transactions` without the page reloading?', options: ['The server sends a new page', 'The SPA router swaps the view in `<main id="app">`', 'The browser caches it'], answer: 1, why: '`router.js` listens for `hashchange`, fetches `views/transactions.html` and inserts it. No full page load happens.' },
  ],
  misconception: {
    myth: 'Every number on the dashboard is stored in the database.',
    truth: 'Only the balance is stored. “Received this month” and “Spent this month” are calculated in the browser from the transaction list, so you will not find €48.40 in any response or table.',
  },
  docsNote: 'On the deployed image, `GET /api` (without a path) answers `{"error":"Endpoint not found"}`. The welcome route in `backend/public/index.php` only matches `/`, which you reach when the API runs on its own (`php -S localhost:8080`).',
};
