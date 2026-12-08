# How does Nummo know who you are? (one-page cheat sheet)

## Definitions
- **Authentication** Proving who you are. In Nummo: email + password once, then the JWT on every request (`AuthMiddleware`). Failure = `401`.
- **Authorization** Deciding what you may do. In Nummo: the admin role check (`RoleMiddleware`) and ownership checks in the services (`assertCanAccess()`). Failure = `403`.
- **JWT** JSON Web Token: three base64 parts (header.payload.signature). Nummo signs it with HS256 and a server secret, so any change to the payload breaks the signature.

## Key rules
- **Two gates on every protected request:** `Authorization: Bearer …` (added by `api.js`) → Gate 1: AuthMiddleware (missing / fake / expired → **401**) → `Flight::get('user')` ({ id, name, email, role }) → Gate 2: service (not yours → **403**, missing → **404**) → 200 + data

| Request | Expected |
|---|---|
| Signed out | `401 {"error":"You need to log in first"}` |
| Signed in, list | `200`, four transactions: ids 5, 4, 2, 1 |
| #1 | `200` |
| #3 | `403 {"error":"You do not have access to this transaction"}` |
| #999 | `404 {"error":"Transaction not found"}` |

## Common mistakes
1. “Logged in means allowed.” A valid token only proves **who** you are (401 vs. not 401). Each record is then checked separately: Tarik is logged in, yet `/api/transactions/3` gives him 403. Hiding a row in the list is not the protection; the check in the service is.
2. Trusting the README over the code: The 403 for another user’s transaction is also written to `error.log` (with user and role); see lesson 13. The token in `localStorage` is readable by any script on the page, which is a known trade-off of storing JWTs there.

## 3 practice questions
1. Tarik is logged in and requests Amina’s Bingo Market payment, `GET /api/transactions/3`. What comes back?
2. Login answers the same message for a wrong password and for an unknown email. Why?
3. Someone changes `"role":"user"` to `"role":"admin"` inside Amina’s token. What happens on the next request?

<details><summary>Answers</summary>

1. **403, he is logged in but it is not his** The token is fine (authentication passes), but `assertCanAccess()` finds he is neither sender nor receiver (authorization fails) → 403.
2. **So nobody can find out which emails have accounts** The comment in `AuthService::login()` says so: one message for both cases stops account guessing.
3. **401: the signature no longer matches** The payload is signed with the server secret. Changing one character breaks the signature, so `JWT::decode()` throws and the middleware answers “Invalid token, please log in again”.

</details>
