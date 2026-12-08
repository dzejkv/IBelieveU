// Week 7 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 07).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-07'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-07', course: 'backend-basics', notes: 'notes.md',
  objective: 'Store passwords as hashes, log a member in once and give them a signed token, and check that token in one middleware before every protected route, with 401 for every way it can go wrong.',
  question: 'Lejla opens her token, changes `"role":"member"` to `"librarian"` and sends it back. The payload is readable by anyone. Why can she still not fool Shelfie?',
  explanation: `**Authentication** answers “who are you?” It fails with **401 Unauthorized** (a historical name: it means “not authenticated”). Next week, **authorization** answers “what may you do?” and fails with **403 Forbidden**.

**Passwords are never stored.** \`password_hash()\` turns \`shelfie-lab-pass\` into a 60-character bcrypt hash such as \`$2y$12$…\`: one-way (nobody can turn it back), **salted** (the same password hashed twice gives two different hashes, because a random salt is stored inside each one) and **slow on purpose** (cost 12, PHP 8.4's default: 2¹² rounds). \`password_verify()\` hashes the login attempt with the salt and cost from the stored hash and compares. Unknown email and wrong password get the **same** answer, so nobody can probe which accounts exist.

After a correct login the server could remember the member in a **session** (\`$_SESSION\` + a cookie, Week 2) or hand out a **token**. A JSON API with a separate frontend usually uses tokens: the server keeps nothing, and the client sends \`Authorization: Bearer <token>\` with every request. Shelfie's token is a **JWT**: \`header.payload.signature\`, each part base64url. The payload says who you are and until when (\`iat\`, \`exp\`, one hour later). Base64url is encoding, not encryption, so it never holds a secret.

The answer to the question: the **signature** is an HMAC-SHA256 of header and payload with \`JWT_SECRET\`, which only the server knows. Change one character of the payload and the signature no longer matches, so the token is rejected: 401 “Invalid authentication token”.

The check lives in **middleware**: code that runs before (or after) the route. \`AuthMiddleware::before()\` reads the header, lets php-jwt verify signature and expiry, and stores the member with \`Flight::set('member', …)\`. \`index.php\` puts the whole \`routes.php\` behind it in one \`Flight::group\`, so a new route is **protected by default**; only register and login are public. Writing the same check into every route (version 1) means one forgotten copy is an open door.

Beyond the lab: a password is one **factor** (something you know). **2FA** adds something you have, usually a phone app computing a 6-digit **TOTP** code from a shared secret and the current time (RFC 6238). **Single sign-on** lets one identity provider (Google, Microsoft, your university) log you in to many apps: OAuth 2.0 delegates access, OpenID Connect adds an ID token (a JWT) that says who you are. The app checks the provider's token, then issues its own, exactly as Shelfie does after a password.`,
  terms: [
    { term: 'Hash (bcrypt)', def: '`password_hash($pw, PASSWORD_DEFAULT)`: one-way, salted, slow. Check with `password_verify($attempt, $hash)`, never with `===` on a fresh hash.' },
    { term: 'JWT', def: 'JSON Web Token (RFC 7519): `header.payload.signature`. Readable by anyone, changeable by nobody without the secret.' },
    { term: 'Claims', def: 'The payload fields: Shelfie\'s own `member` (id, name, role) and the registered `iat` (issued at) and `exp` (expires).' },
    { term: 'Bearer token', def: 'Sent as `Authorization: Bearer eyJ…` (RFC 6750). Whoever holds it is treated as its owner until `exp`.' },
    { term: 'Middleware', def: 'A class with `before()` (and maybe `after()`) that Flight runs around a route or a group: `Flight::group(\'\', fn() => …, [new AuthMiddleware()])`.' },
    { term: '401 vs 403', def: '401: we do not know who you are (no, changed or expired token). 403: we know you, and the answer is no (Week 8).' },
  ],
  diagrams: [{
    title: 'Log in once, send the token every time',
    steps: [
      { label: 'POST /auth/login', sub: 'email + password' },
      { label: 'password_verify', sub: 'against the hash' },
      { label: 'Token', sub: 'signed with JWT_SECRET', kind: 'ok' },
      { label: 'GET /books', sub: '`Authorization: Bearer …`' },
      { label: 'AuthMiddleware', sub: 'signature + exp', kind: 'ext' },
      { label: 'Route', sub: 'runs', kind: 'ok' },
      { label: 'Bad token', sub: '401, route never runs', kind: 'stop' },
    ],
    note: 'The server stores no session. Every request carries its own proof, so the same token works from curl, Postman, the browser (Week 10) or a phone app.',
  }],
  walkthroughIntro: 'Set the lab to this week and reset it: `./backend-basics/lab/lab.sh week 7`, then `./backend-basics/lab/lab.sh reset`. Every seeded member\'s **test-only** password is `shelfie-lab-pass` (lab seed data, never a real password). In Postman, put the token in the **Authorization** tab, type “Bearer Token”; with curl add `-H "Authorization: Bearer $TOKEN"`.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh sql "SELECT id, role, LEFT(password_hash, 7) AS start, LENGTH(password_hash) AS len FROM members"`, then `… "SELECT COUNT(DISTINCT password_hash) AS different FROM members"`.', expected: 'Four rows, each starting `$2y$12$` (bcrypt, cost 12) and 60 characters long; Vedran is the `librarian`. `different` is **4**: the same password, four hashes, because each has its own salt.' },
    { actor: 'Lejla', screen: 'terminal', action: '`POST /auth/login` with `{"email":"Lejla@shelfie.test","password":"shelfie-lab-pass"}`. Then the same with password `x`, and with email `nobody@shelfie.test`.', expected: '200 `{"member":{"id":1,"name":"Lejla Hadžić","email":"lejla@shelfie.test","role":"member"},"token":"eyJ0eXAiOiJKV1Qi…"}` (the email is lowercased first). Both mistakes: 401 `{"error":"Invalid email or password"}`, word for word the same.' },
    { actor: 'Lejla', screen: 'jwt.io or terminal', action: 'Decode the middle part of the token: paste it into jwt.io, or `echo $TOKEN | cut -d. -f2 | base64 -d`.', expected: '`{"member":{"id":1,"name":"Lejla Hadžić","role":"member"},"iat":…,"exp":…}` with `exp − iat = 3600` (a raw `base64 -d` prints the name as `Had\\u017ei\\u0107`, PHP\'s JSON escapes; jwt.io shows the letters). No email, no hash: anyone can read this part.' },
    { actor: 'Lejla', screen: 'terminal', action: '`GET /books` without a token, then with her token, then `GET /auth/me`.', expected: '401 `{"error":"Missing authentication token"}`; 200 with the 6 books; 200 `{"id":1,"name":"Lejla Hadžić","role":"member"}`, read from the token, not from the database.' },
    { actor: 'Lejla', screen: 'terminal', action: 'Change `member` to `librarian` in the payload, keep header and signature, and send it to `GET /books`. Then send the token printed by `./backend-basics/lab/lab.sh php backend/scripts/expired-token.php` (signed by the server two hours ago).', expected: '401 `{"error":"Invalid authentication token"}` (the signature no longer matches); 401 `{"error":"Your session has expired. Please log in again"}`.' },
    { actor: 'Ana', screen: 'terminal', action: '`POST /auth/register` with `{"name":"Ana Perić","email":"ana@shelfie.test","password":"ana-secret-1","role":"librarian"}`, then log in as Ana. Also try a 5-character password.', expected: '201 `{"id":5,"name":"Ana Peri\\u0107","email":"ana@shelfie.test","joined_on":"2026-11-13"}` (no hash in the answer); her login says `"role":"member"`: the role in the body was ignored. Short password: 400 `password must be 8 to 72 characters`.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh logs`', expected: 'Lines such as `LOGIN member=1 role=member`, `LOGIN FAILED email=nobody@shelfie.test` and `ERROR GET /books 401 member=- role=- Missing authentication token`. The password and the token never appear.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/rest/services/AuthService.php (login and the token)', text: `$member = $this->members->findLogin($email);
if (!$member || $member['password_hash'] === null || !password_verify($password, $member['password_hash'])) {
    error_log("LOGIN FAILED email=$email");   // never the password
    throw new Unauthorized('Invalid email or password');
}

$payload = [
    'member' => ['id' => $member['id'], 'name' => $member['name'], 'role' => $member['role']],
    'iat' => $issuedAt,
    'exp' => $issuedAt + self::TOKEN_SECONDS,   // 3600: without exp a token is valid forever
];
return JWT::encode($payload, self::secret(), 'HS256');` },
      { label: 'PHP · backend/middleware/AuthMiddleware.php', text: `public function before(array $params): void
{
    $header = Flight::request()->getHeader('Authorization');
    if (!str_starts_with($header, 'Bearer ')) {
        throw new Unauthorized('Missing authentication token');
    }
    try {
        $decoded = JWT::decode(substr($header, 7), new Key(AuthService::secret(), 'HS256'));
    } catch (ExpiredException) {
        throw new Unauthorized('Your session has expired. Please log in again');
    } catch (UnexpectedValueException | DomainException | InvalidArgumentException) {
        throw new Unauthorized('Invalid authentication token');
    }
    Flight::set('member', (array) $decoded->member);
}` },
      { label: 'PHP · backend/index.php (public first, then one protected group)', text: `require_once __DIR__ . '/rest/routes/AuthRoutes.php';   // public: /auth/register, /auth/login

Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/routes.php';   // protected: AuthMiddleware runs before every route here
}, [new AuthMiddleware()]);` },
    ],
    tables: [
      { caption: 'Sessions or tokens?', head: ['', 'Session (Week 2)', 'Token (JWT)'], rows: [['The server keeps', '`$_SESSION`, found by the PHPSESSID cookie', 'nothing'], ['Each request', 'looks the session up', 'checks the signature'], ['Log out', 'delete the session: done', 'the token works until `exp`, so keep it short'], ['Fits', 'one server, pages from PHP', 'a separate frontend, mobile apps, several servers']] },
      { caption: 'Where the secrets live', head: ['Secret', 'Where', 'Never'], rows: [['Password', 'only its hash, in `members.password_hash`', 'in the database as text, in a log, in the token'], ['`JWT_SECRET`', 'an environment variable (`lab.sh` sets a lab-only one, 32+ characters)', 'in Git, in the frontend'], ['Token', 'the client; Week 10: the browser\'s localStorage', 'in a log or a URL']] },
    ],
  },
  lab: {
    prerequisites: prereqs(7, 'Log in as Lejla first and keep her token: `POST /auth/login` with `{"email":"lejla@shelfie.test","password":"shelfie-lab-pass"}` (test-only lab account).'),
    start: { head: ['Member', 'Role', 'Active loans'], rows: [['1 Lejla Hadžić', 'member', '2 (Dune, Matilda)'], ['2 Omar Kurtović', 'member', '0'], ['3 Sara Jukić', 'member', '1 (Coraline)'], ['4 Vedran Marić', 'librarian', '0']] },
    steps: [
      { actor: 'Lejla', do: 'With her token, `POST /loans` with `{"member_id":2,"book_id":4}`.', predict: 'Lejla is logged in and asks for a loan in Omar\'s name. What comes back?' },
      { actor: 'Lejla', do: 'With her token, `DELETE /books/6`.', predict: 'Should a member be able to do this?' },
      { actor: 'Lejla', do: 'With her token, `GET /members/3/loans` (Sara\'s).' },
      { actor: 'You', do: 'Send `GET /books` with the header `Authorization: eyJ…` (the token without the word `Bearer`).' },
    ],
    expected: [{ head: ['Request', 'Status', 'Body'], rows: [['Lejla borrows for Omar', '201', 'a new loan with `"member_id":2,"member":"Omar Kurtovi\\u0107"`: the body decided whose loan it is'], ['Lejla deletes book 6', '200', '`{"message":"Book deleted"}`'], ['Lejla reads Sara\'s loans', '200', 'Sara\'s Coraline loan'], ['Token without `Bearer `', '401', 'Missing authentication token']] }],
    explain: 'The first three are the gap that Week 7 leaves on purpose: the API now knows **who** Lejla is, but nothing checks **what** she may do. Every logged-in member can still do everything. Week 8 closes it with roles, ownership and the member id taken from the token.',
  },
  checks: [
    { predict: true, q: 'Lejla changes `"role":"member"` to `"librarian"` inside her token and sends it. What does she get?', options: ['200: she is a librarian now', '403 Forbidden', '401 Invalid authentication token'], answer: 2, why: 'The signature was computed over the original payload with `JWT_SECRET`. Observed: 401 “Invalid authentication token”. She cannot sign a new one without the secret.' },
    { q: 'Why does the login answer the same for an unknown email and a wrong password?', options: ['It is simpler to code', 'So that nobody can find out which emails have an account', 'Because PHP cannot tell them apart'], answer: 1, why: 'Different messages would let anyone test a list of emails and learn who is a member. The real reason still goes to the log (`LOGIN FAILED email=…`).' },
    { q: 'The same password is stored for four members. Why are the four hashes different?', options: ['A bug in password_hash', 'Each hash has its own random salt inside it', 'The member id is part of the password'], answer: 1, why: 'Observed: `COUNT(DISTINCT password_hash)` is 4. Salts stop precomputed tables and hide that two members share a password; `password_verify` reads the salt back out of the hash.' },
  ],
  misconception: {
    myth: 'A JWT is encrypted, so it is a safe place for the member\'s data.',
    truth: 'A JWT is **signed**, not encrypted. Anyone holding it can read the payload with one `base64 -d`. The signature only proves that the server issued it and nobody changed it. Put an id, a name and a role in it; never a password, a hash or anything private.',
  },
};
