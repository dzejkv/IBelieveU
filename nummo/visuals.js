// The step-by-step part of every How Nummo Works lesson: a sequence diagram of one real Nummo request, a second
// scenario, and a table the lab checked, with the ordered rules that decide each answer. Each lesson.js spreads
// its entry (`...visuals['nummo-NN']`). Every `expect` is what nummo/lab/check-labs.sh observed (or the lesson's
// documented rule), and tests/http-visuals.test.mjs fails if a decision list ever gives a different answer.
import { seq, checks, rule, engineFor } from '../assets/http-visuals.js';

const ret = 'return';
const lesson = ({ look, lookAlt, lookTable, flow, alt, altLabel, table, cls, intro, segments, predict }) => ({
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
const play = { op: 'play', args: [{}] };

// ---------- Lesson 1: the three parts ----------
const l1flow = seq('flow', [['a', 'Amina', true], ['spa', 'SPA (api.js)'], ['api', 'REST API'], ['db', 'MySQL']], [
  ['a', 'spa', 'open Dashboard', 'Amina logs in. The single-page app draws the dashboard without loading a new page.'],
  ['spa', 'api', 'GET /api/me', 'api.js is the only code that calls fetch().'],
  ['api', 'db', 'SELECT her user row', 'The service and DAO read users.'],
  ['db', 'spa', '"balance":"250.00"', 'Stored in users.balance: the Balance card shows it as it is.', ret],
  ['spa', 'api', 'GET /api/transactions', 'Her four transactions.'],
  ['api', 'spa', '4 rows', 'The browser adds up Received and Spent from these rows itself.', ret],
  ['spa', 'api', 'GET /api/me/spending', 'The chart\'s numbers.'],
  ['api', 'spa', 'Shopping 35.90, Food 12.50', 'Summed by MySQL, per category.', ret],
]);
const l1alt = seq('alt', [['spa', 'SPA (api.js)', true], ['api', 'REST API'], ['fx', 'rate service']], [
  ['spa', 'api', 'GET /api/rates/convert?…', 'The fourth call: amount=100&from=EUR&to=USD for the converter card.'],
  ['api', 'fx', 'latest EUR→USD rate', 'The API asks an outside rate service.'],
  ['fx', 'api', 'today\'s rate', 'A live rate: it changes every day.', ret],
  ['api', 'spa', '100.00 EUR = … USD', 'Shown on the card. Nothing is stored.', ret],
]);
const l1rows = [
  { number: 'Balance €250.00', source: 'stored', expect: 'stored in users.balance (GET /api/me)' },
  { number: 'Received this month €20.00', source: 'browser', expect: 'added up in the browser', why: 'Row 2, Tarik → Amina, completed.' },
  { number: 'Spent this month €48.40', source: 'browser', expect: 'added up in the browser', why: '12.50 + 35.90. The pending €40.00 is left out.' },
  { number: 'Spending chart', source: 'sql', expect: 'summed by MySQL (GET /api/me/spending)' },
  { number: 'Converter: 100.00 EUR = … USD', source: 'live', expect: 'a live rate (GET /api/rates/convert)' },
];
const l1cls = cls('dashboard_numbers', 'comes from', [
  rule('Is it stored as it is?', { source: 'stored' }, 'stored in users.balance (GET /api/me)'),
  rule('Is it calculated from the transaction rows?', { source: 'browser' }, 'added up in the browser'),
  rule('Is it a SUM that MySQL returns?', { source: 'sql' }, 'summed by MySQL (GET /api/me/spending)'),
], 'a live rate (GET /api/rates/convert)', 'Where does this number come from?', l1rows.length);
const l1table = checks('answers', 'dashboard_numbers', ['number'], l1rows);
const lesson1 = lesson({
  look: 'Amina opens the dashboard: three API calls feed the cards and the chart.', lookAlt: 'The fourth call, for the converter card.', lookTable: 'Five things on Amina\'s dashboard.',
  flow: l1flow, alt: l1alt, altLabel: 'The converter', table: l1table, cls: l1cls,
  intro: 'Play the dashboard\'s calls, then trace every number to where it comes from.',
  segments: [
    { id: 'parts', title: 'Three parts', setup: l1flow,
      say: ['Nummo has three parts: a single-page app in the browser, a REST API in PHP, and a MySQL database.', 'Opening the dashboard sends exactly four API calls.'],
      beginner: ['A single-page app loads once, then changes the page with JavaScript instead of loading new pages.'],
      outcome: 'Browser app, REST API, MySQL.' },
    { id: 'calls', title: 'The dashboard\'s calls', setup: l1flow, say: ['Follow the calls behind the dashboard.'],
      run: play,
      after: ['Every number on screen came from one of these answers, or from the browser adding them up.'],
      outcome: 'Each card has a source: one API call.' },
    { id: 'rates', title: 'A number from outside', setup: l1alt, say: ['The converter card is the fourth call.'],
      run: play,
      after: ['That rate is live, so it will not match the lesson text.'],
      outcome: 'Converted values are fetched, never stored.' },
    { id: 'trace', title: 'Where does each number come from?', setup: l1table, say: ['Trace each number on the dashboard.'],
      run: { op: 'classify', args: [l1cls] },
      after: ['Spent this month is in no response at all: the browser adds it up.'],
      outcome: 'Stored, added up in the browser, summed by MySQL, or a live rate.' },
  ],
  predict: {
    setup: l1table, run: { op: 'classify', args: [{ ...l1cls, only: 3 }] }, pauseAtLine: 0,
    question: 'Spent this month shows €48.40. Which response contains 48.40?',
    options: ['GET /api/me', 'GET /api/me/spending', 'None: the browser adds it up from the transactions'], answer: 2,
    why: 'Observed: 48.40 is in no response. showStats() adds 12.50 + 35.90 from GET /api/transactions.',
  },
});

// ---------- Lesson 2: registering ----------
const l2flow = seq('flow', [['u', 'New learner', true], ['spa', 'Register form'], ['auth', 'AuthService'], ['us', 'UserService'], ['db', 'MySQL']], [
  ['u', 'spa', 'Lejla Lab, Lab123!', 'The browser checks first: name 2–100 characters, an email, password 6–72.'],
  ['spa', 'auth', 'POST /api/auth/register', 'A public route: there is no token yet.'],
  ['auth', 'us', 'register (role, balance dropped)', 'Whatever role or balance the body sends is thrown away.'],
  ['us', 'db', 'INSERT users (user, 0.00)', 'Checked again on the server, email lowercased, password hashed with bcrypt.'],
  ['db', 'us', 'new id', 'One row.', ret],
  ['us', 'auth', 'the new user', 'Back up.', ret],
  ['auth', 'u', '201 + token', 'Logged in at once. Balance €0.00.', ret],
]);
const l2alt = seq('alt', [['u', 'Lejla', true], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['u', 'ts', 'POST /api/transactions (€1)', 'Lejla tries to send €1 through the API.'],
  ['ts', 'db', 'read her balance', 'A completed payment checks the balance first.'],
  ['db', 'ts', '0.00', 'A new account starts with nothing.', ret],
  ['ts', 'u', '400 Insufficient balance', 'Nothing is stored. Amina keeps €250.00.', ret],
]);
const l2rows = [
  { attempt: 'Lejla Lab, Lejla@Nummo.test, Lab123!', expect: '201: role user, balance 0.00', why: 'Stored as lejla@nummo.test.' },
  { attempt: 'the same, with password 123', browser: 'refuses', expect: 'refused in the browser, nothing sent', why: 'minlength="6" stops it first.' },
  { attempt: 'the same email again', dup: 'yes', expect: '409 Email is already in use' },
  { attempt: 'name "X", sent through Swagger', valid: 'no', expect: '400 name must be 2 to 100 characters', why: 'The server checks again: name, then email, then password.' },
  { attempt: 'a body with role admin and a balance', expect: '201: role user, balance 0.00', why: 'AuthService drops role and balance.' },
];
const l2cls = cls('registrations', 'result', [
  rule('Does the browser refuse it?', { browser: 'refuses' }, 'refused in the browser, nothing sent'),
  rule('Does the server find bad input?', { valid: 'no' }, '400 name must be 2 to 100 characters'),
  rule('Is the email already used?', { dup: 'yes' }, '409 Email is already in use'),
], '201: role user, balance 0.00', 'What happens to this registration?', l2rows.length);
const l2table = checks('answers', 'registrations', ['attempt'], l2rows);
const lesson2 = lesson({
  look: 'A new account, from the form to the users table.', lookAlt: 'The new account tries to send €1.', lookTable: 'Five registration attempts.',
  flow: l2flow, alt: l2alt, altLabel: 'Sending €1', table: l2table, cls: l2cls,
  intro: 'Play a registration or a payment from an empty account, then decide each attempt.',
  segments: [
    { id: 'checks', title: 'Checked twice', setup: l2flow,
      say: ['The form checks the input in the browser, and the server checks it all again. Only the server\'s check counts.'],
      beginner: ['Browser checks are for comfort. Anyone can send a request without the form, so the server must check too.'],
      outcome: 'Browser checks help; server checks protect.' },
    { id: 'register', title: 'A new account', setup: l2flow, say: ['Follow Lejla\'s registration.'],
      run: play,
      after: ['Every new account is a user with €0.00. The demo balances came from the seed, not from registering.'],
      outcome: 'New accounts: role user, balance 0.00.' },
    { id: 'empty', title: 'Nothing to send', setup: l2alt, say: ['Can a new account send money?'],
      run: play,
      after: ['Nummo cannot create money. A balance only changes when another account pays you.'],
      outcome: 'A completed payment needs enough balance.' },
    { id: 'attempts', title: 'Five attempts', setup: l2table, say: ['Decide each attempt in the order the checks run.'],
      run: { op: 'classify', args: [l2cls] },
      after: ['A role in the body is ignored: nobody can register as admin.'],
      outcome: 'Browser, then server validation, then the duplicate check.' },
  ],
  predict: {
    setup: l2table, run: { op: 'classify', args: [{ ...l2cls, only: 5 }] }, pauseAtLine: 0,
    question: 'A registration request includes "role":"admin" and a balance. What is stored?',
    options: ['An admin with that balance', 'A user with 0.00', '400: unknown fields'], answer: 1,
    why: 'AuthService drops role and balance, so every account starts as a user with 0.00.',
  },
});

// ---------- Lesson 3: tokens and access ----------
const l3parts = [['t', 'Tarik', true], ['mw', 'AuthMiddleware'], ['svc', 'TransactionService'], ['db', 'MySQL']];
const l3flow = seq('flow', l3parts, [
  ['t', 'mw', 'GET /api/transactions/3 + Bearer', 'Tarik asks for transaction 3, Amina\'s groceries.'],
  ['mw', 'svc', 'user 3, role user', 'Gate 1: a valid token. Flight::get(\'user\') now says who is calling.'],
  ['svc', 'db', 'getById(3)', 'The row is read first.'],
  ['db', 'svc', 'Amina → Bingo Market', 'It exists, but Tarik is neither sender nor receiver.', ret],
  ['svc', 't', '403 no access', 'Gate 2: You do not have access to this transaction.', ret],
]);
const l3alt = seq('alt', [['t', 'Signed out', true], ['mw', 'AuthMiddleware'], ['svc', 'TransactionService']], [
  ['t', 'mw', 'GET /api/transactions (no token)', 'No Authorization header at all.'],
  ['mw', 't', '401 You need to log in first', 'Gate 1 stops it. The service never runs.', ret],
]);
const l3rows = [
  { request: 'GET /api/transactions, signed out', token: 'none', expect: '401 You need to log in first' },
  { request: 'Tarik: GET /api/transactions', token: 'ok', expect: '200', why: 'His four: ids 5, 4, 2, 1.' },
  { request: 'Tarik: GET /api/transactions/1', token: 'ok', exists: 'yes', mine: 'yes', expect: '200' },
  { request: 'Tarik: GET /api/transactions/3', token: 'ok', exists: 'yes', mine: 'no', expect: '403 You do not have access' },
  { request: 'Tarik: GET /api/transactions/999', token: 'ok', exists: 'no', expect: '404 Transaction not found', why: 'getById() runs before the access check.' },
  { request: 'an edited token', token: 'bad', expect: '401 Invalid token, please log in again' },
];
const l3cls = cls('access', 'answer', [
  rule('Is there no token?', { token: 'none' }, '401 You need to log in first'),
  rule('Is the token fake or expired?', { token: 'bad' }, '401 Invalid token, please log in again'),
  rule('Is the transaction missing?', { exists: 'no' }, '404 Transaction not found'),
  rule('Is Tarik neither sender nor receiver?', { mine: 'no' }, '403 You do not have access'),
], '200', '401, 403, 404 or 200?', l3rows.length);
const l3table = checks('answers', 'access', ['request'], l3rows);
const lesson3 = lesson({
  look: 'Tarik asks for Amina\'s transaction: two gates.', lookAlt: 'The same API without a token.', lookTable: 'Six requests from the lab.',
  flow: l3flow, alt: l3alt, altLabel: 'No token', table: l3table, cls: l3cls,
  intro: 'Play a refused request or a missing token, then decide each request.',
  segments: [
    { id: 'token', title: 'Who are you?', setup: l3flow,
      say: ['Logging in returns a JWT. api.js stores it in localStorage and sends it as Authorization: Bearer on every request.'],
      beginner: ['A JWT is a signed note from the server: "this is Tarik, a user". The server can check its own signature.'],
      outcome: 'The token says who is calling, on every request.' },
    { id: 'gates', title: 'Two gates', setup: l3flow, say: ['Follow Tarik\'s request for transaction 3.'],
      run: play,
      after: ['The middleware knows who you are. Only the service knows whose row it is.'],
      outcome: 'Gate 1: token, 401. Gate 2: your row, 403.' },
    { id: 'none', title: 'No token at all', setup: l3alt, say: ['Now the same API with no token.'],
      run: play,
      after: ['401 means "log in". 403 means "logged in, but not yours".'],
      outcome: 'No token: 401 before anything else runs.' },
    { id: 'answers', title: 'Six requests', setup: l3table, say: ['Decide each request in the order the checks run.'],
      run: { op: 'classify', args: [l3cls] },
      after: ['404 comes before 403 here, so a missing id never says whether you would have had access.'],
      outcome: 'No token, bad token, missing, not yours, or 200.' },
  ],
  predict: {
    setup: l3table, run: { op: 'classify', args: [{ ...l3cls, only: 5 }] }, pauseAtLine: 0,
    question: 'Tarik asks for transaction 999, which does not exist. What does he get?',
    options: ['403 You do not have access', '404 Transaction not found', '401'], answer: 1,
    why: 'Observed: 404. getById() runs first, so a missing row is reported before the access check.',
  },
});

// ---------- Lesson 4: contacts ----------
const l4flow = seq('flow', [['u', 'Lejla', true], ['spa', 'Contacts page'], ['api', 'ContactService'], ['db', 'MySQL']], [
  ['u', 'spa', 'Add tarik@nummo.com', 'Lejla types Tarik\'s Nummo email.'],
  ['spa', 'api', 'POST /api/contacts', 'One request.'],
  ['api', 'db', 'find user by email', 'Is there a Nummo user with that email?'],
  ['db', 'api', 'Tarik (id 3)', 'Yes.', ret],
  ['api', 'db', 'INSERT contacts (4 → 3, accepted)', 'One row, one direction.'],
  ['api', 'u', 'Contact added', 'Tarik\'s own list is unchanged: he does not see Lejla.', ret],
]);
const l4alt = seq('alt', [['a', 'Amina', true], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'ts', 'POST /api/transactions to 3 (€1)', 'Amina has blocked Tarik, then pays him through the API, not the form.'],
  ['ts', 'db', 'UPDATE ×2, INSERT', 'The payment code never reads the contacts table.'],
  ['ts', 'a', '201 completed', 'Observed: Amina €249.00, Tarik €121.00.', ret],
]);
const l4rows = [
  { action: 'Lejla adds tarik@nummo.com', user: 'yes', expect: 'Contact added (accepted)' },
  { action: 'Lejla adds him again', user: 'yes', dup: 'yes', expect: 'This contact already exists' },
  { action: 'Lejla adds ghost@nummo.test', user: 'no', expect: 'No Nummo user has this email' },
  { action: 'Amina blocks Tarik, opens New payment', via: 'form', expect: 'the form no longer offers Tarik' },
  { action: 'Amina pays blocked Tarik through the API', via: 'api', expect: '201 completed: the API ignores contacts' },
];
const l4cls = cls('contacts', 'result', [
  rule('Is there no user with that email?', { user: 'no' }, 'No Nummo user has this email'),
  rule('Is the contact already there?', { dup: 'yes' }, 'This contact already exists'),
  rule('Is it the payment form?', { via: 'form' }, 'the form no longer offers Tarik'),
  rule('Is it a payment sent straight to the API?', { via: 'api' }, '201 completed: the API ignores contacts'),
], 'Contact added (accepted)', 'What happens?', l4rows.length);
const l4table = checks('answers', 'contacts', ['action'], l4rows);
const lesson4 = lesson({
  look: 'Lejla adds Tarik as a contact.', lookAlt: 'A payment to a blocked contact, through the API.', lookTable: 'Five things people did with contacts.',
  flow: l4flow, alt: l4alt, altLabel: 'Blocked, then paid', table: l4table, cls: l4cls,
  intro: 'Play adding a contact or paying a blocked one, then decide each action.',
  segments: [
    { id: 'row', title: 'One row, one direction', setup: l4flow,
      say: ['A contact is one row in contacts: owner, contact, status. Adding someone does not add you to their list.'],
      beginner: ['Think of it as your own address book, not a friendship both sides accept.'],
      outcome: 'A contact row belongs to its owner only.' },
    { id: 'add', title: 'Adding a contact', setup: l4flow, say: ['Follow Lejla adding Tarik.'],
      run: play,
      after: ['The UI always stores accepted. The schema default, pending, is never used by the app.'],
      outcome: 'Add by email: one accepted row.' },
    { id: 'blocked', title: 'Blocked, and still paid', setup: l4alt, say: ['Does blocking stop a payment?'],
      run: play,
      after: ['Blocking only hides Tarik from the form. The API does not check contacts when you pay.'],
      outcome: 'Contacts shape the screen, not the API.' },
    { id: 'decide', title: 'Five actions', setup: l4table, say: ['Decide what each action does.'],
      run: { op: 'classify', args: [l4cls] },
      after: ['A rule that only the screen enforces is not a rule. Remember that for lesson 12.'],
      outcome: 'The API checks users, not contacts.' },
  ],
  predict: {
    setup: l4table, run: { op: 'classify', args: [{ ...l4cls, only: 5 }] }, pauseAtLine: 0,
    question: 'Amina blocked Tarik. She sends him €1 straight to the API. What happens?',
    options: ['403: he is blocked', '201 completed: the API ignores contacts', '409'], answer: 1,
    why: 'Observed: 201, Amina €249.00, Tarik €121.00. Only the form hides blocked contacts.',
  },
});

// ---------- Lesson 5: sending money ----------
const l5flow = seq('flow', [['a', 'Amina', true], ['spa', 'New payment'], ['mw', 'AuthMiddleware'], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'spa', 'Send €12.50 to Tarik', 'Food, note Lab lunch, not pending.'],
  ['spa', 'mw', 'POST /api/transactions + JWT', 'transactions.js create() sends one request.'],
  ['mw', 'ts', 'caller: Amina (id 2)', 'The sender comes from the token, not the form.'],
  ['ts', 'db', 'BEGIN; UPDATE Amina −12.50', 'Validated and enough balance: start a database transaction.'],
  ['ts', 'db', 'UPDATE Tarik +12.50', 'Second balance.'],
  ['ts', 'db', 'INSERT row 6; COMMIT', 'One ledger row, then commit: all three or none.'],
  ['ts', 'spa', '201 + the stored row', 'Payment sent.', ret],
]);
const l5alt = seq('alt', [['t', 'Tarik', true], ['spa', 'his dashboard'], ['api', 'REST API']], [
  ['t', 'spa', 'reload', 'Tarik\'s screen showed €120.00 the whole time.'],
  ['spa', 'api', 'GET /api/me', 'Only a reload asks the server again.'],
  ['api', 'spa', '"balance":"132.50"', 'Now €132.50, Received this month €25.00.', ret],
]);
const l5rows = [
  { thing: 'Amina\'s users.balance', kind: 'sender', expect: '−12.50: 250.00 → 237.50' },
  { thing: 'Tarik\'s users.balance', kind: 'receiver', expect: '+12.50: 120.00 → 132.50' },
  { thing: 'rows in transactions', kind: 'ledger', expect: 'one new row, id 6 (5 → 6 rows)' },
  { thing: 'Amina\'s Spent this month', kind: 'stat', expect: 'up by 12.50: €60.90' },
  { thing: 'Tarik\'s open dashboard', kind: 'screen', expect: 'unchanged until he reloads' },
];
const l5cls = cls('payment_effects', 'after the payment', [
  rule('Is it the sender\'s balance?', { kind: 'sender' }, '−12.50: 250.00 → 237.50'),
  rule('Is it the receiver\'s balance?', { kind: 'receiver' }, '+12.50: 120.00 → 132.50'),
  rule('Is it the ledger?', { kind: 'ledger' }, 'one new row, id 6 (5 → 6 rows)'),
  rule('Is it a screen nobody reloaded?', { kind: 'screen' }, 'unchanged until he reloads'),
], 'up by 12.50: €60.90', 'What changes after €12.50?', l5rows.length);
const l5table = checks('answers', 'payment_effects', ['thing'], l5rows);
const lesson5 = lesson({
  look: 'Amina sends Tarik €12.50, from click to commit.', lookAlt: 'Tarik reloads his dashboard.', lookTable: 'Five things to check after the payment.',
  flow: l5flow, alt: l5alt, altLabel: 'Tarik reloads', table: l5table, cls: l5cls,
  intro: 'Play the payment or Tarik\'s reload, then predict what each payment changes.',
  segments: [
    { id: 'predict', title: 'Two balances, one row', setup: l5flow,
      say: ['One payment changes two balances and adds one row to transactions. Predict them before you click.'],
      beginner: ['transactions is the ledger: a record of every money movement, one row per payment.'],
      outcome: 'Two UPDATEs and one INSERT.' },
    { id: 'send', title: 'From click to commit', setup: l5flow, say: ['Follow the payment.'],
      run: play,
      after: ['If the INSERT failed, ROLLBACK would undo both UPDATEs: Amina would still have €250.00.'],
      outcome: 'All three statements commit together, or none do.' },
    { id: 'reload', title: 'Other screens', setup: l5alt, say: ['What does Tarik see?'],
      run: play,
      after: ['The database changed at once. Other screens only show it when they ask again.'],
      outcome: 'No live push: screens update on reload.' },
    { id: 'effects', title: 'Check every effect', setup: l5table, say: ['Go through what the payment changed.'],
      run: { op: 'classify', args: [l5cls] },
      after: ['The browser never moved money. It sent one request and asked again afterwards.'],
      outcome: '−12.50, +12.50, one row, and screens on reload.' },
  ],
  predict: {
    setup: l5table, run: { op: 'classify', args: [{ ...l5cls, only: 3 }] }, pauseAtLine: 0,
    question: 'Amina sends Tarik €12.50. How many new rows appear in transactions?',
    options: ['0: only balances change', 'One row, id 6', 'Two: one for each person'], answer: 1,
    why: 'One payment is one row. Each side reads that same row; the balances change in users.',
  },
});

