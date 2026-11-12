# Video 02 · How does an account get a balance?

**Length:** about 5 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset`. Lejla does not exist yet.

## Browser setup
- Private window on `http://localhost:8190` (so no earlier login is remembered), 125 % zoom.
- DevTools → Network, filter `api`.
- A terminal for `./normal/lab/lab.sh sql …` (large font, no passwords visible).
- Swagger tab: `http://localhost:8190/docs/`.
- Editor: `backend/services/AuthService.php` (`register`) and `backend/services/UserService.php` (`create`).

## Show on screen
- Request payload of `POST /api/auth/register` with the password field **blurred**.
- Response: `"role":"user"`, `"balance":"0.00"`; the token **blurred**.
- `unset($data['role'], $data['balance']);` in `AuthService.php`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “If you sign up for Normal today, how much money do you have? And who decided that? Let’s register and find out.” | Register page. | Full name, Email, Display currency, Password. |
| 0:20 | “First, a password that’s too short: one two three.” | Type `123`, click **Register**. | The field turns red before anything is sent. |
| 0:35 | “That check ran in the browser, from the minlength attribute in the HTML. Nothing went to the server. Now the real one: Lejla Lab, with a capital L in the email.” | Fill `Lejla Lab`, `Lejla@Normal.test`, `Lab123!`, **Register**. | Lejla’s dashboard, €0.00. |
| 1:00 | “Zero euros. Let’s see exactly what was sent and what came back.” | Network → `auth/register` → Payload, then Response (token blurred). | Payload; response with `"role":"user"`, `"balance":"0.00"`, email in lowercase. |
| 1:30 | “The server lowered the email to lowercase, gave Lejla the role user and a balance of zero. Now watch what happens if someone sends role admin and a balance of a thousand directly to the API.” | Swagger → `POST /api/auth/register` with `"role":"admin","balance":1000` and a new email. | `201`, still role user, balance 0.00. |
| 2:10 | “Still a normal user with zero euros. Why? Here, in AuthService: before creating the user, register removes role and balance from the request. Whatever you send, they’re thrown away.” | Highlight the `unset` line. | The line. |
| 2:40 | “Then UserService checks everything again: name length, a valid email, password six to seventy-two characters, and it hashes the password with bcrypt. The browser checks are for comfort. These are the real rules.” | Show `create()` in `UserService.php`. | Validator calls and `password_hash`. |
| 3:10 | “Let’s compare Lejla with Amina in the database.” | Terminal: `./normal/lab/lab.sh sql "SELECT id,email,role,balance,LEFT(password,7) AS hash FROM users"`. | Four rows; Lejla 0.00 `$2y$10$`, Amina 250.00 `$2y$12$`. |
| 3:40 | “Amina has two hundred fifty because the seed file simply typed it in. There’s no deposit, no bank, no top-up button. In Normal, money only moves between accounts, or an admin edits it by hand.” | Show the `INSERT INTO users` line of `sql/nummo_db.sql`. | `250.00` and `120.00` in the seed. |
| 4:10 | “So what happens if Lejla tries to send one euro? On screen she can’t even pick anyone: she has no contacts. Through the API, the server answers four hundred, insufficient balance. Nothing is stored.” | **New payment** (“Add a contact first”), then Swagger `POST /api/transactions {"receiver_id":2,"amount":1}` with Lejla’s token (blurred). | `400 {"error":"Insufficient balance"}`. |
| 4:40 | “A new account is complete, just empty. Try it yourself in the lab, and predict the answer before you click.” | Lesson page, Lab. | The lab steps. |

## Answer key
| Check | Expected |
|---|---|
| Lejla’s row | `user`, `0.00`, `lejla@normal.test`, hash starts `$2y$10$` |
| Amina’s row | `user`, `250.00`, hash starts `$2y$12$` |
| Lejla sends €1 | `400 {"error":"Insufficient balance"}`; Amina still €250.00; still 5 transactions |
| Duplicate email | `409 {"error":"Email is already in use"}` |

Knowledge checks: 1 → **0.00** · 2 → **the seed SQL file** · 3 → **anyone can call the API directly**.

## Instructor notes
- The seed hashes use bcrypt cost 12; the app creates cost-10 hashes. Both work.
- Sending the name `X` through Swagger answers `name must be between 2 and 100 characters`. Validation runs name → email → password, so a bad name is reported first.
- Reset after recording (the extra Swagger account would otherwise exist in the next video).
