# Video 03 · How does Normal know who you are?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md). This video shows tokens: **blur every one of them**.

## Starting state
- `./normal/lab/lab.sh reset`.

## Browser setup
- Window A: `http://localhost:8190` (Amina). Window B: `http://127.0.0.1:8190` (Tarik). Two addresses = two separate logins.
- DevTools in window A: Network (filter `api`) and Application → Local Storage.
- Swagger tab: `http://localhost:8190/docs/`.
- A JWT decoder you run **locally** (or the `base64 -d` one-liner from the lesson); never paste a token into a website.
- Editor: `AuthService.php` (`login`, `createToken`), `AuthMiddleware.php`, `BaseService.php` (`assertCanAccess`).

## Show on screen
- `Authorization: Bearer eyJ…` request header (blurred after `eyJ`).
- The decoded payload `{"user":{"id":2,…,"role":"user"}}` (payload only, never the signature).
- Status codes 401, 403, 404 side by side in Swagger.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Normal doesn’t keep a session on the server. So when Amina clicks around, how does it know it’s still her? The answer is a signed note called a JWT.” | Login page. | — |
| 0:20 | “First a wrong password.” | Log in with a wrong password. | “Wrong email or password”, `401`. |
| 0:35 | “Notice the message doesn’t say whether the email exists. It’s the same for a wrong password and an unknown email, so nobody can test which emails have accounts.” | `AuthService::login()` comment. | The single throw. |
| 0:55 | “Now the right password. The server checks it with password_verify, then creates a token: user id, name, email and role, valid for twenty-four hours, signed with a secret only the server knows.” | Log in; show `createToken()`. | Dashboard; the payload array in code. |
| 1:30 | “The browser stores it in local storage. I’m blurring it, because anyone who copies this token can act as Amina until it expires.” | Application → Local Storage (blurred). | `nummo_token`, `nummo_user`. |
| 1:50 | “Every request now carries it in the Authorization header.” | Network → `transactions` → Headers (blurred). | `Authorization: Bearer eyJ…`. |
| 2:05 | “The middle part is just base64. Decoded, it reads: user two, Amina, role user. Signed, not encrypted.” | Decoded payload. | The JSON payload. |
| 2:30 | “On the server, AuthMiddleware runs before every protected route. No header: four-oh-one. A fake or changed token: the signature doesn’t match, four-oh-one. Otherwise it stores the user for the rest of the request.” | `AuthMiddleware::before()`. | The regex and `Flight::set('user', …)`. |
| 3:00 | “That’s authentication: who you are. Authorization is the second question: may this person see this record? Let’s ask as Tarik.” | Window B: Tarik logged in, Transactions. | His four rows. |
| 3:25 | “In Swagger, first with no token at all.” | `GET /api/transactions` without Authorize. | `401 {"error":"You need to log in first"}`. |
| 3:40 | “Now with Tarik’s token, transaction one: Amina’s lunch, which Tarik received.” | Authorize (blurred) → `GET /api/transactions/1`. | `200`. |
| 3:55 | “Transaction three: Amina’s groceries at Bingo Market. Tarik is logged in, but it isn’t his.” | `GET /api/transactions/3`. | `403 {"error":"You do not have access to this transaction"}`. |
| 4:15 | “And nine-nine-nine, which doesn’t exist.” | `GET /api/transactions/999`. | `404 {"error":"Transaction not found"}`. |
| 4:30 | “Three answers, one caller. The token passed every time. What changed is the record. In the service, assertCanAccess lets admins through, and everyone else only if they’re the sender or the receiver.” | `BaseService::assertCanAccess()` and `TransactionService::getByIdFor()`. | The two lines. |
| 5:10 | “What if someone edits the token to say role admin? The signature no longer matches, and the server answers four-oh-one: invalid token.” | Swagger with a manually edited token. | `401 {"error":"Invalid token, please log in again"}`. |
| 5:30 | “Logged in doesn’t mean allowed. Authentication is the token; authorization is checked record by record. Try all five requests in the lab, and predict the codes first.” | Lesson page, Lab. | — |

## Answer key
| Request | Expected |
|---|---|
| No token | `401 {"error":"You need to log in first"}` |
| Tarik, list | `200`, ids 5, 4, 2, 1 |
| Tarik, `/transactions/1` | `200` |
| Tarik, `/transactions/3` | `403 {"error":"You do not have access to this transaction"}` |
| Tarik, `/transactions/999` | `404 {"error":"Transaction not found"}` |
| Edited token | `401 {"error":"Invalid token, please log in again"}` |

Knowledge checks: 1 → **403** · 2 → **so nobody can find out which emails exist** · 3 → **401, the signature no longer matches**.

## Instructor notes
- The 404 comes before the access check (`getById()` runs first), so a missing id never leaks whether you would have had access.
- Every 401 and 403 is also written to `error.log` (lesson 13).
- After recording, log out of Swagger (**Authorize → Logout**) and close the tab.
