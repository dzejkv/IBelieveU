// The step-by-step part of every Backend Basics week: a sequence diagram of one real Shelfie request, a second
// scenario, and a table of requests the lab sent with the ordered checks that decide each answer. Each lesson.js
// spreads its entry (`...visuals['backend-basics-NN']`). Every `expect` is what check-labs.sh observed, and
// tests/http-visuals.test.mjs fails if a decision list ever gives a different answer.
import { seq, checks, rule, engineFor } from '../assets/http-visuals.js';

const ret = 'return';
const week = ({ look, lookAlt, lookTable, flow, alt, altLabel, table, cls, intro, segments, predict }) => ({
  engine: engineFor({ look, lookAlt, lookTable }, cls),
  segments,
  playground: {
    intro,
    kinds: [{ label: 'The request', setup: flow, start: 'look' }, { label: altLabel, setup: alt, start: 'lookAlt' }, { label: 'Which answer?', setup: table, start: 'lookTable' }],
    fields: [{ name: 'value', label: 'Row no.', value: 1 }],
    buttons: [{ op: 'replay', label: 'Play the messages', kinds: 'flow alt' }, { op: 'decide', label: 'Decide every row', kinds: 'answers' }, { op: 'one', label: 'Decide row no.', args: 'value', kinds: 'answers' }],
  },
  predict,
});
const cls = (table, col, tests, otherwise, title, size) => ({ table, col, tests, otherwise, title, size });

// ---------- Week 1: one HTTP exchange ----------
const w1flow = seq('flow', [['you', 'You', true], ['curl', 'curl'], ['srv', 'server :8250'], ['php', 'index.php']], [
  ['you', 'curl', 'curl -i /', 'You ask curl for the root of the lab server.'],
  ['curl', 'srv', 'GET / HTTP/1.1', 'The request line: method, path, version. A Host: 127.0.0.1:8250 header goes with it.'],
  ['srv', 'php', 'no file at /', 'There is no file at /, so the server hands the request to the backend.'],
  ['php', 'srv', '200 application/json', 'PHP builds {"app":"Shelfie API","today":"2026-11-13"} for this one request.', ret],
  ['srv', 'curl', 'status, headers, body', 'Status line first, then headers, an empty line, and the body.', ret],
]);
const w1alt = seq('alt', [['you', 'You', true], ['curl', 'curl'], ['srv', 'server :8250'], ['file', 'frontend/']], [
  ['you', 'curl', 'curl -i /frontend/index.html', 'This time you ask for a file that exists.'],
  ['curl', 'srv', 'GET /frontend/index.html', 'Same server, same port, another path.'],
  ['srv', 'file', 'read index.html', 'The file is there, so the server just reads it. No PHP runs.'],
  ['file', 'srv', 'the same bytes', 'A static file: everyone gets exactly the same bytes.', ret],
  ['srv', 'curl', '200 text/html', 'Content-Type: text/html; charset=UTF-8, then the HTML.', ret],
]);
const w1rows = [
  { request: 'GET /frontend/index.html', situation: 'the file exists', listening: 'yes', file: 'yes', expect: 'a static file (200 text/html)' },
  { request: 'HEAD /frontend/index.html', situation: 'the file exists; HEAD asks for headers only', listening: 'yes', file: 'yes', expect: 'a static file (200 text/html)', why: 'HEAD gets the same headers with no body.' },
  { request: 'GET /frontend/missing.html', situation: 'no such file', listening: 'yes', file: 'no', expect: 'the backend, in JSON', why: 'Observed: 404 {"error":"No route for GET /frontend/missing.html"}.' },
  { request: 'GET /', situation: 'no file at /', listening: 'yes', file: 'no', expect: 'the backend, in JSON', why: 'Observed: 200 {"app":"Shelfie API",…}.' },
  { request: 'GET 127.0.0.1:8251/', situation: 'nothing runs on port 8251', listening: 'no', file: 'no', expect: 'nobody: no status at all', why: 'curl exits with code 7, couldn\'t connect.' },
];
const w1cls = cls('who_answers', 'answered by', [
  rule('Does nothing listen on that port?', { listening: 'no' }, 'nobody: no status at all'),
  rule('Is there a file at that path?', { file: 'yes' }, 'a static file (200 text/html)'),
], 'the backend, in JSON', 'Who answers this request?', w1rows.length);
const w1table = checks('answers', 'who_answers', ['request', 'situation'], w1rows);
const week1 = week({
  look: 'curl -i / on the lab server: one request, one response.', lookAlt: 'The same server asked for a static file.', lookTable: 'Five requests from the lab. Who answers each one?',
  flow: w1flow, alt: w1alt, altLabel: 'A static file', table: w1table, cls: w1cls,
  intro: 'Play either request, then decide who answers each of the lab\'s five requests.',
  segments: [
    { id: 'exchange', title: 'A request and a response', setup: w1flow,
      say: ['Every page and every API call is one exchange: the client sends a request, the server sends back a response.', 'A request has a method, a path and headers. A response has a status code, headers and a body.'],
      beginner: ['curl is a client like a browser, but it prints exactly what came back instead of drawing a page.'],
      outcome: 'Request: method, path, headers. Response: status, headers, body.' },
    { id: 'backend', title: 'An answer built by PHP', setup: w1flow, say: ['Follow curl -i / from your terminal to PHP and back.'],
      run: { op: 'play', args: [{}] },
      after: ['That answer did not exist before the request. PHP made it, with today\'s date in it.'],
      outcome: 'No file at the path: the backend builds the answer.' },
    { id: 'static', title: 'A file the server just sends', setup: w1alt, say: ['Now a path where a real file exists.'],
      run: { op: 'play', args: [{}] },
      after: ['Frontend files are static. The server sends them as they are, to everyone.'],
      outcome: 'A file exists: the server sends it as it is.' },
    { id: 'who', title: 'Who answered?', setup: w1table, say: ['Ask two questions in order: does anything listen, and is there a file?'],
      run: { op: 'classify', args: [w1cls] },
      after: ['With no listener there is no status code at all. A 404 still means somebody answered.'],
      outcome: 'No listener: no status. A file: static. Otherwise: the backend.' },
  ],
  predict: {
    setup: w1table, run: { op: 'classify', args: [{ ...w1cls, only: 5 }] }, pauseAtLine: 0,
    question: 'curl asks 127.0.0.1:8251, where nothing is running. Which status code comes back?',
    options: ['404 Not Found', '500 Internal Server Error', 'None: there is no response at all'], answer: 2,
    why: 'A status code is part of a response. Nobody listens on 8251, so curl just reports exit code 7.',
  },
});

