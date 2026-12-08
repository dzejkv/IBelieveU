// Lesson 13 of "How Nummo Works". Observed in the lab (check-labs.sh, section 13) with `lab.sh rates down` and `lab.sh db down`.
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-13'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-13', course: 'nummo', notes: 'notes.md', module: 4,
  objective: 'Start from one failed request and name the responsible layer (validation, authentication, permission, database or exchange rate) from the evidence: status code, JSON message, code path and log lines.',
  question: 'A payment “didn’t work”. Where do you look first?',
  explanation: `Start in the browser’s **Network** panel, not in the code. The status code already tells you which layer said no, and the JSON \`error\` message tells you why. Then confirm it in the server’s logs.

Nummo writes two logs. \`info.log\` has one line for **every** request: method, URL, status, user and time. \`error.log\` only gets the serious ones: logins that failed, 401 and 403 answers, exchange-rate failures and unexpected errors such as a lost database connection. A plain validation error (400) never reaches \`error.log\`; you see it in the response and as a status in \`info.log\`.`,
  terms: [],
  diagrams: [{
    title: 'Read the evidence in this order',
    steps: [
      { label: '1. Status code', sub: 'Network panel' },
      { label: '2. JSON `error`', sub: 'Response tab' },
      { label: '3. `info.log`', sub: 'which user, how long' },
      { label: '4. `error.log`', sub: '401/403/503/500 details' },
      { label: '5. Code', sub: 'the service or middleware that threw', kind: 'db' },
    ],
  }],
  walkthrough: [
    { actor: 'Tarik', screen: 'Transactions → New payment', action: 'Pay Amina €500 (he has €120).', expected: 'Red message “Insufficient balance”. Network: `POST transactions` → **400**.' },
    { actor: 'You', screen: 'Terminal', action: 'Run `./nummo/lab/lab.sh logs`.', expected: '`info.log`: `POST /api/transactions 400 user=3 role=user 2ms`. `error.log`: nothing about it.' },
    { actor: 'Tarik', screen: 'Swagger', action: 'Request `GET /api/transactions/3` (Amina’s groceries).', expected: '`403` and in `error.log`: `ERROR GET /api/transactions/3 403 user=3 role=user You do not have access to this transaction`.' },
    { actor: 'You', screen: 'Terminal + Dashboard', action: 'Run `./nummo/lab/lab.sh rates down`, then reload Tarik’s dashboard.', expected: 'Cards and chart load; the converter card says “Exchange rates are not available right now. Please try again later.” Network: `rates/convert` → **503**.' },
    { actor: 'You', screen: 'Terminal', action: 'Run `./nummo/lab/lab.sh rates up`, then `./nummo/lab/lab.sh db down` and try to log in.', expected: '“Something went wrong. Please try again later.” (500). `error.log` names the real cause: `PDOException: SQLSTATE[HY000] [2002] …`. Then `./nummo/lab/lab.sh db up`.' },
  ],
  appLink: { label: 'Open Transactions as Tarik', hash: '/#transactions', as: 'tarik' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/transactions', note: '400 (validation / business rule): the message names the problem.' },
      { method: 'GET', route: '/api/transactions/3', note: '403 (permission), logged in `error.log` with user and role.' },
      { method: 'GET', route: '/api/rates/convert', note: '503 (outside service), logged with the failing URL.' },
      { method: 'POST', route: '/api/auth/login', note: '500 (database): generic message to the client, details only in `error.log`.' },
    ],
    code: [
      { file: 'backend/utils/ApiException.php', what: 'every expected failure is `new ApiException($message, $status)`; the default status is 400.' },
      { file: 'backend/middleware/ErrorHandler.php', what: '`ApiException` → its message and status (401/403 are also logged); anything else (e.g. `PDOException`) → `error.log` with class, message, file and line, and the client only gets “Something went wrong. Please try again later.”' },
      { file: 'backend/middleware/RequestLogger.php', what: 'runs at shutdown, so it logs every request with its final status, including failed ones.' },
      { file: 'backend/services/ExchangeRateService.php', what: '`request()`: unreachable → `Logger::error("Exchange rate API unreachable …")` + 503.' },
      { file: 'frontend/js/api.js', what: 'turns `{"error": …}` into an `Error` that the page shows in a toast; 401 also logs you out.' },
    ],
    db: [
      { op: '—', table: '', what: 'none of the failures in this lesson writes anything to the database; the 400 is rolled back and the others stop before any SQL.' },
    ],
    excerpts: [
      { label: '`./nummo/lab/lab.sh logs` (abridged)', text: '== info.log ==\n[2026-11-12 19:37:55] INFO POST /api/transactions 400 user=3 role=user 2ms\n[2026-11-12 19:37:55] INFO GET /api/transactions/3 403 user=3 role=user 4ms\n[2026-11-12 19:37:55] INFO GET /api/rates/convert?amount=120&from=EUR&to=USD 503 user=guest role=guest 1ms\n== error.log ==\n[2026-11-12 19:37:55] ERROR Exchange rate API unreachable: GET http://127.0.0.1:9/latest?base=EUR&symbols=USD - Failed to connect …\n[2026-11-12 19:37:55] ERROR GET /api/transactions/3 403 user=3 role=user You do not have access to this transaction\n[2026-11-12 19:37:58] ERROR POST /api/auth/login 500 user=guest role=guest PDOException: SQLSTATE[HY000] [2002] … (Database.php:15)' },
    ],
    tables: [{ caption: 'Which layer? Read it from the evidence', head: ['Failure', 'Status', 'Message the user sees', 'In error.log?', 'Thrown by'], rows: [['Validation / business rule', '400', 'the exact rule (“Insufficient balance”, “amount must be…”)', 'no', 'a service (`Validator`, `moveMoney()`)'], ['Authentication', '401', '“You need to log in first” / “Invalid token…”', 'yes', '`AuthMiddleware`'], ['Permission', '403', '“You do not have access to this …” / “…permission to do this”', 'yes', 'a service / `RoleMiddleware`'], ['State conflict', '409', '“Only pending transactions can be changed”', 'no', 'a service'], ['Database', '500', '“Something went wrong. Please try again later.”', 'yes, with the real exception', 'PDO, caught by `ErrorHandler`'], ['Exchange rate', '503', '“Exchange rates are not available right now…”', 'yes, with the URL', '`ExchangeRateService`']] }],
  },
  lab: {
    prerequisites: ['Lab running and reset.', 'A terminal in the IBelieveU folder for `./nummo/lab/lab.sh logs`.', 'Note: `rates down/up` restarts the app container, which empties the logs (logins keep working).'],
    start: { head: ['What', 'Value'], rows: [['Tarik', '€120.00'], ['Rates service', 'up'], ['Database', 'up']] },
    steps: [
      { actor: 'You', do: 'Pick one failure from the table (e.g. Tarik paying €500), reproduce it and copy the status code and message.', predict: 'Which layer is responsible, and will it appear in `error.log`?' },
      { actor: 'You', do: 'Run `./nummo/lab/lab.sh logs` and find the line(s).' },
      { actor: 'You', do: 'Open the code file from the “Thrown by” column and find the line that throws.' },
      { actor: 'You', do: 'Write one sentence: “It failed in the … layer because …, as shown by ….”' },
    ],
    expected: [{ head: ['Reproduced', 'Diagnosis'], rows: [['Tarik pays €500', 'business rule in `TransactionService::moveMoney()`: 400, info.log only, nothing stored'], ['Tarik reads #3', 'permission in `assertCanAccess()`: 403, both logs'], ['`rates down` + dashboard', 'outside service: 503, error.log names the URL'], ['`db down` + login', 'database: 500, generic to the user, `PDOException` in error.log']] },
      {"caption":"Answer key","head":["Reproduced","Status","Layer","Evidence"],"rows":[["Tarik pays €500","400","business rule (`moveMoney()`)","response message; info.log only"],["Tarik reads #3","403","permission (`assertCanAccess()`)","response; info.log + error.log"],["`rates down` + dashboard","503","outside service (`ExchangeRateService`)","error.log “Exchange rate API unreachable”"],["`db down` + login","500","database (PDO)","generic response; error.log `PDOException`"],["No token","401","authentication (`AuthMiddleware`)","response; both logs"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["`rates down/up` recreates the app container, which empties both logs; read the logs right after each failure."],["`db down/up` keeps data (the container is only stopped)."]]},
    ],
    explain: 'A good diagnosis quotes evidence from at least two places (the response and a log line), not just a guess from the screen.',
    links: [{ label: 'Tarik: Transactions', hash: '/#transactions', as: 'tarik' }, { label: 'Open Swagger', hash: '/docs/' }],
  },
  checks: [
    { predict: true, q: 'Tarik’s €500 payment fails with “Insufficient balance”. Will `error.log` contain a line for it?', options: ['Yes, every failure is an error', 'No: 400s only appear as a status in info.log', 'Only if he retries'], answer: 1, why: '`ErrorHandler` only logs `ApiException`s with status 401 or 403. Observed: the 400 is in `info.log` only.' },
    { q: 'A user sees “Something went wrong. Please try again later.” Which layer is most likely?', options: ['Validation', 'Something unexpected on the server, such as the database', 'Permission'], answer: 1, why: 'That is the generic 500 message for non-`ApiException` errors. The real cause (e.g. `PDOException`) is only in `error.log`.' },
    { q: 'The converter shows an error but balances and the chart load fine. What is the evidence pointing to?', options: ['The database is down', 'The exchange-rate service (503) is down', 'The JWT expired'], answer: 1, why: 'Only `/api/rates/convert` failed with 503, and `error.log` shows “Exchange rate API unreachable”. Database and auth calls succeeded.' },
  ],
  misconception: {
    myth: 'If something fails, the reason will be in the error log.',
    truth: 'Nummo’s `error.log` skips ordinary 400 and 409 answers. For those, the evidence is the JSON response in the Network panel and a status line in `info.log`.',
  },
  docsNote: 'This matches the README’s logging section. Lab detail: the logs live inside the app container (`/var/www/backend/logs`), and `lab.sh rates down/up` recreates that container, which empties both logs.',
};
