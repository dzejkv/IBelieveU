// Lesson 12 of "How Nummo Works". Observed in the lab (check-labs.sh, section 12, plus the role and delete checks noted below).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-12'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-12', course: 'nummo', notes: 'notes.md', module: 4,
  objective: 'List what an administrator can do with users, merchants and categories, run one admin operation as both a normal user and an admin, and explain what the menu hides versus what the server enforces.',
  question: 'If Tarik types `#users` into the address bar, can he manage users?',
  explanation: `No, for two separate reasons. The **screen** stops him first: the router sees that \`#users\` is an admin page and sends him back to the dashboard with “This page is only for administrators”. But that is only convenience, because anyone can call the API directly. The real wall is on the **server**: every admin route runs \`RoleMiddleware('admin')\`, which answers \`403 {"error":"You do not have permission to do this"}\`.

Admins have a lot of power in Nummo: they see every user’s payments, can set any balance, change roles and delete accounts. Deleting a user also deletes every payment they took part in, so practise only on **disposable** records.`,
  terms: [],
  diagrams: [{
    title: 'Two walls, only one of them is security',
    steps: [
      { label: 'Menu', sub: '`data-show="admin"` hides **Admin**' },
      { label: 'Router guard', sub: '`access: \'admin\'` → back to Dashboard' },
      { label: 'AuthMiddleware', sub: 'valid token? else 401' },
      { label: 'RoleMiddleware(\'admin\')', sub: 'role in the token ≠ admin → **403**', kind: 'stop' },
      { label: 'Admin route', kind: 'ok' },
    ],
    note: 'The first two run in the browser and can be skipped. The last two run on the server and cannot.',
  }],
  walkthrough: [
    { actor: 'Admin', screen: 'Log in', action: 'In a private window, log in as `admin@nummo.com` / `Admin123!`.', expected: 'The menu has an **Admin** dropdown (Users, Categories). The dashboard shows €0.00: the admin account has no money.' },
    { actor: 'Admin', screen: 'Admin → Users', action: 'Open **Users**.', expected: 'All three accounts with role, balance and currency, an edit button on each, and a delete button on every row except the admin’s own.' },
    { actor: 'Admin', screen: 'Transactions', action: 'Open **Transactions**.', expected: 'Every payment in the system (all 5 seed rows), including Tarik’s bus ticket and Amina’s groceries.' },
    { actor: 'Admin', screen: 'Admin → Categories', action: 'Add a category `Lab Disposable`, then delete it.', expected: 'It appears as id 7, then disappears. Trying to add it twice shows “A category with this name already exists”.' },
    { actor: 'Admin', screen: 'Merchants', action: 'Open **Merchants**.', expected: 'A **New merchant** button and edit/delete buttons that Amina and Tarik never see.' },
    { actor: 'Tarik', screen: 'address bar', action: 'As Tarik, type `#users` after the address.', expected: 'A red “This page is only for administrators” and you are back on the dashboard.' },
  ],
  appLink: { label: 'Open the app (log in as admin)', hash: '/#login' },
  behind: {
    requests: [
      { method: 'GET', route: '/api/users', note: 'Admin → `200`, the user list. Tarik → `403 {"error":"You do not have permission to do this"}`.' },
      { method: 'POST', route: '/api/categories', note: '`{"name":"Lab Disposable"}`. Admin → `201`; again → `409`; Tarik → `403`.' },
      { method: 'PUT', route: '/api/users/3', note: 'Admin only. Can change `name`, `email`, `password`, `role`, `currency` and `balance`.' },
      { method: 'DELETE', route: '/api/users/1', note: 'The admin deleting itself → `409 {"error":"You cannot delete your own account"}`.' },
    ],
    code: [
      { file: 'frontend/index.html', what: 'menu items carry `data-show="user"`, `"admin"` or `"guest"`; `updateNavbar()` hides the ones that do not match.' },
      { file: 'frontend/js/router.js', what: '`users` and `categories` have `access: \'admin\'`; a non-admin is redirected with a toast.' },
      { file: 'backend/middleware/Guards.php', what: '`adminOnly()` = `[new AuthMiddleware(), new RoleMiddleware(\'admin\')]`, added to every write route for users, merchants and categories.' },
      { file: 'backend/middleware/RoleMiddleware.php', what: 'compares `Flight::get(\'user\')[\'role\']`, which comes **from the token**, with the allowed roles.' },
      { file: 'backend/services/BaseService.php', what: '`assertCanAccess()` lets admins through every ownership check, which is why they see all transactions, contacts and requests.' },
    ],
    db: [
      { op: 'INSERT / DELETE', table: 'categories', what: 'the disposable `Lab Disposable` row.' },
      { op: 'DELETE', table: 'users', what: '**careful**: foreign keys with `ON DELETE CASCADE` also remove that user’s transactions, contacts and requests.' },
    ],
    excerpts: [
      { label: 'Same request, two roles (tokens redacted)', text: 'Tarik  GET /api/users → 403 {"error":"You do not have permission to do this"}\nAdmin  GET /api/users → 200 [{"id":1,"email":"admin@nummo.com","role":"admin",…},{"id":2,…},{"id":3,…}]' },
      { label: 'Observed: a role change waits for the next login', text: 'Admin  PUT /api/users/3 {"role":"admin"}   → 200, role admin\nTarik (old token)  GET /api/users          → 403\nTarik (logs in again)  GET /api/users      → 200' },
    ],
    tables: [{ caption: 'Predict, then verify (from the baseline)', head: ['Action', 'Tarik (user)', 'Admin'], rows: [['List users', '403', '200'], ['Read any transaction', 'only his own (403 for #3)', '200'], ['Create / delete a category', '403', '201 / 200'], ['Create a merchant', '403', '201'], ['Set someone’s balance', 'not possible (`/api/me` ignores it)', '`PUT /api/users/{id}`'], ['Delete own account', 'no route', '409']] }],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Tarik at `http://127.0.0.1:8190`; admin in a private window (`admin@nummo.com` / `Admin123!`).', 'Swagger at `http://localhost:8190/docs/`, with two tokens ready (redact them).'],
    start: { head: ['Account', 'Role', 'Balance'], rows: [['admin@nummo.com', 'admin', '€0.00'], ['amina@nummo.com', 'user', '€250.00'], ['tarik@nummo.com', 'user', '€120.00']] },
    steps: [
      { actor: 'You', do: 'Fill in the prediction table: for each action, 200/201, 403 or 409 for Tarik and for the admin.', predict: 'All twelve cells.' },
      { actor: 'Tarik', do: 'In Swagger with Tarik’s token: `GET /api/users`, `POST /api/categories {"name":"Lab Disposable"}`.' },
      { actor: 'Admin', do: 'With the admin token: the same two calls, the same `POST` again, then `DELETE /api/categories/7` and `DELETE /api/users/1`.' },
      { actor: 'You', do: 'Never delete Amina or Tarik: it would wipe their shared payments. Reset the lab when you are done.' },
    ],
    expected: [{ head: ['Call', 'Tarik', 'Admin'], rows: [['`GET /api/users`', '403', '200 (3 users)'], ['`POST /api/categories` (first)', '403', '201 (id 7)'], ['`POST /api/categories` (again)', '403', '409 “A category with this name already exists”'], ['`DELETE /api/categories/7`', '403', '200 “Category deleted”'], ['`DELETE /api/users/1` (self)', '403', '409 “You cannot delete your own account”']] },
      {"caption":"Answer key","head":["Call","Tarik","Admin"],"rows":[["`GET /api/users`","403","200 (3 users)"],["`POST /api/categories` “Lab Disposable”","403","201 (id 7)"],["same again","403","409"],["`DELETE /api/categories/7`","403","200"],["`DELETE /api/users/1`","403","409"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["If you delete Amina or Tarik by mistake, run `./nummo/lab/lab.sh reset`."],["Deleting a category that payments use sets their `category_id` to NULL (`ON DELETE SET NULL`); they show “Uncategorized” in charts."]]},
    ],
    explain: 'Tarik’s answers are all 403 before the service even runs: `RoleMiddleware` stops him. The admin’s 409s come from rules inside the services.',
    links: [{ label: 'Open Swagger', hash: '/docs/' }, { label: 'Tarik: try #users', hash: '/#users', as: 'tarik' }],
  },
  checks: [
    { predict: true, q: 'Tarik sends `POST /api/categories` with his valid token. What comes back?', options: ['201, any logged-in user can add categories', '401', '403 “You do not have permission to do this”'], answer: 2, why: 'The token is valid (no 401), but `adminOnly()` includes `RoleMiddleware(\'admin\')`, which rejects role `user` with 403.' },
    { q: 'An admin promotes Tarik to admin. Tarik keeps using the app without logging out. Can he open `/api/users` now?', options: ['Yes, immediately', 'No: his token still says role user until he logs in again', 'Only after 1 hour'], answer: 1, why: 'The role is copied into the JWT at login, and `RoleMiddleware` reads it from the token. Observed: 403 with the old token, 200 after a new login.' },
    { q: 'Why does this lesson only write to a disposable category, never to Amina or Tarik?', options: ['Admins cannot edit them', 'Deleting a user cascades and removes every payment they were part of', 'It is slower'], answer: 1, why: 'The foreign keys use `ON DELETE CASCADE`. Deleting Tarik in the lab removed four of the five seed payments, including Amina’s side, with no balance correction.' },
  ],
  misconception: {
    myth: 'Hiding the Admin menu is what keeps normal users out of admin features.',
    truth: 'The hidden menu and the router redirect are just for comfort; Swagger or curl skips both. The protection is `RoleMiddleware` on the server, which answered 403 to every admin call Tarik made.',
  },
  docsNote: `Observed beyond the docs:
1. A role change takes effect only after that user logs in again, because the role is read from the JWT, not the database.
2. Deleting a user removes their transactions, contacts and requests through \`ON DELETE CASCADE\`. The other party’s balance is not corrected, so history and balances stop matching. A real ledger never deletes records; it adds a correcting entry instead.`,
};