// ---------- Week 2: PHP, sessions and the three layers ----------
const w2flow = seq('flow', [['c', 'Client', true], ['route', 'Route'], ['svc', 'Service'], ['dao', 'DAO'], ['db', 'MySQL']], [
  ['c', 'route', 'POST /loans', 'The route is the front door: HTTP in, JSON out.'],
  ['route', 'svc', 'borrow(data)', 'It hands the work to one service method. No SQL, no rules here.'],
  ['svc', 'dao', 'countActive(member)', 'The service owns the rules, like "at most 2 active loans". It asks the DAO for the number.'],
  ['dao', 'db', 'SELECT COUNT(*) …', 'The DAO is the only place with SQL.'],
  ['db', 'dao', 'the count', 'MySQL, the data tier, answers.', ret],
  ['dao', 'svc', 'a number', 'The DAO returns plain PHP values.', ret],
  ['svc', 'route', 'the loan', 'The rule passed, so the service returns the saved loan.', ret],
  ['route', 'c', 'JSON', 'The route turns it into JSON with a status code.', ret],
]);
const w2alt = seq('alt', [['c', 'curl + cookie jar', true], ['php', 'counter.php'], ['sess', 'session store']], [
  ['c', 'php', 'GET counter.php (cookie)', 'The third call. The cookie jar sends the session cookie back.'],
  ['php', 'sess', 'find my session', 'Every request starts PHP from zero: the plain variable is 0 again.'],
  ['sess', 'php', 'session = 2', 'The session is kept on the server and found again by the cookie.', ret],
  ['php', 'sess', 'save session = 3', 'Both counters go up by one.'],
  ['php', 'c', '{"plain_variable":1,"session":3}', 'Observed: plain_variable is 1 on every call, session goes 1, 2, 3.', ret],
]);
const w2rows = [
  { code: 'SELECT * FROM books WHERE id = :id', sql: 'yes', rule: 'no', expect: 'DAO' },
  { code: 'A member may have at most 2 active loans', sql: 'no', rule: 'yes', expect: 'Service' },
  { code: 'Read the JSON body of POST /loans', sql: 'no', rule: 'no', expect: 'Route' },
  { code: 'Late fee: 2 grace days, then €0.25 a day, at most €5', sql: 'no', rule: 'yes', expect: 'Service' },
  { code: 'INSERT INTO loans (…) VALUES (…)', sql: 'yes', rule: 'no', expect: 'DAO' },
  { code: 'Answer 201 with the new loan as JSON', sql: 'no', rule: 'no', expect: 'Route' },
];
const w2cls = cls('which_layer', 'layer', [
  rule('Does it talk SQL?', { sql: 'yes' }, 'DAO'),
  rule('Is it a business rule?', { rule: 'yes' }, 'Service'),
], 'Route', 'Which layer does this belong in?', w2rows.length);
const w2table = checks('answers', 'which_layer', ['code'], w2rows);
const week2 = week({
  look: 'A loan request through the three layers.', lookAlt: 'The counter, called a third time with the cookie jar.', lookTable: 'Six pieces of backend code. Which layer gets each one?',
  flow: w2flow, alt: w2alt, altLabel: 'The session counter', table: w2table, cls: w2cls,
  intro: 'Play the layers or the counter, then put each piece of code in its layer.',
  segments: [
    { id: 'layers', title: 'Three layers', setup: w2flow,
      say: ['Shelfie\'s backend has three layers: the route speaks HTTP, the service holds the rules, the DAO holds the SQL.'],
      beginner: ['Splitting code this way means a change to the database or to the rules touches one layer, not all of them.'],
      outcome: 'Route: HTTP. Service: rules. DAO: SQL.' },
    { id: 'down', title: 'Down and back up', setup: w2flow, say: ['Follow one loan request down the layers and back.'],
      run: { op: 'play', args: [{}] },
      after: ['Each layer only talks to the one below it.'],
      outcome: 'Requests go down through the layers, answers come back up.' },
    { id: 'forget', title: 'PHP forgets everything', setup: w2alt, say: ['PHP starts from nothing on every request. Watch the counter on its third call.'],
      run: { op: 'play', args: [{}] },
      after: ['Anything you need on the next request must be stored: in a session, a cookie or the database.'],
      outcome: 'Plain variables reset every request; the session survives.' },
    { id: 'place', title: 'Which layer?', setup: w2table, say: ['Two questions place any line of backend code.'],
      run: { op: 'classify', args: [w2cls] },
      after: ['SQL outside a DAO or a rule inside a route is the first thing to fix in a review.'],
      outcome: 'SQL: DAO. A rule: service. Everything about HTTP: route.' },
  ],
  predict: {
    setup: w2table, run: { op: 'classify', args: [{ ...w2cls, only: 4 }] }, pauseAtLine: 0,
    question: 'The late-fee rule (2 grace days, then €0.25 a day, at most €5). Which layer?',
    options: ['Route', 'Service', 'DAO'], answer: 1,
    why: 'It is a business rule with no SQL and no HTTP in it, so it lives in the service.',
  },
});

