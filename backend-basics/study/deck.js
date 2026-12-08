// Backend Basics study deck: flashcards, drills and extra practice questions for study/?course=backend-basics
// (format in assets/study.js). Drill answers are computed from the rules the lessons teach and from the Shelfie
// lab: the seed rows in ../lab/shelfie.sql, the fee rule in utils/fees.php, the services and the middleware.
import { pick, int, shuffle } from '../../assets/study-engine.js';

const card = (week, slug, front, back, core) =>
  ({ id: `bb-${String(week).padStart(2, '0')}-${slug}`, week, front, back, ...(core ? { core: true } : {}) });
const q = (week, text, options, answer, why) => ({ week, q: text, options, answer, why });

// ---- Shelfie, as seeded (lab/shelfie.sql) and as the services decide (lab "today" is 2026-11-13) -------------
const MEMBERS = {
  1: { name: 'Lejla Hadžić', role: 'member' },
  2: { name: 'Omar Kurtović', role: 'member' },
  3: { name: 'Sara Jukić', role: 'member' },
  4: { name: 'Vedran Marić', role: 'librarian' },
};
const BOOKS = {
  1: { title: 'Dune', onLoan: true }, 2: { title: 'The Hobbit', onLoan: false }, 3: { title: 'Matilda', onLoan: true },
  4: { title: 'The Little Prince', onLoan: false }, 5: { title: 'Coraline', onLoan: true }, 6: { title: 'Frankenstein', onLoan: false },
};
const LOANS = {
  1: { member: 1, book: 1, due: '2026-11-15', returned: null },
  2: { member: 1, book: 3, due: '2026-11-17', returned: null },
  3: { member: 2, book: 2, due: '2026-10-24', returned: '2026-10-20' },
  4: { member: 3, book: 5, due: '2026-11-03', returned: null },
};
const MAX_ACTIVE = 2, LOAN_DAYS = 14, GRACE = 2, PER_DAY = 0.25, CAP = 5;
const activeLoans = m => Object.values(LOANS).filter(l => l.member === m && !l.returned).length;

/** utils/fees.php: two days of grace, then €0.25 a day, never more than €5.00. */
export const lateFee = days => (days <= GRACE ? 0 : Math.min(CAP, (days - GRACE) * PER_DAY));
const euro = n => n.toFixed(2);
const feeAnswers = n => [euro(n), `€${euro(n)}`, `${euro(n)}€`, `${euro(n)} €`, String(n)];

