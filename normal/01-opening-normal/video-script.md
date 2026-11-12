# Video 01 · What happens when you open Normal?

**Length:** about 5 min · **Lesson page:** [index.html](index.html) · **Before recording:** follow the [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` (Amina €250.00, Tarik €120.00, 5 seed payments).
- Nobody logged in.

## Browser setup
- One window, `http://localhost:8190`, zoomed to 125 %, bookmarks bar hidden.
- DevTools docked at the bottom, **Network** tab open, filter `api`, “Preserve log” off.
- Editor open on `frontend/js/pages/dashboard.js` (`showStats`) and `backend/dao/UserDao.php` (`PUBLIC_COLUMNS`).

## Show on screen
- Network: the four API rows (`rates/convert`, `me`, `transactions`, `me/spending`) and the **Response** tab of `me`, with `"balance":"250.00"` highlighted.
- Code: `Promise.all([...])` in `dashboard.js`; `PUBLIC_COLUMNS` in `UserDao.php`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “You open a payments app and it tells you that you have two hundred and fifty euros. Where did that number come from? By the end of this video you’ll be able to point at the exact line of JSON.” | Login page of Normal. | The login form. |
| 0:20 | “Quick note: in this course the app is called Normal, but its screens and emails still say Nummo. Same app. Let’s log in as Amina.” | Type `amina@nummo.com`, password (hidden), **Log in**. | The dashboard: Balance €250.00, Received €20.00, Spent €48.40, chart, converter. |
| 0:45 | “Normal has three parts. The single-page app in this browser draws the screens. The REST API on the server answers questions. And MySQL stores the data. The browser never talks to MySQL directly.” | Show the three-box diagram from the lesson page. | SPA → API → MySQL. |
| 1:20 | “Watch the address bar as I click around. Transactions, Requests, Contacts, my profile. The part after the hash changes, but the page never reloads. A small router swaps the view inside one page. That’s what single-page means.” | Click **Transactions**, **Requests**, **Contacts**, **Amina Hodzic** (profile). | Four screens, `#transactions` … `#profile` in the URL, no reload flash. |
| 2:10 | “Now the interesting part. I’ll open the Network panel, filter on api, and go back to the dashboard.” | Click **Dashboard** with DevTools open. | Four rows appear. |
| 2:30 | “Four questions to the server. rates-convert for the converter card, me for who I am, transactions for my payments, and me-spending for the chart. The scripts and the HTML view are just files; they’re not API calls.” | Hover each row. | The four request names. |
| 3:00 | “Let’s open me. Here it is: balance, two hundred fifty point zero zero. That is the number on the card. It comes straight from a column in MySQL.” | Click `me` → **Response**; highlight `"balance":"250.00"`. | The JSON with the balance highlighted. |
| 3:30 | “Now try to find forty-eight forty, the Spent this month card. Search every response. It isn’t there.” | Search the responses for `48.40`. | No match. |
| 3:50 | “That’s because the browser calculates it. dashboard-dot-js takes the transaction list, keeps completed payments from this month, and adds up the ones Amina sent: twelve fifty plus thirty-five ninety. Forty-eight forty.” | Show `showStats()` in the editor. | The filter and the two sums. |
| 4:20 | “One more detail: the profile request returns name, email, role, balance and currency, but never the password hash. The DAO only selects public columns.” | Show `PUBLIC_COLUMNS` in `UserDao.php`. | The column list. |
| 4:40 | “So: three parts, four API calls, and two kinds of numbers. Stored ones, like the balance, and calculated ones, like this month’s totals. In the lab, pick a number and find where it comes from.” | Back to the lesson page, Lab section. | The lab steps. |

## Answer key
| Number on screen | Where it comes from |
|---|---|
| €250.00 | `GET /api/me` → `"balance":"250.00"` (stored in `users.balance`) |
| €20.00 received | calculated in the browser from `GET /api/transactions`: row 2 (Tarik → Amina, completed) |
| €48.40 spent | calculated in the browser: rows 1 (12.50) + 3 (35.90); row 5 (40.00) is pending and excluded |
| Chart | `GET /api/me/spending` → Shopping 35.90, Food 12.50 (summed by MySQL) |
| Converter | `GET /api/rates/convert?amount=100&from=EUR&to=USD` (live rate, changes daily) |

Knowledge checks: 1 → **4 requests** · 2 → **the REST API (its DAO)** · 3 → **the SPA router swaps the view**.

## Instructor notes
- `GET /api` on the deployed image returns `{"error":"Endpoint not found"}`; the API’s welcome route only answers at `/` when the backend runs on its own.
- The converter result will differ from the lesson text because the rate is live. Say “about”.
