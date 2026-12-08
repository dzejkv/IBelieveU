// Lesson 11 of "How Nummo Works". Observed in the lab (check-labs.sh, section 11). Live rates change daily; quizzes use a fixed example rate.
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-11'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-11', course: 'nummo', notes: 'notes.md', module: 3,
  objective: 'Change the display currency, list exactly which values change on screen and which stored values do not, and trace the converted value to the exchange-rate service, including what happens when it is down.',
  question: 'Tarik switches his display currency to GBP. How much money does he have now?',
  explanation: `Exactly as much as before: **€120.00**. Every balance and every payment in Nummo is stored in **euros** (\`DECIMAL(12,2)\`, \`currency = 'EUR'\`). The display currency is only a preference in \`users.currency\`.

It changes very little on screen: one extra line under the dashboard balance (“≈ £100.31”) and the default target of the converter card. Transactions, requests and the profile keep showing euros. The converted number is calculated fresh each time from a live **exchange rate** fetched from the outside service Frankfurter; it is never stored.`,
  terms: [
    { term: 'Exchange rate', def: 'The price of one currency in another, e.g. 1 EUR = 0.83595 GBP on 12 Nov 2026. Nummo reads the European Central Bank reference rate through Frankfurter and multiplies, rounding to 2 decimals.' },
    { term: 'Display currency', def: 'A viewing preference. Nummo keeps it in `users.currency`; it never changes what is stored or sent.' },
  ],
  diagrams: [{
    title: 'Where a converted number comes from',
    steps: [
      { label: 'Dashboard', sub: 'balance > 0 and currency ≠ EUR?' },
      { label: '`GET /api/rates/convert?amount=120&from=EUR&to=GBP`', sub: 'public route' },
      { label: 'ExchangeRateService', sub: 'cURL, 5 s timeout' },
      { label: 'Frankfurter', sub: '`/latest?base=EUR&symbols=GBP`', kind: 'ext' },
      { label: '`≈ £100.31`', sub: 'shown, never stored', kind: 'ok' },
    ],
    note: 'If Frankfurter is down: 503 “Exchange rates are not available right now. Please try again later.” The balance line stays empty and the rest of the dashboard keeps working.',
  }],
  walkthrough: [
    { actor: 'Tarik', screen: 'Dashboard', action: 'From a reset, read the Balance card.', expected: '€120.00 and “≈ US$…” under it: his seed display currency is USD.' },
    { actor: 'Tarik', screen: 'Profile', action: 'Change **Display currency** to GBP and click **Save changes**.', expected: '“Profile saved”. “Balance: €120.00” does not change.' },
    { actor: 'Tarik', screen: 'Dashboard', action: 'Open the dashboard.', expected: 'Still **€120.00**, now with “≈ £100.31” under it (today’s rate). The converter card’s **To** box now starts on GBP.' },
    { actor: 'Tarik', screen: 'Transactions', action: 'Open **Transactions**.', expected: 'Every amount is still in euros: €12.50, €20.00, €1.80, €40.00.' },
    { actor: 'Tarik', screen: 'Dashboard → converter', action: 'Convert 100 EUR → CHF in the converter card.', expected: 'A result line and “1 EUR = … CHF · rate date 2026-11-12”.' },
    { actor: 'Tarik', screen: 'Profile', action: 'Set the display currency back to USD.', expected: 'The lab is back to its baseline preference.' },
  ],
  appLink: { label: 'Open Profile as Tarik', hash: '/#profile', as: 'tarik' },
  behind: {
    requests: [
      { method: 'PUT', route: '/api/me', note: '`{"name":…, "email":…, "currency":"GBP"}`. `role` and `balance` in this body are ignored.' },
      { method: 'GET', route: '/api/rates/convert?amount=120&from=EUR&to=GBP', note: '`200 {"amount":120,"from":"EUR","to":"GBP","rate":0.83595,"result":100.31,"date":"2026-11-12"}`.' },
      { method: 'GET', route: '/api/rates/currencies', note: 'The 30 currencies Frankfurter supports.' },
    ],
    code: [
      { file: 'backend/services/TransactionService.php', what: '`CURRENCY = \'EUR\'`: every new transaction is stored as EUR, whatever the user prefers.' },
      { file: 'backend/services/UserService.php', what: '`updateProfile()` removes `role` and `balance`; `Validator::currency()` only checks for three letters and uppercases them.' },
      { file: 'frontend/js/pages/dashboard.js', what: '`showStats()` calls `RateService.convert(balance, \'EUR\', currency)` only if `currency !== \'EUR\'` and the balance is above 0; any error is swallowed (`.catch(() => {})`).' },
      { file: 'backend/services/ExchangeRateService.php', what: '`convert()`: same currency → rate 1 without calling out; otherwise `request()` with a timeout. Unreachable → log + 503; Frankfurter 404/422 → 400 “Unknown or unsupported currency”.' },
    ],
    db: [
      { op: 'UPDATE', table: 'users', what: '`currency = GBP` for Tarik. Nothing else.' },
      { op: '—', table: 'transactions', what: 'untouched: `currency` stays `EUR`, `amount` stays the same.' },
    ],
    excerpts: [
      { label: 'When rates are unavailable (`./nummo/lab/lab.sh rates down`)', text: 'GET /api/rates/convert?amount=120&from=EUR&to=USD\n→ 503 {"error":"Exchange rates are not available right now. Please try again later."}\nerror.log: ERROR Exchange rate API unreachable: GET http://127.0.0.1:9/latest?base=EUR&symbols=USD - Failed to connect …' },
    ],
    tables: [{ caption: 'What changes when Tarik switches USD → GBP', head: ['Value', 'Before', 'After', 'Stored?'], rows: [['`users.currency`', 'USD', 'GBP', 'yes (the only change)'], ['Balance card', '€120.00', '€120.00', 'yes, in EUR'], ['Line under the balance', '≈ US$132.97', '≈ £100.31', 'no, calculated each time'], ['Payment #1 in the database', 'EUR 12.50', 'EUR 12.50', 'yes'], ['Transactions page', 'euros', 'euros', '—']] }],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Tarik at `http://127.0.0.1:8190`.', 'Internet access for the live rates.'],
    start: { head: ['What', 'Value'], rows: [['Tarik balance', '€120.00'], ['Tarik display currency', 'USD'], ['Payment #1', 'EUR 12.50']] },
    steps: [
      { actor: 'Tarik', do: 'Change the display currency to GBP.', predict: 'Which values on the dashboard, Transactions page and Profile will change?' },
      { actor: 'You', do: 'Check the stored values: `./nummo/lab/lab.sh sql "SELECT currency, balance FROM users WHERE id=3; SELECT currency, amount FROM transactions WHERE id=1"`.' },
      { actor: 'You', do: 'Simulate an outage: `./nummo/lab/lab.sh rates down`, reload Tarik’s dashboard, then `./nummo/lab/lab.sh rates up`.' },
      { actor: 'Tarik', do: 'Set the display currency back to USD.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Changed', 'only the “≈” line under the balance and the converter’s default **To**'], ['Unchanged', 'balance €120.00, all transaction amounts, the Profile balance'], ['Stored', '`GBP 120.00`, payment #1 `EUR 12.50`'], ['Rates down', 'no “≈” line; converter card shows “Exchange rates are not available right now. Please try again later.”']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["`users` row for Tarik","`GBP`, `120.00`"],["Payment #1","`EUR`, `12.50`"],["Changed on screen","only the “≈” line and the converter’s default **To**"],["Rates down","`503 {\"error\":\"Exchange rates are not available right now. Please try again later.\"}`; no “≈” line"],["Fixed-rate quiz","120 × 1.10 = **US$132.00**"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["`PUT /api/me` accepts any three letters (e.g. `XYZ`), not just the four in the menu; conversion then answers `400 {\"error\":\"Unknown or unsupported currency\"}` and the “≈” line silently stays empty."],["The “≈” line only appears when the balance is above 0 and the display currency is not EUR."],["`rates down/up` restarts the app container and empties its logs; logins keep working."]]},
    ],
    explain: 'Quiz rule: when you need one exact answer, use the **fixed example rate 1 EUR = 1.10 USD**, not today’s live rate.',
  },
  checks: [
    { predict: true, q: 'Using the fixed example rate **1 EUR = 1.10 USD**, what does the “≈” line under Tarik’s €120.00 balance show?', options: ['≈ US$120.00', '≈ US$132.00', '≈ US$109.09'], answer: 1, why: '`result = round(amount × rate, 2)` = 120 × 1.10 = 132.00. (With the live rate on 12 Nov 2026, 1.1081, it showed US$132.97.)' },
    { q: 'After Tarik switches to GBP, what is stored in `transactions.currency` for payment #1?', options: ['GBP', 'EUR', 'USD'], answer: 1, why: 'Payments are always stored with `TransactionService::CURRENCY`, which is `EUR`. The display currency is never written to payments.' },
    { q: 'Frankfurter is down. What happens to the dashboard?', options: ['It crashes with 500', 'The balance and cards still show; the “≈” line and the converter fail with 503', 'Balances show as 0'], answer: 1, why: '`ExchangeRateService` turns the failure into a 503 with a friendly message, and `showStats()` ignores that error, so only the conversion parts are missing.' },
  ],
  misconception: {
    myth: 'Switching to GBP converts my money into pounds.',
    truth: 'Nothing is converted or stored. The balance stays €120.00 in the database, and “≈ £100.31” is recalculated from a live rate every time the dashboard loads, so it will drift a little from day to day.',
  },
  docsNote: 'The Profile and Register screens offer EUR, USD, GBP and CHF, but `PUT /api/me` accepts any three letters (e.g. `"XYZ"` is stored). The converter then answers `400 {"error":"Unknown or unsupported currency"}` and the “≈” line silently stays empty.',
};
