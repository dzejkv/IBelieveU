// How Nummo Works study deck: flashcards, drills and extra practice questions for study/?course=nummo
// (format in assets/study.js). `week` is the lesson number. Drill answers are computed from the rules the
// lessons state and from the lab baseline (Amina id 2 €250.00, Tarik id 3 €120.00, seed transactions 1–5).
import { pick, int, shuffle } from '../../assets/study-engine.js';

const card = (week, slug, front, back, core) => ({ id: `nm-${String(week).padStart(2, '0')}-${slug}`, week, front, back, ...(core ? { core: true } : {}) });
const q = (week, text, options, answer, why) => ({ week, q: text, options, answer, why });

// --- money helpers: work in cents so 0.1 + 0.2 never shows up ---
const cents = eur => Math.round(eur * 100);
const eur = c => (c / 100).toFixed(2);
const money = c => [eur(c), `€${eur(c)}`, String(c / 100)];
const AMOUNTS = [5, 8, 12.5, 15, 20, 35.9, 40, 1.8, 7.25, 60];
const NAMES = { 2: 'Amina', 3: 'Tarik' };
const MERCHANTS = [{ id: 1, name: 'Bingo Market', cat: 'Shopping' }, { id: 2, name: 'GRAS Sarajevo', cat: 'Transport' }, { id: 3, name: 'Cinema City', cat: 'Entertainment' }];

// The seed transactions 1–5 (lessons 1, 9, 10). to = user id, or null for a merchant payment.
const SEED = [
  { id: 1, from: 2, to: 3, amount: 1250, cat: 'Food', status: 'completed', label: 'Amina → Tarik €12.50 Lunch (Food)' },
  { id: 2, from: 3, to: 2, amount: 2000, cat: 'Entertainment', status: 'completed', label: 'Tarik → Amina €20.00 concert ticket (Entertainment)' },
  { id: 3, from: 2, to: null, amount: 3590, cat: 'Shopping', status: 'completed', label: 'Amina → Bingo Market €35.90 (Shopping)' },
  { id: 4, from: 3, to: null, amount: 180, cat: 'Transport', status: 'completed', label: 'Tarik bus ticket €1.80 (Transport)' },
  { id: 5, from: 2, to: 3, amount: 4000, cat: 'Bills', status: 'pending', label: 'Amina → Tarik €40.00 Internet bill share (Bills), pending' },
];
const ROW6 = { id: 6, from: 2, to: 3, amount: 1250, cat: 'Food', status: 'completed', label: 'Amina → Tarik €12.50 Lab lunch (Food)' };

