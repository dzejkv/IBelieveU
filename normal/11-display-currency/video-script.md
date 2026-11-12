# Video 11 · What changes when you switch display currency?

**Length:** about 5 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md). Live rates change daily: say “about” for converted amounts and use the fixed example rate (1 EUR = 1.10 USD) for anything exact.

## Starting state
- `./normal/lab/lab.sh reset` (Tarik: €120.00, display currency USD). Internet access on.

## Browser setup
- Window B: Tarik (`http://127.0.0.1:8190`) on the Dashboard, DevTools → Network.
- Terminal: `./normal/lab/lab.sh sql "SELECT currency,balance FROM users WHERE id=3; SELECT currency,amount FROM transactions WHERE id=1"`.
- Editor: `ExchangeRateService.php` (`convert`, `request`), `dashboard.js` (`showStats` conversion), `TransactionService.php` (`CURRENCY`).

## Show on screen
- `GET /api/rates/convert?amount=120&from=EUR&to=GBP` and its JSON (`rate`, `result`, `date`).
- `public const CURRENCY = 'EUR';`
- The before/after table from the lesson.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Tarik switches his display currency to pounds. How much money does he have now?” | Tarik’s dashboard. | €120.00, “≈ US$…”. |
| 0:15 | “Notice he already sees a converted line, about a hundred and thirty-three dollars, because his preference is USD. The balance itself says euros.” | The ≈ line. | — |
| 0:35 | “Profile, Display currency: GBP. Save.” | Profile → GBP → **Save changes**. | “Profile saved”; “Balance: €120.00”. |
| 0:50 | “That sent one PUT to api-me with currency GBP. The only thing stored is this three-letter preference.” | Network payload. | `"currency":"GBP"`. |
| 1:10 | “Dashboard: still one hundred and twenty euros. The line underneath now says about a hundred pounds. And the converter starts on GBP.” | Dashboard. | €120.00 · ≈ £100.xx. |
| 1:30 | “Where does that number come from? A request to rates-convert. The API asks an outside service, Frankfurter, for today’s exchange rate, multiplies, and rounds to two decimals.” | Network row; `convert()`. | `rate`, `result`, `date`. |
| 2:00 | “An exchange rate is just the price of one currency in another. Here: one euro buys about point eight four pounds today. It changes every day, so this line will drift. It is never saved.” | Lesson term. | — |
| 2:25 | “What about his payments? Transactions: all in euros. And in the database: currency EUR, twelve fifty. Every payment is stored with the constant CURRENCY, which is EUR.” | Transactions page; terminal; `CURRENCY`. | EUR 12.50. |
| 2:55 | “So for an exact answer we use a fixed example rate: one euro equals one ten dollars. Then a hundred and twenty euros displays as a hundred and thirty-two dollars.” | Lesson check 1. | 120 × 1.10 = 132.00. |
| 3:20 | “What if the rate service is down? I’ll simulate an outage.” | Terminal `./normal/lab/lab.sh rates down`; reload. | — |
| 3:35 | “The balance, cards and chart still load. The converter says exchange rates are not available right now, and the line under the balance is just missing. The API answered five-oh-three and logged the reason.” | Dashboard; Network 503; `./normal/lab/lab.sh logs`. | 503; “Exchange rate API unreachable”. |
| 4:05 | “Back up, and back to USD.” | `./normal/lab/lab.sh rates up`; Profile → USD. | — |
| 4:20 | “Display currency changes how one number is shown, not what Tarik owns. Euros are stored; everything else is calculated on the fly.” | Lesson page, Lab. | — |

## Answer key
| Check | Expected |
|---|---|
| `users` row for Tarik | `GBP`, `120.00` |
| Payment #1 | `EUR`, `12.50` |
| Changed on screen | only the “≈” line and the converter’s default **To** |
| Rates down | `503 {"error":"Exchange rates are not available right now. Please try again later."}`; no “≈” line |
| Fixed-rate quiz | 120 × 1.10 = **US$132.00** |

Knowledge checks: 1 → **≈ US$132.00** · 2 → **EUR** · 3 → **cards still show; conversion fails with 503**.

## Instructor notes
- `PUT /api/me` accepts any three letters (e.g. `XYZ`), not just the four in the menu; conversion then answers `400 {"error":"Unknown or unsupported currency"}` and the “≈” line silently stays empty.
- The “≈” line only appears when the balance is above 0 and the display currency is not EUR.
- `rates down/up` restarts the app container and empties its logs; logins keep working.