// ---------- Week 3: PDO and the DAO ----------
const w3flow = seq('flow', [['s', 'script', true], ['pdo', 'PDO'], ['db', 'MySQL']], [
  ['s', 'pdo', 'prepare(… email = :email)', 'The SQL is sent with a placeholder, never with the typed text in it.'],
  ['pdo', 'db', 'statement with :email', 'MySQL reads the query\'s shape before it sees any value.'],
  ['s', 'pdo', "execute([email => ' OR '1'='1])", 'The typed text goes in as a value.'],
  ['pdo', 'db', 'the value, apart', 'It is compared as text: nobody has that email.'],
  ['db', 'pdo', 'no row', 'Nothing matches.', ret],
  ['pdo', 's', 'NULL', 'Observed: Prepared: NULL.', ret],
]);
const w3alt = seq('alt', [['s', 'script', true], ['db', 'MySQL']], [
  ['s', 'db', "query(\"… email = '$typed'\")", "The typed text is glued into the SQL: WHERE email = '' OR '1'='1'."],
  ['db', 's', '4 rows', 'The query changed: every member matches. Observed: Rows found: 4.', ret],
]);
const w3rows = [
  { call: 'update(member 5, new name)', situation: 'the name is different', fk: 'no', same: 'no', expect: '1 row' },
  { call: 'the same update again', situation: 'the name is already that', fk: 'no', same: 'yes', expect: '0 rows', why: 'MySQL counts only rows that really changed.' },
  { call: 'markOnLoan(Dune)', situation: 'Dune is already out', fk: 'no', same: 'yes', expect: '0 rows' },
  { call: 'markOnLoan(The Hobbit)', situation: 'The Hobbit is on the shelf', fk: 'no', same: 'no', expect: '1 row' },
  { call: 'delete(member 5)', situation: 'member 5 exists', fk: 'no', same: 'no', expect: '1 row' },
  { call: 'loan for member 99, in a transaction', situation: 'no member 99', fk: 'yes', same: 'no', expect: 'refused (23000), rolled back', why: 'Frankenstein\'s on_loan stays 0: the rollback undid step one.' },
];
const w3cls = cls('dao_calls', 'result', [
  rule('Does a foreign key refuse it?', { fk: 'yes' }, 'refused (23000), rolled back'),
  rule('Is the row already the way you asked?', { same: 'yes' }, '0 rows'),
], '1 row', 'How many rows change?', w3rows.length);
const w3table = checks('answers', 'dao_calls', ['call', 'situation'], w3rows);
const week3 = week({
  look: 'A prepared statement, with an attack typed into the email box.', lookAlt: 'The same attack, glued into the SQL.', lookTable: 'Six DAO calls from try-dao.php. How many rows change?',
  flow: w3flow, alt: w3alt, altLabel: 'Glued SQL', table: w3table, cls: w3cls,
  intro: 'Compare prepared and glued SQL, then predict what each DAO call changes.',
  segments: [
    { id: 'pdo', title: 'PDO between PHP and MySQL', setup: w3flow,
      say: ['PDO is how PHP talks to MySQL. A DAO wraps it so the rest of the code never writes SQL.'],
      beginner: ['A DAO, data access object, is one small class per table with methods like get, insert, update and delete.'],
      outcome: 'All SQL goes through PDO, inside DAOs.' },
    { id: 'glued', title: 'Glued SQL', setup: w3alt, say: ['First the wrong way: the typed text becomes part of the query.'],
      run: { op: 'play', args: [{}] },
      after: ['That is SQL injection. The visitor rewrote your query.'],
      outcome: 'Gluing input into SQL lets the input change the query.' },
    { id: 'prepared', title: 'A prepared statement', setup: w3flow, say: ['Now the same text, sent as a value.'],
      run: { op: 'play', args: [{}] },
      after: ['The query\'s shape was fixed before the value arrived, so the value can only ever be a value.'],
      outcome: 'Placeholders stop injection.' },
    { id: 'rows', title: 'Rows changed', setup: w3table, say: ['Every write tells you how many rows it changed. Predict each one.'],
      run: { op: 'classify', args: [w3cls] },
      after: ['0 rows is not an error. Use the count, or a transaction, when a step must really happen.'],
      outcome: 'Unchanged rows count 0; a refused step rolls the whole transaction back.' },
  ],
  predict: {
    setup: w3table, run: { op: 'classify', args: [{ ...w3cls, only: 2 }] }, pauseAtLine: 0,
    question: 'The same update runs a second time. How many rows does it report?',
    options: ['1 row', '0 rows', 'An error'], answer: 1,
    why: 'Observed: 0 rows. MySQL counts only rows whose values really changed.',
  },
});

// ---------- Week 4: services ----------
const svcParts = [['r', 'Route', true], ['svc', 'LoanService'], ['m', 'MemberDao'], ['b', 'BookDao'], ['l', 'LoanDao']];
const w4flow = seq('flow', svcParts, [
  ['r', 'svc', 'borrow(member 2, book 2)', 'Omar wants The Hobbit. The ids are whole numbers, so validation passes.'],
  ['svc', 'm', 'get(2)', 'Does member 2 exist?'],
  ['m', 'svc', 'Omar', 'Yes.', ret],
  ['svc', 'b', 'get(2)', 'Does the book exist, and is it free?'],
  ['b', 'svc', 'The Hobbit, on the shelf', 'Yes and yes.', ret],
  ['svc', 'l', 'countActive(2)', 'Is Omar under the limit of 2 active loans?'],
  ['l', 'svc', '0', 'His only loan was returned in October.', ret],
  ['svc', 'l', 'insert loan (transaction)', 'Mark the book on loan and insert the loan, all or nothing.'],
  ['svc', 'r', 'loan 5, due 2026-11-27', 'Observed: OK (id 5). The service sets the due date: today plus 14 days.', ret],
]);
const w4alt = seq('alt', svcParts, [
  ['r', 'svc', 'borrow(member 1, book 4)', 'Lejla wants The Little Prince.'],
  ['svc', 'm', 'get(1)', 'Member 1 exists.'],
  ['m', 'svc', 'Lejla', 'Yes.', ret],
  ['svc', 'b', 'get(4)', 'The book exists and is on the shelf.'],
  ['b', 'svc', 'on the shelf', 'Free.', ret],
  ['svc', 'l', 'countActive(1)', 'How many loans does Lejla have?'],
  ['l', 'svc', '2', 'Dune and Matilda.', ret],
  ['svc', 'r', 'Conflict 409', 'Lejla Hadžić already has 2 books; return one first. Nothing was saved.', ret],
]);
const w4rows = [
  { call: 'borrow, member_id = "abc"', valid: 'no', exists: 'yes', state: 'ok', expect: '400 BadInput' },
  { call: 'borrow, member 99', valid: 'yes', exists: 'no', state: 'ok', expect: '404 NotFound' },
  { call: 'borrow Dune (on loan)', valid: 'yes', exists: 'yes', state: 'refuses', expect: '409 Conflict' },
  { call: 'Lejla borrows a third book', valid: 'yes', exists: 'yes', state: 'refuses', expect: '409 Conflict' },
  { call: 'Omar borrows The Hobbit', valid: 'yes', exists: 'yes', state: 'ok', expect: 'OK' },
  { call: 'return loan 3 (returned in October)', valid: 'yes', exists: 'yes', state: 'refuses', expect: '409 Conflict' },
  { call: 'join with an empty name', valid: 'no', exists: 'yes', state: 'ok', expect: '400 BadInput' },
  { call: 'join as Lejla@Shelfie.test', valid: 'yes', exists: 'yes', state: 'refuses', expect: '409 Conflict', why: 'Emails are compared in lowercase.' },
  { call: 'delete book 99', valid: 'yes', exists: 'no', state: 'ok', expect: '404 NotFound' },
];
const w4cls = cls('service_calls', 'answer', [
  rule('Is the input malformed?', { valid: 'no' }, '400 BadInput'),
  rule('Is the member or book missing?', { exists: 'no' }, '404 NotFound'),
  rule('Does the current state refuse it?', { state: 'refuses' }, '409 Conflict'),
], 'OK', 'Which exception, in which order?', w4rows.length);
const w4table = checks('answers', 'service_calls', ['call', 'valid', 'exists', 'state'], w4rows);
const week4 = week({
  look: 'LoanService::borrow() for Omar and The Hobbit.', lookAlt: 'Lejla asks for a third book.', lookTable: 'Nine service calls from the lab script.',
  flow: w4flow, alt: w4alt, altLabel: 'Over the limit', table: w4table, cls: w4cls,
  intro: 'Play a loan that works or one the rules refuse, then decide each call\'s exception.',
  segments: [
    { id: 'rules', title: 'The service owns the rules', setup: w4flow,
      say: ['A service validates input, checks rules that need the database, and throws an exception that already knows its HTTP status.'],
      beginner: ['Validation means checking the shape: is it a number? A rule needs data: is this book free right now?'],
      outcome: 'Validate first, then check rules, then write.' },
    { id: 'ok', title: 'A loan that works', setup: w4flow, say: ['Omar borrows The Hobbit.'],
      run: { op: 'play', args: [{}] },
      after: ['The due date came from the service, not from the request.'],
      outcome: 'Every check passed, so one transaction writes the loan.' },
    { id: 'refused', title: 'A rule says no', setup: w4alt, say: ['Lejla already has two books.'],
      run: { op: 'play', args: [{}] },
      after: ['The service threw a Conflict before anything was written.'],
      outcome: 'A broken rule throws before any write.' },
    { id: 'order', title: '400, 404, 409', setup: w4table, say: ['The checks run in a fixed order: the shape of the input, then existence, then the current state.'],
      run: { op: 'classify', args: [w4cls] },
      after: ['400 is the caller\'s typo, 404 a missing thing, 409 a valid request the current state refuses.'],
      outcome: '400 malformed, 404 missing, 409 refused by the state.' },
  ],
  predict: {
    setup: w4table, run: { op: 'classify', args: [{ ...w4cls, only: 8 }] }, pauseAtLine: 0,
    question: 'Someone joins as Lejla@Shelfie.test. Lejla already has lejla@shelfie.test. What happens?',
    options: ['OK: the capital letters make it a new email', '400 BadInput', '409 Conflict'], answer: 2,
    why: 'Observed: Conflict 409. The service compares emails in lowercase, so it is the same address.',
  },
});