const cards = [
  // 01 Opening Nummo
  card(1, 'three-parts', 'What are the **three parts** of Nummo?', 'The **single-page app** in the browser (draws screens), the **REST API** on the server (answers with JSON), and **MySQL** (stores the data).', true),
  card(1, 'browser-db', 'Does the browser ever read MySQL directly?', 'No. The browser asks the API, the API asks MySQL, and the answer comes back as JSON. You can watch every question in DevTools → **Network**.', true),
  card(1, 'balance-source', 'Where does “Balance €250.00” on the dashboard come from?', '`"balance":"250.00"` in the response to `GET /api/me`. It is **stored** in `users.balance`.', true),
  card(1, 'spent-source', 'Where does “Spent this month €48.40” come from?', 'From **no** response. The browser (`dashboard.js`) adds up this month’s completed rows Amina sent in `GET /api/transactions`: 12.50 + 35.90. The pending €40 does not count.', true),
  card(1, 'chart-source', 'Who adds up the **Spending by category** chart?', 'MySQL, on the server: `GET /api/me/spending` runs `SUM(amount) … GROUP BY category`. Chart.js only draws the result.'),
  card(1, 'four-calls', 'How many API calls does the dashboard make on load, and which?', 'Four: `rates/convert?amount=100&from=EUR&to=USD`, `me`, `transactions`, `me/spending`. Scripts and `views/dashboard.html` are files, not API calls.', true),
  card(1, 'spa', 'What is a **single-page app (SPA)**?', 'One HTML page that swaps screens with JavaScript instead of loading new pages. Nummo’s `router.js` reads the part after `#` and loads `views/<page>.html` into `<main id="app">`.'),
  card(1, 'hash-change', 'Why does the URL change to `#transactions` without a page reload?', '`router.js` listens for `hashchange`, fetches `views/transactions.html` and inserts it. No full page load happens.'),
  card(1, 'rest-api', 'What is a **REST API** in Nummo?', 'URLs under `/api` called with HTTP methods: GET reads, POST creates, PUT changes, DELETE removes. Every answer is JSON.'),
  card(1, 'api-js', 'Which frontend file is the only one that calls `fetch()`?', '`js/api.js`. Pages go through services (e.g. `ProfileService.get()` → `Api.get(\'/me\')`).'),
  card(1, 'converter-public', 'Does the converter card need a login?', 'No. `GET /api/rates/convert` is public, and it is the one call that leaves Nummo: the API asks an outside exchange-rate service.'),
  card(1, 'no-hash-leak', 'Which columns does `UserDao` return for a user?', 'Only public ones: `id, name, email, role, balance, currency, created_at`. The password hash never leaves the server.'),
  card(1, 'api-root', 'What does `GET /api` answer on the deployed image?', '`404 {"error":"Endpoint not found"}`. The welcome route only matches `/` when the API runs on its own.'),
  card(1, 'promise-all', 'How does the dashboard load its data?', '`dashboard.js` `init()` asks for profile, transactions and spending at the same time with `Promise.all`, then `showStats()` fills the cards.'),
  card(1, 'router-guard', 'What happens if you open a page marked `access: \'user\'` while logged out?', 'The router sends you to `#login` first.'),

  // 02 Account balance
  card(2, 'new-balance', 'How much money does a brand-new Nummo account have?', '**€0.00**, with role `user`. The server decides both, whatever the form sends.', true),
  card(2, 'strip-fields', 'A registration request sends `"role":"admin","balance":1000`. What happens?', '`AuthService::register()` runs `unset($data[\'role\'], $data[\'balance\'])`, so the account still gets role `user` and balance 0.00. The request succeeds (201).', true),
  card(2, 'seed-balance', 'Where did Amina’s €250.00 and Tarik’s €120.00 come from?', 'The seed file `sql/nummo_db.sql` typed them straight into `users`. Their seed payments do not add up to them.', true),
  card(2, 'no-topup', 'How can money enter Nummo from outside?', 'It cannot. There is no top-up and no bank connection: balances only move between accounts. Only the seed or an admin can set a balance directly.', true),
  card(2, 'two-walls', 'Why does the server re-check rules the browser already checked?', 'Anyone can skip the browser and call the API directly (Swagger, curl, DevTools). Browser checks are comfort; the API’s checks are the real rules.', true),
  card(2, 'register-rules', 'What does `UserService::create()` check?', 'Name 2–100 characters, a valid email (stored lowercased), password 6–72 characters, and that the email is not already used (409).'),
  card(2, 'dup-email', 'What does registering with an email that exists answer?', '`409 {"error":"Email is already in use"}`. Emails are lowercased first, so `Amina@Nummo.com` clashes too.'),
  card(2, 'validation-order', 'A registration has a bad name **and** a bad password. Which error comes back?', 'The name error: validation runs name → email → password and reports the first problem (`name must be between 2 and 100 characters`).'),
  card(2, 'password-hash', 'What is a **password hash**?', 'A one-way scramble of the password (bcrypt). The server stores `$2y$10$…`, never the password, and checks a login by hashing again and comparing.'),
  card(2, 'hash-cost', 'Why do seed hashes start `$2y$12$` but new ones `$2y$10$`?', 'The seed used bcrypt cost 12; the app uses PHP’s default cost 10. Both log in fine, because the cost is stored inside the hash.'),
  card(2, 'minlength', 'You type the password `123` on the Register form. What happens?', 'The browser refuses before sending anything: `minlength="6"` (read by `Validation.check(form)`).'),
  card(2, 'zero-send', 'Lejla (€0.00) sends €1 through the API. What happens?', '`400 {"error":"Insufficient balance"}`. Nothing is stored and no balance changes.'),
  card(2, 'register-201', 'What does a successful `POST /api/auth/register` answer?', '`201` with `{ token, user }`. The app saves both and opens the dashboard.'),
  card(2, 'no-contacts', 'Why does a new account’s **New payment** form say “Add a contact first”?', 'The form only lists your accepted contacts, and a new account has none. That is a screen limit, not a server rule.'),
  card(2, 'admin-balance', 'Who besides the seed can set a balance by hand?', 'An administrator, via `PUT /api/users/{id}`. A real bank would never allow that.'),

  // 03 Who are you
  card(3, 'jwt', 'What is a **JWT** and how does Nummo sign it?', 'A JSON Web Token: header.payload.signature in base64. Nummo signs it with HS256 and a server secret; it carries `id, name, email, role` and expires after 24 hours.', true),
  card(3, 'authn-authz', '**Authentication** vs **authorization**?', 'Authentication: who are you? (token valid → else **401**). Authorization: may *you* touch *this* record? (else **403**).', true),
  card(3, 'where-token', 'Where does the browser keep the token, and how is it sent?', 'In `localStorage` (`nummo_token`), sent on every request as `Authorization: Bearer <token>`.', true),
  card(3, 'no-session', 'Nummo has no server session. How does it know the next request is Amina?', 'The JWT in the `Authorization` header. `AuthMiddleware` decodes it and puts the user in `Flight::get(\'user\')`.', true),
  card(3, 'tamper', 'Someone changes `"role":"user"` to `"admin"` inside a token. Result?', '**401** “Invalid token, please log in again”: the signature no longer matches, so `JWT::decode()` throws.', true),
  card(3, 'same-login-msg', 'Why does login answer the same 401 for a wrong password and an unknown email?', 'So nobody can find out which emails have accounts.'),
  card(3, 'tarik-3', 'Tarik asks for `GET /api/transactions/3` (Amina → Bingo Market). Answer?', '`403 {"error":"You do not have access to this transaction"}`: logged in, but neither sender nor receiver.'),
  card(3, 'tarik-999', 'Tarik asks for `GET /api/transactions/999`. Answer?', '`404 Transaction not found`. The existence check runs **before** the access check, so a missing id leaks nothing.'),
  card(3, 'no-token', 'What does a request with no token answer?', '`401 {"error":"You need to log in first"}`, from `AuthMiddleware`.'),
  card(3, 'expired', 'What happens when a token has expired?', '401 “Your session has expired…”. `api.js` then logs out and goes to `#login`.'),
  card(3, 'owner', 'When does `assertCanAccess()` let a normal user see a transaction?', 'When they are the `sender_id` or the `receiver_id`. Admins always pass.'),
  card(3, 'signed-not-encrypted', 'Is a JWT secret?', 'No: it is signed, not encrypted. Anyone who copies it can read it **and use it** until it expires, so never show it in screenshots.'),
  card(3, 'logged-in-allowed', 'Does a valid token mean you may see a record?', 'No. It only proves who you are. Each record is checked separately in the service (Tarik is logged in yet gets 403 for #3).'),
  card(3, 'local-storage-risk', 'What is the trade-off of keeping the JWT in `localStorage`?', 'Any script on the page can read it. It also means two logins in one browser need two addresses (`localhost` vs `127.0.0.1`).'),
  card(3, 'tarik-list', 'Which transaction ids does Tarik see at the baseline?', '5, 4, 2, 1: every row where he is sender or receiver. Not #3 (Amina → Bingo Market).'),
  card(3, 'auth-logs', 'Are 401 and 403 answers logged?', 'Yes, both go to `error.log` with user and role (lesson 13), as well as a status line in `info.log`.'),

  // 04 Finding someone
  card(4, 'contact-row', 'What does adding a contact create?', 'One row in `contacts`: `user_id` (you), `friend_user_id`, `status`. It is **one-directional**: the other person gets nothing and is not told.', true),
  card(4, 'statuses', 'Which contact statuses exist, and which can a screen create?', 'The schema has `pending`, `accepted`, `blocked`. Screens create `accepted` (Add) and toggle `blocked`/`accepted`. No screen makes `pending`.', true),
  card(4, 'api-ignores', 'Does the payment API check contacts?', 'No. `validateNew()` only checks that the receiver exists and is not you. Contacts only decide what the forms **offer**.', true),
  card(4, 'block-effect', 'Amina blocks Tarik. What changes?', 'Only Amina’s own row (status `blocked`), so her New payment and Request forms stop offering him. He can still pay her, and an API call can still pay him.', true),
  card(4, 'form-filter', 'Which code makes “blocked” matter at all?', '`transactions.js` `openNew()` keeps `contacts.filter(c => c.status === \'accepted\')`. That is the only place.', true),
  card(4, 'add-errors', 'What does `POST /api/contacts` answer for a duplicate and for an unknown email?', 'Duplicate: `409` “This contact already exists”. Unknown email: `404` “No Nummo user has this email”.'),
  card(4, 'add-self', 'Can you add yourself as a contact?', 'No: `ContactService::create()` refuses yourself.'),
  card(4, 'get-contacts', 'Whose rows does `GET /api/contacts` return?', 'Only yours (`user_id` = you), joined with the friend’s name and email.'),
  card(4, 'lejla-adds-tarik', 'Lejla adds Tarik. What does Tarik’s Contacts page show?', 'No change: the row has `user_id = 4` (Lejla), and he only sees his own rows.'),
  card(4, 'block-request', 'What request does the **Block** button send?', '`PUT /api/contacts/{id}` with `{"status":"blocked"}`; Unblock sends `{"status":"accepted"}`.'),
  card(4, 'blocked-api-pay', 'Amina pays blocked Tarik €1 through Swagger. Result?', '`201`, completed: Amina €249.00, Tarik €121.00. The server never read `contacts`.'),
  card(4, 'default-mismatch', 'What is odd about the `contacts.status` default?', 'The schema default is `pending`, but `ContactService::create()` uses `accepted` unless told otherwise, so pending never happens in practice.'),
  card(4, 'address-book', 'In one line, what are contacts in Nummo?', 'A personal address book: they decide what your forms suggest, not who the server lets you pay.'),
  card(4, 'screen-not-security', 'Is hiding a blocked contact in the form a security rule?', 'No. It is a screen convenience; anyone can call the API directly.'),
  card(4, 'contact-body', 'What body does adding a contact send?', 'Only the email: `{"email":"tarik@nummo.com"}`. The server looks the user up.'),

  // 05 Sending money
  card(5, 'three-changes', 'Amina sends Tarik €12.50. What changes in the database?', 'Three things: Amina’s balance −12.50, Tarik’s +12.50, and **one** new row in `transactions`.', true),
  card(5, 'db-transaction', 'What is a **database transaction**?', 'A group of SQL statements MySQL commits together or rolls back together. Not the same as a payment, even though the table is called `transactions`.', true),
  card(5, 'rollback', 'The `INSERT` fails after both balance `UPDATE`s ran. Amina’s balance?', 'Unchanged (€250.00): `create()` catches the error and calls `rollBack()`, undoing both updates.', true),
  card(5, 'one-row', 'Does Nummo store a debit row for the sender and a credit row for the receiver?', 'No. One payment = **one** row; both people read it, and the sign depends on who looks.', true),
  card(5, 'sender-from-token', 'Amina adds `"sender_id": 3` to her payment request. What happens?', 'It is ignored: for normal users `create()` sets `sender_id` from the logged-in user (the JWT decides who pays).', true),
  card(5, 'ledger', 'What is a **ledger** in Nummo?', 'The `transactions` table: one row per payment, never edited once completed. Balances live separately in `users.balance`.'),
  card(5, 'post-201', 'What does a successful `POST /api/transactions` answer?', '`201 Created` with the stored row (ids, amount, status, names).'),
  card(5, 'after-1250', 'Balances after Amina → Tarik €12.50 from the baseline?', 'Amina €237.50, Tarik €132.50. `transactions` has 6 rows; the new one is id 6.'),
  card(5, 'browser-moves', 'Does the browser subtract the money from the balance it shows?', 'No. It sends one request; the server checks and updates, and the dashboard shows the new balance by asking `GET /api/me` again.'),
  card(5, 'instant', 'The README says balances “update instantly”. Is that true?', 'In the database, yes (one commit). Other people’s screens do not update by themselves: Nummo has no live push, so Tarik must reload.'),
  card(5, 'two-1250', 'After lesson 5 there are two Amina → Tarik €12.50 payments. Which ids?', 'id 1 (the seed’s “Lunch”) and id 6 (the lab’s “Lab lunch”). Same amount, two payments.'),
  card(5, 'path', 'Trace one payment from click to commit.', 'New payment form → `POST /api/transactions` → `AuthMiddleware` → `TransactionService` → `UPDATE` ×2 + `INSERT` ×1 → `COMMIT`.'),
  card(5, 'dash-after', 'After the €12.50 payment, what do the dashboards show?', 'Amina Spent this month €60.90 (48.40 + 12.50); Tarik Received this month €25.00 (12.50 + 12.50).'),
  card(5, 'currency-col', 'Which currency is stored on every payment?', 'EUR (`TransactionService::CURRENCY`), whatever the display currency is.'),
  card(5, 'balance-check', 'When is the balance checked for a completed payment?', 'Inside the same database transaction, in `moveMoney()`, before money moves. Too little → `400 Insufficient balance` and a rollback.'),

  // 06 Failed and pending
  card(6, 'rejected', 'Amina tries to send €1000 she does not have. Is anything stored?', 'No. `400 {"error":"Insufficient balance"}`, rollback, no row. There is no “failed payment” to look at afterwards.', true),
  card(6, 'pending', 'What is a **pending** payment?', 'A stored row with `status = pending`. No money moves, and the balance is **not** checked when it is saved.', true),
  card(6, 'settlement', 'What is **settlement** in Nummo?', 'The moment money really moves: instantly, in one database transaction, when a payment becomes `completed`.', true),
  card(6, 'send-now', 'What does **Send now** on a pending payment do?', '`PUT /api/transactions/{id}` `{"status":"completed"}`: re-checks the balance, then moves the money and sets the status in one commit.', true),
  card(6, 'send-now-low', 'Send now, but the balance is too low. Result?', '`400 Insufficient balance`, and the payment simply **stays pending**.', true),
  card(6, 'failed-status', 'How does a payment get status `failed`?', 'Only through `PUT /api/transactions/{id} {"status":"failed"}`. No screen produces it, so the Failed filter is normally empty.'),
  card(6, 'delete-rules', 'Which payments can be deleted?', 'Pending or failed → `200 Transaction deleted`. Completed → `409 Completed transactions cannot be deleted`.'),
  card(6, 'edit-completed', 'What happens if you try to change a completed or failed payment?', '`409 {"error":"Only pending transactions can be changed"}`.'),
  card(6, 'no-reserve', 'Do pending payments reserve money?', 'No. Two pending payments can together exceed the balance; only the completions that still fit succeed.'),
  card(6, 'amount-rule', 'Which amounts does the API refuse?', 'Anything that is not a positive number with at most 2 decimals, e.g. `12.555` or `-5` → 400.'),
  card(6, 'other-complete', 'Tarik clicks Send now on Amina’s pending payment through the API. Result?', '`403 You do not have access to this transaction`.'),
  card(6, 'trace', 'Where is the only stored trace of a rejected payment?', 'A status line in `info.log`, e.g. `POST /api/transactions 400 user=2`. The database has none.'),
  card(6, 'send-40', 'Amina completes the seed’s pending €40 bill. Balances?', 'Amina €210.00, Tarik €160.00. Row 5 becomes completed; no new row.'),
  card(6, 'pending-1000', 'Amina (€250) saves a **pending** €1000 payment. Answer?', '`201`, stored as pending (id 6). `record()` only calls `moveMoney()` for completed payments.'),
  card(6, 'lifecycle', 'Draw the life of a stored payment.', '`pending → completed` (re-checks balance) or `pending → failed` (API only). Completed and failed are final.'),

  // 07 Requesting money
  card(7, 'request-row', 'Amina asks Tarik for €8. Is she €8 richer?', 'No. A request is one row in `payment_requests`, status `pending`. No balance changes and no transaction exists yet.', true),
  card(7, 'pay-direction', 'Tarik pays Amina’s request. Who is sender and receiver?', 'Sender = the **payer** (Tarik, 3), receiver = the **requester** (Amina, 2). Money flows from the person paying.', true),
  card(7, 'pay-commit', 'What does paying a request do in one database transaction?', 'Creates a normal completed transaction (payer → requester) **and** marks the request `paid`.', true),
  card(7, 'who-status', 'Who may pay or decline a request?', 'Only the payer. The requester trying → `403 You do not have access to this payment request`.', true),
  card(7, 'pay-broke', 'Tarik has too little money and clicks Pay. Result?', '`400 Insufficient balance`; the whole transaction rolls back, so the request **stays pending**.', true),
  card(7, 'decline', 'Tarik declines a request. What changes?', 'Only the request: status `declined`. No transaction, no balance change.'),
  card(7, 'final', 'What happens on any change to a paid or declined request?', '`409`, e.g. “This request is already paid” or “…already declined”.'),
  card(7, 'edit', 'Who may change a request’s amount or note?', 'Only the requester, and only through the API (no edit button). The payer trying → 403.'),
  card(7, 'delete', 'Who may delete a request, and when?', 'The requester, in **any** status, even after it is paid. The transaction stays, and its note then points to a missing request.'),
  card(7, 'link', 'How is a paid request linked to its transaction?', 'Only by the note text, “Payment request #3: Coffee”. There is no foreign key column.'),
  card(7, 'category-null', 'Which category does a request payment get?', 'None (`category_id` NULL), so it shows as “Uncategorized” in the payer’s chart.'),
  card(7, 'requester-caller', 'Who is the requester on `POST /api/payment-requests`?', 'Always the caller (from the token). The body names only `payer_id`, `amount`, `note`.'),
  card(7, 'seed-2', 'What is odd about seed request #2 (Taxi, €8, paid)?', 'It has no matching transaction: it was written straight into the table, not through the app.'),
  card(7, 'after-pay', 'Balances after Tarik pays an €8 request from the baseline?', 'Amina €258.00, Tarik €112.00; transaction id 6 is 3 → 2, €8.00.'),
  card(7, 'states', 'What are a request’s states?', '`pending` → `paid` or `declined`. Both end states are final.'),

  // 08 Paying a merchant
  card(8, 'who-gains', 'Amina pays Bingo Market €20. Whose balance goes up?', 'Nobody’s. Merchants have no balance column; only Amina’s balance changes (−20).', true),
  card(8, 'merchant-row', 'How does a merchant payment row differ from a person payment?', '`merchant_id` is set and `receiver_id` is NULL. Same table, same code.', true),
  card(8, 'category-fallback', 'Amina pays a merchant with “No category”. Which category is stored?', 'The merchant’s own (Bingo Market → Shopping). If she picks one, hers wins: the merchant’s is only the fallback.', true),
  card(8, 'one-destination', 'A payment sends both `receiver_id` and `merchant_id`. Result?', '`400`: set either `receiver_id` or `merchant_id`. Exactly one destination is allowed.', true),
  card(8, 'leaves-system', 'Where does the €20 paid to a merchant go?', 'It leaves the simulation. There is no payout; a real app would hand it to a payment provider (lesson 14).', true),
  card(8, 'merchants-table', 'What columns does `merchants` have?', '`id, name, category_id, contact_email, created_at`. No money column.'),
  card(8, 'merchants-read', 'Who can read and who can change the merchant list?', 'Any logged-in user can read `GET /api/merchants`; writing is admin-only.'),
  card(8, 'visibility', 'Who sees a merchant payment row?', 'Only the sender (and admins). There is no receiver to share it with.'),
  card(8, 'updates', 'How many balance updates does a merchant payment make?', 'One (the sender −amount), versus two for a person payment.'),
  card(8, 'after-20', 'Balances after Amina pays Bingo Market €20 from the baseline?', 'Amina €230.00, Tarik €120.00 (unchanged). New row id 6, Shopping.'),
  card(8, 'shopping-filter', 'After that payment, which ids does Amina’s Shopping filter show?', '6 and 3.'),
  card(8, 'merchant-cats', 'Which category does each merchant have?', 'Bingo Market → Shopping, GRAS Sarajevo → Transport, Cinema City → Entertainment.'),
  card(8, 'dash-merchant', 'After the €20 Bingo Market payment, Amina’s Spent this month?', '€68.40 (48.40 + 20.00); the Shopping slice grows to €55.90.'),
  card(8, 'real-shop', 'What would paying a real shop need?', 'A payment provider and a settlement to the shop’s bank. Nummo has neither.'),
  card(8, 'credit-rule', 'Which field does `moveMoney()` credit?', '`receiver_id`, which is NULL for merchant payments, so nothing is credited.'),

  // 09 Transaction history
  card(9, 'by-id', 'Two payments have the same amount. How do you tell them apart?', 'By the **id**, never by the amount (e.g. ids 1 and 6 are both Amina → Tarik €12.50).', true),
  card(9, 'same-rows', 'Do Amina and Tarik each keep a copy of their shared payment?', 'No. Both histories read the **same rows**, filtered by “I am the sender or the receiver”.', true),
  card(9, 'server-filter', 'Who adds the “sender or receiver is me” filter?', 'The server, for every normal user, whatever the request asks for (`getFiltered()`).', true),
  card(9, 'user-id-ignored', 'Amina adds `?user_id=3` to read Tarik’s history. Result?', 'Ignored: she gets her own rows. `getFiltered()` overwrites `user_id` with the caller for non-admins. Admins may use it.', true),
  card(9, 'sign', 'Why is one payment −€12.50 for Amina and +€12.50 for Tarik?', 'The stored amount is always positive; the dashboard’s `showRecent()` compares `sender_id` with the viewer.', true),
  card(9, 'order', 'In what order does `GET /api/transactions` return rows?', 'Newest first: `created_at DESC, id DESC`.'),
  card(9, 'status-values', 'Which `status` filter values are allowed?', '`pending`, `completed`, `failed`. Anything else → 400 “status must be one of: pending, completed, failed”.'),
  card(9, 'amina-ids', 'After lesson 5, which ids does Amina see?', '6, 5, 3, 2, 1. Never 4 (Tarik’s bus ticket).'),
  card(9, 'tarik-ids', 'After lesson 5, which ids does Tarik see?', '6, 5, 4, 2, 1. Never 3 (Amina → Bingo Market).'),
  card(9, 'completed-filter', 'Amina picks Status: Completed. Which row disappears?', 'Row 5, the pending €40 bill.'),
  card(9, 'no-sign-page', 'Does the Transactions page show − and + signs?', 'No. It shows From/To columns and an unsigned amount; only the dashboard’s recent list uses − and +.'),
  card(9, 'direction', 'What decides whether a row is outgoing or incoming?', 'Only who is looking: sender sees outgoing, receiver sees incoming.'),
  card(9, 'filter-query', 'How do the filter boxes reach the database?', 'Status/Category boxes → `GET /api/transactions?status=…&category_id=…` → `getFiltered()` → SQL `AND t.status = …`.'),
  card(9, 'readme-shot', 'Why does the README screenshot of Transactions show everyone’s rows?', 'It is the admin view; admins see every row.'),
  card(9, 'visibility-first', 'Does a filter ever show you rows you could not otherwise see?', 'No. Visibility comes from the logged-in account first; filters only remove rows from that set.'),

  // 10 Dashboard numbers
  card(10, 'three-rules', 'Which rule does each dashboard number use?', 'Balance: stored. Received/Spent: added in the **browser**, completed rows this month. Chart: added by **MySQL**, completed rows you sent, **all time**.', true),
  card(10, 'spent-rule', 'Which rows count in **Spent this month**?', 'Completed rows you **sent** (to people or merchants) whose date is in the current month. Pending rows never count.', true),
  card(10, 'received-rule', 'Which rows count in **Received this month**?', 'Completed rows where you are `receiver_id`, dated this month.', true),
  card(10, 'chart-no-month', 'Which dashboard number ignores the month?', 'The spending chart: `getSpendingByCategory()` has no date condition, only sender and status.', true),
  card(10, 'complete-40', 'Amina completes the €40 bill. Spent this month?', '€88.40 (12.50 + 35.90 + 40.00); the chart gains Bills 40.00.', true),
  card(10, 'baseline-amina', 'Amina’s baseline Received / Spent / chart?', 'Received €20.00, Spent €48.40, chart Shopping 35.90 + Food 12.50.'),
  card(10, 'baseline-tarik', 'Tarik’s baseline Received / Spent?', 'Received €12.50 (row 1), Spent €21.80 (rows 2 and 4). Row 5 is pending, so it does not count.'),
  card(10, 'month-boundary', 'On the 1st of a new month, what happens to the cards and the chart?', 'Both cards drop to €0.00; the chart still shows everything.'),
  card(10, 'utc', 'Which clock decides “this month”?', 'The browser’s **UTC** month (`toISOString()`), compared to `created_at` text from MySQL. Payments just after local midnight on the 1st can land in the wrong month.'),
  card(10, 'uncategorized', 'Why can “Uncategorized” appear in a chart?', 'Paid requests have no category, so they show as Uncategorized in the payer’s chart.'),
  card(10, 'disagree', 'The card says €0.00 but the chart is full. Is something broken?', 'No. Different rules: the card filters by month, the chart does not. Both are right.'),
  card(10, 'merchant-tarik', 'Does Amina’s Bingo Market payment count in Tarik’s Received?', 'No: Tarik is not the receiver and cannot even see the row.'),
  card(10, 'seed-dates', 'Why are seed rows always “this month” after a reset?', 'They get the import time as `created_at`.'),
  card(10, 'chart-received', 'Does money you received appear in your spending chart?', 'No. The chart only sums completed payments you **sent**.'),
  card(10, 'tarik-after-40', 'After Amina completes the €40 bill, Tarik’s Received?', '€52.50 (12.50 + 40.00). His Spent stays €21.80.'),

  // 11 Display currency
  card(11, 'stored-eur', 'Tarik switches to GBP. How much money does he have?', 'Exactly as before, **€120.00**. Every balance and payment is stored in euros (`DECIMAL(12,2)`).', true),
  card(11, 'display-pref', 'What is the **display currency**?', 'A viewing preference in `users.currency`. It never changes what is stored or sent.', true),
  card(11, 'what-changes', 'What changes on screen when the display currency changes?', 'Only the “≈” line under the dashboard balance and the converter’s default **To**. Transactions, requests and the profile stay in euros.', true),
  card(11, 'formula', 'How is the “≈” value calculated?', '`result = round(amount × rate, 2)` with a live rate from Frankfurter. It is never stored.', true),
  card(11, 'rates-down', 'Frankfurter is down. What happens to the dashboard?', 'Conversion answers `503 Exchange rates are not available right now…`; the “≈” line is missing, everything else still loads.', true),
  card(11, 'fixed-rate', 'With 1 EUR = 1.10 USD, what is the “≈” line for €120.00?', '≈ US$132.00 (120 × 1.10).'),
  card(11, 'exchange-rate', 'What is an **exchange rate**?', 'The price of one currency in another, e.g. 1 EUR = 0.83595 GBP on 12 Nov 2026 (ECB reference rate via Frankfurter).'),
  card(11, 'payment-currency', 'After Tarik switches to GBP, what is stored on payment #1?', '`EUR 12.50`. Payments always use `TransactionService::CURRENCY`.'),
  card(11, 'xyz', 'What does `PUT /api/me {"currency":"XYZ"}` do?', 'Stores it: any three letters are accepted. Conversion then answers `400 Unknown or unsupported currency` and the “≈” line stays empty.'),
  card(11, 'menu-list', 'Which currencies do the Profile and Register menus offer?', 'EUR, USD, GBP and CHF.'),
  card(11, 'line-when', 'When does the “≈” line appear?', 'Only when the balance is above 0 and the display currency is not EUR.'),
  card(11, 'put-me-ignores', 'Which fields in `PUT /api/me` are ignored?', '`role` and `balance`. You cannot raise your own balance.'),
  card(11, 'drift', 'Why does “≈ £100.31” change a little from day to day?', 'It is recalculated from the live rate every time the dashboard loads.'),
  card(11, 'convert-response', 'What does `GET /api/rates/convert?amount=120&from=EUR&to=GBP` return?', '`{"amount":120,"from":"EUR","to":"GBP","rate":0.83595,"result":100.31,"date":"2026-11-12"}`.'),
  card(11, 'converts-money', 'Does switching to GBP convert your money into pounds?', 'No. Nothing is converted or stored; only the display line is computed.'),

  // 12 Administrator
  card(12, 'two-walls', 'What stops Tarik from managing users?', 'The screen (hidden menu, router redirect) is only comfort. The real wall is `RoleMiddleware(\'admin\')` on the server → **403**.', true),
  card(12, 'role-jwt', 'An admin promotes Tarik. Can he use admin routes right away?', 'No: the role is read from his JWT, so his old token still says `user` (403) until he logs in again (then 200).', true),
  card(12, 'cascade', 'What happens when an admin deletes a user?', '`ON DELETE CASCADE` removes their transactions, contacts and requests, with **no** balance correction for anyone else.', true),
  card(12, 'admin-powers', 'What can an admin do that a user cannot?', 'See every payment, list users, set any balance, change roles, delete accounts, and manage categories and merchants.', true),
  card(12, 'self-delete', 'An admin tries to delete their own account. Answer?', '`409 You cannot delete your own account`.', true),
  card(12, 'tarik-users', '`GET /api/users` as Tarik vs as admin?', 'Tarik: `403 You do not have permission to do this`. Admin: `200` with the user list.'),
  card(12, 'category-dup', 'An admin creates the same category name twice. Answers?', 'First `201`, then `409 A category with this name already exists`.'),
  card(12, 'category-delete', 'An admin deletes a category that payments use. Effect?', '`ON DELETE SET NULL`: those payments get `category_id` NULL and show as Uncategorized.'),
  card(12, 'put-users', 'What can `PUT /api/users/{id}` change?', 'Name, email, password, role, currency and balance. Admin only.'),
  card(12, 'order-401-403', 'Tarik calls an admin route with a valid token. Which gate stops him?', '`RoleMiddleware`, before the service runs: 403, not 401 (his token is fine).'),
  card(12, 'router-guard', 'Tarik types `#users` into the address bar. What does the screen do?', 'The router sends him back to the dashboard with “This page is only for administrators”.'),
  card(12, 'real-ledger', 'How would a real ledger handle a mistake instead of deleting?', 'It never deletes records; it adds a correcting entry.'),
  card(12, 'admin-409', 'Where do the admin’s 409 answers come from?', 'Rules inside the services (duplicate name, self-delete), after `RoleMiddleware` let the admin through.'),
  card(12, 'disposable', 'Why practise admin writes only on disposable records?', 'Deleting a real user cascades through their payments and breaks history vs balances.'),
  card(12, 'admin-transactions', 'Can an admin read any transaction?', 'Yes: `assertCanAccess()` lets admins pass, and `?user_id=` filters work for them.'),

  // 13 Investigating failures
  card(13, 'start-network', 'A payment “didn’t work”. Where do you look first?', 'The browser’s **Network** panel: the status code says which layer said no, the JSON `error` says why. Then confirm in the logs.', true),
  card(13, 'two-logs', 'What goes in `info.log` vs `error.log`?', '`info.log`: one line for **every** request (method, URL, status, user, time). `error.log`: failed logins, 401/403, exchange-rate failures, unexpected errors.', true),
  card(13, 'status-layer', 'Map status codes to layers.', '400 validation/business rule · 401 authentication · 403 permission · 409 state conflict · 500 database/unexpected · 503 exchange rate.', true),
  card(13, '400-log', 'Is a 400 “Insufficient balance” in `error.log`?', 'No. 400s and 409s only appear as a status in `info.log`.', true),
  card(13, '500', 'The user sees “Something went wrong. Please try again later.” Likely cause?', 'Something unexpected on the server, such as the database (500). The real exception, e.g. `PDOException`, is only in `error.log`.', true),
  card(13, 'order', 'In what order do you read the evidence?', '1. Status code → 2. JSON `error` → 3. `info.log` → 4. `error.log` → 5. the code.'),
  card(13, '503', 'Only the converter fails, balances load fine. Evidence?', '`/api/rates/convert` → 503, and `error.log` says “Exchange rate API unreachable” with the failing URL.'),
  card(13, 'good-diagnosis', 'What makes a diagnosis good?', 'It quotes evidence from at least two places (the response and a log line), not a guess from the screen.'),
  card(13, 'error-handler', 'Which errors does `ErrorHandler` write to `error.log`?', '`ApiException`s with status 401 or 403, plus every non-`ApiException` error (500).'),
  card(13, 'thrower-401', 'Which code throws a 401?', '`AuthMiddleware` (no header, bad signature, expired token).'),
  card(13, 'thrower-403', 'Which code throws a 403?', 'A service’s `assertCanAccess()` or `RoleMiddleware`.'),
  card(13, 'thrower-400', 'Which code throws “Insufficient balance”?', '`TransactionService::moveMoney()` (a business rule, 400).'),
  card(13, 'logs-reset', 'Why can the logs be empty after `lab.sh rates down/up`?', 'It recreates the app container, which empties both logs. Read them right after each failure.'),
  card(13, 'db-generic', 'Why is the 500 message to the user so vague?', 'So database details never reach the client; the details are only in `error.log`.'),
  card(13, 'info-line', 'What does an `info.log` line look like?', '`INFO POST /api/transactions 400 user=3 role=user 2ms`.'),

  // 14 Where Nummo ends
  card(14, 'no-bank', 'Nummo “sends money”. Which bank is involved?', 'None. Only rows in Nummo’s MySQL change: balance `UPDATE`s, one `INSERT`, one `COMMIT`. The euros are simulated.', true),
  card(14, 'four-steps', 'Which four things does a real payment provider do that Nummo does not?', '**Authorization** (bank approves and holds), **settlement** (funds move later), **provider events** (webhooks), **reconciliation** (matching reports to the ledger).', true),
  card(14, 'authorization-pay', 'What is **authorization** in payments?', 'The payer’s bank approves a charge and holds the money, but nothing moves yet. Not the same as lesson 3’s authorization (permission to access a record).', true),
  card(14, 'reconciliation', 'What is **reconciliation**?', 'Matching every record in your ledger with the provider’s and bank’s reports, and investigating every difference.', true),
  card(14, 'capstone', 'Capstone: Amina → Tarik €12.50, Tarik pays an €8 request, Amina → Bingo €20. Balances?', 'Amina 250 − 12.50 + 8 − 20 = **€225.50**; Tarik 120 + 12.50 − 8 = **€124.50**.', true),
  card(14, 'settlement-real', 'How does real settlement differ from Nummo’s?', 'Real: batched between banks, usually a day or more later. Nummo: the instant `COMMIT`.'),
  card(14, 'provider-events', 'What are **provider events**?', 'Messages the provider sends your server after the fact (often webhooks): succeeded, failed, refunded, disputed.'),
  card(14, 'single-entry', 'What kind of ledger is `transactions`?', 'Single-entry: one row per movement, balances stored separately in `users`. Real systems use double-entry.'),
  card(14, 'drift', 'How can Nummo’s balances drift from its history?', 'Seed values, admin balance edits and cascading deletes. Reconciliation exists to catch exactly that.'),
  card(14, 'seed-breaks', 'Name two reconciliation breaks in the seed.', 'Amina’s €250.00 is not the sum of her seed payments, and request #2 is “paid” with no matching transaction.'),
  card(14, 'capstone-rows', 'Which rows does the capstone create?', '6: 2 → 3 €12.50 · 7: 3 → 2 €8.00 (“Payment request #3: Coffee”) · 8: 2 → merchant 1 €20.00. Request #3 becomes paid; 8 rows in total.'),
  card(14, 'capstone-visibility', 'After the capstone, which new rows does each person see?', 'Amina: 6, 7, 8. Tarik: 6, 7 (not the merchant payment).'),
  card(14, 'implements', 'Which provider-like thing does Nummo implement?', 'A balance check (`moveMoney()`) and an instant “settlement” in one commit. No provider, holds, events, refunds, disputes or fees.'),
  card(14, 'currency-real', 'Currency: Nummo vs a real payment?', 'Nummo stores EUR and only displays other currencies. Real payments convert at payment time, with fees.'),
  card(14, 'payout', 'Does a merchant get paid out in Nummo?', 'No: there is no merchant balance and no settlement to a merchant’s bank.'),
  card(14, 'five-sentences', 'Explain a Nummo payment in one sentence.', 'The server checks the token and the balance, then in one database transaction takes the amount from the sender, adds it to the receiver (if a person) and writes one row.'),
];

