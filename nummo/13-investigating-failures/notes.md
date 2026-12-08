# How would a developer investigate a failed payment? (one-page cheat sheet)

## Definitions

## Key rules
- **Read the evidence in this order:** 1. Status code (Network panel) → 2. JSON `error` (Response tab) → 3. `info.log` (which user, how long) → 4. `error.log` (401/403/503/500 details) → 5. Code (the service or middleware that threw)

| Reproduced | Diagnosis |
|---|---|
| Tarik pays €500 | business rule in `TransactionService::moveMoney()`: 400, info.log only, nothing stored |
| Tarik reads #3 | permission in `assertCanAccess()`: 403, both logs |
| `rates down` + dashboard | outside service: 503, error.log names the URL |
| `db down` + login | database: 500, generic to the user, `PDOException` in error.log |

## Common mistakes
1. “If something fails, the reason will be in the error log.” Nummo’s `error.log` skips ordinary 400 and 409 answers. For those, the evidence is the JSON response in the Network panel and a status line in `info.log`.
2. Trusting the README over the code: This matches the README’s logging section. Lab detail: the logs live inside the app container (`/var/www/backend/logs`), and `lab.sh rates down/up` recreates that container, which empties both logs.

## 3 practice questions
1. Tarik’s €500 payment fails with “Insufficient balance”. Will `error.log` contain a line for it?
2. A user sees “Something went wrong. Please try again later.” Which layer is most likely?
3. The converter shows an error but balances and the chart load fine. What is the evidence pointing to?

<details><summary>Answers</summary>

1. **No: 400s only appear as a status in info.log** `ErrorHandler` only logs `ApiException`s with status 401 or 403. Observed: the 400 is in `info.log` only.
2. **Something unexpected on the server, such as the database** That is the generic 500 message for non-`ApiException` errors. The real cause (e.g. `PDOException`) is only in `error.log`.
3. **The exchange-rate service (503) is down** Only `/api/rates/convert` failed with 503, and `error.log` shows “Exchange rate API unreachable”. Database and auth calls succeeded.

</details>
