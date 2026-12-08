# How does an account get a balance? (one-page cheat sheet)

## Definitions
- **Password hash** A one-way scramble of the password (bcrypt). The server stores `$2y$10$…`, never the password itself, and checks a login by hashing again and comparing.

## Key rules
- **Registration:** Register form (browser checks: name 2–100, email, password 6–72) → `POST /api/auth/register` (public, no token) → AuthService (drops `role` and `balance`) → UserService (checks again, bcrypt, email free?) → INSERT users (role user · balance 0.00) → 201 + token (logged in at once)

| Check | Expected |
|---|---|
| Lejla’s role and balance | `user`, `0.00` |
| Email stored as | `lejla@nummo.test` (lowercased) |
| Sending €1 | `400 {"error":"Insufficient balance"}` |
| Amina afterwards | still €250.00, no new row |

## Common mistakes
1. “A €0.00 account must be broken or still being set up.” It is complete. Nummo has no way for money to come in from outside: balances only move between accounts. A fresh account is empty until someone pays it (or an admin edits it, which a real bank would never allow).
2. Trusting the README over the code: The seed hashes use bcrypt cost 12 (`$2y$12$`), while accounts created by the app use PHP’s default cost 10 (`$2y$10$`). Both log in fine; the cost is stored inside the hash.

## 3 practice questions
1. A new account sends `"balance": 1000` in the registration request. What balance does it get?
2. Where did Amina’s €250.00 come from?
3. Why does the server check the password length again if the browser already did?

<details><summary>Answers</summary>

1. **0.00** `AuthService::register()` removes `role` and `balance` before creating the user, so the default 0 is used. The request still succeeds.
2. **The seed SQL file wrote it directly** `INSERT INTO users … balance 250.00` in `sql/nummo_db.sql`. Her seeded payments do not add up to it; the balance was simply typed in.
3. **Anyone can skip the browser and call the API directly** Swagger, curl or DevTools can send any body. Browser checks are for comfort; the API’s checks are the real rules.

</details>