// ---------- Week 5: routes and one error handler ----------
const w5parts = [['c', 'Client', true], ['f', 'Flight'], ['r', 'Route'], ['svc', 'LoanService'], ['h', 'error handler']];
const w5flow = seq('flow', w5parts, [
  ['c', 'f', 'POST /loans (again)', 'Omar sends the same loan request a second time.'],
  ['f', 'r', 'match POST /loans', 'Flight finds the route by method and path.'],
  ['r', 'svc', 'borrow(body)', 'The route reads the JSON body and calls one service method.'],
  ['svc', 'r', 'throws Conflict (409)', 'The Hobbit is already on loan. The route has no try/catch.', ret],
  ['r', 'f', 'exception, not caught', 'The exception keeps travelling up.', ret],
  ['f', 'h', "map('error')", 'One handler catches everything nobody caught.'],
  ['h', 'c', '409 {"error":…}', 'An HttpError knows its status: 409 {"error":"The Hobbit is already on loan"}.', ret],
]);
const w5alt = seq('alt', w5parts, [
  ['c', 'f', 'POST /loans', 'Omar\'s first try, with {"member_id":2,"book_id":2}.'],
  ['f', 'r', 'match POST /loans', 'Same route.'],
  ['r', 'svc', 'borrow(body)', 'Same service call.'],
  ['svc', 'r', 'the loan', 'This time every rule passes.', ret],
  ['r', 'c', '201 + the loan', 'Flight::json($loan, 201): something new exists. due_on 2026-11-27.', ret],
]);
const w5rows = [
  { request: 'GET /books/2', situation: 'The Hobbit exists', route: 'yes', method: 'yes', expect: '200' },
  { request: 'GET /books/99', situation: 'no book 99', route: 'yes', method: 'yes', exists: 'no', expect: '404 (from the service)' },
  { request: 'GET /books/abc', situation: 'abc does not match [0-9]+', route: 'no', expect: '404 (no route ran)' },
  { request: 'GET /books?q=a', situation: 'q must be 2 to 50 characters', route: 'yes', method: 'yes', valid: 'no', expect: '400' },
  { request: 'POST /loans (Omar, first)', situation: 'The Hobbit is free', route: 'yes', method: 'yes', creates: 'yes', expect: '201' },
  { request: 'POST /loans (Omar, again)', situation: 'now it is on loan', route: 'yes', method: 'yes', state: 'refuses', expect: '409' },
  { request: 'PATCH /books/2', situation: 'the path exists, not with PATCH', route: 'yes', method: 'no', expect: '405' },
  { request: 'GET /books', situation: 'the database is stopped', route: 'yes', method: 'yes', crash: 'yes', expect: '500, details in the log only' },
];
const w5cls = cls('api_calls', 'status', [
  rule('Does no route match the path?', { route: 'no' }, '404 (no route ran)'),
  rule('Is the method not allowed there?', { method: 'no' }, '405'),
  rule('Did something other than an HttpError break?', { crash: 'yes' }, '500, details in the log only'),
  rule('Is the input malformed?', { valid: 'no' }, '400'),
  rule('Is the thing missing?', { exists: 'no' }, '404 (from the service)'),
  rule('Does the state refuse it?', { state: 'refuses' }, '409'),
  rule('Did it create something?', { creates: 'yes' }, '201'),
], '200', 'Which status code?', w5rows.length);
const w5table = checks('answers', 'api_calls', ['request', 'situation'], w5rows);
const week5 = week({
  look: 'A refused loan travels up to the one error handler.', lookAlt: 'The same request when it works: 201.', lookTable: 'Eight requests the lab sent. Which status does each get?',
  flow: w5flow, alt: w5alt, altLabel: '201 Created', table: w5table, cls: w5cls,
  intro: 'Play the error path or the success path, then decide every request\'s status code.',
  segments: [
    { id: 'front', title: 'One front door', setup: w5flow,
      say: ['Every API request enters through backend/index.php. Flight matches the method and path to a route.', 'A route reads the request, calls one service method, and answers JSON with a status code.'],
      beginner: ['A micro-framework does only this: match URLs to functions and help with input and JSON.'],
      outcome: 'One entry point, one line of work per route.' },
    { id: 'error', title: 'An exception travels up', setup: w5flow, say: ['Omar sends the same loan twice. Follow the second one.'],
      run: { op: 'play', args: [{}] },
      after: ['No route needs a try/catch: one handler turns every exception into the same JSON shape.'],
      outcome: 'Services throw; one handler answers.' },
    { id: 'created', title: '201 Created', setup: w5alt, say: ['His first try, when the book was free.'],
      run: { op: 'play', args: [{}] },
      after: ['201 tells the client that something new now exists.'],
      outcome: 'A successful POST that creates something answers 201.' },
    { id: 'codes', title: 'Every status code', setup: w5table, say: ['Flight decides 404 and 405 before any route runs. The handler decides the rest.'],
      run: { op: 'classify', args: [w5cls] },
      after: ['A 500 tells the visitor nothing about why. The PDOException goes only to the log.'],
      outcome: 'No route 404, wrong method 405, crash 500, then 400, 404, 409, 201, 200.' },
  ],
  predict: {
    setup: w5table, run: { op: 'classify', args: [{ ...w5cls, only: 7 }] }, pauseAtLine: 0,
    question: 'PATCH /books/2. The path exists, but no route takes PATCH. Which status?',
    options: ['404', '405', '400'], answer: 1,
    why: 'Observed: 405 {"error":"PATCH is not allowed on /books/2"}. The path is real; only the method is wrong.',
  },
});

