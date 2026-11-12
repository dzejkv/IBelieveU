# Video 09 · How do you read a transaction history?

**Length:** about 5 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset`, then video 05’s payment: Amina → Tarik €12.50, Food, “Lab lunch” (row 6).

## Browser setup
- Side by side: Amina (window A) and Tarik (window B), both on **Transactions**.
- DevTools → Network in window A, to show the query string.
- Editor: `TransactionService.php` (`getFiltered`), `TransactionDao.php` (`getFiltered`), `dashboard.js` (`showRecent`).

## Show on screen
- `GET /api/transactions?status=completed` in the Network panel.
- `$filters['user_id'] = $user['id'];` for non-admins.
- `AND (t.sender_id = :sender_id OR t.receiver_id = :receiver_id)`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Amina has now sent Tarik twelve fifty twice: once in the seed data and once in our lab. How do you tell those two payments apart?” | Amina’s list. | Two €12.50 rows. |
| 0:20 | “Not by the amount. By the id. The seed’s lunch is id one, our lab lunch is id six.” | Network → Response, `"id":6` and `"id":1`. | The ids. |
| 0:45 | “Now Tarik’s list, next to it. Five rows as well, but a different five: his bus ticket is there, Amina’s groceries are not.” | Both windows. | Different rows. |
| 1:10 | “They don’t have copies. It’s the same table, read through a filter: rows where I’m the sender or the receiver. The server adds that filter for every normal user.” | `getFiltered()` and the SQL. | — |
| 1:40 | “Can Amina peek at someone else’s history by adding user_id to the URL? She gets her own list back, unchanged. For normal users the server overwrites user_id with her own id.” | `?user_id=3` request. | Same ids. |
| 2:05 | “Outgoing or incoming? On the dashboard the same row six is minus twelve fifty for Amina and plus twelve fifty for Tarik. The stored amount is always positive; the browser picks the sign by comparing sender_id with the viewer.” | Both dashboards; `showRecent()`. | −€12.50 / +€12.50. |
| 2:40 | “Now the filters. Amina chooses Status: Completed. Which row disappears?” | Pause. | — |
| 2:50 | “Row five, the pending bill. The filter became status-equals-completed in the query string, and an extra condition in SQL.” | Choose Completed; Network query. | 4 rows; `?status=completed`. |
| 3:15 | “Category Food: just the two twelve-fifties, ids six and one.” | Category Food. | 2 rows. |
| 3:30 | “And Tarik with Transport: only his bus ticket.” | Window B Transport. | Row 4. |
| 3:45 | “Two rules to remember: the account you’re logged in as decides which rows exist for you, and the filters only narrow that down. And one payment is one row, identified by its id.” | Lesson diagram. | — |
| 4:10 | “In the lab, find row six in both sessions, then predict what each filter removes before you click.” | Lesson page, Lab. | — |

## Answer key
| Who / filter | ids |
|---|---|
| Amina, none | 6, 5, 3, 2, 1 |
| Tarik, none | 6, 5, 4, 2, 1 |
| Amina, Completed | 6, 3, 2, 1 |
| Amina, Food | 6, 1 |
| Tarik, Transport | 4 |
| Amina, `?user_id=3` | 6, 5, 3, 2, 1 (ignored) |

Knowledge checks: 1 → **row 5** · 2 → **her own history** · 3 → **the browser compares sender_id**.

## Instructor notes
- The Transactions page shows amounts without a sign (From/To columns); only the dashboard’s recent list uses − and +.
- Admins see every row and may filter with `?user_id=` (lesson 12).
