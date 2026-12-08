// Lesson 02 of "How Nummo Works". Observed in the lab (check-labs.sh, section 02).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-02'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-02', course: 'nummo', notes: 'notes.md', module: 1,
  objective: 'Register an account, show which checks it passed, and explain why it starts with €0.00 and where the demo balances of Amina and Tarik come from.',
  question: 'If you sign up today, how much money do you have, and who decided that?',
  explanation: `Registering creates one row in \`users\`. The server decides two things for you, whatever the form sends: your **role** is \`user\` and your **balance** is **0.00**.

That is not a bug. Nummo is a simulated wallet: there is no “top up” button and no bank connection, so money cannot enter it from outside. The demo balances come from two places only: the seed file \`sql/nummo_db.sql\`, which writes Amina’s 250.00 and Tarik’s 120.00 straight into the table, and an administrator, who can set a balance by hand.`,
  terms: [
    { term: 'Password hash', def: 'A one-way scramble of the password (bcrypt). The server stores `$2y$10$…`, never the password itself, and checks a login by hashing again and comparing.' },
  ],
  diagrams: [{
    title: 'Registration',
    steps: [
      { label: 'Register form', sub: 'browser checks: name 2–100, email, password 6–72' },
      { label: '`POST /api/auth/register`', sub: 'public, no token' },
      { label: 'AuthService', sub: 'drops `role` and `balance`' },
      { label: 'UserService', sub: 'checks again, bcrypt, email free?' },
      { label: 'INSERT users', sub: 'role user · balance 0.00', kind: 'db' },
      { label: '201 + token', sub: 'logged in at once', kind: 'ok' },
    ],
  }],
  walkthrough: [
    { actor: 'New learner', screen: 'Register', action: 'Log out, click **Register**. Fill **Full name** `Lejla Lab`, **Email** `Lejla@Nummo.test`, **Display currency** EUR, **Password** `Lab123!`, then click **Register**.', expected: 'You land on the Dashboard as Lejla: Balance **€0.00**, nothing received or spent, “No completed payments yet.”, “No transactions yet”.' },
    { actor: 'New learner', screen: 'Register', action: 'Try again with the password `123`.', expected: 'The form refuses before anything is sent: the browser checks `minlength="6"` first.' },
    { actor: 'Lejla', screen: 'Profile', action: 'Open the profile.', expected: 'Role **user**, “Balance: €0.00”, email shown in lowercase: `lejla@nummo.test`.' },
    { actor: 'Lejla', screen: 'Transactions', action: 'Click **New payment**.', expected: 'The **Contact** list says “Add a contact first”: a new account has no contacts, so the screen has nobody to pay.' },
  ],
  appLink: { label: 'Open Register', hash: '/#register' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/auth/register', note: 'Public. Answer `201` with `{ token, user }`; the app saves both and goes to the dashboard.' },
      { method: 'GET', route: '/api/me', note: 'What the profile shows. Same shape as Amina’s, with `"balance":"0.00"`.' },
    ],
    code: [
      { file: 'frontend/js/validation.js', what: '`Validation.check(form)` reads the HTML rules (`required`, `minlength`, `maxlength`, `type="email"`) before sending.' },
      { file: 'backend/services/AuthService.php', what: '`register()` runs `unset($data[\'role\'], $data[\'balance\'])`: whatever the request says, they are thrown away.' },
      { file: 'backend/services/UserService.php', what: '`create()`: name 2–100, valid email (lowercased), password 6–72, `password_hash(…, PASSWORD_BCRYPT)`, role default `user`, balance default `0`, and `409` if the email exists.' },
      { file: 'backend/dao/UserDao.php', what: 'stores the row; later reads return only public columns, never the hash.' },
    ],
    db: [
      { op: 'SELECT', table: 'users', what: 'is the email already taken?' },
      { op: 'INSERT', table: 'users', what: 'Lejla, role `user`, balance `0.00`, a 60-character bcrypt hash.' },
    ],
    excerpts: [
      { label: 'Request · tries to become a rich admin', text: 'POST /api/auth/register\n{"name":"Lejla Lab","email":"Lejla@Nummo.test","password":"<redacted>","role":"admin","balance":1000}' },
      { label: 'Response · 201 Created (token redacted)', text: '{"token":"<redacted>","user":{"id":4,"name":"Lejla Lab","email":"lejla@nummo.test",\n "role":"user","balance":"0.00","currency":"EUR","created_at":"2026-11-12 19:36:21"}}' },
      { label: 'Other answers you can trigger', text: '409 {"error":"Email is already in use"}                 (email of Amina)\n400 {"error":"name must be between 2 and 100 characters"} (name "X", sent via Swagger)' },
    ],
    tables: [{ caption: 'New account vs. seeded account (`./nummo/lab/lab.sh sql "SELECT id,email,role,balance,LEFT(password,7) FROM users"`)', head: ['', 'Lejla (new)', 'Amina (seed)'], rows: [['role', 'user', 'user'], ['balance', '0.00', '250.00'], ['currency', 'EUR', 'EUR'], ['hash starts with', '`$2y$10$`', '`$2y$12$`'], ['where the balance came from', 'the default 0', 'typed into `sql/nummo_db.sql`']] }],
  },
  lab: {
    prerequisites: ['Lab reset (`./nummo/lab/lab.sh reset`).', 'Log out of Amina first, or use a private window.'],
    start: { head: ['Account', 'Balance'], rows: [['Amina', '€250.00'], ['Tarik', '€120.00'], ['Lejla', 'does not exist yet']] },
    steps: [
      { actor: 'New learner', do: 'Register Lejla Lab (`Lejla@Nummo.test`, `Lab123!`).' },
      { actor: 'You', do: 'Compare her with Amina: `./nummo/lab/lab.sh sql "SELECT id,email,role,balance,LEFT(password,7) AS hash FROM users"`.' },
      { actor: 'Lejla', do: 'Try to send €1 to Amina. In the app there is nobody to choose, so use Swagger (`http://localhost:8190/docs/` → **Authorize** with Lejla’s token → `POST /api/transactions` with `{"receiver_id": 2, "amount": 1}`).', predict: 'What status code and message come back, and does Amina’s balance change?' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Lejla’s role and balance', '`user`, `0.00`'], ['Email stored as', '`lejla@nummo.test` (lowercased)'], ['Sending €1', '`400 {"error":"Insufficient balance"}`'], ['Amina afterwards', 'still €250.00, no new row']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["Lejla’s row","`user`, `0.00`, `lejla@nummo.test`, hash starts `$2y$10$`"],["Amina’s row","`user`, `250.00`, hash starts `$2y$12$`"],["Lejla sends €1","`400 {\"error\":\"Insufficient balance\"}`; Amina still €250.00; still 5 transactions"],["Duplicate email","`409 {\"error\":\"Email is already in use\"}`"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["The seed hashes use bcrypt cost 12; the app creates cost-10 hashes. Both work."],["Sending the name `X` through Swagger answers `name must be between 2 and 100 characters`. Validation runs name → email → password, so a bad name is reported first."]]},
    ],
    explain: 'There are two separate walls: the **screen** has no contact to offer her, and the **server** refuses because 0.00 < 1.00. Only the server wall is security; the screen wall is just convenience.',
    links: [{ label: 'Open Register', hash: '/#register' }, { label: 'Open Swagger', hash: '/docs/' }],
  },
  checks: [
    { predict: true, q: 'A new account sends `"balance": 1000` in the registration request. What balance does it get?', options: ['1000.00', '0.00', 'The request fails with 400'], answer: 1, why: '`AuthService::register()` removes `role` and `balance` before creating the user, so the default 0 is used. The request still succeeds.' },
    { q: 'Where did Amina’s €250.00 come from?', options: ['A deposit she made', 'The seed SQL file wrote it directly', 'The sum of her seeded payments'], answer: 1, why: '`INSERT INTO users … balance 250.00` in `sql/nummo_db.sql`. Her seeded payments do not add up to it; the balance was simply typed in.' },
    { q: 'Why does the server check the password length again if the browser already did?', options: ['It does not; the browser check is enough', 'Anyone can skip the browser and call the API directly', 'To make it slower for attackers'], answer: 1, why: 'Swagger, curl or DevTools can send any body. Browser checks are for comfort; the API’s checks are the real rules.' },
  ],
  misconception: {
    myth: 'A €0.00 account must be broken or still being set up.',
    truth: 'It is complete. Nummo has no way for money to come in from outside: balances only move between accounts. A fresh account is empty until someone pays it (or an admin edits it, which a real bank would never allow).',
  },
  docsNote: 'The seed hashes use bcrypt cost 12 (`$2y$12$`), while accounts created by the app use PHP’s default cost 10 (`$2y$10$`). Both log in fine; the cost is stored inside the hash.',
};
