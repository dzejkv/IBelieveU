# What happens when you open Nummo? (one-page cheat sheet)

## Definitions
- **Single-page app (SPA)** One HTML page (`frontend/index.html`) that swaps screens with JavaScript instead of loading new pages. In Nummo, `router.js` reads the part after `#` (like `#dashboard`) and loads `views/dashboard.html` into `<main id="app">`.
- **REST API** A set of URLs under `/api` that the app calls with HTTP methods (GET to read, POST to create, PUT to change, DELETE to remove). Each answer is JSON.
- **Exchange rate** How many units of one currency one unit of another buys, e.g. 1 EUR = 1.1081 USD on 12 Nov 2026. The dashboard converter asks an outside service for it. Lesson 11 goes deeper.

## Key rules
- **The three parts, and who talks to whom:** Browser: SPA (`views/*.html` + `js/pages/*.js`) → `js/api.js` (the only code that calls `fetch()`) → REST API (FlightPHP routes under `/api`) → Service + DAO (rules, then SQL) → MySQL (`nummo_db`)

| Number on screen | Where you find it |
|---|---|
| €250.00 | `"balance":"250.00"` in `me` |
| €48.40 | in no response: the browser adds 12.50 + 35.90 from `transactions` |

## Common mistakes
1. “Every number on the dashboard is stored in the database.” Only the balance is stored. “Received this month” and “Spent this month” are calculated in the browser from the transaction list, so you will not find €48.40 in any response or table.
2. Trusting the README over the code: On the deployed image, `GET /api` (without a path) answers `{"error":"Endpoint not found"}`. The welcome route in `backend/public/index.php` only matches `/`, which you reach when the API runs on its own (`php -S localhost:8080`).

## 3 practice questions
1. Amina reloads the dashboard. How many requests to `/api/...` does the Network panel show?
2. Which part of Nummo runs the SQL query for the spending chart?
3. Why does the URL change to `#transactions` without the page reloading?

<details><summary>Answers</summary>

1. **4** `rates/convert`, `me`, `transactions` and `me/spending`. The scripts and `views/dashboard.html` are files, not API calls.
2. **The REST API (its DAO)** `TransactionDao::getSpendingByCategory()` runs `SUM(t.amount) … GROUP BY category` on the server. Chart.js only draws the result.
3. **The SPA router swaps the view in `<main id="app">`** `router.js` listens for `hashchange`, fetches `views/transactions.html` and inserts it. No full page load happens.

</details>
