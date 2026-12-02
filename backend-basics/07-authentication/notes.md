# Middleware and Authentication: one-page cheat sheet

## Definitions
- **Authentication** who are you? Fails with **401**. **Authorization** what may you do? Fails with **403** (Week 8).
- **Hash** `password_hash()` (bcrypt): one-way, salted, slow (cost 12 on PHP 8.4). `password_verify()` checks an attempt.
- **JWT** `header.payload.signature`, base64url. Payload = claims (`member`, `iat`, `exp`). Signature = HMAC-SHA256 with `JWT_SECRET`.
- **Bearer token** `Authorization: Bearer <token>` on every request after login.
- **Middleware** code that runs before/after a route or a group (`before($params)`).
- **2FA / TOTP** a second factor: a 6-digit code from a shared secret + the time. **SSO / OpenID Connect** one identity provider logs you in to many apps.

## Key rules
| Situation | Status | Message |
|---|---|---|
| no `Authorization: Bearer …` | 401 | Missing authentication token |
| payload changed / garbage | 401 | Invalid authentication token |
| `exp` passed | 401 | Your session has expired. Please log in again |
| wrong email **or** password | 401 | Invalid email or password (same for both) |
| password < 8 or > 72 chars | 400 | password must be 8 to 72 characters |

- Register ignores `role`: everybody starts as a member.
- Protected by default: one `Flight::group('', …, [new AuthMiddleware()])`; only register and login outside it.
- Routes take the member from `Flight::get('member')`, never from the body.
- The secret: 32+ random characters, in the environment, never in Git. Tokens: short `exp`.
- Log logins and failures; never passwords or tokens.

## Common mistakes
1. Storing passwords as text, or with `md5`/`sha1` (fast = easy to guess).
2. Putting secrets in the JWT payload (anyone can read it).
3. A token without `exp`.
4. Copying the token check into every route instead of middleware.
5. Sending `Authentication:` or forgetting the word `Bearer`.

## 3 practice questions
1. Why can a member read their token but not change their role in it?
2. What do `iat` and `exp` say, and how far apart are they in Shelfie?
3. Why are four hashes of the same password all different?

<details><summary>Answers</summary>

1. The signature covers the payload and needs `JWT_SECRET`; a changed payload fails `JWT::decode` → 401 Invalid authentication token.
2. Issued at and expires at (Unix seconds); 3600 seconds apart (one hour).
3. Each bcrypt hash contains its own random salt; `password_verify` reads it back from the hash.

</details>