// ---------- Week 6: OpenAPI and somebody else's API ----------
const w6parts = [['c', 'Client', true], ['r', 'Route'], ['bs', 'BookService'], ['cs', 'CatalogueService'], ['cat', 'catalogue']];
const w6flow = seq('flow', w6parts, [
  ['c', 'r', 'GET /books/1/catalogue', 'Two HTTP calls hide behind this one endpoint.'],
  ['r', 'bs', 'get(1)', 'First, does the book exist? A 404 here and the catalogue is never called.'],
  ['bs', 'r', 'Dune', 'It exists.', ret],
  ['r', 'cs', 'lookup(Dune)', 'Now somebody else\'s server.'],
  ['cs', 'cat', 'cURL GET (3 s timeout)', 'The backend is now the client, with a timeout.'],
  ['cat', 'cs', 'JSON', 'The catalogue answers.', ret],
  ['cs', 'r', 'language, subjects', 'The answer is checked before anything is passed on.', ret],
  ['r', 'c', '200 found:true', 'Observed: English, science fiction and ecology.', ret],
]);
const w6alt = seq('alt', w6parts, [
  ['c', 'r', 'GET /books/1/catalogue', 'The same request, with the catalogue down.'],
  ['r', 'bs', 'get(1)', 'Dune exists.'],
  ['bs', 'r', 'Dune', 'Fine so far.', ret],
  ['r', 'cs', 'lookup(Dune)', 'Ask the catalogue.'],
  ['cs', 'cat', 'cURL GET', 'Could not resolve host: catalogue.invalid.'],
  ['cs', 'r', 'Unavailable (503)', 'The failure is logged as CATALOGUE FAILED, with the real cause.', ret],
  ['r', 'c', '503, try again later', 'A friendly message. GET /books still works: only this endpoint is affected.', ret],
]);
const w6rows = [
  { request: 'GET /books/1/catalogue', situation: 'catalogue up, has Dune', exists: 'yes', cat: 'ok', entry: 'yes', expect: '200, found:true' },
  { request: 'GET /books/5/catalogue', situation: 'catalogue up, no entry for Coraline', exists: 'yes', cat: 'ok', entry: 'no', expect: '200, found:false', why: 'No entry is an answer, not an error.' },
  { request: 'GET /books/99/catalogue', situation: 'no book 99', exists: 'no', expect: '404, catalogue never called' },
  { request: 'GET /books/1/catalogue', situation: 'catalogue down', exists: 'yes', cat: 'fails', expect: '503 + log line' },
  { request: 'GET /books/1/catalogue', situation: 'catalogue answers after 6 s', exists: 'yes', cat: 'fails', expect: '503 + log line', why: 'After about 3 s: the timeout decided.' },
  { request: 'GET /books/1/catalogue', situation: 'catalogue sends something that is not JSON', exists: 'yes', cat: 'fails', expect: '503 + log line' },
  { request: 'GET /books/4/catalogue', situation: 'catalogue up, has The Little Prince', exists: 'yes', cat: 'ok', entry: 'yes', expect: '200, found:true', why: 'Language French, subjects fable and friendship.' },
];
const w6cls = cls('catalogue_calls', 'answer', [
  rule('Is the book missing here?', { exists: 'no' }, '404, catalogue never called'),
  rule('Did the catalogue fail, time out or send junk?', { cat: 'fails' }, '503 + log line'),
  rule('Does the catalogue have no entry?', { entry: 'no' }, '200, found:false'),
], '200, found:true', 'What does the client get?', w6rows.length);
const w6table = checks('answers', 'catalogue_calls', ['request', 'situation'], w6rows);
const week6 = week({
  look: 'GET /books/1/catalogue: one endpoint, two HTTP calls.', lookAlt: 'The same call with the catalogue down.', lookTable: 'Seven catalogue requests from the lab.',
  flow: w6flow, alt: w6alt, altLabel: 'Catalogue down', table: w6table, cls: w6cls,
  intro: 'Play the call with the catalogue up or down, then decide each request\'s answer.',
  segments: [
    { id: 'docs', title: 'A manual next to the routes', setup: w6flow,
      say: ['OpenAPI describes every route: path, inputs, responses. Swagger UI draws it and can send real requests.', 'check-docs.php compares routes and docs: 13 routes, 13 documented operations.'],
      beginner: ['If the docs are generated from attributes beside the code, they are far less likely to drift.'],
      outcome: 'Document every route, and check that docs and routes match.' },
    { id: 'outside', title: 'Calling somebody else', setup: w6flow, say: ['Follow GET /books/1/catalogue.'],
      run: { op: 'play', args: [{}] },
      after: ['Check your own data first, so a missing book never costs an outside call.'],
      outcome: 'Your checks first, then the outside call, with a timeout.' },
    { id: 'down', title: 'When it is down', setup: w6alt, say: ['Now the catalogue cannot be reached.'],
      run: { op: 'play', args: [{}] },
      after: ['503 says "not now", not "your request was wrong". Your own API keeps working.'],
      outcome: 'An outside failure becomes 503 plus a log line.' },
    { id: 'answers', title: 'Every case', setup: w6table, say: ['Decide each request: your 404, their failure, or an answer.'],
      run: { op: 'classify', args: [w6cls] },
      after: ['The timeout matters: without it a slow catalogue would hold your visitor for 6 seconds.'],
      outcome: '404 first, then 503 for any outside failure, then found true or false.' },
  ],
  predict: {
    setup: w6table, run: { op: 'classify', args: [{ ...w6cls, only: 2 }] }, pauseAtLine: 0,
    question: 'The catalogue has no entry for Coraline. What does GET /books/5/catalogue return?',
    options: ['404 Not Found', '200 with found:false', '503'], answer: 1,
    why: 'The catalogue answered fine; it just has no entry. Observed: 200 with "found":false.',
  },
});

