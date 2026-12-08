# What changes when you switch display currency? (one-page cheat sheet)

## Definitions
- **Exchange rate** The price of one currency in another, e.g. 1 EUR = 0.83595 GBP on 12 Nov 2026. Nummo reads the European Central Bank reference rate through Frankfurter and multiplies, rounding to 2 decimals.
- **Display currency** A viewing preference. Nummo keeps it in `users.currency`; it never changes what is stored or sent.

## Key rules
- **Where a converted number comes from:** Dashboard (balance > 0 and currency ≠ EUR?) → `GET /api/rates/convert?amount=120&from=EUR&to=GBP` (public route) → ExchangeRateService (cURL, 5 s timeout) → Frankfurter (`/latest?base=EUR&symbols=GBP`) → `≈ £100.31` (shown, never stored)

| Check | Expected |
|---|---|
| Changed | only the “≈” line under the balance and the converter’s default **To** |
| Unchanged | balance €120.00, all transaction amounts, the Profile balance |
| Stored | `GBP 120.00`, payment #1 `EUR 12.50` |
| Rates down | no “≈” line; converter card shows “Exchange rates are not available right now. Please try again later.” |

## Common mistakes
1. “Switching to GBP converts my money into pounds.” Nothing is converted or stored. The balance stays €120.00 in the database, and “≈ £100.31” is recalculated from a live rate every time the dashboard loads, so it will drift a little from day to day.
2. Trusting the README over the code: The Profile and Register screens offer EUR, USD, GBP and CHF, but `PUT /api/me` accepts any three letters (e.g. `"XYZ"` is stored). The converter then answers `400 {"error":"Unknown or unsupported currency"}` and the “≈” line silently stays empty.

## 3 practice questions
1. Using the fixed example rate **1 EUR = 1.10 USD**, what does the “≈” line under Tarik’s €120.00 balance show?
2. After Tarik switches to GBP, what is stored in `transactions.currency` for payment #1?
3. Frankfurter is down. What happens to the dashboard?

<details><summary>Answers</summary>

1. **≈ US$132.00** `result = round(amount × rate, 2)` = 120 × 1.10 = 132.00. (With the live rate on 12 Nov 2026, 1.1081, it showed US$132.97.)
2. **EUR** Payments are always stored with `TransactionService::CURRENCY`, which is `EUR`. The display currency is never written to payments.
3. **The balance and cards still show; the “≈” line and the converter fail with 503** `ExchangeRateService` turns the failure into a 503 with a friendly message, and `showStats()` ignores that error, so only the conversion parts are missing.

</details>