// --- drill helpers ---
const opts = (r, right, wrong) => { const o = shuffle([right, ...wrong.filter(w => w !== right)], r); return { options: o, answer: o.indexOf(right) }; };

// Applies the lesson rules to a list of operations from the baseline. Returns balances, rows and notes.
function run(ops) {
  const bal = { 2: 25000, 3: 12000 };
  let rows = 0; const notes = [];
  for (const op of ops) {
    if (op.kind === 'request') { notes.push(`${op.text}: a request moves no money.`); continue; }
    if (op.kind === 'decline') { notes.push(`${op.text}: declined, nothing moves.`); continue; }
    if (bal[op.from] < op.amount) { notes.push(`${op.text}: 400 Insufficient balance (${NAMES[op.from]} has €${eur(bal[op.from])}), nothing changes.`); continue; }
    bal[op.from] -= op.amount; if (op.to) bal[op.to] += op.amount; rows++;
    notes.push(`${op.text}: ${NAMES[op.from]} −${eur(op.amount)}${op.to ? `, ${NAMES[op.to]} +${eur(op.amount)}` : ', nobody is credited'}.`);
  }
  return { bal, rows, notes };
}
const personPay = (r, from, max) => { const to = from === 2 ? 3 : 2; const amount = cents(pick(r, AMOUNTS.filter(a => a <= max))); return { from, to, amount, text: `${NAMES[from]} sends ${NAMES[to]} €${eur(amount)}` }; };
const merchantPay = (r, max) => { const m = pick(r, MERCHANTS); const amount = cents(pick(r, AMOUNTS.filter(a => a <= max))); return { from: 2, to: null, amount, text: `Amina pays ${m.name} €${eur(amount)}` }; };