// ---------- Week 7: login and tokens ----------
const w7flow = seq('flow', [['u', 'Lejla', true], ['a', 'AuthService'], ['db', 'MySQL'], ['mw', 'AuthMiddleware'], ['r', 'Route']], [
  ['u', 'a', 'POST /auth/login', 'Lejla sends her email and password once.'],
  ['a', 'db', 'hash for lejla@…', 'The email is lowercased, then her bcrypt hash is read.'],
  ['db', 'a', '$2y$12$…', 'A 60-character hash with its own salt.', ret],
  ['a', 'u', '200 + token', 'password_verify matched, so the service signs a JWT: id, name, role, exp = iat + 3600.', ret],
  ['u', 'mw', 'GET /books + Bearer token', 'Every later request carries the token.'],
  ['mw', 'r', 'signature and exp OK', 'The middleware checks it before the route runs.'],
  ['r', 'u', '200, 6 books', 'The route runs.', ret],
]);
const w7alt = seq('alt', [['u', 'Lejla', true], ['mw', 'AuthMiddleware'], ['r', 'Route']], [
  ['u', 'mw', 'GET /books + edited token', 'Lejla changed member to librarian in the token and kept the old signature.'],
  ['mw', 'u', '401 Invalid authentication token', 'The signature no longer matches. The route never runs.', ret],
]);
const w7rows = [
  { request: 'GET /books, no token', token: 'none', expect: '401 Missing authentication token' },
  { request: 'GET /books, token without "Bearer "', token: 'none', expect: '401 Missing authentication token' },
  { request: 'GET /books, payload edited to librarian', token: 'forged', expect: '401 Invalid authentication token' },
  { request: 'GET /books, token signed 2 hours ago', token: 'expired', expect: '401 Your session has expired' },
  { request: 'GET /books, Lejla\'s fresh token', token: 'ok', expect: '200: the route runs' },
  { request: 'POST /auth/login, wrong password', login: 'bad', expect: '401 Invalid email or password' },
  { request: 'POST /auth/login, unknown email', login: 'bad', expect: '401 Invalid email or password', why: 'Word for word the same, so nobody can probe which emails exist.' },
];
const w7cls = cls('auth_calls', 'answer', [
  rule('Is the email or password wrong?', { login: 'bad' }, '401 Invalid email or password'),
  rule('Is there no Bearer token?', { token: 'none' }, '401 Missing authentication token'),
  rule('Does the signature fail?', { token: 'forged' }, '401 Invalid authentication token'),
  rule('Is exp in the past?', { token: 'expired' }, '401 Your session has expired'),
], '200: the route runs', 'What does the middleware answer?', w7rows.length);
const w7table = checks('answers', 'auth_calls', ['request'], w7rows);
const week7 = week({
  look: 'Lejla logs in once, then sends her token.', lookAlt: 'A token with an edited payload.', lookTable: 'Seven requests: logins and tokens.',
  flow: w7flow, alt: w7alt, altLabel: 'Edited token', table: w7table, cls: w7cls,
  intro: 'Play a login or a forged token, then decide every request\'s answer.',
  segments: [
    { id: 'hash', title: 'Passwords as hashes', setup: w7flow,
      say: ['The database stores a bcrypt hash, never the password. Four members with the same password have four different hashes: each has its own salt.'],
      beginner: ['A hash goes one way: you can check a password against it, but not get the password back.'],
      outcome: 'Store hashes, check with password_verify.' },
    { id: 'login', title: 'Log in once, send the token every time', setup: w7flow, say: ['Follow Lejla\'s login and her next request.'],
      run: { op: 'play', args: [{}] },
      after: ['Anyone can read a token\'s middle part. Only the server can sign it.'],
      outcome: 'A signed token proves who you are on every request.' },
    { id: 'forged', title: 'A forged token', setup: w7alt, say: ['What if Lejla edits her role in the token?'],
      run: { op: 'play', args: [{}] },
      after: ['Changing one letter breaks the signature. That is the whole point of signing.'],
      outcome: 'An edited token fails the signature check: 401.' },
    { id: 'all401', title: 'Every way to get 401', setup: w7table, say: ['Decide each request in the order the checks run.'],
      run: { op: 'classify', args: [w7cls] },
      after: ['All of these are 401: we do not know who you are. Next week, 403: we know, and you may not.'],
      outcome: 'Missing, forged or expired token, or a bad login: 401.' },
  ],
  predict: {
    setup: w7table, run: { op: 'classify', args: [{ ...w7cls, only: 7 }] }, pauseAtLine: 0,
    question: 'Login with an email that has no account. What does it answer?',
    options: ['404 No such member', '401 Invalid email or password, the same as a wrong password', '400 Bad email'], answer: 1,
    why: 'The same message for both mistakes, so an attacker cannot find out which emails are members.',
  },
});

