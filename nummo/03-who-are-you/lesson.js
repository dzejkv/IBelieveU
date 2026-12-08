// Lesson 03 of "How Nummo Works". Observed in the lab (check-labs.sh, section 03).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-03'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-03', course: 'nummo', notes: 'notes.md', module: 1,
  objective: 'Follow a login to the JWT it creates, show how the middleware reads that token on every request, and explain why Tarik gets 200, 403 or 404 for three different transactions.',
  question: 'Nummo has no session on the server. So how does it know the next request is still Amina?',
  explanation: `After a correct password, the server hands the browser a signed note called a **JWT**. It says “this is user 2, Amina, role user”, and it is valid for 24 hours. The browser keeps it in \`localStorage\` and sends it with every request in the \`Authorization\` header.

Two different questions are answered on every request. **Authentication**: is this token real, and who does it belong to? **Authorization**: is *that* person allowed to see or change *this* record? A valid token only answers the first one.

A JWT is signed, not encrypted: anyone who copies it can read it **and use it** until it expires. That is why every screenshot in this course hides it.`,
  terms: [
    { term: 'Authentication', def: 'Proving who you are. In Nummo: email + password once, then the JWT on every request (`AuthMiddleware`). Failure = `401`.' },
    { term: 'Authorization', def: 'Deciding what you may do. In Nummo: the admin role check (`RoleMiddleware`) and ownership checks in the services (`assertCanAccess()`). Failure = `403`.' },
    { term: 'JWT', def: 'JSON Web Token: three base64 parts (header.payload.signature). Nummo signs it with HS256 and a server secret, so any change to the payload breaks the signature.' },
  ],
  diagrams: [{
    title: 'Two gates on every protected request',
    steps: [
      { label: '`Authorization: Bearer …`', sub: 'added by `api.js`' },
      { label: 'Gate 1: AuthMiddleware', sub: 'missing / fake / expired → **401**', kind: 'stop' },
      { label: '`Flight::get(\'user\')`', sub: '{ id, name, email, role }' },
      { label: 'Gate 2: service', sub: 'not yours → **403**, missing → **404**', kind: 'stop' },
      { label: '200 + data', kind: 'ok' },
    ],
  }],
  walkthrough: [
    { actor: 'Amina', screen: 'Log in', action: 'Log in with a wrong password first, then with `User123!`.', expected: 'First a red message “Wrong email or password”. Then the Dashboard.' },
    { actor: 'Amina', screen: 'DevTools → Application', action: 'Open **Local Storage** for `http://localhost:8190`. Look, but do not copy or show the value.', expected: 'Two keys: `nummo_token` (the JWT) and `nummo_user` (her name, email and role).' },
    { actor: 'Amina', screen: 'DevTools → Network', action: 'Click the `transactions` request → **Headers**.', expected: 'A request header `Authorization: Bearer eyJ…`. Blur it in any screenshot.' },
    { actor: 'Tarik', screen: 'Transactions', action: 'In the second address, log in as Tarik and open **Transactions**.', expected: 'Four rows, including Amina’s €12.50 “Lunch” (he received it), but **not** Amina’s €35.90 at Bingo Market.' },
  ],
  appLink: { label: 'Open Log in', hash: '/#login' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/auth/login', note: 'Public. Right password → `200 { token, user }`. Wrong password **or** unknown email → the same `401 {"error":"Wrong email or password"}`.' },
      { method: 'GET', route: '/api/transactions/3', note: 'As Tarik: `403 {"error":"You do not have access to this transaction"}`.' },
      { method: 'GET', route: '/api/transactions', note: 'Without a token: `401 {"error":"You need to log in first"}`.' },
    ],
    code: [
      { file: 'backend/services/AuthService.php', what: '`login()` → `UserDao::getByEmail()` → `password_verify()`. On success `createToken()` puts `id, name, email, role` in the payload with `exp` = now + 24 h.' },
      { file: 'backend/middleware/AuthMiddleware.php', what: 'reads `Authorization: Bearer <token>`; no header → 401; then `userFromToken()` → `JWT::decode()`; a bad signature → 401 “Invalid token…”, expired → 401 “Your session has expired…”.' },
      { file: 'backend/services/BaseService.php', what: '`assertCanAccess($user, $isOwner)`: admins pass; others pass only if they own the record, otherwise `403`.' },
      { file: 'backend/services/TransactionService.php', what: '`getByIdFor()`: owner = you are the `sender_id` or the `receiver_id`.' },
      { file: 'frontend/js/api.js', what: 'on any `401` it logs out, shows “Your session has expired…” and goes to `#login`.' },
    ],
    db: [
      { op: 'SELECT', table: 'users', what: 'login only: the row with the password hash, by email.' },
      { op: '—', table: '', what: 'checking a token reads **no** table at all: the signature is checked with the secret. Then the requested record is read to check ownership.' },
    ],
    excerpts: [
      { label: 'Decoded JWT payload (the middle part, signature not shown)', text: '{"iat":1794512165,"exp":1794598565,\n "user":{"id":2,"name":"Amina Hodzic","email":"amina@nummo.com","role":"user"}}' },
    ],
    tables: [{ caption: 'Same caller, different records (Tarik, logged in)', head: ['Request', 'Answer', 'Why'], rows: [['`GET /api/transactions/1`', '200', 'he is the receiver of Amina’s €12.50 Lunch'], ['`GET /api/transactions/3`', '403', 'Amina → Bingo Market: he is neither sender nor receiver'], ['`GET /api/transactions/999`', '404', 'no such row (the existence check runs before the access check)'], ['`GET /api/transactions` with no token', '401', 'gate 1 stops it'], ['`GET /api/transactions` with `abc.def.ghi`', '401', '“Invalid token, please log in again”']] }],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Tarik logged in at `http://127.0.0.1:8190`.', 'Swagger at `http://localhost:8190/docs/` (or curl).'],
    start: { head: ['Transaction (fixture)', 'Sender → receiver', 'Tarik involved?'], rows: [['#1 Lunch €12.50', 'Amina → Tarik', 'yes, receiver'], ['#3 Groceries €35.90', 'Amina → Bingo Market', 'no']] },
    steps: [
      { actor: 'Signed out', do: 'In Swagger, without **Authorize**, run `GET /api/transactions`.', predict: 'Status code and message.' },
      { actor: 'Tarik', do: 'Log in with `POST /api/auth/login` (`tarik@nummo.com`, `User123!`), click **Authorize**, paste the token. Run `GET /api/transactions`.' },
      { actor: 'Tarik', do: 'Run `GET /api/transactions/1`, then `GET /api/transactions/3`, then `GET /api/transactions/999`.', predict: 'The three status codes, before you click.' },
    ],
    expected: [{ head: ['Request', 'Expected'], rows: [['Signed out', '`401 {"error":"You need to log in first"}`'], ['Signed in, list', '`200`, four transactions: ids 5, 4, 2, 1'], ['#1', '`200`'], ['#3', '`403 {"error":"You do not have access to this transaction"}`'], ['#999', '`404 {"error":"Transaction not found"}`']] },
      {"caption":"Answer key","head":["Request","Expected"],"rows":[["No token","`401 {\"error\":\"You need to log in first\"}`"],["Tarik, list","`200`, ids 5, 4, 2, 1"],["Tarik, `/transactions/1`","`200`"],["Tarik, `/transactions/3`","`403 {\"error\":\"You do not have access to this transaction\"}`"],["Tarik, `/transactions/999`","`404 {\"error\":\"Transaction not found\"}`"],["Edited token","`401 {\"error\":\"Invalid token, please log in again\"}`"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["The 404 comes before the access check (`getById()` runs first), so a missing id never leaks whether you would have had access."],["Every 401 and 403 is also written to `error.log` (lesson 13)."]]},
    ],
    explain: 'Tarik’s list has four rows: 5 (pending €40 from Amina), 4 (his bus ticket), 2 (his concert ticket to Amina) and 1 (Amina’s lunch). Only #3 is not his, and that is exactly the one that answers 403.',
    links: [{ label: 'Open Swagger', hash: '/docs/' }, { label: 'Tarik: Transactions', hash: '/#transactions', as: 'tarik' }],
  },
  checks: [
    { predict: true, q: 'Tarik is logged in and requests Amina’s Bingo Market payment, `GET /api/transactions/3`. What comes back?', options: ['200, any logged-in user can read it', '401, he is not logged in', '403, he is logged in but it is not his', '404, it is hidden'], answer: 2, why: 'The token is fine (authentication passes), but `assertCanAccess()` finds he is neither sender nor receiver (authorization fails) → 403.' },
    { q: 'Login answers the same message for a wrong password and for an unknown email. Why?', options: ['It is a bug', 'So nobody can find out which emails have accounts', 'Because both are 404'], answer: 1, why: 'The comment in `AuthService::login()` says so: one message for both cases stops account guessing.' },
    { q: 'Someone changes `"role":"user"` to `"role":"admin"` inside Amina’s token. What happens on the next request?', options: ['She becomes admin', '401: the signature no longer matches', '403'], answer: 1, why: 'The payload is signed with the server secret. Changing one character breaks the signature, so `JWT::decode()` throws and the middleware answers “Invalid token, please log in again”.' },
  ],
  misconception: {
    myth: 'Logged in means allowed.',
    truth: 'A valid token only proves **who** you are (401 vs. not 401). Each record is then checked separately: Tarik is logged in, yet `/api/transactions/3` gives him 403. Hiding a row in the list is not the protection; the check in the service is.',
  },
  docsNote: 'The 403 for another user’s transaction is also written to `error.log` (with user and role); see lesson 13. The token in `localStorage` is readable by any script on the page, which is a known trade-off of storing JWTs there.',
};