const DAY = 864e5;
const toDate = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const addDays = (iso, n) => new Date(toDate(iso) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
const isId = v => typeof v === 'number' ? Number.isInteger(v) && v >= 1 : /^[1-9][0-9]*$/.test(v);

/** LoanService::borrow before Week 8 (no actor): the status and the JSON error it answers. */
function borrow(memberId, bookId) {
  if (!isId(memberId)) return [400, 'member_id must be a whole number of at least 1'];
  if (!isId(bookId)) return [400, 'book_id must be a whole number of at least 1'];
  const m = MEMBERS[memberId], b = BOOKS[bookId];
  if (!m) return [404, `Member ${memberId} not found`];
  if (!b) return [404, `Book ${bookId} not found`];
  if (b.onLoan) return [409, `${b.title} is already on loan`];
  if (activeLoans(+memberId) >= MAX_ACTIVE) return [409, `${m.name} already has ${MAX_ACTIVE} books; return one first`];
  return [201, null];
}

// Self-check of the rules against the lessons' numbers (runs on import; the deck test imports this file).
for (const [d, fee] of [[0, 0], [2, 0], [3, 0.25], [10, 2], [22, 5], [40, 5]]) {
  if (lateFee(d) !== fee) throw new Error(`lateFee(${d}) should be ${fee}`);
}
if (addDays('2026-11-01', 14) !== '2026-11-15' || daysBetween('2026-11-03', '2026-11-13') !== 10) throw new Error('date helpers');
if (borrow(1, 4)[0] !== 409 || borrow(2, 1)[0] !== 409 || borrow(2, 4)[0] !== 201 || borrow('abc', 4)[0] !== 400) throw new Error('borrow rules');

export default {
  cards: [
    // ---------------------------------------------------------------- Week 1: how the web works
    card(1, 'internet-web', 'Internet vs Web?', 'The **Internet** is the network of connected devices. The **Web** is one service running on it: browsers and servers exchanging pages and data over HTTP. Email and SSH also use the Internet but are not the Web.'),
    card(1, 'client-server', 'What is the **client–server** model?', 'The client (browser, app, `curl`) sends a request; the server answers with one response. One request, one response; the server never starts the conversation in plain HTTP.', 1),
    card(1, 'url-parts', 'Name the parts of `http://127.0.0.1:8250/books?q=the`.', 'Protocol `http`, host `127.0.0.1`, port `8250`, path `/books`, query string `q=the` (after the `?`).', 1),
    card(1, 'dns', 'What does **DNS** do?', 'Turns a name such as `example.com` into the IP address the client actually connects to. `localhost` needs no lookup: it is `127.0.0.1`, this machine.'),
    card(1, 'port', 'What is a **port**, and the usual numbers?', 'A numbered door on one machine so many services can share it: 80 HTTP, 443 HTTPS, 3306 MySQL, 22 SSH, 8080 a common development port. No port in an `http://` URL means 80.'),
    card(1, 'https', 'What does **HTTPS** add to HTTP?', 'The same HTTP inside a TLS-encrypted connection (TLS replaced SSL), so nobody on the way can read passwords or change the page. Required for logins and payments.'),
    card(1, 'request-parts', 'What are the parts of an HTTP **request**?', 'Request line (method, path, version: `GET /books/2 HTTP/1.1`), headers (`Host`, `Content-Type`, `Authorization`…), an empty line, then an optional body (JSON for POST/PUT).'),
    card(1, 'response-parts', 'What are the parts of an HTTP **response**?', 'Status line (`HTTP/1.1 200 OK`), headers (`Content-Type: application/json`…), an empty line, then the body. Read the status line first.'),
    card(1, 'methods', 'What does each HTTP method do?', '`GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes part, `DELETE` removes. `HEAD` is a GET without the body; `OPTIONS` asks what is allowed.', 1),
    card(1, 'status-classes', 'What do the status classes 2xx, 3xx, 4xx and 5xx mean?', '2xx it worked, 3xx go somewhere else (redirect), 4xx the client asked for something wrong, 5xx the server failed while the request was fine.', 1),
    card(1, 'codes-common', 'Name the common status codes.', '200 OK, 201 Created, 204 No Content, 301/302 redirect, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 405 Method Not Allowed, 409 Conflict, 500 Internal Server Error, 503 Service Unavailable.'),
    card(1, 'no-status', '`curl` prints nothing and exits with code 7. What happened?', 'It could not connect: nothing listens on that host and port. There is no status code at all, because a status code needs a server that answers.'),
    card(1, 'myth-404', 'Does a 404 mean the server is down?', 'No. A 404 is an answer: the server is up and has nothing at that path. A server that is down gives no status at all.', 1),
    card(1, 'host-header', 'What is the `Host` header for?', 'It says which site the client wants, so one server (one IP) can host many sites. HTTP/1.1 requires it.'),
    card(1, 'content-type', 'What does `Content-Type` say?', 'What the body is: `text/html`, `application/json`, `text/css`. A request sends it when it has a body; a response sends it so the client knows how to read it.'),
    card(1, 'static-dynamic', 'Static vs dynamic page?', 'Static: the same file for everyone, served as it is (HTML, CSS, images). Dynamic: built per request by code (PHP) from data, e.g. a list of the books on loan right now.'),
    card(1, 'frontend-backend', 'Frontend vs backend?', 'The frontend runs in the visitor\'s browser (HTML, CSS, JS) and can be read, changed and skipped. The backend runs on the server and holds the data, the rules and the secrets.', 1),
    card(1, 'check-backend', 'Why must the backend check input even when the page already does?', 'Anyone can send a request without the page (`curl`, Postman, DevTools). Checks in the page are convenience; only checks on the server protect data and money.'),
    card(1, 'no-secrets-frontend', 'Why never put a password or API key in frontend code?', 'Every visitor downloads the frontend and can read it (View Source, DevTools). Secrets belong in the backend\'s environment.'),
    card(1, 'curl', 'What is `curl -i` useful for?', 'It sends one HTTP request from the terminal and prints the status line and headers (`-i`) plus the body. `-X POST` picks the method, `-H` adds a header, `-d` sends a body.'),
    card(1, 'devtools-network', 'Where do you see a page\'s requests in the browser?', 'DevTools → Network: each request with its method, URL, status, headers, body and timing.'),
    card(1, 'stateless', 'What does "HTTP is stateless" mean?', 'Each request stands alone; the server does not remember the previous one. Logins work by sending something with every request (a cookie or a token).'),
    card(1, 'get-safe', 'Which methods are **safe** and which **idempotent**?', 'Safe (change nothing): GET, HEAD, OPTIONS. Idempotent (repeating gives the same result): those plus PUT and DELETE. POST is neither: two POSTs create two things.'),

    // ---------------------------------------------------------------- Week 2: PHP and three tiers
    card(2, 'server-side', 'Where does PHP run, and what reaches the browser?', 'On the server, once per request. The browser receives only the output (HTML or JSON), never the PHP code.'),
    card(2, 'shared-nothing', 'What is PHP\'s **shared-nothing** model?', 'Every request runs the script from scratch with empty variables. Anything that must survive goes in a database, a session or a token, never in a variable.', 1),
    card(2, 'strict-types', 'What does `declare(strict_types=1);` do?', 'As the file\'s first statement, typed function calls made **from that file** reject the wrong type with a `TypeError` instead of converting (`lateFee("10")` fails).'),
    card(2, 'loose-strict', '`==` vs `===` in PHP?', '`==` converts types first (`"7" == 7` is true, `null == 0` is true); `===` also compares the type (`"7" === 7` is false). Use `===` and `!==`.', 1),
    card(2, 'php8-compare', 'In PHP 8, is `"abc" == 0` true?', 'No. Since PHP 8 a non-numeric string is compared with a number as a string, so `"abc" == 0` is false (in PHP 7 it was true).'),
    card(2, 'match', 'Why `match` instead of `switch`?', '`match` is an expression that returns a value, compares with `===`, never falls through (no `break`), and throws `UnhandledMatchError` if nothing matches and there is no `default`.'),
    card(2, 'quotes', 'Single vs double quotes in PHP?', 'Double quotes interpolate variables (`"Book $id"` → `Book 7`); single quotes do not (`\'Book $id\'` stays as written).'),
    card(2, 'concat', 'How do you join strings in PHP?', 'With `.` (`$a . $b`). `+` is only for numbers.'),
    card(2, 'null-coalescing', 'What does `$_GET[\'q\'] ?? null` do?', 'Gives the value if the key exists and is not null, otherwise the right side, without a warning for a missing key.'),
    card(2, 'superglobals', 'What are `$_GET`, `$_POST` and `$_SERVER`?', 'Arrays PHP fills per request: the query string, a form body, and server and request details (method, URI, headers). A JSON body is read from `php://input` instead.'),
    card(2, 'json-encode', 'What does `json_encode` turn PHP values into?', 'An associative array → JSON object, a list → JSON array, `null` → `null`, `true` → `true`, and `2.0` → `2`. `json_decode($s, true)` goes back to arrays.'),
    card(2, 'three-tier', 'What are the three tiers of a web app?', 'Presentation (the browser: HTML/CSS/JS), application (the PHP server: rules), data (the MySQL server: storage). Each can run on a different machine.', 1),
    card(2, 'tier-layer', 'Tier vs layer?', 'A **tier** is where code runs (browser, PHP server, MySQL server). A **layer** is how the backend code is split (routes, services, DAO).'),
    card(2, 'layers-jobs', 'What is each backend layer\'s job?', '**Route**: read the request, call one service method, answer JSON. **Service**: validate, apply rules, calculate. **DAO**: run prepared SQL and return arrays or null.', 1),
    card(2, 'layer-never', 'What must each layer never do?', 'Routes: no SQL, no rules. Services: no SQL, no `$_GET`, no `echo`, no status codes. DAOs: no rules, no JSON.'),
    card(2, 'why-layers', 'Why split code into layers?', 'Each rule lives in one place, each part can be tested alone (a service with fake DAOs), and one part can change (MySQL → another DB, web → mobile client) without touching the others.'),
    card(2, 'fee-rule', 'What is Shelfie\'s late-fee rule?', 'Two days of grace, then €0.25 per extra day, never more than €5.00. 3 days late = €0.25, 10 days = €2.00, 22 or more = €5.00.', 1),
    card(2, 'loan-rules', 'What are Shelfie\'s loan rules?', 'A member holds at most 2 active loans, a loan lasts 14 days, a book is lent to one member at a time, and a book with loan history is never deleted.'),
    card(2, 'typeerror', 'A file with `strict_types` calls `lateFee("10")` where `lateFee(int $d)`. What happens?', 'A `TypeError`: the string is not converted to an int. Without `strict_types` in the **calling** file, PHP would silently convert it.'),
    card(2, 'post-secure', 'Is data sent with POST secure because it is not in the URL?', 'No. POST only keeps it out of the URL. Without HTTPS anyone on the network can read it, and anyone can send any POST with `curl`.'),
    card(2, 'echo-json', 'How does a plain PHP script answer JSON?', '`header(\'Content-Type: application/json\');` then `echo json_encode($data);`. Flight wraps this in `Flight::json()`.'),

    // ---------------------------------------------------------------- Week 3: DAO and PDO
    card(3, 'dao', 'What is a **DAO**?', 'A Data Access Object: one class per table holding all its SQL (`MemberDao`, `BookDao`, `LoanDao` extend `BaseDao`). The rest of the app calls methods, never writes SQL.', 1),
    card(3, 'pdo', 'What is **PDO**?', 'PHP Data Objects: PHP\'s database extension with one API for many databases (MySQL, PostgreSQL, SQLite), prepared statements and transactions.'),
    card(3, 'dsn', 'What is a **DSN**?', 'The connection string: `mysql:host=db;dbname=shelfie;charset=utf8mb4` says driver, server, database and character set. User and password are separate arguments.'),
    card(3, 'utf8mb4', 'Why `charset=utf8mb4`?', 'It stores every Unicode character, including č, ž and emoji. MySQL\'s old `utf8` stops at 3 bytes.'),
    card(3, 'pdo-options', 'Which two PDO options does every connection set?', '`PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION` (a failed query throws instead of returning false) and `PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC` (rows are arrays keyed by column name).'),
    card(3, 'injection', 'What is **SQL injection**?', 'Input glued into the SQL text changes the query itself. `\' OR \'1\'=\'1` as an email turns `WHERE email = \'…\'` into a condition that is always true.', 1),
    card(3, 'prepared', 'How does a **prepared statement** stop injection?', '`prepare()` sends the SQL with placeholders first; `execute([...])` sends the values separately. A value can never change the query, it is only ever a value.', 1),
    card(3, 'placeholders', 'Named vs positional placeholders?', 'Named: `WHERE id = :id` + `execute([\'id\' => 7])`. Positional: `WHERE id = ?` + `execute([7])`. Do not mix them in one query.'),
    card(3, 'placeholder-limit', 'Can a table or column name be a placeholder?', 'No, placeholders are only for **values**. Names must come from a fixed list in the code (Shelfie\'s writable-columns list).'),
    card(3, 'fetch', 'What does `fetch()` return when no row matches?', '`false`, not `null`. A DAO turns it into `null` (`$row ?: null`) so callers can use `??`.', 1),
    card(3, 'fetchall', 'What does `fetchAll()` return?', 'Every row as an array of arrays, or `[]` when there are none.'),
    card(3, 'rowcount', 'What does `rowCount()` report?', 'How many rows an INSERT, UPDATE or DELETE changed. MySQL counts only rows whose values really changed, so repeating the same UPDATE reports 0.'),
    card(3, 'lastinsertid', 'What does `lastInsertId()` return?', 'The id MySQL gave the row just inserted, as a **string**. Cast it: `(int) $pdo->lastInsertId()`.'),
    card(3, 'transaction', 'What is a **transaction**, in PDO calls?', '`beginTransaction()` … `commit()` saves several changes together; on an exception `rollBack()` undoes them all. Borrowing marks the book on loan and inserts the loan in one transaction.', 1),
    card(3, 'atomic-update', 'How do you "take the book only if it is free" safely?', 'One statement: `UPDATE books SET on_loan = 1 WHERE id = ? AND on_loan = 0`. `rowCount()` 0 means someone else was first. Reading, checking in PHP, then updating lets two requests both pass.'),
    card(3, 'writable', 'Why does the generic `insert()` drop unknown keys like `is_admin`?', 'Column names cannot be placeholders, so it only uses keys from the DAO\'s own writable-columns list. Anything else in the request is ignored, so a client cannot set it.'),
    card(3, 'secrets-env', 'Where do the database password and host belong?', 'In environment variables read by a config class, not in the code or Git.'),
    card(3, 'least-privilege-db', 'Which MySQL account should the app use?', 'Its own account with only SELECT, INSERT, UPDATE, DELETE on its database (`shelfie_app`), never root, so a bug or injection cannot DROP tables.'),
    card(3, 'base-dao', 'What goes in `BaseDao`?', 'What every table needs: the shared connection (`static`, opened once per request), `findById`, `findAll`, a generic `insert`/`update`/`delete`, and `transaction()`.'),
    card(3, 'escape-myth', 'Is escaping quotes in the input enough to stop SQL injection?', 'No. Hand-made escaping misses cases (other encodings, numbers without quotes, LIKE patterns). Prepared statements fix it at the root.'),
    card(3, 'one-connection', 'Why share one PDO connection per request?', 'Opening a connection is slow, and transactions only work when all their statements use the same connection.'),

    // ---------------------------------------------------------------- Week 4: services
    card(4, 'service', 'What does a **service** do?', 'One class per area (members, books, loans): validates input, applies the business rules, calculates, and calls DAOs. No SQL, no HTTP.', 1),
    card(4, 'validation-rule', 'Validation vs business rule?', '**Validation** checks one value on its own (required, length, whole number, email). A **business rule** needs the data: does it exist, is it free, is the member under the limit?', 1),
    card(4, '400-404-409', '400 vs 404 vs 409?', '**400** the input is malformed (`member_id: "abc"`). **404** the thing does not exist (member 99). **409** the input is valid but the current state refuses it (Dune is out; Lejla already has 2 books).', 1),
    card(4, 'exceptions', 'How does a service report a problem?', 'It throws an exception that carries a status: `BadInput` 400, `NotFound` 404, `Conflict` 409 (later `Unauthorized` 401, `Forbidden` 403, `Unavailable` 503). It never returns `false` or an error array.'),
    card(4, 'order', 'In which order does `borrow()` check things?', 'Validate both ids → member exists → book exists → book not on loan → member under the limit → one transaction for the writes.', 1),
    card(4, 'server-set', 'Which values does the client never set?', 'Server-set values: `due_on`, `borrowed_on`, `joined_on`, `on_loan` (later `role`). A value sent for them is dropped.', 1),
    card(4, 'email-normalize', 'How are emails compared?', 'Lowercase and trimmed (`strtolower(trim(...))`), so `Lejla@Shelfie.test ` finds the same member.'),
    card(4, 'one-place', 'Where does "max 2 active loans" live?', 'Once, as a constant: `LoanService::MAX_ACTIVE_LOANS = 2`. Changing the rule is one edit.'),
    card(4, 'di', 'What is **dependency injection** here?', 'A service receives its DAOs through the constructor (`new LoanService($loans, $members, $books)`), with real DAOs as defaults. A test passes fakes instead.'),
    card(4, 'fake-dao', 'Why can the 2-loan rule be tested with MySQL stopped?', 'The fake DAOs override every method the rule calls, so no query runs. The test checks the exact message, so it cannot pass for the wrong reason.'),
    card(4, 'validator', 'What does Shelfie\'s `Validator` return?', 'The clean value (trimmed text, an int, a lowercase email) or it throws `BadInput` with a readable message such as `member_id must be a whole number of at least 1`.'),
    card(4, 'double-check', 'Why does `markOnLoan()` run again inside the transaction after the service checked `on_loan`?', 'Two requests can pass the first check at the same moment. The conditional UPDATE is the real lock: 0 rows changed means someone else took it → 409.'),
    card(4, 'whole-request', 'Why not pass the whole request array to the DAO?', 'Extra keys could set columns the client must not touch. The service builds the row from validated fields only.'),
    card(4, 'giveback', 'What does returning a loan answer?', 'The loan with `returned_on` set, plus `days_late` and `late_fee` (0 within the grace days). Returning it again is 409 `Loan N was already returned on …`.'),
    card(4, 'delete-book', 'When may a book be deleted?', 'Only when it is not on loan (409 `… is on loan`) and has no loan history (409 `… has loan history and cannot be deleted`).'),
    card(4, 'thin-routes', 'Why keep rules out of routes?', 'A second client (CLI, mobile app, test) would have to copy them. In the service, every caller gets the same rules.'),
    card(4, 'form-myth', 'If the form checks the input, does the server need to?', 'Yes. The form runs only in the browser; any request can arrive without it. Every check that protects data or money must be in the service.'),
    card(4, 'sara-fee', 'Sara returns Coraline 10 days late. What fee?', '€2.00: 10 − 2 grace days = 8 chargeable days × €0.25. JSON shows `late_fee: 2`.'),
    card(4, 'conflict-race', 'Two members click Borrow on The Hobbit at the same moment. What do they get?', 'One gets 201. For the other, `markOnLoan()` changes 0 rows inside the transaction, so the service throws `Conflict` → 409 `The Hobbit is already on loan`.'),
    card(4, 'member-join', 'What does `MemberService::join` check?', 'Name 2–80 characters (400), a valid email (400), the email not already used (409 `… is already a member`). `joined_on` is today, set by the server.'),
    card(4, 'service-no-http', 'Why must a service never set a status code or read `$_GET`?', 'Then a CLI script or a test can call it without HTTP. It throws an exception carrying the status; the route layer turns that into the response.'),

    // ---------------------------------------------------------------- Week 5: routes
    card(5, 'presentation', 'What is the presentation layer of a REST API?', 'The routes: read the request (path, query, body), call one service method, answer JSON with a status. Nothing else.'),
    card(5, 'micro-framework', 'Micro-framework vs full-stack framework?', 'A micro-framework (FlightPHP, Slim) gives routing, request and response, little else. A full-stack one (Laravel, Symfony) adds an ORM, auth, templates, queues.'),
    card(5, 'composer', 'What is **Composer**, and what goes in Git?', 'PHP\'s package manager. `composer.json` (what you want) and `composer.lock` (exact versions) go in Git; `vendor/` does not (`composer install` rebuilds it).', 1),
    card(5, 'front-controller', 'What is a **front controller**?', 'One file every request enters through (`index.php`); `.htaccess` or `server.php` sends every URL that is not a real file to it. `Flight::start()` is its last line.'),
    card(5, 'route-syntax', 'Write a Flight route for one book.', '`Flight::route(\'GET /books/@id:[0-9]+\', function ($id) { Flight::json(Flight::books()->get((int) $id)); });`'),
    card(5, 'path-query-body', 'Path vs query vs body: what is each for, and how does Flight read it?', 'Path identifies one thing (`@id` → function argument). Query filters a list (`Flight::request()->query[\'q\']`). Body is the data to save (`Flight::request()->data->getData()`).', 1),
    card(5, 'flight-json', 'What does `Flight::json($data, 201)` do?', 'Encodes the array as JSON, sets `Content-Type: application/json` and the status (default 200).'),
    card(5, 'rest-rules', 'What are the REST URL conventions?', 'Plural nouns (`/books`), the method is the verb, an id in the path for one item, filters in the query, an action as a sub-path (`PUT /loans/4/return`), nested ownership (`/members/3/loans`).', 1),
    card(5, 'verbs-in-url', 'What is wrong with `GET /getBook?id=2`?', 'A verb in the URL and the id in the query. REST: `GET /books/2`.'),
    card(5, '201', 'Which status for a successful POST that creates something?', '201 Created, with the new object in the body.', 1),
    card(5, '405', 'When is the answer 405?', 'The path exists but not with that method (`PATCH /books/2`). Shelfie maps `methodNotFound` so it is JSON too.'),
    card(5, 'regex-404', 'Why does `GET /books/abc` get 404 without the service running?', '`@id:[0-9]+` matches only digits, so no route matches and `notFound` answers `No route for GET /books/abc`.'),
    card(5, 'error-handler', 'What does `Flight::map(\'error\', …)` do?', 'One place turns every uncaught exception into `{"error": "…"}`: a service exception keeps its status and message; anything else is 500 with a general message, details only in the log.', 1),
    card(5, '500-details', 'MySQL is down. What does the visitor see, and where are the details?', '500 `{"error":"Something went wrong on the server"}`. The `PDOException` with file and line is in the server log, never in the response.'),
    card(5, 'no-try-catch', 'Should every route have its own try/catch?', 'No. Services throw, routes stay one line of work, and the error handler catches everything once. Copied try/catch is how one gets forgotten.'),
    card(5, 'json-header', 'A POST body arrives empty in Flight. Usual cause?', 'The client forgot `Content-Type: application/json`, so the body was not parsed as JSON.'),
    card(5, 'echo-vs-json', 'Why not `echo json_encode(...)` in a Flight route?', 'No JSON header and no status. `Flight::json()` sets both.'),
    card(5, 'start-last', 'What happens to routes defined after `Flight::start()`?', 'They never run: `start()` dispatches the request right away.'),
    card(5, 'register', 'What does `Flight::register(\'books\', \'BookService\')` give you?', 'A shared instance per request reachable as `Flight::books()`, so routes do not repeat `new BookService()`.'),
    card(5, 'error-shape', 'What is Shelfie\'s one error shape?', '`{"error": "message"}` with the right status, for 400, 401, 403, 404, 405, 409, 500 and 503 alike.'),
    card(5, 'postman', 'What are Postman and similar tools for?', 'Sending any request (method, headers, JSON body) to an API and reading the status, headers and body, without a frontend.'),

    // ---------------------------------------------------------------- Week 6: OpenAPI and external APIs
    card(6, 'openapi', 'What is **OpenAPI**?', 'The standard document (JSON or YAML) that describes an HTTP API: every endpoint, its input and every answer. Formerly called Swagger (renamed 2015).', 1),
    card(6, 'swagger', 'OpenAPI vs Swagger?', 'OpenAPI is the specification. Swagger is a family of tools for it: Swagger UI (draws the document and sends real requests), Swagger Editor, codegen.'),
    card(6, 'parts', 'What are the four main parts of an OpenAPI document?', '`info` (title, version), `servers` (base URL), `paths` (each URL and its operations), `components` (reusable schemas and security schemes).', 1),
    card(6, 'contract', 'Why call the document a **contract**?', 'Frontend and other clients build against it without reading the backend code; the backend promises to answer exactly as documented.'),
    card(6, 'code-design-first', 'Code first vs design first?', 'Code first: attributes next to existing routes generate the document (swagger-php). Design first: write the document first, then build to match it.', 1),
    card(6, 'swagger-php', 'How does swagger-php build the document?', 'It scans PHP attributes such as `#[OA\\Get(path: \'/books/{id}\', …)]` and `#[OA\\Schema]` and writes the OpenAPI JSON that Swagger UI loads.'),
    card(6, 'path-syntax', 'How does OpenAPI write the path of `GET /books/@id:[0-9]+`?', '`/books/{id}`, plus an `OA\\Parameter` for `id` in the path. `@id` in an OpenAPI path is a mistake.'),
    card(6, 'schema', 'What is a **schema**, and how is it reused?', 'The shape of a JSON object (properties, types, required), defined once in `components/schemas` and referenced with `ref: \'#/components/schemas/Book\'`.'),
    card(6, 'input-output', 'Why separate input and output schemas?', 'The client sends only `name`, `email` (`MemberInput`); the server adds `id`, `joined_on` (`Member`, via `allOf`). One schema would document fields the client may not send.'),
    card(6, 'all-responses', 'Which responses must an operation document?', 'Every one the route can give: 200/201 and also 400, 401, 403, 404, 409, 503, each with the `Error` schema. Not just the happy path.'),
    card(6, 'try-it-out', 'Is Swagger UI\'s *Try it out* a simulation?', 'No, it sends a real request to `servers`. Try it out on DELETE really deletes.'),
    card(6, 'docs-drift', 'How do docs stay in step with routes?', 'Change both in the same commit; `scripts/check-docs.php` compares the routes with the documented paths and fails on any difference.'),
    card(6, 'external', 'What is an **external API** from our backend\'s point of view?', 'Another organisation\'s server. Our backend is its client; the browser never calls it directly, so keys stay secret and our clients see our own shape.'),
    card(6, 'timeout', 'Why set a timeout on every external call?', 'Without one, a slow API holds every one of our requests. Shelfie: connect 2 s, total 3 s, then 503.', 1),
    card(6, 'external-checks', 'Which checks does an external call need, in order?', 'Timeout → status 200? → body is JSON? → expected fields present? Keep only the fields you need. Any failure: log the reason, answer 503.', 1),
    card(6, '503', 'What does 503 Service Unavailable mean in Shelfie?', 'Our server works but something it depends on (the catalogue) does not. `Unavailable` → `The catalogue is not available right now. Try again later.`'),
    card(6, 'html-200', 'The catalogue answers 200 with an HTML maintenance page. Result?', '503: the body is not JSON, so it counts as a failure (log: `the answer is not JSON`). A 200 alone proves nothing.'),
    card(6, 'found-false', 'Why is "catalogue has no entry" 200 with `found: false`, not 404?', 'Our book exists and the catalogue answered fine; "no entry" is a valid answer. 404 is for our own missing book.'),
    card(6, 'curl-php', 'Which PHP extension calls another API with timeouts?', 'cURL: `curl_init`, `CURLOPT_CONNECTTIMEOUT`, `CURLOPT_TIMEOUT`, `CURLOPT_RETURNTRANSFER`, then `curl_exec` and `curl_getinfo(…, CURLINFO_HTTP_CODE)`.'),
    card(6, 'isolation', 'Why does `GET /books` still work while the catalogue is down?', 'Only `/books/{id}/catalogue` calls the catalogue; every other route reads our own database.'),

    // ---------------------------------------------------------------- Week 7: authentication
    card(7, 'authn-authz', 'Authentication vs authorization?', '**Authentication**: who are you? Fails with 401. **Authorization**: what may you do? Fails with 403.', 1),
    card(7, 'hash', 'How should passwords be stored?', '`password_hash($pw, PASSWORD_DEFAULT)` (bcrypt: one-way, salted, slow; cost 12 on PHP 8.4). Check with `password_verify($attempt, $hash)`. Never plain text, never md5/sha1.', 1),
    card(7, 'why-slow', 'Why is a slow hash good for passwords?', 'A stolen table can be attacked by guessing billions of passwords; a slow hash makes each guess expensive. md5/sha1 are fast, so easy to guess.'),
    card(7, 'salt', 'Why are four hashes of the same password all different?', 'Each bcrypt hash includes its own random salt. `password_verify` reads the salt back from the hash.'),
    card(7, 'bcrypt-72', 'Why does Shelfie limit passwords to 8–72 characters?', 'Under 8 is too easy to guess; bcrypt reads only the first 72 bytes, so longer adds nothing. Breaking it gives 400 `password must be 8 to 72 characters`.'),
    card(7, 'jwt', 'What is a **JWT**?', 'JSON Web Token: `header.payload.signature`, each part base64url. The payload holds claims; the signature (HMAC-SHA256 with `JWT_SECRET` in Shelfie) proves the server issued it unchanged.', 1),
    card(7, 'signed-not-encrypted', 'Is a JWT encrypted?', 'No, **signed**. Anyone can read the payload (base64url decode). Put an id, a name and a role in it, never a password or other secret.', 1),
    card(7, 'claims', 'What are `iat` and `exp`?', 'Registered claims: issued at and expires at, in Unix seconds. Shelfie: `exp = iat + 3600` (one hour). Shelfie\'s own claim `member` holds id, name, role.'),
    card(7, 'tamper', 'A member changes `"role":"member"` to `"librarian"` in the payload. Result?', 'The signature no longer matches; `JWT::decode` fails → 401 `Invalid authentication token`.'),
    card(7, 'bearer', 'How is the token sent?', 'Header `Authorization: Bearer <token>` on every request after login. Whoever holds it is treated as its owner until `exp`.'),
    card(7, 'middleware', 'What is **middleware**?', 'Code that runs before (or after) a route or a group, e.g. `before($params)`. It can stop the request by throwing. Shelfie: `AuthMiddleware`, `RoleMiddleware`.', 1),
    card(7, 'protected-default', 'How are Shelfie\'s routes protected by default?', 'All of `routes.php` sits in one `Flight::group(\'\', …, [new AuthMiddleware()])`; only `POST /auth/register` and `POST /auth/login` are outside.'),
    card(7, 'msgs', 'Which 401 messages does `AuthMiddleware` give?', 'No `Authorization: Bearer …` → `Missing authentication token`. Changed or garbage → `Invalid authentication token`. `exp` passed → `Your session has expired. Please log in again`.'),
    card(7, 'same-login-error', 'Why does login answer the same for unknown email and wrong password?', '401 `Invalid email or password` for both, so nobody can find out which accounts exist (user enumeration).'),
    card(7, 'member-from-token', 'Where do routes get the logged-in member?', '`Flight::get(\'member\')`, set by the middleware from the verified token. Never from the request body.'),
    card(7, 'register-role', 'Can a client register as a librarian by sending `"role":"librarian"`?', 'No. Register ignores `role`; everybody starts as a member.'),
    card(7, 'secret', 'Rules for `JWT_SECRET`?', '32+ random characters, in the environment, never in Git. Anyone with it can mint any token.'),
    card(7, 'short-exp', 'Why keep `exp` short?', 'A JWT cannot be cancelled before it expires; a stolen token works until `exp`.'),
    card(7, 'log-auth', 'What should auth logs contain?', 'Logins and failures with member id/email and role. Never passwords or tokens.'),
    card(7, '2fa', 'What is 2FA / TOTP?', 'A second factor after the password: a 6-digit code computed from a shared secret and the current time (authenticator app).'),
    card(7, 'sso', 'What is SSO / OpenID Connect?', 'One identity provider (e.g. Google) logs a user in to many apps; the app receives a signed ID token instead of handling the password.'),
    card(7, 'session-vs-token', 'Session cookie vs JWT?', 'A session keeps state on the server and sends only an id cookie. A JWT carries the claims itself and the server keeps nothing; it suits APIs with many servers.'),
    card(7, 'wrong-header', 'Common token-header mistakes?', 'Writing `Authentication:` instead of `Authorization:`, or forgetting the word `Bearer ` → 401 `Missing authentication token`.'),

    // ---------------------------------------------------------------- Week 8: authorization and logging
    card(8, 'authz', 'What does authorization ask?', 'May *this* member do *this* action to *this* object? Fails with 403 Forbidden.'),
    card(8, 'matrix', 'What is a **permission matrix**?', 'A table of resources × roles saying who may do what, written before the code. Anything not in it is denied.'),
    card(8, 'deny-default', 'Deny by default and least privilege?', 'Deny unless a rule allows it; give each role only the permissions it needs.', 1),
    card(8, 'rbac', 'What is **RBAC**?', 'Role-based access control: members get roles (Shelfie: `member`, `librarian`), roles get permissions. Other models: permission-based, ABAC (attributes), ReBAC (relationships).'),
    card(8, 'role-mw', 'What does `RoleMiddleware` do?', '`new RoleMiddleware([Roles::LIBRARIAN])` on a route: 403 `You do not have permission to do this` unless the token\'s role is in the list (strict `in_array`).', 1),
    card(8, 'ownership', 'Where is the ownership check, and why there?', 'In the service, with the row: `requireOwner($ownerId, $actor, $message)`. Middleware runs before the row is loaded, so it cannot know whose it is.', 1),
    card(8, 'layers-401-403', 'Who answers which question?', 'AuthMiddleware: who are you? (401). RoleMiddleware: may your role call this? (403). Service: is this row yours? (403), then the business rules (400/404/409).'),
    card(8, '401-before-403', 'Why does a member without a token get 401, not 403, on `DELETE /books/6`?', 'Group middleware (Auth) runs before route middleware (Role), so the request never reaches the role check.', 1),
    card(8, 'idor', 'What is **IDOR / BOLA**?', 'Reaching another user\'s object by changing the id in the URL (`/members/3/loans`). OWASP API Security #1 (API1:2023). Fix: ownership check on every object.', 1),
    card(8, 'bfla', 'What is **BFLA**?', 'Broken function-level authorization: a normal user calls an admin endpoint (`DELETE /books/6`). OWASP API5. Fix: role checks on the route.'),
    card(8, 'mass-assignment', 'What is mass assignment (BOPLA)?', 'Copying the whole body into a row lets the client set fields it should not (`role`, `member_id`). OWASP API3. Fix: list writable fields; take identity from the token.'),
    card(8, 'overwrite-member', 'Omar sends `{"member_id":3,"book_id":4}` to `POST /loans`. What happens?', 'For a member, the service overwrites `member_id` with Omar\'s own id from the token. Only a librarian may borrow for someone else.'),
    card(8, 'same-url', 'How can `GET /loans` return different data for different users?', 'The service checks the role: a librarian gets every loan, a member only their own, filtered in SQL. Same URL, different data.'),
    card(8, 'role-change', 'Omar is promoted to librarian in the database. Why does his old token still fail?', 'The role is inside the signed token. It changes only when he logs in again and gets a new token.'),
    card(8, 'forbidden-before-404', 'Why does Lejla get 403, not 404, for `/members/9/loans`?', '`requireOwner` runs before the lookup, so a member learns nothing about which ids exist. A librarian gets the 404.'),
    card(8, 'log-refusals', 'What should be logged for 401 and 403?', 'Method, URL, status, member id and role, and the message. Never tokens or passwords. This shows someone probing ids.'),
    card(8, 'logging-levels', 'What are log levels for?', 'Sorting entries by importance (DEBUG, INFO, WARNING, ERROR) so production keeps the important ones and alerts on errors.'),
    card(8, 'hide-buttons', 'If the frontend hides Delete from members, can members delete books?', 'Yes, unless the backend refuses. Anyone can send the request with curl or un-hide the button. Hiding is convenience; the 403 is the security.'),
    card(8, 'roles-constants', 'Why `Roles::LIBRARIAN` instead of `\'librarian\'`?', 'A typo in a constant is an error; a typo in a string silently never matches.'),
    card(8, 'leak-ids', 'Why not answer 404 for one member\'s id and 403 for another\'s?', 'The difference tells an attacker which ids exist. Refuse in the same way before looking.'),
    card(8, 'librarian-ownership', 'Does `requireOwner` stop a librarian?', 'No. A librarian may reach every row; a member only rows with their own id.'),

    // ---------------------------------------------------------------- Week 9: API testing
    card(9, 'test', 'What makes something a test?', 'A call + the expected result + an automatic pass/fail. Printing a response and looking at it is not a test.'),
    card(9, 'phpunit', 'What is **PHPUnit**, and how is it installed?', 'PHP\'s test framework, a `require-dev` package. Tests are classes extending `TestCase` with `test…` methods; run with `vendor/bin/phpunit` (Shelfie: `composer test`).'),
    card(9, 'require-dev', 'What is `require-dev`?', 'Packages only developers need (PHPUnit). `composer install --no-dev` leaves them out of production.'),
    card(9, 'aaa', 'What is **Arrange – Act – Assert**?', 'Prepare inputs and fakes, call one thing, compare the result. An expected exception is declared before the Act.', 1),
    card(9, 'stub-mock', 'Stub vs mock?', '`createStub()` returns what you tell it (`willReturn`). `createMock()` also checks how it was called (`expects($this->once())`, `never()`).', 1),
    card(9, 'never-insert', 'What does `$loans->expects($this->never())->method(\'insert\')` prove?', 'That the refused borrow saved nothing.'),
    card(9, 'unit-api', 'Unit test vs API test?', 'Unit: one class with fake DAOs, no server, milliseconds. API: real HTTP through routes, middleware, services and MySQL; needs the lab and cleans up.', 1),
    card(9, 'which-suite', 'Which suite notices a removed `RoleMiddleware`?', 'The API suite (200 instead of 403). Unit tests call the service directly and never pass through middleware.'),
    card(9, 'assertsame', '`assertSame` vs `assertEquals`?', '`assertSame` compares with `===` (value and type); `assertEquals` with `==`. `assertSame(201, \'201\')` fails; `assertEquals(201, \'201\')` passes.', 1),
    card(9, 'expect-exception', 'How do you test that a call throws?', '`$this->expectException(Conflict::class);` and `expectExceptionMessage(\'…\')` **before** the call.', 1),
    card(9, 'data-provider', 'What is a **data provider**?', '`#[DataProvider(\'cases\')]`: one test runs with many inputs, e.g. the late fee for 0, 2, 3, 10 and 40 days.'),
    card(9, 'one-rule', 'How many rules should one test check?', 'One; the test name says the rule (`testBorrowRefusedAtTwoLoans`).'),
    card(9, 'api-isolation', 'How do API tests stay independent?', 'Reset the data first, clean up what they created, and never depend on another test\'s leftovers.'),
    card(9, 'skip', 'Why are API tests skipped, not failed, when the server is down?', 'A missing server is a setup problem; failing would bury real bugs among false alarms.'),
    card(9, 'expected-from-rule', 'Where should the expected value come from?', 'From the rule (the spec), worked out by hand. Copying what the code returns just tests that the code does what it does.'),
    card(9, 'green-myth', 'All tests pass. Does the API have no bugs?', 'No. Green means nothing the tests check is broken. Ask of each rule: which test turns red if it breaks?'),
    card(9, 'postman-tests', 'What are `pm.test` and newman?', 'Tests written in Postman (`pm.test(\'status is 201\', …)`) and the command-line runner that runs a Postman collection.'),
    card(9, 'unit-no-db', 'Why can unit tests run while MySQL is stopped?', 'The service receives stubs/mocks through its constructor, so no DAO opens a connection.'),
    card(9, 'assertcount', 'Which assertion checks how many items a list has?', '`assertCount(4, $list)`.'),
    card(9, 'setup', 'What is `setUp()` for in PHPUnit?', 'It runs before every test method, so each test starts with fresh fakes and data (no state left over from the previous test).'),
    card(9, 'willreturn', 'How do you make a stub return a value?', '`$members = $this->createStub(MemberDao::class); $members->method(\'findById\')->willReturn([...]);`'),

    // ---------------------------------------------------------------- Week 10: Ajax
    card(10, 'ajax', 'What is **Ajax**?', 'A request sent by JavaScript in the background: the page stays, only JSON travels, only the changed part is redrawn.', 1),
    card(10, 'async', 'Why does `log A; ajax(→ log B); log C` print A C B?', 'The call returns at once; the callback runs only when the answer arrives, after the rest of the code.', 1),
    card(10, 'callback-use', 'Where must data from an Ajax call be used?', 'Inside the callback (`success`, `.then`, after `await`). Code after the call runs before the answer, so the list is still empty.'),
    card(10, 'jq-ajax', 'Which `$.ajax` settings send JSON?', '`url`, `type: \'POST\'`, `contentType: \'application/json\'`, `dataType: \'json\'`, `data: JSON.stringify(obj)`, plus `success` and `error` callbacks.', 1),
    card(10, 'beforesend', 'How does the frontend attach the token?', 'In `beforeSend`: `xhr.setRequestHeader(\'Authorization\', \'Bearer \' + token)`, once in the RestClient wrapper.'),
    card(10, 'restclient', 'Why one RestClient wrapper?', 'Base URL, JSON, the token and error handling are written once, so no page forgets the header or the 401 handling.'),
    card(10, 'localstorage', 'Where does Shelfie keep the token in the browser?', '`localStorage` under `shelfie_token`: per site, survives a reload. Readable by any script on the page, so XSS can steal it.'),
    card(10, 'status-ui', 'What does the user see per status?', '200/201: toast and reload the lists. 400/403/404/409: the backend\'s message. 401 at login: stay on the form. 401 later: remove token → login. 0: "Cannot reach the server".', 1),
    card(10, 'status-0', 'What does status 0 in an Ajax error mean?', 'No answer at all: the server is down, the network failed, or CORS blocked it.'),
    card(10, 'delegated', 'Why `$(\'#list\').on(\'click\', \'.btn\', fn)`?', 'A delegated event works for buttons created after the listener was added (rows drawn from data).'),
    card(10, 'prevent-default', 'Why `e.preventDefault()` in a form submit handler?', 'Otherwise the browser submits the form and reloads the page, losing the Ajax flow.'),
    card(10, 'pattern', 'What is the frontend pattern?', 'init → load data → render → listen for events → after a change, load again.'),
    card(10, 'fetch-ok', 'Does `fetch()` reject on a 404 or 401?', 'No. It rejects only when there is no answer. Check `response.ok` or `response.status`.'),
    card(10, 'cors', 'When is **CORS** needed?', 'Only when the page and the API are on different origins (scheme, host or port). The API must allow the page\'s origin with `Access-Control-Allow-Origin`.', 1),
    card(10, 'borrow-requests', 'How many requests does one Borrow click send?', 'Three: `POST /loans`, then `GET /books` and `GET /loans` to redraw both lists.'),
    card(10, 'read-vs-verify', 'The browser can read the role in the token. Can the frontend decide permissions?', 'It may read it to choose which buttons to show. Only the backend can verify the token; real decisions stay there.'),
    card(10, 'spa', 'What is an SPA?', 'A single-page application: one HTML page that swaps views with JavaScript and talks to the API with Ajax instead of loading new pages.'),
    card(10, 'login-works', 'A renamed auth header breaks every page except login. Why?', '`/auth/login` is public; only routes behind AuthMiddleware need the header.'),
    card(10, 'json-stringify', 'What happens if you pass an object as `data` without `JSON.stringify`?', 'jQuery sends it form-encoded (`a=1&b=2`), and an API expecting JSON reads an empty body → 400.'),
    card(10, 'jq-shortcuts', 'What are `$.get` and `$.post`?', 'Shortcuts for `$.ajax` with the method set. For JSON bodies and a token header, the full `$.ajax` call (or one RestClient) is clearer.'),
    card(10, 'xss-render', 'Why draw API data with `.text()` (or escape it) instead of `.html()`?', 'A title such as `<img onerror=…>` would run as code with `.html()` (XSS) and could read the token from localStorage. `.text()` shows it as plain text.'),
  ],

  drills: [
    {
      id: 'bb-url-part', week: 1, title: 'Read a URL',
      make(r) {
        const host = pick(r, ['127.0.0.1', 'localhost', 'shelfie.test', 'api.example.com']);
        const port = pick(r, ['8250', '8080', '3000', '443']);
        const path = pick(r, ['/books', '/books/2', '/loans', '/members/3/loans', '/auth/login']);
        const query = pick(r, ['q=dune', 'available=1', 'page=2', 'q=the&available=1']);
        const part = pick(r, ['host', 'port', 'path', 'query string']);
        const ans = { host, port, path, 'query string': query }[part];
        return {
          prompt: `What is the **${part}** of this URL?`, code: `http://${host}:${port}${path}?${query}`,
          answer: ans, placeholder: part,
          why: `Protocol \`http\`, host \`${host}\`, port \`${port}\`, path \`${path}\`, query string \`${query}\` (after the \`?\`).`,
        };
      },
    },
    {
      id: 'bb-status-meaning', week: 1, title: 'Which status code?',
      make(r) {
        const cases = [
          ['A GET finds the book and returns it.', '200'],
          ['A POST created a new loan and returns it.', '201'],
          ['The request body has `member_id: "abc"`.', '400'],
          ['No token was sent to a protected route.', '401'],
          ['A member with a valid token tries a librarian-only route.', '403'],
          ['`GET /books/99`, and there is no book 99.', '404'],
          ['`PATCH /books/2`, but only GET and DELETE exist on that path.', '405'],
          ['The input is valid, but the book is already on loan.', '409'],
          ['MySQL is down, so the query throws.', '500'],
          ['Our server works, but the external catalogue times out.', '503'],
        ];
        const meaning = { 200: 'OK', 201: 'Created', 400: 'Bad Request: malformed input', 401: 'Unauthorized: we do not know who you are', 403: 'Forbidden: we know you, and the answer is no', 404: 'Not Found', 405: 'Method Not Allowed: the path exists, the method does not', 409: 'Conflict: valid input, but the current state refuses it', 500: 'Internal Server Error: details go to the log', 503: 'Service Unavailable: something we depend on failed' };
        const [text, code] = pick(r, cases);
        const options = shuffle([code, ...shuffle(cases.map(c => c[1]).filter(c => c !== code), r).slice(0, 3)], r);
        return { prompt: text, options, answer: options.indexOf(code), why: `${code} ${meaning[code]}.` };
      },
    },
    {
      id: 'bb-late-fee', week: 2, title: 'Shelfie late fee',
      make(r) {
        const days = pick(r, [int(r, 0, 4), int(r, 3, 12), int(r, 10, 25), int(r, 20, 60)]);
        const fee = lateFee(days);
        const raw = (days - GRACE) * PER_DAY;
        const why = days <= GRACE ? `${days} day(s) late is within the ${GRACE} grace days, so the fee is €0.00.`
          : raw > CAP ? `${days} − ${GRACE} = ${days - GRACE} days × €0.25 = €${euro(raw)}, above the cap, so €5.00.`
            : `${days} − ${GRACE} grace days = ${days - GRACE} chargeable days × €0.25 = €${euro(fee)}.`;
        return { prompt: `A book comes back **${days} day${days === 1 ? '' : 's'} late**. What late fee does Shelfie charge, in euros?`, answer: feeAnswers(fee), placeholder: 'e.g. 1.25', why };
      },
    },
    {
      id: 'bb-which-layer', week: 2, title: 'Route, service or DAO?',
      make(r) {
        const cases = [
          ['`$stmt = $this->connection->prepare("SELECT * FROM books WHERE id = :id");`', 'DAO'],
          ['`INSERT INTO loans (member_id, book_id, …) VALUES (…)`', 'DAO'],
          ['`UPDATE books SET on_loan = 1 WHERE id = ? AND on_loan = 0`', 'DAO'],
          ['`return $stmt->fetch() ?: null;`', 'DAO'],
          ['`if ($this->loans->countActiveByMember($id) >= self::MAX_ACTIVE_LOANS) throw new Conflict(…);`', 'Service'],
          ['`$fee = min(5.00, ($daysLate - 2) * 0.25);`', 'Service'],
          ['`$email = Validator::email($data, \'email\');`', 'Service'],
          ['`\'due_on\' => addDays(today(), 14)`', 'Service'],
          ['`requireOwner($loan[\'member_id\'], $actor, \'You can only return your own loans\');`', 'Service'],
          ['`$data = Flight::request()->data->getData();`', 'Route'],
          ['`Flight::json($loan, 201);`', 'Route'],
          ['`$q = Flight::request()->query[\'q\'] ?? null;`', 'Route'],
          ['`Flight::route(\'PUT /loans/@id:[0-9]+/return\', function ($id) { … });`', 'Route'],
        ];
        const [code, layer] = pick(r, cases);
        const options = ['Route', 'Service', 'DAO'];
        const jobs = { Route: 'routes read the request and answer JSON with a status', Service: 'services validate, apply the rules and calculate', DAO: 'DAOs hold the SQL and return arrays or null' };
        return { prompt: `Which layer does this line belong in?\n\n${code}`, options, answer: options.indexOf(layer), why: `${layer}: ${jobs[layer]}.` };
      },
    },
    {
      id: 'bb-php-compare', week: 2, title: 'PHP 8: true or false?',
      make(r) {
        const cases = [
          ['"7" == 7', true], ['"7" === 7', false], ['"abc" == 0', false], ['null == 0', true], ['null === 0', false],
          ['"0" == false', true], ['"0" === false', false], ['"1" == "01"', true], ['"1" === "01"', false],
          ['100 == "1e2"', true], ['"abc" == "ABC"', false], ['0 == ""', false], ['"" == null', true], ['7 === 7', true],
        ];
        const [expr, val] = pick(r, cases);
        const why = expr.includes('===')
          ? `\`===\` compares value **and** type, so it is ${val}.`
          : `\`==\` converts first. ${val ? 'After conversion the two are equal.' : 'In PHP 8 a non-numeric string is compared as a string (and "" is not 0), so they differ.'}`;
        return { prompt: 'What does this give in PHP 8?', code: `var_dump(${expr});`, options: ['true', 'false'], answer: val ? 0 : 1, why };
      },
    },
    {
      id: 'bb-due-date', week: 3, title: 'When is the loan due?',
      make(r) {
        const borrowed = addDays('2026-10-01', int(r, 0, 75));
        const due = addDays(borrowed, LOAN_DAYS);
        return { prompt: `A member borrows a book on **${borrowed}**. What \`due_on\` does \`LoanService\` save?`, answer: due, placeholder: 'YYYY-MM-DD', why: `\`due_on\` is server-set: \`addDays(today(), 14)\` → ${borrowed} + 14 days = ${due}.` };
      },
    },
    {
      id: 'bb-pdo-returns', week: 3, title: 'What does PDO return?',
      make(r) {
        const cases = [
          ['`$stmt->fetch()` when no row matches', 'false'],
          ['`$stmt->fetchAll()` when no rows match', 'an empty array []'],
          ['`$pdo->lastInsertId()` after an INSERT', 'the new id as a string'],
          ['`$stmt->rowCount()` after an UPDATE that sets the same values again', '0'],
          ['`$stmt->fetch()` with FETCH_ASSOC when a row matches', 'one row as an array keyed by column'],
          ['a failed query with ERRMODE_EXCEPTION set', 'it throws a PDOException'],
        ];
        const [what, ans] = pick(r, cases);
        const options = shuffle(cases.map(c => c[1]), r);
        return { prompt: `What do you get from ${what}?`, options, answer: options.indexOf(ans), why: `${ans}. (fetch() → row or false; fetchAll() → rows or []; rowCount() counts only rows really changed; lastInsertId() is a string; ERRMODE_EXCEPTION makes failures throw.)` };
      },
    },
    {
      id: 'bb-borrow-status', week: 4, title: 'Borrow: which status and message?',
      make(r) {
        const memberId = pick(r, [1, 2, 3, 4, 2, 3, 9, 'abc', 0]);
        const bookId = pick(r, [1, 2, 3, 4, 5, 6, 4, 6, 99, 'x']);
        const [status, msg] = borrow(memberId, bookId);
        const options = ['201', '400', '404', '409'];
        return {
          prompt: 'On the Shelfie baseline (Lejla has Dune and Matilda, Sara has Coraline), what does this answer?',
          code: `POST /loans\nContent-Type: application/json\n\n${JSON.stringify({ member_id: memberId, book_id: bookId })}`,
          options, answer: options.indexOf(String(status)),
          why: status === 201 ? `201: both ids are valid, both exist, the book is free and ${MEMBERS[memberId].name} has fewer than 2 active loans.` : `${status} {"error":"${msg}"}. Order: validate ids (400) → exists (404) → book free, under the limit (409).`,
        };
      },
    },
    {
      id: 'bb-return-fee', week: 4, title: 'Return a loan: days late and fee',
      make(r) {
        const due = addDays('2026-10-15', int(r, 0, 30));
        const returned = addDays(due, pick(r, [int(r, -5, 2), int(r, 3, 15), int(r, 16, 40)]));
        const daysLate = Math.max(0, daysBetween(due, returned));
        const fee = lateFee(daysLate);
        const raw = (daysLate - GRACE) * PER_DAY;
        return {
          prompt: `A loan is due on **${due}** and comes back on **${returned}**. What is \`late_fee\` in the answer?`,
          answer: feeAnswers(fee), placeholder: 'e.g. 0.75',
          why: `days_late = max(0, ${returned} − ${due}) = ${daysLate}. ${daysLate <= GRACE ? 'Within the 2 grace days → 0.' : `(${daysLate} − 2) × €0.25 = €${euro(raw)}${raw > CAP ? ', capped at €5.00' : ''} → ${euro(fee)}.`}`,
        };
      },
    },
    {
      id: 'bb-rest-route', week: 5, title: 'REST: method and URL for an action',
      make(r) {
        const id = int(r, 2, 9);
        const cases = [
          ['List every book', 'GET /books', ['GET /getBooks', 'POST /books/list', 'GET /book']],
          [`Show book ${id}`, `GET /books/${id}`, [`GET /books?id=${id}`, `GET /getBook/${id}`, `POST /books/${id}`]],
          ['Search books whose title contains "dune"', 'GET /books?q=dune', ['GET /books/dune', 'POST /books/search', 'GET /searchBooks?q=dune']],
          ['List only books that are free', 'GET /books?available=1', ['GET /books/available', 'GET /availableBooks', 'POST /books?available=1']],
          [`Delete book ${id}`, `DELETE /books/${id}`, [`GET /books/${id}/delete`, `POST /books/delete?id=${id}`, `DELETE /books?id=${id}`]],
          ['Register a walk-in member at the desk', 'POST /members', ['PUT /members', 'GET /members/new', 'POST /members/create']],
          [`See member ${id}'s loans`, `GET /members/${id}/loans`, [`GET /loans/member/${id}`, `GET /getLoans?member=${id}`, `POST /members/${id}/loans`]],
          ['Borrow a book', 'POST /loans', ['PUT /loans', 'GET /loans/new', 'POST /borrow']],
          [`Return loan ${id}`, `PUT /loans/${id}/return`, [`DELETE /loans/${id}`, `GET /loans/${id}/return`, `POST /returnLoan?id=${id}`]],
          ['Log in', 'POST /auth/login', ['GET /auth/login', 'PUT /auth/login', 'GET /login?email=…&password=…']],
        ];
        const [action, right, wrong] = pick(r, cases);
        const options = shuffle([right, ...wrong], r);
        return { prompt: `Which request does this in Shelfie's REST API?\n\n**${action}**`, options, answer: options.indexOf(right), why: `\`${right}\`: plural nouns, the method is the verb, an id in the path, filters in the query, an action as a sub-path.` };
      },
    },
    {
      id: 'bb-route-json', week: 5, title: 'What JSON comes back?',
      make(r) {
        const id = pick(r, [7, 12, 99]);
        const cases = [
          [`GET /books/${id}`, `404 {"error":"Book ${id} not found"}`],
          ['GET /books/abc', '404 {"error":"No route for GET /books/abc"}'],
          ['PATCH /books/2', '405 {"error":"PATCH is not allowed on /books/2"}'],
          ['GET /books (MySQL is down)', '500 {"error":"Something went wrong on the server"}'],
          ['PUT /loans/3/return', '409 {"error":"Loan 3 was already returned on 2026-10-20"}'],
          ['DELETE /books/2', '409 {"error":"The Hobbit has loan history and cannot be deleted"}'],
          ['DELETE /books/1', '409 {"error":"Dune is on loan"}'],
          ['DELETE /books/6', '200 {"message":"Book deleted"}'],
          ['POST /members {"name":"A","email":"a@b.test"}', '400 {"error":"name must be 2 to 80 characters"}'],
          ['POST /members {"name":"Ana","email":"LEJLA@shelfie.test"}', '409 {"error":"lejla@shelfie.test is already a member"}'],
        ];
        const [req, right] = pick(r, cases);
        const options = shuffle([right, ...shuffle(cases.filter(c => c[0] !== req).map(c => c[1]), r).slice(0, 3)], r);
        return { prompt: `On the Shelfie baseline, as a librarian, which answer does this request get?\n\n\`${req}\``, options, answer: options.indexOf(right), why: `${right}. Every error has one JSON shape \`{"error": …}\`, from the error handler (or notFound / methodNotFound).` };
      },
    },
    {
      id: 'bb-catalogue', week: 6, title: 'External call: what does the client get?',
      make(r) {
        const cases = [
          ['answers 200 with JSON listing an entry for the title, after 0.4 s', '200 with found: true', 'all checks pass; Shelfie keeps only language and subjects'],
          ['answers 200 with JSON and an empty results list', '200 with found: false', 'no entry is a valid answer, and our book exists'],
          [`takes ${pick(r, [4, 6, 10])} s to answer`, '503 after about 3 s', 'the total timeout is 3 s, so cURL gives up and the service throws Unavailable'],
          ['is down (connection refused)', '503 right away', 'cURL fails to connect; log "cURL: …", answer 503'],
          ['answers 200 with an HTML maintenance page', '503 right away', 'the body is not JSON, so it is a failure'],
          ['answers 500', '503 right away', 'their status is not 200 (log "HTTP 500"); our clients get our own 503'],
        ];
        const [what, ans, why] = pick(r, cases);
        const options = ['200 with found: true', '200 with found: false', '503 right away', '503 after about 3 s'];
        return { prompt: `\`GET /books/2/catalogue\`: the external catalogue ${what}. What does Shelfie's client get?`, options, answer: options.indexOf(ans), why: `${ans}: ${why}.` };
      },
    },
    {
      id: 'bb-token-check', week: 7, title: 'Does the token pass AuthMiddleware?',
      make(r) {
        const iat = 1794560000 + int(r, 0, 99) * 600;
        const minutes = int(r, 1, 120);
        const cases = [
          ['no `Authorization` header', 'Missing authentication token'],
          ['`Authentication: Bearer eyJ…` (a valid token)', 'Missing authentication token'],
          ['`Authorization: eyJ…` (a valid token, no "Bearer ")', 'Missing authentication token'],
          ['`Authorization: Bearer eyJ…` with the payload\'s role edited to librarian', 'Invalid authentication token'],
          ['`Authorization: Bearer eyJ…` signed with a different secret', 'Invalid authentication token'],
          ['`Authorization: Bearer hello`', 'Invalid authentication token'],
          [`\`Authorization: Bearer eyJ…\` (iat ${iat}), sent ${minutes} minutes after iat`, minutes * 60 >= 3600 ? 'Your session has expired. Please log in again' : 'Passes: the route runs'],
        ];
        const [header, ans] = pick(r, cases);
        const options = ['Missing authentication token', 'Invalid authentication token', 'Your session has expired. Please log in again', 'Passes: the route runs'];
        const exp = iat + 3600;
        return {
          prompt: `\`GET /loans\` is sent with ${header}. What happens?`, options, answer: options.indexOf(ans),
          why: ans.startsWith('Passes') ? `exp = iat + 3600 = ${exp}; ${minutes} min is before exp and the signature checks out, so the member is set and the route runs.`
            : ans.startsWith('Your') ? `exp = iat + 3600 = ${exp}; ${minutes} min after iat is past exp → 401 "${ans}".`
              : `401 "${ans}". The middleware needs \`Authorization: Bearer <token>\`, then JWT::decode checks the signature (and exp).`,
        };
      },
    },
    {
      id: 'bb-authz', week: 8, title: 'Who gets through? (401 / 403 / 404 / 409 / 200)',
      make(r) {
        const who = pick(r, ['none', 1, 2, 3, 4]);
        const actor = who === 'none' ? null : { id: who, role: MEMBERS[who].role };
        const req = pick(r, ['DELETE /books/6', 'DELETE /books/2', 'POST /members', 'GET /loans', 'GET /members/3/loans', 'GET /members/9/loans', 'PUT /loans/4/return', 'PUT /loans/3/return', 'PUT /loans/1/return']);
        const lib = actor?.role === 'librarian';
        let status, why;
        if (!actor) [status, why] = [401, 'no token: AuthMiddleware (the group) refuses before anything else'];
        else if (req.startsWith('DELETE') || req === 'POST /members') {
          if (!lib) [status, why] = [403, 'RoleMiddleware: only a librarian may call this route'];
          else if (req === 'POST /members') [status, why] = [201, 'a librarian registers the walk-in member'];
          else if (req.endsWith('/6')) [status, why] = [200, 'Frankenstein is free and has no loan history'];
          else [status, why] = [409, 'The Hobbit has loan history and cannot be deleted'];
        } else if (req === 'GET /loans') [status, why] = [200, lib ? 'a librarian sees every loan' : 'a member sees only their own loans (same URL, different data)'];
        else if (req.startsWith('GET /members/')) {
          const owner = +req.split('/')[2];
          if (!lib && owner !== actor.id) [status, why] = [403, 'requireOwner runs before the lookup: "You can only see your own loans"'];
          else if (!MEMBERS[owner]) [status, why] = [404, `Member ${owner} not found`];
          else [status, why] = [200, 'their own loans (or a librarian)'];
        } else {
          const loanId = +req.split('/')[2], loan = LOANS[loanId];
          if (!lib && loan.member !== actor.id) [status, why] = [403, 'requireOwner: "You can only return your own loans"'];
          else if (loan.returned) [status, why] = [409, `Loan ${loanId} was already returned on ${loan.returned}`];
          else [status, why] = [200, 'the loan is returned, with days_late and late_fee'];
        }
        const options = ['200 / 201', '401', '403', '404', '409'];
        const ans = status < 300 ? '200 / 201' : String(status);
        const name = actor ? `${MEMBERS[who].name.split(' ')[0]} (${actor.role})` : 'nobody (no token)';
        return { prompt: `Shelfie baseline, all locks on (Week 8). Sent by **${name}**:\n\n\`${req}\``, options, answer: options.indexOf(ans), why: `${status}: ${why}. Loans 1–2 are Lejla's, 3 Omar's (returned), 4 Sara's.` };
      },
    },
    {
      id: 'bb-assert', week: 9, title: 'Does the assertion pass?',
      make(r) {
        const cases = [
          ['assertSame(201, 201)', true, 'same value and type'],
          ['assertSame(201, \'201\')', false, 'int vs string: === fails'],
          ['assertEquals(201, \'201\')', true, '== converts the string'],
          ['assertSame(2, 2.0)', false, 'int vs float: === fails'],
          ['assertEquals(2, 2.0)', true, '2 == 2.0'],
          ['assertSame(\'Dune\', \'dune\')', false, 'the strings differ in case'],
          ['assertEquals(\'Dune\', \'dune\')', false, 'the strings differ in case, even with =='],
          ['assertCount(2, [\'Dune\', \'Matilda\'])', true, 'the list has 2 items'],
          ['assertCount(3, [\'Dune\', \'Matilda\'])', false, 'the list has 2 items'],
          ['assertSame(0.25, 0.25)', true, 'the same float'],
          ['assertTrue(1)', false, 'assertTrue needs exactly true; 1 is an int'],
        ];
        const [code, ok, why] = pick(r, cases);
        return { prompt: 'Does this PHPUnit assertion pass?', code: `$this->${code};`, options: ['passes', 'fails'], answer: ok ? 0 : 1, why: `${ok ? 'Passes' : 'Fails'}: ${why}.` };
      },
    },
    {
      id: 'bb-which-suite', week: 9, title: 'Which test suite turns red?',
      make(r) {
        const cases = [
          ['`RoleMiddleware` is removed from `DELETE /books`', 'only the API tests'],
          ['`AuthMiddleware` is no longer on the route group', 'only the API tests'],
          ['`MAX_ACTIVE_LOANS` changes from 2 to 3, and only a unit test checks that the third borrow is refused', 'only the unit tests'],
          ['`lateFee()` forgets the cap, and only a data-provider unit test has a 40-day case', 'only the unit tests'],
          ['a route returns 200 instead of 201 for `POST /loans`', 'only the API tests'],
          ['the error handler stops turning exceptions into JSON', 'only the API tests'],
          ['`LoanService::borrow` no longer checks `on_loan`, and both suites test borrowing Dune', 'both'],
        ];
        const [bug, ans] = pick(r, cases);
        const options = ['only the unit tests', 'only the API tests', 'both'];
        return { prompt: `Bug: ${bug}. Which suite notices?`, options, answer: options.indexOf(ans), why: `${ans}. Unit tests call one class with fakes (no routes, middleware or HTTP); API tests go through the whole stack.` };
      },
    },
    {
      id: 'bb-log-order', week: 10, title: 'Asynchronous: in which order?',
      make(r) {
        const letters = ['A', 'B', 'C', 'D', 'E'];
        const n = int(r, 3, 5);
        const kinds = Array.from({ length: n }, () => (r() < 0.4 ? 'ajax' : 'log'));
        if (!kinds.includes('ajax')) kinds[int(r, 0, n - 1)] = 'ajax';
        const lines = kinds.map((k, i) => (k === 'log' ? `console.log("${letters[i]}");` : `RestClient.get("books", () => console.log("${letters[i]}"));`));
        const sync = letters.slice(0, n).filter((_, i) => kinds[i] === 'log');
        const later = letters.slice(0, n).filter((_, i) => kinds[i] === 'ajax');
        const order = [...sync, ...later];
        return {
          prompt: 'In which order are the letters printed? (Assume the answers arrive in the order the requests were sent.)',
          code: lines.join('\n'), answer: [order.join(' '), order.join('')], placeholder: 'e.g. A C B',
          why: `The plain logs run first (${sync.join(' ') || 'none'}); each callback runs only when its answer arrives, after the script has finished (${later.join(' ')}).`,
        };
      },
    },
    {
      id: 'bb-ajax-ui', week: 10, title: 'What should the page do with this answer?',
      make(r) {
        const cases = [
          ['`POST /loans` → 201', 'show a toast and load the lists again'],
          ['`PUT /loans/4/return` → 200', 'show a toast and load the lists again'],
          ['`POST /loans` → 409 {"error":"Dune is already on loan"}', 'show the backend\'s message'],
          ['`DELETE /books/6` → 403', 'show the backend\'s message'],
          ['`POST /auth/login` → 401', 'stay on the login form with "Invalid email or password"'],
          ['`GET /loans` → 401 (token expired)', 'remove the token and show the login form'],
          ['`GET /books` → status 0', 'show "Cannot reach the server"'],
        ];
        const [what, ans] = pick(r, cases);
        const options = [...new Set(cases.map(c => c[1]))];
        return { prompt: `The Shelfie frontend gets: ${what}. What should it do?`, options, answer: options.indexOf(ans), why: `${ans}. RestClient handles this once: success → toast + reload; 4xx → the message; 401 after login → log out; 0 → no answer.` };
      },
    },
  ],

  questions: [
    // Week 1
    q(1, 'Which method should **create** a new loan?', ['GET', 'POST', 'PUT', 'DELETE'], 1, 'POST creates; GET reads, PUT replaces, DELETE removes.'),
    q(1, 'Which status class means the server failed although the request was fine?', ['2xx', '3xx', '4xx', '5xx'], 3, '5xx: the server could not do its job (500, 503).'),
    q(1, 'What does DNS do?', ['Encrypts traffic', 'Turns a host name into an IP address', 'Picks a port', 'Stores cookies'], 1, 'DNS resolves names to IP addresses; TLS encrypts.'),
    q(1, 'Which port does an `https://` URL use when none is given?', ['80', '443', '8080', '3306'], 1, '443 for HTTPS, 80 for HTTP.'),
    q(1, 'Which header tells the client what the body is?', ['Host', 'Content-Type', 'Accept', 'Authorization'], 1, '`Content-Type: application/json`.'),
    q(1, 'Which part of the code can a visitor read and change?', ['The PHP services', 'The database', 'The frontend JavaScript', 'The server\'s environment variables'], 2, 'The frontend runs in the browser; everything else stays on the server.'),
    q(1, 'Which method is **not** idempotent?', ['GET', 'PUT', 'DELETE', 'POST'], 3, 'Two identical POSTs create two things.'),
    q(1, 'A static page is…', ['Built per request by PHP', 'The same file for every visitor', 'Always HTML with a database behind it', 'Only reachable over HTTPS'], 1, 'Static = served as it is; dynamic = built per request.'),
    // Week 2
    q(2, 'What does `\'Book $id\'` print in PHP when `$id = 7`?', ['Book 7', 'Book $id', 'Book', 'An error'], 1, 'Single quotes do not interpolate.'),
    q(2, 'Which layer reads `Flight::request()->data`?', ['Route', 'Service', 'DAO', 'Database'], 0, 'Routes read the request; services never see it.'),
    q(2, 'Which tier stores the data?', ['Presentation (browser)', 'Application (PHP)', 'Data (MySQL)', 'The network'], 2, 'MySQL is the data tier.'),
    q(2, 'What is the late fee for 22 days late?', ['€5.00', '€5.50', '€4.50', '€0.00'], 0, '(22 − 2) × €0.25 = €5.00, which is also the cap.'),
    q(2, 'What does `match` do when nothing matches and there is no default?', ['Returns null', 'Falls through to the next arm', 'Throws UnhandledMatchError', 'Returns false'], 2, 'match is strict and exhaustive.'),
    q(2, 'How do you join two strings in PHP?', ['$a + $b', '$a . $b', '$a & $b', 'concat($a, $b)'], 1, '`.` joins strings; `+` is numeric.'),
    q(2, 'Where does `declare(strict_types=1);` take effect?', ['In every file of the project', 'For calls made from the file that declares it', 'Only for return types', 'Only in classes'], 1, 'It applies to calls made in the declaring file.'),
    // Week 3
    q(3, 'Which PDO method returns the new id after an INSERT?', ['rowCount()', 'fetch()', 'lastInsertId()', 'execute()'], 2, 'lastInsertId(), as a string.'),
    q(3, 'Which can be a placeholder in a prepared statement?', ['A table name', 'A column name', 'A value in WHERE', 'An ORDER BY direction'], 2, 'Placeholders are only for values.'),
    q(3, 'Which option makes a failed query throw?', ['FETCH_ASSOC', 'ERRMODE_EXCEPTION', 'ATTR_PERSISTENT', 'EMULATE_PREPARES'], 1, 'PDO::ERRMODE_EXCEPTION.'),
    q(3, 'A loan insert fails after the book was marked on loan, inside a transaction. What is `on_loan` afterwards?', ['1', '0', 'NULL', 'It depends on the driver'], 1, 'The exception rolled back both changes.'),
    q(3, 'Which account should the app connect as?', ['root', 'An account with SELECT/INSERT/UPDATE/DELETE on its database', 'An account with ALL PRIVILEGES', 'The developer\'s own MySQL user'], 1, 'Least privilege: no DDL from the app.'),
    q(3, 'Why is "read on_loan, check in PHP, then update" unsafe?', ['It is slow', 'Two requests can both pass the check before either updates', 'PDO cannot read booleans', 'UPDATE needs a transaction'], 1, 'Use one conditional UPDATE instead.'),
    q(3, 'In a DAO, which method lists every row?', ['fetch()', 'fetchAll()', 'rowCount()', 'prepare()'], 1, 'fetchAll() returns all rows or [].'),
    // Week 4
    q(4, '`member_id` is `"abc"`. Which status?', ['400', '404', '409', '500'], 0, 'Malformed input → BadInput 400.'),
    q(4, 'Lejla already has 2 active loans and borrows a third. Which status?', ['400', '403', '404', '409'], 3, 'Valid input, but the state refuses it → 409.'),
    q(4, 'Borrowing for member 99, who does not exist. Which status?', ['400', '404', '409', '201'], 1, 'NotFound 404.'),
    q(4, 'Is "a book with loan history cannot be deleted" validation or a business rule?', ['Validation', 'Business rule'], 1, 'It needs the data (the book\'s loans).'),
    q(4, 'Where should `MAX_ACTIVE_LOANS = 2` live?', ['In every route that borrows', 'As a constant in LoanService', 'In the frontend', 'In the DAO\'s SQL'], 1, 'One rule, one place.'),
    q(4, 'Why does LoanService take its DAOs in the constructor?', ['PHP requires it', 'So tests can pass fakes', 'To open fewer connections', 'To avoid strict_types'], 1, 'Dependency injection makes the service testable.'),
    q(4, 'What should a service do when a rule fails?', ['Return false', 'Return an error array', 'Throw an exception with a status', 'Call Flight::json with 409'], 2, 'Services throw; the error handler answers.'),
    // Week 5
    q(5, 'Which of these does **not** go into Git?', ['composer.json', 'composer.lock', 'vendor/', 'index.php'], 2, 'vendor/ is rebuilt by composer install.'),
    q(5, 'Where does a filter such as `available=1` belong?', ['In the path', 'In the query string', 'In the body', 'In a header'], 1, 'Filters on a list go in the query.'),
    q(5, 'What status does a POST that created something return?', ['200', '201', '204', '302'], 1, '201 Created, with the new object.'),
    q(5, 'Which call sends JSON with the header and a status in Flight?', ['echo json_encode()', 'Flight::json()', 'Flight::render()', 'header()'], 1, 'Flight::json($data, $status).'),
    q(5, '`PATCH /books/2` when only GET and DELETE exist on that path:', ['404', '405', '400', '409'], 1, 'The path exists, the method does not.'),
    q(5, 'Which request follows REST conventions to return loan 4?', ['POST /returnLoan?id=4', 'GET /loans/4/return', 'PUT /loans/4/return', 'DELETE /loans/4'], 2, 'An action is a sub-path; it changes the loan, so not GET; DELETE would remove it.'),
    q(5, 'What is a front controller?', ['A JavaScript framework', 'The single entry file every request goes through', 'A database proxy', 'A Composer package'], 1, 'index.php, with Flight::start() last.'),
    // Week 6
    q(6, 'Where are reusable schemas defined in OpenAPI?', ['info', 'servers', 'paths', 'components'], 3, 'components/schemas, referenced with $ref.'),
    q(6, 'How does OpenAPI write a path parameter?', ['/books/@id', '/books/:id', '/books/{id}', '/books/<id>'], 2, '{id}, plus an OA\\Parameter.'),
    q(6, 'Which is the code-first approach?', ['Write the YAML, then the routes', 'Generate the document from attributes next to the routes', 'Let Swagger UI write the routes', 'Use Postman to record requests'], 1, 'swagger-php reads PHP attributes.'),
    q(6, 'The external API is slow and there is no timeout. What happens?', ['Nothing', 'Every request that calls it hangs as long as it does', 'PHP retries automatically', 'The browser calls it instead'], 1, 'Always set connect and total timeouts.'),
    q(6, 'Which status means "a service we depend on failed"?', ['500', '502', '503', '404'], 2, 'Shelfie throws Unavailable → 503.'),
    q(6, 'Why should the browser not call the external API directly?', ['Browsers cannot send JSON', 'Keys stay secret and clients see our own shape', 'It is slower', 'CORS is impossible'], 1, 'Our backend is the only client of the external API.'),
    q(6, 'Swagger UI\'s *Try it out* on DELETE…', ['Only simulates', 'Really deletes on the configured server', 'Needs a mock server', 'Is disabled for DELETE'], 1, 'It sends a real request.'),
    // Week 7
    q(7, 'Which PHP function checks a password attempt?', ['password_hash', 'password_verify', 'md5', 'hash_equals on plain text'], 1, 'password_verify reads the salt from the hash.'),
    q(7, 'What are the three parts of a JWT?', ['user.password.salt', 'header.payload.signature', 'key.value.expiry', 'id.role.secret'], 1, 'base64url parts joined by dots.'),
    q(7, 'Which header carries the token?', ['Authentication: Bearer …', 'Authorization: Bearer …', 'Token: …', 'Cookie: jwt=…'], 1, 'Authorization with the Bearer scheme.'),
    q(7, 'A token\'s `exp` has passed. Which answer?', ['403', '401 Your session has expired', '400', '200 with a new token'], 1, 'ExpiredException → 401.'),
    q(7, 'What may go in a JWT payload?', ['The password hash', 'The member id, name and role', 'JWT_SECRET', 'The card number'], 1, 'The payload is readable by anyone.'),
    q(7, 'Which routes are outside AuthMiddleware in Shelfie?', ['All GET routes', 'POST /auth/register and POST /auth/login', 'GET /books only', 'None'], 1, 'Nobody can need a token to get a token.'),
    q(7, 'Why is md5 bad for passwords?', ['It is reversible', 'It is fast, so guesses are cheap', 'It is too long', 'PHP 8 removed it'], 1, 'Password hashes must be slow and salted.'),
    // Week 8
    q(8, 'A member calls a librarian-only route with a valid token. Which status?', ['401', '403', '404', '409'], 1, 'Known identity, not allowed → 403.'),
    q(8, 'Which layer checks that a loan belongs to the caller?', ['AuthMiddleware', 'RoleMiddleware', 'The service', 'The frontend'], 2, 'Only the service has the row.'),
    q(8, 'Changing `/members/3/loans` to `/members/1/loans` to read someone else\'s loans is…', ['BFLA', 'IDOR / BOLA', 'CSRF', 'XSS'], 1, 'Broken object-level authorization, OWASP API1.'),
    q(8, 'What does "deny by default" mean?', ['Every route is public until locked', 'Anything not explicitly allowed is refused', 'Librarians are denied first', 'Logs are off by default'], 1, 'The permission matrix lists what is allowed.'),
    q(8, 'Where does the service take the caller\'s member id from?', ['The request body', 'The query string', 'The verified token', 'A cookie set by the frontend'], 2, 'Flight::get(\'member\'), from the token.'),
    q(8, 'What should a 403 log line contain?', ['The token', 'The password', 'Method, URL, member id, role and the message', 'Nothing'], 2, 'Who was refused, never secrets.'),
    q(8, 'A librarian returns Sara\'s open loan 4. Result?', ['403', '200', '409', '404'], 1, 'requireOwner lets a librarian through; the loan is open.'),
    // Week 9
    q(9, 'Which fake also checks how it was called?', ['Stub', 'Mock', 'Fixture', 'Data provider'], 1, 'createMock() with expects(…).'),
    q(9, 'What is the order of a well-written test?', ['Act – Assert – Arrange', 'Arrange – Act – Assert', 'Assert – Arrange – Act', 'Arrange – Assert – Act'], 1, 'Prepare, call, compare.'),
    q(9, 'Where must `expectException()` be called?', ['After the call', 'Before the call', 'In setUp only', 'In a data provider'], 1, 'Declare it before the Act.'),
    q(9, 'Which suite runs without a server?', ['Unit tests', 'API tests', 'Both', 'Neither'], 0, 'Unit tests use fakes.'),
    q(9, 'Which runs the same test with many inputs?', ['A mock', '#[DataProvider]', 'assertCount', 'setUp()'], 1, 'A data provider feeds cases.'),
    q(9, 'Where should a test\'s expected value come from?', ['From running the code once', 'From the rule, worked out by hand', 'From the database', 'From the logs'], 1, 'Otherwise the test just repeats the code.'),
    q(9, 'Why reset data before each API test?', ['To speed up PHPUnit', 'So tests do not depend on each other\'s leftovers', 'MySQL requires it', 'To avoid strict_types'], 1, 'Independent tests give the same result in any order.'),
    // Week 10
    q(10, 'Which `$.ajax` setting tells the server the body is JSON?', ['dataType', 'contentType', 'accepts', 'processData'], 1, 'contentType: \'application/json\'; dataType is what you expect back.'),
    q(10, 'Where should the list be drawn after `$.ajax` loads books?', ['Right after the $.ajax call', 'Inside the success callback', 'In a setTimeout of 0', 'In the HTML'], 1, 'The data exists only when the callback runs.'),
    q(10, 'What does `fetch()` do on a 404?', ['Rejects', 'Resolves; check response.ok', 'Throws a TypeError', 'Retries'], 1, 'fetch rejects only when there is no answer.'),
    q(10, 'An Ajax error has status 0. What happened?', ['The API returned 0 rows', 'No answer reached the page (down, network, CORS)', 'The token expired', 'The JSON was empty'], 1, '0 = no HTTP answer.'),
    q(10, 'When does the browser need CORS headers from the API?', ['Always', 'When the page and API are on different origins', 'Only for GET', 'Only over HTTPS'], 1, 'Same origin needs none.'),
    q(10, 'Which event binding works for buttons drawn later?', ['$(\'.btn\').click(fn)', '$(\'#list\').on(\'click\', \'.btn\', fn)', 'onclick in the HTML only', '$(document).ready(fn)'], 1, 'Delegated events.'),
    q(10, 'Which code stops a form from reloading the page?', ['return true', 'e.preventDefault()', 'e.stopPropagation()', 'form.reset()'], 1, 'preventDefault cancels the default submit.'),
  ],
};