// Who sees which transaction (lessons 3 and 9): sender or receiver; admin sees all.
const sees = (who, t) => who === 'admin' || t.from === who || t.to === who;

const drills = [
  {
    id: 'nm-source', week: 1, title: 'Where does this dashboard value come from?',
    make(r) {
      const src = {
        stored: 'Stored in MySQL, sent by `GET /api/me`',
        browser: 'Added up in the browser from `GET /api/transactions`',
        sql: 'Summed by MySQL, sent by `GET /api/me/spending`',
        rate: 'Calculated by the API with an outside exchange rate',
      };
      const [item, key, why] = pick(r, [
        ['Balance', 'stored', 'The balance is the `balance` field of `GET /api/me`, stored in `users.balance`.'],
        ['Received this month', 'browser', '`dashboard.js` adds this month’s completed incoming rows from `GET /api/transactions`.'],
        ['Spent this month', 'browser', '`dashboard.js` adds this month’s completed outgoing rows from `GET /api/transactions`.'],
        ['Spending by category chart', 'sql', '`getSpendingByCategory()` runs `SUM … GROUP BY` on the server.'],
        ['Currency converter result', 'rate', '`GET /api/rates/convert` multiplies by a live rate from Frankfurter.'],
        ['The “≈” line under the balance', 'rate', 'It is `GET /api/rates/convert` with the balance and the display currency.'],
        ['Name and role on the profile', 'stored', 'They come from the `users` row via `GET /api/me`.'],
      ]);
      return { prompt: `Where does **${item}** on Amina’s dashboard come from?`, ...opts(r, src[key], Object.values(src)), why };
    },
  },
  {
    id: 'nm-register', week: 2, title: 'What does this registration answer?',
    make(r) {
      const ok = '201, role user, balance 0.00';
      const choices = [ok, '201, with the role and balance it sent', '400 (validation error)', '409 Email is already in use'];
      const [body, right, why] = pick(r, [
        ['{"name":"Lejla Lab","email":"lejla@nummo.test","password":"Lab123!"}', ok, 'A valid new account always starts as role `user` with balance 0.00.'],
        ['{"name":"Lejla Lab","email":"lejla@nummo.test","password":"Lab123!","role":"admin","balance":1000}', ok, '`register()` unsets `role` and `balance`, so the defaults are used. The request still succeeds.'],
        ['{"name":"Mia Test","email":"mia@nummo.test","password":"Secret1","balance":500}', ok, '`balance` is thrown away; new accounts start at 0.00.'],
        ['{"name":"X","email":"x@nummo.test","password":"Lab123!"}', '400 (validation error)', 'Name must be 2–100 characters: `name must be between 2 and 100 characters`.'],
        ['{"name":"Lejla Lab","email":"lejla@nummo.test","password":"123"}', '400 (validation error)', 'The password must be 6–72 characters. Skipping the browser does not skip the server’s check.'],
        ['{"name":"Lejla Lab","email":"not-an-email","password":"Lab123!"}', '400 (validation error)', 'The email must be valid.'],
        ['{"name":"Amina Two","email":"amina@nummo.com","password":"Lab123!"}', '409 Email is already in use', 'Amina already uses that email.'],
        ['{"name":"Amina Two","email":"Amina@Nummo.com","password":"Lab123!"}', '409 Email is already in use', 'Emails are lowercased before the check, so this is Amina’s email.'],
        ['{"name":"Tarik Two","email":"TARIK@nummo.com","password":"Lab123!"}', '409 Email is already in use', 'Lowercased, it is Tarik’s email.'],
      ]);
      return { prompt: 'This body is sent straight to `POST /api/auth/register` (no browser checks). What comes back?', code: body, ...opts(r, right, choices), why };
    },
  },
  {
    id: 'nm-status-auth', week: 3, title: '200, 401, 403 or 404?',
    make(r) {
      const who = pick(r, [2, 3, 'admin', 'none', 'edited']);
      const id = pick(r, [1, 2, 3, 4, 5, 999]);
      const t = SEED.find(s => s.id === id);
      const caller = { 2: 'Amina', 3: 'Tarik', admin: 'The admin', none: 'Someone with no token', edited: 'Someone with an edited token' }[who];
      let answer, why;
      if (who === 'none') { answer = '401'; why = 'No `Authorization` header: `AuthMiddleware` answers 401 “You need to log in first”.'; }
      else if (who === 'edited') { answer = '401'; why = 'The signature no longer matches: 401 “Invalid token, please log in again”.'; }
      else if (!t) { answer = '404'; why = 'No row 999. The existence check runs before the access check.'; }
      else if (sees(who, t)) { answer = '200'; why = who === 'admin' ? 'Admins pass `assertCanAccess()`.' : `${caller} is the ${t.from === who ? 'sender' : 'receiver'} of #${id} (${t.label}).`; }
      else { answer = '403'; why = `Logged in, but ${caller} is neither sender nor receiver of #${id} (${t.label}).`; }
      return { prompt: `${caller} calls \`GET /api/transactions/${id}\`. Which status comes back?`, ...opts(r, answer, ['200', '401', '403', '404']), why };
    },
  },
  {
    id: 'nm-contacts', week: 4, title: 'Can Amina pay Tarik this way?',
    make(r) {
      const status = pick(r, ['accepted', 'blocked', 'no contact row']);
      const via = pick(r, ['form', 'api']);
      const amount = pick(r, [1, 20, 500]);
      const choices = ['Yes, 201 completed', 'No: the form does not offer Tarik', 'No: 400 Insufficient balance', 'No: 403, he is blocked'];
      let right, why;
      if (via === 'form' && status !== 'accepted') { right = choices[1]; why = 'The New payment form only lists accepted contacts (`openNew()` filter).'; }
      else if (amount > 250) { right = choices[2]; why = `The server checks the balance: €${amount} > €250.00. It never reads contacts.`; }
      else { right = choices[0]; why = via === 'api' ? 'The payment API never reads `contacts`; blocked or missing makes no difference there.' : 'Tarik is an accepted contact, so the form offers him, and Amina has enough money.'; }
      return { prompt: `Amina’s contact row for Tarik: **${status}**. She sends him €${amount} ${via === 'form' ? 'with the **New payment** form' : 'straight to `POST /api/transactions` (Swagger)'}. Balance €250.00. What happens?`, ...opts(r, right, choices), why };
    },
  },
  {
    id: 'nm-balances', week: 5, title: 'Balances after a few payments',
    make(r) {
      const ops = Array.from({ length: int(r, 2, 3) }, () => (r() < 0.7 ? personPay(r, pick(r, [2, 3]), 40) : merchantPay(r, 40)));
      const { bal, notes } = run(ops);
      const who = pick(r, [2, 3]);
      return {
        prompt: `From the baseline (Amina €250.00, Tarik €120.00), these completed payments run in order. What is **${NAMES[who]}’s** balance afterwards?`,
        code: ops.map((o, i) => `${i + 1}. ${o.text}`).join('\n'),
        answer: money(bal[who]), placeholder: 'e.g. 237.50',
        why: `${notes.join(' ')} ${NAMES[who]}: €${eur(bal[who])}.`,
      };
    },
  },
  {
    id: 'nm-rows', week: 5, title: 'Which rows does a payment write?',
    make(r) {
      const cases = [
        ['Amina sends Tarik €12.50 (completed)', '2 balance UPDATEs + 1 INSERT', 'Both balances change and one row describes the payment, all in one commit.'],
        ['Amina pays Bingo Market €20 (completed)', '1 balance UPDATE + 1 INSERT', 'Only Amina’s balance changes; merchants have no balance.'],
        ['Amina saves a pending €40 payment to Tarik', '1 INSERT, no balance change', 'Pending is stored, but no money moves and no balance is checked.'],
        ['Amina sends Tarik €1000 she does not have', 'Nothing (rolled back)', '400 Insufficient balance; the database transaction is rolled back.'],
        ['Amina requests €8 from Tarik', '1 INSERT into payment_requests only', 'A request is just a row; no transaction, no balance change.'],
        ['Tarik declines Amina’s €8 request', 'Only the request’s status changes', 'Declined: nothing else happens.'],
        ['Tarik pays Amina’s €8 request', '2 balance UPDATEs + 1 INSERT + request marked paid', 'A completed 3 → 2 transaction plus the status change, in one commit.'],
      ];
      const [what, right, why] = pick(r, cases);
      return { prompt: `${what}. What does the database get?`, ...opts(r, right, shuffle(cases.map(c => c[1]), r).slice(0, 4)), why };
    },
  },
  {
    id: 'nm-outcome', week: 6, title: 'Stored, rejected or settled?',
    make(r) {
      const balance = cents(pick(r, [250, 120, 30, 0, 45.5]));
      const raw = pick(r, ['12.50', '40.00', '1000.00', '30.00', '12.555', '-5']);
      const action = pick(r, ['completed', 'pending', 'sendnow', 'delete-pending', 'delete-completed', 'edit-completed']);
      const C = { ok: '201, completed (money moves)', pend: '201, stored as pending (no money moves)', sent: '200, completed (money moves)', low: '400 Insufficient balance', bad: '400 amount must be a positive number with at most 2 decimals', stay: '400 Insufficient balance, stays pending', del: '200 Transaction deleted', noDel: '409 Completed transactions cannot be deleted', noEdit: '409 Only pending transactions can be changed' };
      const invalid = !/^\d+(\.\d{1,2})?$/.test(raw) || Number(raw) <= 0;
      const amount = invalid ? 4000 : cents(Number(raw));
      let text, right, why;
      if (action === 'completed' || action === 'pending') {
        text = `Amina (balance €${eur(balance)}) sends Tarik amount \`${raw}\` with status **${action}**.`;
        if (invalid) { right = C.bad; why = 'The amount is checked first: positive, at most 2 decimals.'; }
        else if (action === 'pending') { right = C.pend; why = 'Pending payments are stored without a balance check.'; }
        else if (amount > balance) { right = C.low; why = `€${eur(amount)} > €${eur(balance)}: rejected, nothing stored.`; }
        else { right = C.ok; why = 'Enough money: both balances and the row commit together.'; }
      } else if (action === 'sendnow') {
        text = `Amina (balance €${eur(balance)}) clicks **Send now** on her pending €${eur(amount)} payment.`;
        if (amount > balance) { right = C.stay; why = 'The balance is checked at completion; it is too low, so the payment stays pending.'; }
        else { right = C.sent; why = 'The balance is checked now and passes; money moves and the status becomes completed in one commit.'; }
      } else if (action === 'delete-pending') { text = 'Amina deletes one of her **pending** payments.'; right = C.del; why = 'Pending or failed payments can be deleted.'; }
      else if (action === 'delete-completed') { text = 'Amina deletes one of her **completed** payments.'; right = C.noDel; why = 'Completed payments are final; the ledger is not edited.'; }
      else { text = 'Amina changes the note of one of her **completed** payments.'; right = C.noEdit; why = 'Only pending payments can be changed.'; }
      return { prompt: text + ' What does the API answer?', ...opts(r, right, shuffle(Object.values(C), r).slice(0, 4)), why };
    },
  },
  {
    id: 'nm-request', week: 7, title: 'Payment requests: who may do what?',
    make(r) {
      const tarikBal = pick(r, [120, 5]);
      const amount = pick(r, [8, 15]);
      const C = ['201 Created', '200 OK', '400 Insufficient balance', '403 You do not have access to this payment request', '409 This request is already paid'];
      const [text, right, why] = pick(r, [
        [`Amina requests €${amount} from Tarik.`, C[0], 'Any user can create a request; the requester is the caller.'],
        [`Tarik (balance €${tarikBal}) pays Amina’s pending €${amount} request.`, tarikBal >= amount ? C[1] : C[2], tarikBal >= amount ? 'He is the payer and has enough: a 3 → 2 transaction is created and the request becomes paid.' : `€${amount} > €${tarikBal}: rolled back, the request stays pending.`],
        ['Amina sets her own pending request to paid.', C[3], 'Only the payer may set a status.'],
        ['Amina declines her own request to Tarik.', C[3], 'Only the payer may decline.'],
        ['Tarik changes the amount of Amina’s pending request.', C[3], 'Only the requester may change amount or note.'],
        ['Tarik pays a request he already paid.', C[4], 'Paid is final: 409.'],
        ['Amina deletes her request after Tarik paid it.', C[1], 'The requester may delete in any status; the transaction stays.'],
        ['Tarik declines Amina’s pending request.', C[1], 'The payer may decline; nothing else changes.'],
      ]);
      return { prompt: `${text} What comes back?`, ...opts(r, right, C), why };
    },
  },
  {
    id: 'nm-merchant', week: 8, title: 'Which category does a merchant payment get?',
    make(r) {
      const m = pick(r, MERCHANTS);
      const chosen = pick(r, [null, null, 'Food', 'Bills', 'Shopping', 'Transport']);
      const right = chosen || m.cat;
      return {
        prompt: `Amina pays **${m.name}** €20 and picks category **${chosen || 'No category'}**. Which category is stored?`,
        ...opts(r, right, ['Food', 'Shopping', 'Transport', 'Entertainment', 'Bills', 'Uncategorized'].filter(c => c !== right).slice(0, 3)),
        why: chosen ? 'A chosen category wins; the merchant’s is only the fallback.' : `No category chosen, so \`validateNew()\` uses ${m.name}’s own: ${m.cat}.`,
      };
    },
  },
  {
    id: 'nm-history', week: 9, title: 'Which ids does this history show?',
    make(r) {
      const after5 = r() < 0.6;
      const rows = (after5 ? [...SEED, ROW6] : SEED).slice().sort((a, b) => b.id - a.id);
      const who = pick(r, [2, 3]);
      const filter = pick(r, [null, ['status', 'completed'], ['status', 'pending'], ['status', 'failed'], ['cat', 'Food'], ['cat', 'Shopping'], ['cat', 'Transport'], ['cat', 'Entertainment'], ['user', 3]]);
      const keep = rows.filter(t => sees(who, t)).filter(t => !filter || filter[0] === 'user' || (filter[0] === 'status' ? t.status === filter[1] : t.cat === filter[1]));
      const ids = keep.map(t => t.id).join(', ') || 'none';
      const label = !filter ? 'no filter' : filter[0] === 'status' ? `Status: ${filter[1]}` : filter[0] === 'cat' ? `Category: ${filter[1]}` : '`?user_id=3` added to the URL';
      return {
        prompt: `${after5 ? 'After lesson 5 (row 6 exists)' : 'At the baseline'}, **${NAMES[who]}** opens Transactions with ${label}. Which ids appear, newest first? Type none if the list is empty.`,
        code: rows.map(t => `#${t.id} ${t.label}`).join('\n'),
        answer: ids, placeholder: 'e.g. 6, 5, 3',
        why: `${NAMES[who]} only sees rows where they are sender or receiver${filter && filter[0] === 'user' ? '; `user_id` is ignored for normal users' : ''}. Result: ${ids}.`,
      };
    },
  },
  {
    id: 'nm-dashboard', week: 10, title: 'Recalculate a dashboard card',
    make(r) {
      const extra = pick(r, [null, 'complete5', ROW6, { id: 6, from: 2, to: null, amount: 2000, cat: 'Shopping', status: 'completed', label: 'Amina → Bingo Market €20.00 (Shopping)' }, { id: 6, from: 3, to: 2, amount: 800, cat: null, status: 'completed', label: 'Tarik → Amina €8.00 paid request (no category)' }]);
      const rows = SEED.map(t => ({ ...t }));
      if (extra === 'complete5') rows[4].status = 'completed'; else if (extra) rows.push(extra);
      const who = pick(r, [2, 3]);
      const kind = pick(r, ['Received this month', 'Spent this month']);
      const counted = rows.filter(t => t.status === 'completed' && (kind.startsWith('Received') ? t.to === who : t.from === who));
      const total = counted.reduce((s, t) => s + t.amount, 0);
      const change = !extra ? 'Nothing has happened since the reset.' : extra === 'complete5' ? 'Since the reset, Amina completed the €40 bill (row 5).' : `Since the reset: row 6, ${extra.label}.`;
      return {
        prompt: `${change} What does **${kind}** show on ${NAMES[who]}’s dashboard?`,
        code: rows.map(t => `#${t.id} ${t.label.replace(', pending', '')} · ${t.status}`).join('\n'),
        answer: money(total), placeholder: 'e.g. 48.40',
        why: `${kind} adds completed rows where ${NAMES[who]} is the ${kind.startsWith('Received') ? 'receiver' : 'sender'}: ${counted.map(t => `#${t.id} ${eur(t.amount)}`).join(' + ') || 'none'} = €${eur(total)}. Pending rows never count.`,
      };
    },
  },
  {
    id: 'nm-convert', week: 11, title: 'Convert a balance for display',
    make(r) {
      const [code, sym, rates] = pick(r, [['USD', 'US$', [1.10, 1.1081, 1.05]], ['GBP', '£', [0.84, 0.83595, 0.87]], ['CHF', 'CHF', [0.94, 0.9312, 0.97]]]);
      const rate = pick(r, rates);
      const bal = cents(pick(r, [120, 250, 237.5, 132.5, 45.9, 1000]));
      const rate5 = Math.round(rate * 1e5); // rates have at most 5 decimals: integer maths, no float drift
      const result = Math.round((bal * rate5) / 1e5);
      return {
        prompt: `Balance **€${eur(bal)}**, display currency ${code}, rate 1 EUR = ${rate} ${code}. What number does the “≈” line show (2 decimals)?`,
        answer: [eur(result), `${sym}${eur(result)}`], placeholder: 'e.g. 132.00',
        why: `result = round(${eur(bal)} × ${rate}, 2) = ${eur(result)}. The stored balance stays €${eur(bal)}.`,
      };
    },
  },
  {
    id: 'nm-admin', week: 12, title: 'Admin route: which status?',
    make(r) {
      const who = pick(r, ['Tarik', 'The admin', 'Someone with no token']);
      const [call, adminAns, adminWhy] = pick(r, [
        ['`GET /api/users`', '200', 'Admins may list users.'],
        ['`POST /api/categories` {"name":"Lab Disposable"} (new name)', '201', 'A new category is created.'],
        ['`POST /api/categories` {"name":"Food"} (exists)', '409', 'A category with this name already exists.'],
        ['`DELETE /api/categories/7` (the disposable one)', '200', 'Category deleted.'],
        ['`DELETE /api/users/1` (the admin’s own id)', '409', 'You cannot delete your own account.'],
        ['`POST /api/merchants` (a new merchant)', '201', 'Admins may create merchants.'],
      ]);
      const right = who === 'Tarik' ? '403' : who === 'The admin' ? adminAns : '401';
      const why = who === 'Tarik' ? 'Valid token, but `RoleMiddleware(\'admin\')` rejects role user: 403, before the service runs.' : who === 'The admin' ? adminWhy : 'No token: `AuthMiddleware` answers 401 first.';
      return { prompt: `${who} calls ${call}. Which status comes back?`, ...opts(r, right, ['200', '201', '401', '403', '409']), why };
    },
  },
  {
    id: 'nm-layer', week: 13, title: 'Name the layer from the evidence',
    make(r) {
      const L = { rule: 'Validation / business rule', authn: 'Authentication', perm: 'Permission', state: 'State conflict', db: 'Database', rate: 'Exchange-rate service' };
      const [ev, key, log] = pick(r, [
        ['400 {"error":"Insufficient balance"}', 'rule', false],
        ['400 {"error":"amount must be a positive number with at most 2 decimals"}', 'rule', false],
        ['401 {"error":"You need to log in first"}', 'authn', true],
        ['401 {"error":"Invalid token, please log in again"}', 'authn', true],
        ['403 {"error":"You do not have access to this transaction"}', 'perm', true],
        ['403 {"error":"You do not have permission to do this"}', 'perm', true],
        ['409 {"error":"Only pending transactions can be changed"}', 'state', false],
        ['500 {"error":"Something went wrong. Please try again later."}', 'db', true],
        ['503 {"error":"Exchange rates are not available right now. Please try again later."}', 'rate', true],
      ]);
      if (r() < 0.5) return { prompt: 'Which layer said no?', code: ev, ...opts(r, L[key], Object.values(L)), why: `${ev.slice(0, 3)} → ${L[key]}.` };
      const yes = 'Yes, in error.log (and info.log)'; const no = 'No: only a status line in info.log';
      return { prompt: 'Will this answer have a line in `error.log`?', code: ev, ...opts(r, log ? yes : no, [yes, no]), why: log ? 'error.log gets 401, 403, exchange-rate failures and unexpected errors.' : '400 and 409 never reach error.log; info.log has the status.' };
    },
  },
  {
    id: 'nm-capstone', week: 14, title: 'Reconcile a sequence by hand',
    make(r) {
      const ops = [];
      const n = int(r, 3, 4);
      for (let i = 0; i < n; i++) {
        const k = pick(r, ['pay', 'merchant', 'request']);
        if (k === 'pay') ops.push(personPay(r, pick(r, [2, 3]), 60));
        else if (k === 'merchant') ops.push(merchantPay(r, 60));
        else {
          const amount = cents(pick(r, [8, 15, 500]));
          ops.push({ kind: 'request', text: `Amina requests €${eur(amount)} from Tarik` });
          if (r() < 0.75) ops.push({ from: 3, to: 2, amount, text: `Tarik pays that €${eur(amount)} request` });
          else ops.push({ kind: 'decline', text: `Tarik declines that €${eur(amount)} request` });
        }
      }
      const { bal, rows, notes } = run(ops);
      const list = ops.map((o, i) => `${i + 1}. ${o.text}`).join('\n');
      if (r() < 0.3) {
        return { prompt: 'From the baseline (5 rows in `transactions`), these steps run in order. How many rows does `transactions` have afterwards?', code: list, answer: String(5 + rows), placeholder: 'A number', why: `${notes.join(' ')} ${rows} new row(s): ${5 + rows} in total.` };
      }
      const who = pick(r, [2, 3]);
      return { prompt: `From the baseline (Amina €250.00, Tarik €120.00), these steps run in order. What is **${NAMES[who]}’s** balance at the end?`, code: list, answer: money(bal[who]), placeholder: 'e.g. 225.50', why: `${notes.join(' ')} ${NAMES[who]}: €${eur(bal[who])}.` };
    },
  },
];