// ---------- Week 8: roles and ownership ----------
const w8parts = [['u', 'Member', true], ['am', 'AuthMiddleware'], ['rm', 'RoleMiddleware'], ['svc', 'LoanService'], ['db', 'MySQL']];
const w8flow = seq('flow', w8parts, [
  ['u', 'am', 'PUT /loans/4/return', 'Lejla tries to return Sara\'s loan.'],
  ['am', 'rm', 'member 1, role member', 'Gate 1: the token is valid.'],
  ['rm', 'svc', 'role allowed', 'Gate 2: members may return loans.'],
  ['svc', 'db', 'get loan 4', 'Gate 3 needs the row: whose loan is it?'],
  ['db', 'svc', 'Sara\'s loan', 'It belongs to member 3.', ret],
  ['svc', 'u', '403 only your own loans', 'Observed: 403 {"error":"You can only return your own loans"}, and a log line.', ret],
]);
const w8alt = seq('alt', w8parts, [
  ['u', 'am', 'POST /loans {member_id: 3}', 'Now Omar sends a loan with Sara\'s id in the body.'],
  ['am', 'rm', 'member 2, role member', 'His token says member 2.'],
  ['rm', 'svc', 'role allowed', 'Members may borrow.'],
  ['svc', 'db', 'insert loan for member 2', 'The service overwrites member_id with the id from the token.'],
  ['svc', 'u', '201, member_id 2', 'Observed: the loan is Omar\'s. Overwrite, do not trust.', ret],
]);
const w8rows = [
  { request: 'Lejla: DELETE /books/6', token: 'ok', role: 'no', expect: '403 (RoleMiddleware)' },
  { request: 'no token: DELETE /books/6', token: 'none', expect: '401' },
  { request: 'Vedran (librarian): DELETE /books/6', token: 'ok', role: 'yes', owner: 'n/a', exists: 'yes', expect: '200' },
  { request: 'Lejla: PUT /loans/4/return (Sara\'s)', token: 'ok', role: 'yes', owner: 'no', expect: '403 (service)' },
  { request: 'Sara: PUT /loans/4/return', token: 'ok', role: 'yes', owner: 'yes', exists: 'yes', expect: '200', why: 'days_late 10, late_fee 2.' },
  { request: 'Lejla: GET /members/9/loans', token: 'ok', role: 'yes', owner: 'no', expect: '403 (service)', why: 'Checked before the lookup: Lejla cannot even learn member 9 is missing.' },
  { request: 'Vedran: GET /members/9/loans', token: 'ok', role: 'yes', owner: 'n/a', exists: 'no', expect: '404' },
  { request: 'Omar, old member token: DELETE /books/6', token: 'ok', role: 'no', expect: '403 (RoleMiddleware)', why: 'The token still says member until he logs in again.' },
];
const w8cls = cls('access_calls', 'answer', [
  rule('Is the token missing or bad?', { token: 'none' }, '401'),
  rule('Is the role not allowed on this endpoint?', { role: 'no' }, '403 (RoleMiddleware)'),
  rule('Is the row someone else\'s?', { owner: 'no' }, '403 (service)'),
  rule('Is it missing?', { exists: 'no' }, '404'),
], '200', '401, 403 or 404?', w8rows.length);
const w8table = checks('answers', 'access_calls', ['request'], w8rows);
const week8 = week({
  look: 'Lejla tries to return Sara\'s loan: three gates.', lookAlt: 'Omar puts Sara\'s id in his loan request.', lookTable: 'Eight requests from the lab, by different members.',
  flow: w8flow, alt: w8alt, altLabel: 'Overwrite, do not trust', table: w8table, cls: w8cls,
  intro: 'Play the ownership check or the overwrite, then decide each member\'s request.',
  segments: [
    { id: 'gates', title: 'Three questions, three places', setup: w8flow,
      say: ['Who are you? AuthMiddleware, 401. May your role use this endpoint? RoleMiddleware, 403. Is this row yours? The service, 403.'],
      beginner: ['Authentication is who you are. Authorization is what you may do.'],
      outcome: 'Token, then role, then ownership.' },
    { id: 'own', title: 'Ownership needs the row', setup: w8flow, say: ['Follow Lejla\'s attempt.'],
      run: { op: 'play', args: [{}] },
      after: ['Only the service can check ownership, because only it reads the row.'],
      outcome: 'A valid role is not enough: the row must be yours.' },
    { id: 'overwrite', title: 'Take the id from the token', setup: w8alt, say: ['A member id in the body is just a claim.'],
      run: { op: 'play', args: [{}] },
      after: ['For members, the id always comes from the signed token, never from the body.'],
      outcome: 'Overwrite ids from the token; do not trust the body.' },
    { id: 'decide', title: 'Who gets what', setup: w8table, say: ['Run each request through the gates in order.'],
      run: { op: 'classify', args: [w8cls] },
      after: ['Hiding a button is convenience. These checks are the security.'],
      outcome: '401 no token, 403 role or not yours, 404 missing, else 200.' },
  ],
  predict: {
    setup: w8table, run: { op: 'classify', args: [{ ...w8cls, only: 6 }] }, pauseAtLine: 0,
    question: 'Lejla asks for GET /members/9/loans. There is no member 9. What does she get?',
    options: ['404 Member 9 not found', '403 You can only see your own loans', '200 []'], answer: 1,
    why: 'The ownership check runs before the lookup, so she cannot learn whether member 9 exists.',
  },
});

