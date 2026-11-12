# Video 10 · Where do the dashboard numbers come from?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset` (all seed rows get today’s date, so they count as “this month”).

## Browser setup
- Window A: Amina on the Dashboard, DevTools → Network. Window B: Tarik on the Dashboard.
- Editor: `dashboard.js` (`showStats`), `TransactionDao.php` (`getSpendingByCategory`).
- The lesson’s sample-dataset table on screen (or printed).

## Show on screen
- `const thisMonth = new Date().toISOString().slice(0, 7);` and the `filter(t => t.status === 'completed' && t.created_at.startsWith(thisMonth))` line.
- The SQL: `WHERE t.sender_id = :user_id AND t.status = 'completed' GROUP BY category` (no date).
- Response of `GET /api/me/spending`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “The dashboard says Amina spent forty-eight forty this month. Which payments count, and which don’t? Let’s reconcile it by hand.” | Amina’s dashboard. | €250.00 · €20.00 · €48.40 · chart. |
| 0:20 | “Four numbers, three sources. The balance is stored: it’s a column. The two month cards are calculated in the browser. The chart is calculated by MySQL.” | Lesson diagram. | Three sources. |
| 0:50 | “Here’s Amina’s data. Four rows. Lunch twelve fifty sent, completed. Concert twenty received, completed. Groceries thirty-five ninety sent, completed. Internet bill forty sent, pending.” | Sample table. | The four rows. |
| 1:20 | “The rule in dashboard-dot-js: keep only completed rows whose date starts with the current month. Then if I’m the receiver, add to received; if I’m the sender, add to spent.” | `showStats()`. | The filter and the two `if`s. |
| 1:50 | “Received: just the concert, twenty. Spent: twelve fifty plus thirty-five ninety: forty-eight forty. The pending bill doesn’t count.” | Sum on screen. | 20.00 and 48.40. |
| 2:15 | “The chart uses a different rule. This SQL sums completed payments Amina sent, grouped by category. No date at all.” | `getSpendingByCategory()`. | The query. |
| 2:40 | “That’s why the chart shows Shopping thirty-five ninety and Food twelve fifty, and not the concert: she received that one.” | `me/spending` response; chart. | Two slices. |
| 3:00 | “Now Amina completes the pending bill. Predict: spent this month, and the chart.” | Pause; then ✓ on row 5. | — |
| 3:20 | “Spent: eighty-eight forty. And a new Bills slice of forty. The balance dropped to two-ten.” | Dashboard. | €210.00 · €88.40 · Bills slice. |
| 3:40 | “Tarik’s side: received this month went up by forty, to fifty-two fifty. But his chart didn’t change, because it only counts what he sent.” | Window B. | Received €52.50; chart unchanged. |
| 4:05 | “Two differences worth knowing. First, the month. The browser takes the month in UTC and compares it to the date text from MySQL. On the first of next month the cards drop to zero, while the chart keeps every payment ever sent.” | `toISOString()` line. | — |
| 4:40 | “Second: paid requests have no category. Pay a request and it shows up in the payer’s chart as Uncategorized.” | Lesson excerpt with “Uncategorized”. | Tarik’s three slices. |
| 5:05 | “So: stored balance, browser-calculated monthly cards with a status and month filter, and an all-time chart from SQL. In the lab, calculate the cards yourself and then check the app.” | Lesson page, Lab. | — |

## Answer key
| After | Received | Spent | Chart |
|---|---|---|---|
| Baseline (Amina) | €20.00 | €48.40 | Shopping 35.90, Food 12.50 |
| €40 bill completed | €20.00 | €88.40 | Bills 40.00, Shopping 35.90, Food 12.50 |
| Tarik after the €40 | €52.50 | €21.80 | Entertainment 20.00, Transport 1.80 |

Knowledge checks: 1 → **€88.40** · 2 → **the chart** · 3 → **No**.

## Instructor notes
- The README says “this month’s income and spending”: the month is the browser’s UTC month, compared to `created_at` from MySQL (UTC in the lab container). Other server time zones can shift payments made right after midnight on the 1st.
- Seed rows take the import time as `created_at`; resetting always makes them “this month”.