const questions = [
  // 01
  q(1, 'Which program draws Nummo’s screens?', ['MySQL', 'The REST API', 'The single-page app in the browser', 'Frankfurter'], 2, 'The SPA runs in the browser and swaps views; the API and MySQL run on the server.'),
  q(1, 'Which request fills the Balance card?', ['GET /api/me', 'GET /api/me/spending', 'GET /api/transactions', 'GET /api/rates/convert'], 0, '`/api/me` returns the user row including `balance`.'),
  q(1, 'Is “Spent this month” stored anywhere?', ['Yes, in users', 'Yes, in transactions', 'No, the browser calculates it each time', 'Yes, in localStorage'], 2, '`dashboard.js` adds it up from the transaction list on every load.'),
  q(1, 'Which dashboard call needs no login?', ['GET /api/me', 'GET /api/transactions', 'GET /api/rates/convert', 'GET /api/me/spending'], 2, 'The converter endpoint is public.'),
  q(1, 'Why does Amina’s €40 bill not count in Spent this month at the baseline?', ['It is a merchant payment', 'It is pending', 'It is from last month', 'It has no category'], 1, 'Only completed rows count; row 5 is pending.'),
  // 02
  q(2, 'Which file gave Amina her €250.00?', ['UserService.php', 'The seed file sql/nummo_db.sql', 'A top-up', 'The admin panel'], 1, 'The seed typed it into `users` directly.'),
  q(2, 'What happens to `"role":"admin"` in a registration body?', ['The account becomes admin', '400 error', 'It is removed and the role is user', '403 error'], 2, '`register()` unsets role and balance.'),
  q(2, 'Registering `Amina@Nummo.com` again answers…', ['201', '400', '409 Email is already in use', '404'], 2, 'Emails are lowercased, so it matches Amina’s.'),
  q(2, 'Which password length does the server accept?', ['4–20', '6–72', '8–64', 'any'], 1, '`UserService::create()` checks 6–72 characters.'),
  q(2, 'Lejla (€0.00) sends €1 through the API. Result?', ['201 completed', '201 pending', '400 Insufficient balance', '403'], 2, 'The server checks the balance; 0.00 < 1.00.'),
  // 03
  q(3, 'Tarik requests `GET /api/transactions/999`. Answer?', ['200', '401', '403', '404'], 3, 'No such row; existence is checked before access.'),
  q(3, 'Which header carries the token?', ['Cookie', 'Authorization: Bearer …', 'X-User-Id', 'Content-Type'], 1, 'Every request sends `Authorization: Bearer <token>`.'),
  q(3, 'How long is a Nummo token valid?', ['1 hour', '24 hours', '7 days', 'Until logout only'], 1, '`exp` = now + 24 h.'),
  q(3, 'Which status means “logged in, but not yours”?', ['400', '401', '403', '404'], 2, '403 = authorization failed.'),
  q(3, 'Tarik requests `GET /api/transactions/1` (Amina’s Lunch to him). Answer?', ['200', '401', '403', '404'], 0, 'He is the receiver, so he may see it.'),
  // 04
  q(4, 'How many rows does adding one contact create?', ['0', '1', '2, one per person', '3'], 1, 'One row for the person who added it.'),
  q(4, 'Which status does a newly added contact get?', ['pending', 'accepted', 'blocked', 'none'], 1, '`ContactService::create()` uses accepted.'),
  q(4, 'Adding `ghost@nummo.test` (no such user) answers…', ['201', '400', '404', '409'], 2, 'No Nummo user has this email.'),
  q(4, 'Amina blocks Tarik, then pays him €1 through Swagger. Result?', ['403', '400', '201 completed', '409'], 2, 'The payment API never reads contacts.'),
  q(4, 'Where does the blocked status actually change anything?', ['In the payment API', 'In the New payment and Request forms', 'In MySQL triggers', 'In the JWT'], 1, 'The forms only list accepted contacts.'),
  // 05
  q(5, 'How many balance UPDATEs does a person-to-person payment run?', ['0', '1', '2', '3'], 2, 'Sender −amount, receiver +amount.'),
  q(5, 'Amina → Tarik €12.50 from the baseline. Tarik’s balance?', ['€120.00', '€132.50', '€107.50', '€137.50'], 1, '120.00 + 12.50.'),
  q(5, 'What does `rollBack()` undo?', ['Only the INSERT', 'Every statement in the database transaction', 'Only the last UPDATE', 'Nothing already run'], 1, 'All statements in the group are undone together.'),
  q(5, 'Who decides `sender_id` for a normal user?', ['The request body', 'The JWT (logged-in user)', 'The receiver', 'MySQL default'], 1, 'Non-admins always get `sender_id` from the token.'),
  q(5, 'Does Tarik’s open dashboard update by itself after Amina pays him?', ['Yes, instantly', 'No, he must reload', 'Only after 24 hours', 'Only if he is an admin'], 1, 'Nummo has no live push.'),
  // 06
  q(6, 'Which status can no screen produce?', ['pending', 'completed', 'failed', 'All can'], 2, 'failed is only set through the API.'),
  q(6, 'Deleting a completed payment answers…', ['200', '403', '404', '409'], 3, 'Completed transactions cannot be deleted.'),
  q(6, 'Two pending payments total more than the balance. What happens when both are sent?', ['Both succeed', 'Only those that still fit succeed', 'Both are rejected at save time', 'The balance goes negative'], 1, 'Pending reserves nothing; each completion re-checks the balance.'),
  q(6, 'An amount of `12.555` answers…', ['201', '400', '409', '500'], 1, 'At most 2 decimals are allowed.'),
  q(6, 'When is a pending payment’s balance checked?', ['When saved', 'When it becomes completed', 'Every night', 'Never'], 1, 'At Send now, inside the same commit.'),
  // 07
  q(7, 'Amina asks Tarik for €8. Balances right after?', ['Amina €258, Tarik €112', 'Unchanged', 'Amina €258, Tarik €120', 'Amina €250, Tarik €112'], 1, 'A request moves no money.'),
  q(7, 'Who may change a request’s amount?', ['The payer', 'The requester', 'Either', 'Nobody'], 1, 'Only the requester, through the API.'),
  q(7, 'Tarik pays the same request twice. Second answer?', ['200', '400', '403', '409'], 3, 'This request is already paid.'),
  q(7, 'How is a paid request linked to its transaction?', ['A foreign key', 'The note text', 'The same id', 'A join table'], 1, '“Payment request #3: Coffee”.'),
  q(7, 'Can the requester delete a paid request?', ['No, 409', 'Yes, and the transaction stays', 'Yes, and the transaction is deleted too', 'Only an admin can'], 1, 'Deleting works in any status; the transaction remains.'),
  // 08
  q(8, 'Which field is NULL on a merchant payment?', ['sender_id', 'receiver_id', 'merchant_id', 'amount'], 1, 'The destination is `merchant_id`; `receiver_id` stays NULL.'),
  q(8, 'Amina pays Bingo Market €20 and picks Food. Stored category?', ['Shopping', 'Food', 'Uncategorized', 'Both'], 1, 'A chosen category wins over the merchant’s.'),
  q(8, 'Who sees a merchant payment row (besides admins)?', ['Sender and merchant', 'Only the sender', 'Everyone', 'Nobody'], 1, 'There is no receiver user.'),
  q(8, 'Which column does `merchants` NOT have?', ['name', 'category_id', 'balance', 'contact_email'], 2, 'Merchants have no money column.'),
  q(8, 'Amina pays Bingo Market €20 from the baseline. Her balance?', ['€250.00', '€230.00', '€270.00', '€214.10'], 1, '250.00 − 20.00.'),
  // 09
  q(9, 'At the baseline, which row can Tarik never see?', ['1', '2', '3', '5'], 2, 'Row 3 is Amina → Bingo Market.'),
  q(9, '`?status=done` answers…', ['200 with all rows', '400 status must be one of…', '404', '200 empty'], 1, 'Allowed: pending, completed, failed.'),
  q(9, 'What decides the − or + sign on the dashboard?', ['A sign column', 'Comparing sender_id with the viewer', 'Negative amounts', 'The category'], 1, 'Amounts are stored positive.'),
  q(9, 'After lesson 5, Amina filters Category: Food. Which ids?', ['6, 1', '1', '6, 5, 1', '6'], 0, 'Rows 1 and 6 are both Food.'),
  q(9, 'Who may use `?user_id=` to read someone else’s history?', ['Anyone', 'Admins only', 'Nobody', 'The receiver'], 1, 'For normal users it is overwritten with their own id.'),
  // 10
  q(10, 'Tarik’s Spent this month at the baseline?', ['€20.00', '€21.80', '€12.50', '€61.80'], 1, 'Rows 2 (20.00) and 4 (1.80).'),
  q(10, 'Who adds up Received and Spent?', ['MySQL', 'The browser', 'The API service', 'Frankfurter'], 1, '`dashboard.js` adds them from the transaction list.'),
  q(10, 'Which time zone decides “this month”?', ['Local time', 'UTC', 'Server time zone', 'The user’s profile setting'], 1, 'The browser’s `toISOString()` (UTC).'),
  q(10, 'Amina receives a paid €8 request. Does it appear in her spending chart?', ['Yes, as Uncategorized', 'No, the chart only sums payments she sent', 'Yes, as Bills', 'Only next month'], 1, 'Received money is never in your own chart; it shows as Uncategorized in the payer’s.'),
  q(10, 'Amina’s baseline Received this month?', ['€0.00', '€12.50', '€20.00', '€60.00'], 2, 'Row 2, Tarik → Amina €20.00.'),
  // 11
  q(11, 'Which currency are all balances stored in?', ['The display currency', 'EUR', 'USD', 'Whatever was sent'], 1, 'Everything is stored in euros.'),
  q(11, 'Which value is stored when Tarik switches to GBP?', ['His balance in pounds', 'users.currency = GBP', 'A conversion row', 'Nothing'], 1, 'Only the preference changes.'),
  q(11, 'Balance €250.00, rate 1 EUR = 1.10 USD. The “≈” line?', ['≈ US$250.00', '≈ US$275.00', '≈ US$227.27', '≈ US$261.00'], 1, '250 × 1.10 = 275.00.'),
  q(11, 'Rates are down. What status does conversion answer?', ['400', '404', '500', '503'], 3, '`ExchangeRateService` turns the failure into a 503.'),
  q(11, '`PUT /api/me {"currency":"XYZ"}` answers…', ['400', '200, stored', '409', '422'], 1, 'Any three letters are accepted; conversion fails later.'),
  // 12
  q(12, 'Which component returns 403 for Tarik on admin routes?', ['AuthMiddleware', 'RoleMiddleware', 'The router', 'UserDao'], 1, '`RoleMiddleware(\'admin\')`.'),
  q(12, 'Where is the user’s role read from on each request?', ['The users table', 'The JWT', 'localStorage only', 'The URL'], 1, 'That is why a role change waits for the next login.'),
  q(12, 'Deleting a user who took part in payments…', ['is refused', 'cascades and deletes those payments', 'moves the payments to the admin', 'corrects the other balances'], 1, '`ON DELETE CASCADE`, without balance correction.'),
  q(12, 'Is the hidden Admin menu a security control?', ['Yes', 'No, only comfort; the server enforces', 'Only on phones', 'Only for merchants'], 1, 'Swagger or curl skip the menu; RoleMiddleware does not.'),
  q(12, 'An admin creates category “Lab Disposable” twice. Second answer?', ['201', '200', '403', '409'], 3, 'A category with this name already exists.'),
  // 13
  q(13, 'Which log has a line for every request?', ['error.log', 'info.log', 'Both', 'Neither'], 1, 'info.log records every request with its status.'),
  q(13, 'A 409 “Only pending transactions can be changed” is which layer?', ['Authentication', 'State conflict in a service', 'Database', 'Exchange rate'], 1, '409 = valid request the current state refuses.'),
  q(13, 'Where is the real cause of a 500?', ['In the JSON response', 'In error.log', 'In info.log only', 'Nowhere'], 1, 'The client only gets a generic message.'),
  q(13, 'What is the first evidence to read?', ['The PHP code', 'The status code in the Network panel', 'error.log', 'MySQL tables'], 1, 'The status already tells you the layer.'),
  q(13, 'Which layer throws 401?', ['A service', 'AuthMiddleware', 'RoleMiddleware', 'PDO'], 1, 'Authentication lives in AuthMiddleware.'),
  // 14
  q(14, 'In payments, what is “authorization”?', ['Permission to read a record', 'The bank approving and holding a charge', 'Logging in', 'Settlement'], 1, 'Not the same as lesson 3’s authorization.'),
  q(14, 'What plays the role of settlement in Nummo?', ['A nightly batch', 'The instant COMMIT', 'A webhook', 'The admin'], 1, 'Both balances commit together, instantly.'),
  q(14, 'Which of these does Nummo NOT have?', ['A balance check', 'A ledger table', 'Provider events (webhooks)', 'Database transactions'], 2, 'No provider, so no events.'),
  q(14, 'After the capstone, how many rows are in `transactions`?', ['5', '6', '7', '8'], 3, 'Rows 6, 7 and 8 were added to the seed’s 5.'),
  q(14, 'Why does reconciliation matter even in Nummo?', ['It does not', 'Balances can drift from history (seed, admin edits, cascades)', 'To convert currency', 'To log in'], 1, 'A single-entry ledger with stored balances can disagree with itself.'),
];

export default { cards, drills, questions };