// ---------- Week 9: tests ----------
const w9flow = seq('flow', [['t', 'API test', true], ['r', 'Routes'], ['mw', 'Middleware'], ['svc', 'Service'], ['db', 'DAO + MySQL']], [
  ['t', 'r', 'cURL DELETE /books/6', 'An API test sends a real request with a member\'s token.'],
  ['r', 'mw', 'check token and role', 'The whole stack runs, exactly as for a visitor.'],
  ['mw', 't', '403', 'The role is not allowed.', ret],
  ['t', 'r', 'cURL GET /loans (librarian)', 'Another test, the librarian\'s view.'],
  ['r', 'svc', 'list loans', 'Through the middleware to the service.'],
  ['svc', 'db', 'SELECT … loans', 'Down to MySQL.'],
  ['db', 't', '200, 4 loans', 'assertSame passes. OK (7 tests, 15 assertions).', ret],
]);
const w9alt = seq('alt', [['t', 'unit test', true], ['svc', 'LoanService'], ['fake', 'fake LoanDao']], [
  ['t', 'svc', 'borrow() with fake DAOs', 'A unit test builds the service with fakes instead of real DAOs.'],
  ['svc', 'fake', 'countActive()', 'The service asks for the member\'s loans, as always.'],
  ['fake', 'svc', '2 (canned)', 'The fake answers what the test told it to. No MySQL at all.', ret],
  ['svc', 't', 'Conflict thrown', 'expectException passes. It runs in milliseconds, even with the database stopped.', ret],
]);
const w9rows = [
  { change: 'nothing changed', expect: 'both suites pass', why: 'OK (13 tests, 21 assertions) and OK (7 tests, 15 assertions).' },
  { change: 'MAX_ACTIVE_LOANS = 3 in LoanService', where: 'service', expect: 'unit fails, API passes', why: 'No API test tries a third loan.' },
  { change: 'the middleware removed from DELETE /books', where: 'http', expect: 'API fails, unit passes', why: 'Failed asserting that 200 is identical to 403.' },
  { change: 'a test expects lateFee(1) to be 0.25', testWrong: 'yes', expect: 'unit fails: the test is wrong', why: 'Day 1 is inside the two grace days.' },
  { change: 'the API server is stopped', server: 'down', expect: 'API tests skipped, unit passes', why: 'A missing server is a setup problem, not a bug.' },
];
const w9cls = cls('test_runs', 'result', [
  rule('Is the server down?', { server: 'down' }, 'API tests skipped, unit passes'),
  rule('Is the test itself wrong?', { testWrong: 'yes' }, 'unit fails: the test is wrong'),
  rule('Is the bug in a service rule?', { where: 'service' }, 'unit fails, API passes'),
  rule('Is the bug in the HTTP stack?', { where: 'http' }, 'API fails, unit passes'),
], 'both suites pass', 'Which suite catches it?', w9rows.length);
const w9table = checks('answers', 'test_runs', ['change'], w9rows);
const week9 = week({
  look: 'API tests send real HTTP through the whole stack.', lookAlt: 'A unit test with fake DAOs.', lookTable: 'Five changes to the code. Which suite notices?',
  flow: w9flow, alt: w9alt, altLabel: 'Unit test', table: w9table, cls: w9cls,
  intro: 'Play an API test or a unit test, then decide which suite catches each change.',
  segments: [
    { id: 'two', title: 'Two kinds of test', setup: w9flow,
      say: ['Unit tests check one class with fakes around it. API tests send real requests to the running app.'],
      beginner: ['A test is code that runs your code and checks the answer, so you never have to look by hand again.'],
      outcome: 'Unit: one class, fast, no database. API: the whole stack over HTTP.' },
    { id: 'api', title: 'An API test', setup: w9flow, say: ['Two API tests, from request to assertion.'],
      run: { op: 'play', args: [{}] },
      after: ['API tests catch wiring: a missing middleware, a wrong route.'],
      outcome: 'API tests see routes, middleware, services and the database.' },
    { id: 'unit', title: 'A unit test', setup: w9alt, say: ['Now one rule, with fake DAOs.'],
      run: { op: 'play', args: [{}] },
      after: ['Unit tests catch rule mistakes, fast, and still pass with the database stopped.'],
      outcome: 'Unit tests see only the service and its fakes.' },
    { id: 'which', title: 'Which suite catches it?', setup: w9table, say: ['Five changes, one question each: where is the bug?'],
      run: { op: 'classify', args: [w9cls] },
      after: ['Each suite has blind spots. You need both.'],
      outcome: 'Rule bugs: unit tests. Wiring bugs: API tests.' },
  ],
  predict: {
    setup: w9table, run: { op: 'classify', args: [{ ...w9cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Someone sets MAX_ACTIVE_LOANS = 3. Which suite fails?',
    options: ['Only the unit tests', 'Only the API tests', 'Both'], answer: 0,
    why: 'Observed: 1 unit failure, API still OK (7 tests). No API test tries a third loan.',
  },
});

// ---------- Week 10: Ajax ----------
const w10parts = [['u', 'Omar', true], ['page', 'app.html'], ['rc', 'RestClient'], ['api', 'Shelfie API']];
const w10flow = seq('flow', w10parts, [
  ['u', 'page', 'click Borrow', 'Omar clicks Borrow on The Hobbit. The page does not reload.'],
  ['page', 'rc', 'post(loans, {book_id: 2})', 'All Ajax goes through one RestClient.'],
  ['rc', 'api', 'POST /loans + Bearer', 'It adds the JSON header and the token from localStorage.'],
  ['api', 'rc', '201 + the loan', 'The backend checks everything again.', ret],
  ['rc', 'page', 'toast', 'Borrowed The Hobbit, due 2026-11-27.', ret],
  ['page', 'rc', 'load books and loans', 'Load the data again.'],
  ['rc', 'api', 'GET /books, GET /loans', 'Two more requests in the Network tab.'],
  ['api', 'rc', '200, 200', 'Fresh lists.', ret],
  ['rc', 'page', 'redraw two lists', 'Only the two lists change. Three requests in all.', ret],
]);
const w10alt = seq('alt', w10parts, [
  ['u', 'page', 'reload, edited token', 'Omar changed one letter of shelfie_token in localStorage.'],
  ['page', 'rc', 'get(books)', 'The page loads the books as usual.'],
  ['rc', 'api', 'GET /books + Bearer', 'The edited token goes along.'],
  ['api', 'rc', '401 Invalid token', 'The signature fails.', ret],
  ['rc', 'page', 'remove token, show login', 'RestClient drops the token, shows the message and the login form returns.', ret],
]);
const w10rows = [
  { action: 'Lejla logs in with a wrong password', status: '401', login: 'yes', expect: 'toast with the error message', why: 'Invalid email or password. Nothing is saved.' },
  { action: 'Lejla borrows a third book', status: '409', expect: 'toast with the error message' },
  { action: 'Lejla runs RestClient.delete("books/6")', status: '403', expect: 'toast with the error message', why: 'The missing button was convenience; the backend refused.' },
  { action: 'Omar borrows The Hobbit', status: '201', ok: 'yes', expect: 'toast, then reload both lists' },
  { action: 'Omar reloads with an edited token', status: '401', login: 'no', expect: 'remove token, back to login' },
  { action: 'Sara returns Coraline', status: '200', ok: 'yes', expect: 'toast, then reload both lists', why: 'Returned. Late fee: €2.00.' },
  { action: 'any click while the lab is stopped', status: '0', expect: 'toast: cannot reach the server' },
];
const w10cls = cls('ajax_calls', 'RestClient does', [
  rule('No answer at all (status 0)?', { status: '0' }, 'toast: cannot reach the server'),
  rule('A 401 on anything but the login?', { status: '401', login: 'no' }, 'remove token, back to login'),
  rule('A 2xx success?', { ok: 'yes' }, 'toast, then reload both lists'),
], 'toast with the error message', 'What does the user see?', w10rows.length);
const w10table = checks('answers', 'ajax_calls', ['action', 'status'], w10rows);
const week10 = week({
  look: 'Omar clicks Borrow: three requests, no reload.', lookAlt: 'A reload with an edited token.', lookTable: 'Seven things users did in the lab.',
  flow: w10flow, alt: w10alt, altLabel: 'Edited token', table: w10table, cls: w10cls,
  intro: 'Play a click or a bad token, then decide what RestClient shows for each status.',
  segments: [
    { id: 'ajax', title: 'No page reload', setup: w10flow,
      say: ['Ajax sends a request from JavaScript and updates part of the page with the answer.', 'The code continues while the request is out: console order A, C, then B when the answer arrives.'],
      beginner: ['Asynchronous means "the answer comes later": the page does not freeze while it waits.'],
      outcome: 'Send, keep going, update the page when the answer arrives.' },
    { id: 'click', title: 'One click, three requests', setup: w10flow, say: ['Follow Omar\'s click in the Network tab.'],
      run: { op: 'play', args: [{}] },
      after: ['After a change, load the data again, so the screen shows what the server really stored.'],
      outcome: 'Change, then reload the lists from the server.' },
    { id: 'expired', title: 'When the token is bad', setup: w10alt, say: ['Now a token the server will not accept.'],
      run: { op: 'play', args: [{}] },
      after: ['One place, RestClient, handles 401 for every page.'],
      outcome: 'A 401 anywhere logs the user out cleanly.' },
    { id: 'status', title: 'Every status shows something', setup: w10table, say: ['Decide what the user sees for each answer.'],
      run: { op: 'classify', args: [w10cls] },
      after: ['A status the user never sees is a bug report waiting to happen.'],
      outcome: 'Status 0, a 401, success, or an error toast.' },
  ],
  predict: {
    setup: w10table, run: { op: 'classify', args: [{ ...w10cls, only: 3 }] }, pauseAtLine: 0,
    question: 'Lejla has no Delete button but runs RestClient.delete("books/6") in the Console. What happens?',
    options: ['The book is deleted', '403, and a toast with the error message', 'Nothing is sent'], answer: 1,
    why: 'The request is sent and the backend refuses with 403. Hiding the button was never the security.',
  },
});

export const visuals = {
  'backend-basics-01': week1, 'backend-basics-02': week2, 'backend-basics-03': week3, 'backend-basics-04': week4, 'backend-basics-05': week5,
  'backend-basics-06': week6, 'backend-basics-07': week7, 'backend-basics-08': week8, 'backend-basics-09': week9, 'backend-basics-10': week10,
};