// ---------- Lesson 6: rejected, pending, completed ----------
const l6parts = [['a', 'Amina', true], ['ts', 'TransactionService'], ['db', 'MySQL']];
const l6flow = seq('flow', l6parts, [
  ['a', 'ts', 'POST €1000, save as pending', 'Amina has €250.00. She ticks Save as pending.'],
  ['ts', 'db', 'INSERT row 6 (pending)', 'No balance check: a pending payment moves nothing.'],
  ['ts', 'a', 'Payment saved as pending', 'Her balance is still €250.00.', ret],
  ['a', 'ts', 'Send now (row 6)', 'Now she tries to complete it.'],
  ['ts', 'db', 'read balance', 'Completing checks the balance.'],
  ['db', 'ts', '250.00', 'Not enough for €1000.', ret],
  ['ts', 'a', '400, stays pending', 'Insufficient balance. The row stays pending.', ret],
]);
const l6alt = seq('alt', l6parts, [
  ['a', 'ts', 'Send now (the €40 bill)', 'The seed\'s pending Internet bill share.'],
  ['ts', 'db', 'read balance', 'Enough?'],
  ['db', 'ts', '250.00', 'Yes.', ret],
  ['ts', 'db', 'UPDATE ×2, status completed', 'Money moves now, and the row is completed.'],
  ['ts', 'a', 'Payment sent', 'Amina €210.00, Tarik €160.00. The row can no longer change.', ret],
]);
const l6rows = [
  { action: 'pay €1000, not pending', step: 'new', enough: 'no', expect: '400 Insufficient balance, nothing stored' },
  { action: 'pay €1000, save as pending', step: 'pending', expect: 'stored as pending, no money moves' },
  { action: 'Send now on the €1000 row', step: 'send now', enough: 'no', expect: '400, the row stays pending' },
  { action: 'Send now on the €40 bill', step: 'send now', enough: 'yes', expect: 'completed: money moves now', why: 'Amina 250.00 → 210.00.' },
  { action: 'edit or delete a completed row', step: 'change', status: 'completed', expect: '409: a completed row never changes' },
  { action: 'delete a failed row', step: 'delete', status: 'failed', expect: 'deleted' },
];
const l6cls = cls('payment_states', 'result', [
  rule('Is it changing a completed row?', { status: 'completed' }, '409: a completed row never changes'),
  rule('Is it deleting a failed row?', { status: 'failed' }, 'deleted'),
  rule('Is it saved as pending?', { step: 'pending' }, 'stored as pending, no money moves'),
  rule('A new payment, not enough money?', { step: 'new', enough: 'no' }, '400 Insufficient balance, nothing stored'),
  rule('Send now, not enough money?', { step: 'send now', enough: 'no' }, '400, the row stays pending'),
], 'completed: money moves now', 'Rejected, pending or completed?', l6rows.length);
const l6table = checks('answers', 'payment_states', ['action'], l6rows);
const lesson6 = lesson({
  look: 'A €1000 payment saved as pending, then sent.', lookAlt: 'Send now on the €40 bill.', lookTable: 'Six things Amina did with payments.',
  flow: l6flow, alt: l6alt, altLabel: 'Send now works', table: l6table, cls: l6cls,
  intro: 'Play a pending payment that fails or one that completes, then decide each action.',
  segments: [
    { id: 'kinds', title: 'Rejected is not stored', setup: l6flow,
      say: ['A rejected request is an API error: nothing is stored. A stored payment has a status: pending, completed or failed.'],
      beginner: ['400 means the server said no. The list does not change, because nothing was saved.'],
      outcome: 'Rejected: nothing stored. Stored: a row with a status.' },
    { id: 'pending', title: 'Pending moves nothing', setup: l6flow, say: ['Follow the €1000 payment.'],
      run: play,
      after: ['Pending payments do not reserve money. Two of them can add up to more than the balance.'],
      outcome: 'Pending skips the balance check; completing does not.' },
    { id: 'complete', title: 'Completing a payment', setup: l6alt, say: ['Now a pending payment Amina can afford.'],
      run: play,
      after: ['Once completed, a row is part of the ledger: edit and delete answer 409.'],
      outcome: 'Completed: money moved, the row is final.' },
    { id: 'states', title: 'Six actions', setup: l6table, say: ['Decide each action.'],
      run: { op: 'classify', args: [l6cls] },
      after: ['failed is reachable only through the API, and a failed row can be deleted but not changed.'],
      outcome: 'Balance is checked when money moves, not when a row is saved.' },
  ],
  predict: {
    setup: l6table, run: { op: 'classify', args: [{ ...l6cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Amina has €250. She saves a €1000 payment as pending. What happens?',
    options: ['400 Insufficient balance', 'It is stored as pending; no money moves', 'It completes and her balance goes negative'], answer: 1,
    why: 'Observed: row 6 pending, balances unchanged. Pending payments are not checked against the balance.',
  },
});

// ---------- Lesson 7: payment requests ----------
const l7parts = [['t', 'Tarik', true], ['prs', 'PaymentRequestService'], ['ts', 'TransactionService'], ['db', 'MySQL']];
const l7flow = seq('flow', l7parts, [
  ['t', 'prs', 'Pay request #3', 'Amina asked Tarik for €8, Coffee. Tarik clicks Pay.'],
  ['prs', 'db', 'read #3', 'Is Tarik the payer, and is it still pending?'],
  ['db', 'prs', 'pending, payer 3', 'Yes and yes.', ret],
  ['prs', 'ts', 'transfer 8.00 Tarik → Amina', 'Paying a request is a normal payment from payer to requester.'],
  ['ts', 'db', 'UPDATE ×2, INSERT row 6', 'Note: Payment request #3: Coffee, no category.'],
  ['prs', 'db', 'set #3 paid', 'The request is marked paid.'],
  ['prs', 't', 'Request paid', 'Amina €258.00, Tarik €112.00.', ret],
]);
const l7alt = seq('alt', [['a', 'Amina', true], ['prs', 'PaymentRequestService'], ['db', 'MySQL']], [
  ['a', 'prs', 'request €8 from Tarik', 'Amina asks Tarik for €8, Coffee.'],
  ['prs', 'db', 'INSERT request #3 (pending)', 'A request row, not a transaction.'],
  ['prs', 'a', 'Request sent', 'No money moves: Amina €250.00, Tarik €120.00.', ret],
]);
const l7rows = [
  { action: 'Tarik pays #3 (he is the payer)', act: 'pay', payer: 'yes', expect: 'paid: payer → requester' },
  { action: 'Tarik pays #3 again', act: 'pay', payer: 'yes', paid: 'yes', expect: '409 already paid' },
  { action: 'Amina tries to pay her own request', act: 'pay', payer: 'no', expect: 'refused: payer only' },
  { action: 'Tarik declines request #4', act: 'decline', payer: 'yes', expect: 'declined, nothing moves' },
  { action: 'Amina deletes #3 after it was paid', act: 'delete', requester: 'yes', expect: 'deleted; payment stays' },
  { action: 'Tarik tries to delete #4', act: 'delete', requester: 'no', expect: 'refused: requester only' },
];
const l7cls = cls('requests', 'result', [
  rule('Paying one that is already paid?', { act: 'pay', paid: 'yes' }, '409 already paid'),
  rule('Paying, but not the payer?', { act: 'pay', payer: 'no' }, 'refused: payer only'),
  rule('Deleting, but not the requester?', { act: 'delete', requester: 'no' }, 'refused: requester only'),
  rule('Deleting as the requester?', { act: 'delete' }, 'deleted; payment stays'),
  rule('Declining as the payer?', { act: 'decline' }, 'declined, nothing moves'),
], 'paid: payer → requester', 'Who may do what?', l7rows.length);
const l7table = checks('answers', 'requests', ['action'], l7rows);
const lesson7 = lesson({
  look: 'Tarik pays Amina\'s €8 request.', lookAlt: 'Amina creates the request.', lookTable: 'Six actions on payment requests.',
  flow: l7flow, alt: l7alt, altLabel: 'Creating a request', table: l7table, cls: l7cls,
  intro: 'Play creating or paying a request, then decide who may do each action.',
  segments: [
    { id: 'idea', title: 'A request moves nothing', setup: l7alt,
      say: ['A payment request is a row in payment_requests: who asks, who pays, how much. It moves no money by itself.'],
      beginner: ['Like sending someone a bill: nothing is paid until they pay it.'],
      outcome: 'Request: pending, paid or declined.' },
    { id: 'create', title: 'Creating a request', setup: l7alt, say: ['Follow Amina\'s request.'],
      run: play,
      after: ['Both balances are unchanged until Tarik acts.'],
      outcome: 'Creating a request stores a request, not a payment.' },
    { id: 'pay', title: 'Paying it', setup: l7flow, say: ['Tarik pays.'],
      run: play,
      after: ['The new transaction goes from the payer to the requester: Tarik → Amina.'],
      outcome: 'Paying creates a normal transaction, payer → requester.' },
    { id: 'who', title: 'Who may do what', setup: l7table, say: ['Decide each action.'],
      run: { op: 'classify', args: [l7cls] },
      after: ['Deleting a paid request leaves its transaction, whose note then points to a deleted request.'],
      outcome: 'The payer pays or declines; the requester edits or deletes.' },
  ],
  predict: {
    setup: l7table, run: { op: 'classify', args: [{ ...l7cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Tarik already paid request #3 and clicks Pay again (through the API). What happens?',
    options: ['A second €8 payment', '409 already paid', 'It is declined'], answer: 1,
    why: 'Observed: 409. A request can only be paid while it is pending.',
  },
});

// ---------- Lesson 8: paying a merchant ----------
const l8flow = seq('flow', [['a', 'Amina', true], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'ts', 'pay Bingo Market €20, no category', 'Pay to: a merchant. Category left on No category.'],
  ['ts', 'db', 'merchant 1 → category Shopping', 'The merchant\'s category is the fallback.'],
  ['ts', 'db', 'UPDATE Amina −20.00', 'Only one balance changes.'],
  ['ts', 'db', 'INSERT row 6 (merchant 1, receiver NULL)', 'merchants has no balance column: nothing goes up anywhere.'],
  ['ts', 'a', 'Payment sent', 'Amina €230.00, category Shopping. Tarik is untouched.', ret],
]);
const l8alt = seq('alt', [['a', 'Amina', true], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'ts', 'pay Bingo Market, category Food', 'This time Amina picks Food herself.'],
  ['ts', 'db', 'INSERT (category Food)', 'A category you choose wins over the merchant\'s.'],
  ['ts', 'a', 'Payment sent', 'Stored with Food, not Shopping.', ret],
]);
const l8rows = [
  { payment: 'Bingo Market, no category', to: 'merchant', chosen: 'no', expect: 'the merchant\'s category', why: 'Shopping.' },
  { payment: 'Bingo Market, category Food chosen', to: 'merchant', chosen: 'yes', expect: 'the category you chose' },
  { payment: 'Cinema City, no category', to: 'merchant', chosen: 'no', expect: 'the merchant\'s category', why: 'Entertainment.' },
  { payment: 'Amina pays Tarik, Food chosen', to: 'person', chosen: 'yes', expect: 'the category you chose' },
  { payment: 'Tarik pays request #3', to: 'person', chosen: 'no', expect: 'no category', why: 'Stored with category NULL.' },
];
const l8cls = cls('categories', 'stored category', [
  rule('Did the payer choose a category?', { chosen: 'yes' }, 'the category you chose'),
  rule('Is it paid to a merchant?', { to: 'merchant' }, 'the merchant\'s category'),
], 'no category', 'Which category is stored?', l8rows.length);
const l8table = checks('answers', 'categories', ['payment'], l8rows);
const lesson8 = lesson({
  look: 'Amina pays Bingo Market €20.', lookAlt: 'The same merchant, with a category chosen.', lookTable: 'Five payments. Which category is stored?',
  flow: l8flow, alt: l8alt, altLabel: 'Your category wins', table: l8table, cls: l8cls,
  intro: 'Play a merchant payment, then decide the stored category for each payment.',
  segments: [
    { id: 'merchant', title: 'A merchant has no balance', setup: l8flow,
      say: ['A merchant payment stores merchant_id and leaves receiver_id NULL. Merchants have no balance in Nummo.'],
      beginner: ['A real shop would be paid out by a bank later. Nummo only records that the money left Amina.'],
      outcome: 'Merchant payments lower one balance and raise none.' },
    { id: 'pay', title: 'Paying Bingo Market', setup: l8flow, say: ['Follow the payment.'],
      run: play,
      after: ['Amina €230.00, Spent this month €68.40, and the Shopping slice grows to €55.90.'],
      outcome: 'One UPDATE, one INSERT, category from the merchant.' },
    { id: 'override', title: 'Your category wins', setup: l8alt, say: ['What if Amina picks a category?'],
      run: play,
      after: ['The merchant\'s category is only the fallback.'],
      outcome: 'A chosen category overrides the merchant\'s.' },
    { id: 'which', title: 'Which category?', setup: l8table, say: ['Decide the stored category for each payment.'],
      run: { op: 'classify', args: [l8cls] },
      after: ['Paid requests have no category at all, so they show as Uncategorized in charts.'],
      outcome: 'Chosen, then the merchant\'s, else none.' },
  ],
  predict: {
    setup: l8table, run: { op: 'classify', args: [{ ...l8cls, only: 1 }] }, pauseAtLine: 0,
    question: 'Amina pays Bingo Market €20 and leaves Category on No category. What is stored?',
    options: ['No category', 'Shopping, the merchant\'s category', 'Food'], answer: 1,
    why: 'Observed: row 6, category 3 (Shopping). The merchant\'s category fills the gap.',
  },
});

// ---------- Lesson 9: transaction history ----------
const l9flow = seq('flow', [['a', 'Amina', true], ['spa', 'Transactions page'], ['svc', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'spa', 'Category: Food', 'Changing a filter box calls load().'],
  ['spa', 'svc', 'GET /api/transactions?category_id=1', 'Empty boxes are left out of the URL.'],
  ['svc', 'db', 'getFiltered (user_id forced to 2)', 'For a normal user the service always filters by the caller.'],
  ['db', 'svc', 'ids 6, 1', '(sender = 2 OR receiver = 2) AND category = Food, newest first.', ret],
  ['svc', 'a', 'two rows', 'Exactly the two €12.50 payments.', ret],
]);
const l9alt = seq('alt', [['a', 'Amina', true], ['svc', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'svc', 'GET /api/transactions?user_id=3', 'Amina tries to read Tarik\'s history by adding user_id=3.'],
  ['svc', 'db', 'user_id forced to 2', 'The parameter is ignored for a normal user.'],
  ['db', 'a', 'ids 6, 5, 3, 2, 1', 'Her own list, unchanged. Only admins may use user_id.', ret],
]);
const l9rows = [
  { row: '6: Amina → Tarik €12.50, completed', amina: 'yes', status: 'completed', expect: 'shown' },
  { row: '5: Amina → Tarik €40.00, pending', amina: 'yes', status: 'pending', expect: 'removed by the filter' },
  { row: '4: Tarik → GRAS Sarajevo €1.80', amina: 'no', status: 'completed', expect: 'not in her list at all' },
  { row: '3: Amina → Bingo Market €35.90', amina: 'yes', status: 'completed', expect: 'shown' },
  { row: '2: Tarik → Amina €20.00', amina: 'yes', status: 'completed', expect: 'shown' },
  { row: '1: Amina → Tarik €12.50 Lunch', amina: 'yes', status: 'completed', expect: 'shown' },
];
const l9cls = cls('history', 'Status = Completed', [
  rule('Is Amina neither sender nor receiver?', { amina: 'no' }, 'not in her list at all'),
  rule('Is it pending?', { status: 'pending' }, 'removed by the filter'),
], 'shown', 'Amina sets Status to Completed. Which rows stay?', l9rows.length);
const l9table = checks('answers', 'history', ['row'], l9rows);
const lesson9 = lesson({
  look: 'Amina filters her history by Food.', lookAlt: 'Amina adds ?user_id=3 to the URL.', lookTable: 'All six transactions after lesson 5\'s payment.',
  flow: l9flow, alt: l9alt, altLabel: 'Someone else\'s history?', table: l9table, cls: l9cls,
  intro: 'Play a filter or a forbidden user_id, then decide which rows survive the Completed filter.',
  segments: [
    { id: 'two', title: 'One row, two histories', setup: l9flow,
      say: ['A payment is one row. It appears in the sender\'s history and in the receiver\'s: same id, outgoing for one, incoming for the other.'],
      beginner: ['On the dashboard Amina sees −€12.50 and Tarik sees +€12.50 for the same row.'],
      outcome: 'Same id in both histories.' },
    { id: 'filter', title: 'A filter is a query', setup: l9flow, say: ['Follow the Food filter.'],
      run: play,
      after: ['The filter runs in SQL on the server, not in the browser.'],
      outcome: 'Filter boxes become query parameters, then a WHERE.' },
    { id: 'forced', title: 'Only your own rows', setup: l9alt, say: ['Can Amina see Tarik\'s history?'],
      run: play,
      after: ['The service ignores user_id for normal users. Only admins can use it.'],
      outcome: 'user_id is forced to the caller.' },
    { id: 'completed', title: 'Which rows stay?', setup: l9table, say: ['Amina sets Status to Completed. Check each row.'],
      run: { op: 'classify', args: [l9cls] },
      after: ['Observed: 6, 3, 2, 1. Row 4 was never hers; row 5 is pending.'],
      outcome: 'Hers first, then the filter.' },
  ],
  predict: {
    setup: l9table, run: { op: 'classify', args: [{ ...l9cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Row 5, the €40.00 Internet bill share, is pending. Does it stay when Status = Completed?',
    options: ['Yes, it is Amina\'s', 'No, the filter removes it', 'Only on Tarik\'s side'], answer: 1,
    why: 'Observed: Amina, Completed → 6, 3, 2, 1. The pending row is filtered out.',
  },
});

// ---------- Lesson 10: dashboard numbers ----------
const l10flow = seq('flow', [['spa', 'Dashboard', true], ['api', 'REST API'], ['db', 'MySQL']], [
  ['spa', 'api', 'GET /api/me', 'Balance: stored, shown as it is.'],
  ['api', 'spa', '"balance":"250.00"', 'From users.balance.', ret],
  ['spa', 'api', 'GET /api/transactions', 'Received and Spent: showStats() adds up completed rows of this month.'],
  ['api', 'spa', '4 rows', 'Sent and completed: 12.50 + 35.90. Received: 20.00. Pending: left out.', ret],
  ['spa', 'api', 'GET /api/me/spending', 'The chart: completed and sent, all time.'],
  ['api', 'db', 'SUM … GROUP BY category', 'MySQL adds it up.'],
  ['db', 'spa', 'Shopping 35.90, Food 12.50', 'Three sources, three rules.', ret],
]);
const l10alt = seq('alt', [['a', 'Amina', true], ['spa', 'Dashboard'], ['api', 'REST API']], [
  ['a', 'spa', 'Send now on the €40 bill', 'The pending Internet bill share becomes completed.'],
  ['spa', 'api', 'GET /api/me', 'Balance again.'],
  ['api', 'spa', '210.00', '250.00 − 40.00.', ret],
  ['spa', 'api', 'GET /api/me/spending', 'The chart again.'],
  ['api', 'spa', 'Bills 40.00 added', 'Spent is now €88.40, and a Bills slice appears.', ret],
]);
const l10rows = [
  { row: '1: Amina → Tarik €12.50, completed', dir: 'out', status: 'completed', expect: 'Spent', why: '12.50.' },
  { row: '2: Tarik → Amina €20.00, completed', dir: 'in', status: 'completed', expect: 'Received', why: '20.00.' },
  { row: '3: Amina → Bingo Market €35.90, completed', dir: 'out', status: 'completed', expect: 'Spent', why: '35.90: Spent = 48.40.' },
  { row: '5: Amina → Tarik €40.00, pending', dir: 'out', status: 'pending', expect: 'not counted (pending)' },
];
const l10cls = cls('amina_rows', 'counts as', [
  rule('Is it pending?', { status: 'pending' }, 'not counted (pending)'),
  rule('Did Amina receive it?', { dir: 'in' }, 'Received'),
], 'Spent', 'Received, Spent, or not counted?', l10rows.length);
const l10table = checks('answers', 'amina_rows', ['row'], l10rows);
const lesson10 = lesson({
  look: 'Three calls, three rules behind the dashboard.', lookAlt: 'The €40 bill is sent: what moves?', lookTable: 'Amina\'s four rows at the baseline.',
  flow: l10flow, alt: l10alt, altLabel: 'After the €40 bill', table: l10table, cls: l10cls,
  intro: 'Play the dashboard\'s sources or the €40 bill, then sort Amina\'s rows.',
  segments: [
    { id: 'rules', title: 'Three sources, three rules', setup: l10flow,
      say: ['Balance is stored. Received and Spent are added up in the browser: completed, this month. The chart is summed by MySQL: completed, sent, all time.'],
      beginner: ['Two numbers can disagree and both be right, if they follow different rules.'],
      outcome: 'Stored; browser sum; SQL sum.' },
    { id: 'sources', title: 'Where each number comes from', setup: l10flow, say: ['Follow the three calls.'],
      run: play,
      after: ['Pending rows count nowhere until they complete.'],
      outcome: 'Each number has its own call and its own rule.' },
    { id: 'bill', title: 'After the €40 bill', setup: l10alt, say: ['Amina sends the pending bill.'],
      run: play,
      after: ['Tarik\'s Received becomes €52.50, but his chart does not change: it only counts what he sent.'],
      outcome: 'Completing a payment changes balance, Spent and the chart.' },
    { id: 'sort', title: 'Sort the rows', setup: l10table, say: ['Sort Amina\'s rows the way showStats() does.'],
      run: { op: 'classify', args: [l10cls] },
      after: ['Spent this month: 12.50 + 35.90 = €48.40. Received: €20.00.'],
      outcome: 'Pending: nowhere. Incoming: Received. Outgoing: Spent.' },
  ],
  predict: {
    setup: l10table, run: { op: 'classify', args: [{ ...l10cls, only: 4 }] }, pauseAtLine: 0,
    question: 'Row 5 is a pending €40.00 payment from Amina. Does it count in Spent this month?',
    options: ['Yes, Spent', 'No, pending rows are not counted', 'It counts as Received'], answer: 1,
    why: 'showStats() only adds completed rows, so Spent stays €48.40 until the bill is sent.',
  },
});

// ---------- Lesson 11: display currency ----------
const l11parts = [['spa', 'Dashboard', true], ['api', 'REST API'], ['ers', 'ExchangeRateService'], ['fx', 'Frankfurter']];
const l11flow = seq('flow', l11parts, [
  ['spa', 'api', 'GET /api/rates/convert …', 'amount=120&from=EUR&to=GBP: only when the balance is above 0 and the currency is not EUR.'],
  ['api', 'ers', 'convert(120, EUR, GBP)', 'A public route.'],
  ['ers', 'fx', '/latest?base=EUR&symbols=GBP', 'cURL with a 5 second timeout.'],
  ['fx', 'ers', 'today\'s rate', 'A live rate.', ret],
  ['ers', 'spa', '≈ £…', 'Shown under the balance, never stored.', ret],
]);
const l11alt = seq('alt', l11parts, [
  ['spa', 'api', 'GET /api/rates/convert …', 'The same call, with the rate service down.'],
  ['api', 'ers', 'convert(120, EUR, GBP)', 'Ask for the rate.'],
  ['ers', 'fx', '/latest?…', 'No answer.'],
  ['ers', 'spa', '503', 'Exchange rates are not available right now. No ≈ line; the balance still shows.', ret],
]);
const l11rows = [
  { value: 'Tarik\'s currency in users', what: 'preference', expect: 'stored: now GBP' },
  { value: 'Tarik\'s balance in users', what: 'money', expect: 'unchanged: money stays in EUR', why: 'Still 120.00.' },
  { value: 'payment #1 amount', what: 'money', expect: 'unchanged: money stays in EUR', why: 'Still EUR 12.50.' },
  { value: 'the ≈ line under the balance', what: 'display', expect: 'changes on screen only', why: 'Now in pounds, at today\'s rate.' },
  { value: 'the converter\'s default To', what: 'display', expect: 'changes on screen only' },
  { value: 'amounts on the Transactions page', what: 'money', expect: 'unchanged: money stays in EUR' },
];
const l11cls = cls('currency', 'after choosing GBP', [
  rule('Is it the saved preference?', { what: 'preference' }, 'stored: now GBP'),
  rule('Is it a converted display?', { what: 'display' }, 'changes on screen only'),
], 'unchanged: money stays in EUR', 'Tarik picks GBP. What changes?', l11rows.length);
const l11table = checks('answers', 'currency', ['value'], l11rows);
const lesson11 = lesson({
  look: 'Where Tarik\'s ≈ line comes from.', lookAlt: 'The same call with the rate service down.', lookTable: 'Six values, before and after Tarik picks GBP.',
  flow: l11flow, alt: l11alt, altLabel: 'Rates down', table: l11table, cls: l11cls,
  intro: 'Play the conversion or the outage, then decide what changes with the display currency.',
  segments: [
    { id: 'display', title: 'Display, not money', setup: l11flow,
      say: ['The display currency is a preference. Every amount is stored in euros; only a converted line is added on screen.'],
      beginner: ['Like showing a price in another currency: the price itself does not change.'],
      outcome: 'Money in EUR; conversions only on screen.' },
    { id: 'convert', title: 'Where the ≈ line comes from', setup: l11flow, say: ['Follow the conversion.'],
      run: play,
      after: ['The rate is fetched every time and never saved.'],
      outcome: 'A live rate, through the API, with a timeout.' },
    { id: 'down', title: 'When rates are down', setup: l11alt, say: ['Now the rate service fails.'],
      run: play,
      after: ['The dashboard still works. Only the ≈ line and the converter are missing.'],
      outcome: 'Outside failure: 503, the rest of the page still loads.' },
    { id: 'what', title: 'What changes?', setup: l11table, say: ['Tarik picks GBP. Check six values.'],
      run: { op: 'classify', args: [l11cls] },
      after: ['The API accepts any three letters, like XYZ, and conversion then fails quietly.'],
      outcome: 'One stored preference; two screen values; money unchanged.' },
  ],
  predict: {
    setup: l11table, run: { op: 'classify', args: [{ ...l11cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Tarik switches his display currency to GBP. What happens to users.balance?',
    options: ['It is converted to pounds', 'It stays 120.00 euros', 'It is rounded'], answer: 1,
    why: 'Observed: the users row is GBP, 120.00. Only the preference changed.',
  },
});

// ---------- Lesson 12: the administrator ----------
const l12parts = [['t', 'Tarik', true], ['router', 'SPA router'], ['am', 'AuthMiddleware'], ['rm', 'RoleMiddleware'], ['route', 'admin route']];
const l12flow = seq('flow', l12parts, [
  ['t', 'router', 'open #users', 'Tarik types #users after the address.'],
  ['router', 't', 'only for administrators', 'The router guard sends him back. Convenience, not security.', ret],
  ['t', 'am', 'GET /api/users + token', 'He sends the API request himself.'],
  ['am', 'rm', 'valid: role user', 'Gate 1 passes: his token is real.'],
  ['rm', 't', '403', 'RoleMiddleware(\'admin\'): the role in the token is not admin.', ret],
]);
const l12alt = seq('alt', l12parts, [
  ['t', 'am', 'GET /api/users (admin)', 'Now the admin sends the same request.'],
  ['am', 'rm', 'valid: role admin', 'A real token.'],
  ['rm', 'route', 'allowed', 'The role matches.'],
  ['route', 't', '200, 3 users', 'Every account, with role, balance and currency.', ret],
]);
const l12rows = [
  { request: 'Tarik: GET /api/users', role: 'user', expect: '403' },
  { request: 'admin: GET /api/users', role: 'admin', expect: '200', why: '3 users.' },
  { request: 'admin: POST /api/categories "Lab Disposable"', role: 'admin', creates: 'yes', expect: '201', why: 'id 7.' },
  { request: 'admin: the same category again', role: 'admin', conflict: 'yes', expect: '409', why: 'A category with this name already exists.' },
  { request: 'admin: DELETE /api/categories/7', role: 'admin', expect: '200' },
  { request: 'admin: DELETE /api/users/1 (herself)', role: 'admin', conflict: 'yes', expect: '409', why: 'You cannot delete your own account.' },
  { request: 'Tarik: POST /api/categories', role: 'user', expect: '403' },
];
const l12cls = cls('admin_calls', 'status', [
  rule('Is the role in the token not admin?', { role: 'user' }, '403'),
  rule('Does a rule refuse it?', { conflict: 'yes' }, '409'),
  rule('Does it create something?', { creates: 'yes' }, '201'),
], '200', 'User or admin: which status?', l12rows.length);
const l12table = checks('answers', 'admin_calls', ['request'], l12rows);
const lesson12 = lesson({
  look: 'Tarik tries the admin pages: two walls, one real.', lookAlt: 'The admin sends the same request.', lookTable: 'Seven admin requests, as Tarik and as admin.',
  flow: l12flow, alt: l12alt, altLabel: 'As admin', table: l12table, cls: l12cls,
  intro: 'Play Tarik\'s attempt or the admin\'s, then decide each request\'s status.',
  segments: [
    { id: 'walls', title: 'Two walls', setup: l12flow,
      say: ['The menu hides Admin and the router sends non-admins back. That is the screen. The server checks the role in the token.'],
      beginner: ['Anything in the browser can be changed by its user. Only the server can enforce a rule.'],
      outcome: 'Hidden in the UI; enforced by RoleMiddleware.' },
    { id: 'tarik', title: 'Tarik tries anyway', setup: l12flow, say: ['Follow Tarik.'],
      run: play,
      after: ['The router guard only saved him a click. The 403 is the real wall.'],
      outcome: 'Wrong role: 403 from the server.' },
    { id: 'admin', title: 'The admin', setup: l12alt, say: ['Now the same request as admin.'],
      run: play,
      after: ['The admin account has no money: its dashboard shows €0.00.'],
      outcome: 'Right role: the route runs.' },
    { id: 'decide', title: 'Seven requests', setup: l12table, say: ['Decide each request.'],
      run: { op: 'classify', args: [l12cls] },
      after: ['Deleting a category in use sets those payments\' category to NULL: they become Uncategorized.'],
      outcome: 'Role first; then the rules: 409, 201, 200.' },
  ],
  predict: {
    setup: l12table, run: { op: 'classify', args: [{ ...l12cls, only: 6 }] }, pauseAtLine: 0,
    question: 'The admin tries DELETE /api/users/1, her own account. What happens?',
    options: ['200: admins may delete anyone', '409: You cannot delete your own account', '403'], answer: 1,
    why: 'Observed: 409. The role allows it, but a rule protects the admin\'s own account.',
  },
});

// ---------- Lesson 13: investigating failures ----------
const l13flow = seq('flow', [['t', 'Tarik', true], ['ts', 'TransactionService'], ['db', 'MySQL'], ['log', 'logs']], [
  ['t', 'ts', 'POST /api/transactions (€500)', 'Tarik has €120 and tries to pay Amina €500.'],
  ['ts', 'db', 'read balance', 'moveMoney() checks the balance.'],
  ['db', 'ts', '120.00', 'Not enough.', ret],
  ['ts', 'log', 'info.log: 400 user=3 2ms', 'Every request gets an info.log line. A business rule writes nothing to error.log.'],
  ['ts', 't', '400 Insufficient balance', 'The JSON error names the rule. Nothing is stored.', ret],
]);
const l13alt = seq('alt', [['u', 'Login form', true], ['api', 'AuthService'], ['db', 'MySQL'], ['log', 'logs']], [
  ['u', 'api', 'POST /api/auth/login', 'The database container is stopped.'],
  ['api', 'db', 'connect', 'PDO tries to connect.'],
  ['db', 'api', 'SQLSTATE[HY000] [2002]', 'No database.', ret],
  ['api', 'log', 'error.log: PDOException', 'The real cause goes to error.log only.'],
  ['api', 'u', '500 Something went wrong', 'The user sees a general message.', ret],
]);
const l13rows = [
  { failure: 'Tarik pays €500 (he has €120)', token: 'ok', expect: 'business rule: 400, info.log only' },
  { failure: 'Tarik reads transaction 3', token: 'ok', mine: 'no', expect: 'permission: 403, both logs' },
  { failure: 'rates down, dashboard reload', token: 'ok', rates: 'down', expect: 'exchange rate: 503' },
  { failure: 'db down, login', token: 'n/a', db: 'down', expect: 'database: 500, PDOException in error.log' },
  { failure: 'a request with no token', token: 'none', expect: 'authentication: 401, both logs' },
];
const l13cls = cls('failures', 'layer and evidence', [
  rule('Is there no token on a protected route?', { token: 'none' }, 'authentication: 401, both logs'),
  rule('Is the database unreachable?', { db: 'down' }, 'database: 500, PDOException in error.log'),
  rule('Is the rate service unreachable?', { rates: 'down' }, 'exchange rate: 503'),
  rule('Is it someone else\'s row?', { mine: 'no' }, 'permission: 403, both logs'),
], 'business rule: 400, info.log only', 'Which layer failed?', l13rows.length);
const l13table = checks('answers', 'failures', ['failure'], l13rows);
const lesson13 = lesson({
  look: 'A payment Tarik cannot afford, with its log line.', lookAlt: 'A login while the database is down.', lookTable: 'Five failures from the lab.',
  flow: l13flow, alt: l13alt, altLabel: 'Database down', table: l13table, cls: l13cls,
  intro: 'Play a business-rule failure or a database failure, then name the layer of each.',
  segments: [
    { id: 'order', title: 'Read the evidence in order', setup: l13flow,
      say: ['Status code first, then the JSON error, then info.log, then error.log, then the code that threw.'],
      beginner: ['The status code alone narrows it down: 400 a rule, 401 login, 403 permission, 5xx the server or what it depends on.'],
      outcome: 'Status, message, info.log, error.log, code.' },
    { id: 'rule', title: 'A business rule says no', setup: l13flow, say: ['Follow Tarik\'s €500 payment.'],
      run: play,
      after: ['A 400 is expected behaviour, so it is only in info.log.'],
      outcome: 'Business rule: 400, info.log only.' },
    { id: 'db', title: 'The database is down', setup: l13alt, say: ['Now a failure the user cannot fix.'],
      run: play,
      after: ['The user gets a general 500. The details are in error.log, for you.'],
      outcome: 'Database: 500, PDOException in error.log.' },
    { id: 'name', title: 'Name the layer', setup: l13table, say: ['Name the layer for each failure.'],
      run: { op: 'classify', args: [l13cls] },
      after: ['rates down/up recreates the app container and empties both logs: read them right after each failure.'],
      outcome: '401, 500, 503, 403 or 400: each points to a layer.' },
  ],
  predict: {
    setup: l13table, run: { op: 'classify', args: [{ ...l13cls, only: 1 }] }, pauseAtLine: 0,
    question: 'Tarik\'s €500 payment fails with 400. Where is there a log line about it?',
    options: ['Only info.log', 'Only error.log', 'Both logs'], answer: 0,
    why: 'Observed: info.log has POST /api/transactions 400 user=3; error.log has nothing about it.',
  },
});

// ---------- Lesson 14: where Nummo ends ----------
const l14flow = seq('flow', [['a', 'Amina', true], ['ts', 'TransactionService'], ['db', 'MySQL']], [
  ['a', 'ts', 'pay Tarik €12.50', 'What Nummo does when a payment completes.'],
  ['ts', 'db', 'check balance', 'moveMoney() first checks the sender can pay.'],
  ['ts', 'db', 'UPDATE sender −12.50', 'The sender\'s balance goes down.'],
  ['ts', 'db', 'UPDATE receiver +12.50', 'Only when the receiver is a user, not a merchant.'],
  ['ts', 'db', 'INSERT one ledger row; COMMIT', 'Done, instantly. That is all Nummo does.'],
  ['ts', 'a', 'completed', 'No bank, no card network, no settlement.', ret],
]);
const l14alt = seq('alt', [['p', 'Payer', true], ['prov', 'provider'], ['bank', 'card bank'], ['m', 'merchant']], [
  ['p', 'prov', 'checkout: card details', 'An industry example, NOT in Nummo: a card payment through a provider.'],
  ['prov', 'bank', 'authorize', 'The bank approves and holds the amount.'],
  ['bank', 'prov', 'approved + hold', 'No money has moved yet.', ret],
  ['m', 'prov', 'capture', 'The merchant confirms the charge.'],
  ['prov', 'm', 'settlement, days later', 'Funds actually move.', ret],
  ['prov', 'm', 'webhook: succeeded', 'Provider events tell the merchant what happened: succeeded, refunded, disputed.', ret],
]);
const l14rows = [
  { step: 'Amina pays Tarik €12.50', kind: 'payment', to: 'user', expect: 'sender −, receiver +', why: 'Row 6: Amina 237.50, Tarik 132.50.' },
  { step: 'Amina requests €8 from Tarik', kind: 'request', expect: 'no money moves', why: 'Request #3, pending.' },
  { step: 'Tarik pays request #3', kind: 'payment', to: 'user', expect: 'sender −, receiver +', why: 'Row 7, Tarik → Amina: Amina 245.50, Tarik 124.50.' },
  { step: 'Amina pays Bingo Market €20', kind: 'payment', to: 'merchant', expect: 'sender −, no balance goes up', why: 'Row 8, Shopping: Amina 225.50.' },
];
const l14cls = cls('capstone', 'balances', [
  rule('Is it only a request?', { kind: 'request' }, 'no money moves'),
  rule('Is the receiver a merchant?', { to: 'merchant' }, 'sender −, no balance goes up'),
], 'sender −, receiver +', 'Reconcile the capstone', l14rows.length);
const l14table = checks('answers', 'capstone', ['step'], l14rows);
const lesson14 = lesson({
  look: 'What Nummo does when a payment completes.', lookAlt: 'A real card payment, for comparison (not in Nummo).', lookTable: 'The capstone: four steps from a fresh reset.',
  flow: l14flow, alt: l14alt, altLabel: 'A real provider', table: l14table, cls: l14cls,
  intro: 'Compare Nummo with a real provider, then reconcile the capstone step by step.',
  segments: [
    { id: 'simulated', title: 'A simulated payment', setup: l14flow,
      say: ['Nummo moves numbers between rows in its own database. Real money involves banks, card networks and days of settlement.'],
      beginner: ['Nummo is a model of the ledger part of a payments app, not of the banks behind it.'],
      outcome: 'Nummo: check, two updates, one row, commit.' },
    { id: 'nummo', title: 'What Nummo does', setup: l14flow, say: ['Everything Nummo does when a payment completes.'],
      run: play,
      after: ['Instant and final, because no outside party is involved.'],
      outcome: 'Five steps, all inside one database transaction.' },
    { id: 'real', title: 'How a real provider works', setup: l14alt, say: ['For comparison, a card payment through a provider. This is not in Nummo.'],
      run: play,
      after: ['Then reconciliation: the ledger is compared with the provider\'s report, line by line.'],
      outcome: 'Authorize, capture, settle, events, reconcile.' },
    { id: 'reconcile', title: 'Reconcile the capstone', setup: l14table, say: ['Reconcile the four steps by hand.'],
      run: { op: 'classify', args: [l14cls] },
      after: ['Amina 250 − 12.50 + 8 − 20 = €225.50. Tarik 120 + 12.50 − 8 = €124.50. Rows 6, 7, 8: 8 in all.'],
      outcome: 'Amina €225.50, Tarik €124.50, three new rows.' },
  ],
  predict: {
    setup: l14table, run: { op: 'classify', args: [{ ...l14cls, only: 2 }] }, pauseAtLine: 0,
    question: 'Amina requests €8 from Tarik. What happens to the balances right now?',
    options: ['Tarik −8, Amina +8', 'No money moves until Tarik pays', 'Amina +8 only'], answer: 1,
    why: 'A request is only a request row. Money moves when Tarik pays it, as row 7.',
  },
});

export const visuals = {
  'nummo-01': lesson1, 'nummo-02': lesson2, 'nummo-03': lesson3, 'nummo-04': lesson4, 'nummo-05': lesson5, 'nummo-06': lesson6, 'nummo-07': lesson7,
  'nummo-08': lesson8, 'nummo-09': lesson9, 'nummo-10': lesson10, 'nummo-11': lesson11, 'nummo-12': lesson12, 'nummo-13': lesson13, 'nummo-14': lesson14,
};
