# Video 13 · How would a developer investigate a failed payment?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset`; rates service up; database up.

## Browser setup
- Window B: Tarik on Transactions, DevTools → Network (filter `api`).
- Terminal in the IBelieveU folder (large font) for `./normal/lab/lab.sh logs`, `rates down/up`, `db down/up`.
- Editor: `ErrorHandler.php`, `ApiException.php`, `RequestLogger.php`, `ExchangeRateService.php`.

## Show on screen
- Each failure’s status and `{"error": …}` in the Network panel.
- The matching log lines (redact nothing secret: logs contain user ids, not tokens).
- The “Which layer?” table from the lesson.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “A user says: my payment didn’t work. Where do you look first? Not the code. The Network panel.” | Tarik’s Transactions. | — |
| 0:20 | “Tarik pays Amina five hundred euros. He has one twenty.” | New payment → €500 → Send. | “Insufficient balance”. |
| 0:35 | “Status four hundred, and the error field says why. A four hundred in Normal means a rule said no: validation or a business rule. The service threw it.” | Network row + Response; `moveMoney()`. | `400`. |
| 1:00 | “Now the logs.” | `./normal/lab/lab.sh logs`. | info.log line `POST /api/transactions 400 user=3`. |
| 1:15 | “info-dot-log has one line for every request: method, URL, status, user, time. error-dot-log has nothing about it. Ordinary four hundreds aren’t logged as errors.” | Point at both sections. | error.log empty for it. |
| 1:40 | “Next: Tarik asks for transaction three, Amina’s groceries.” | Swagger `GET /api/transactions/3`. | `403`. |
| 1:55 | “Four-oh-three, permission. This one does reach error-dot-log, with the user and role. The ErrorHandler logs every four-oh-one and four-oh-three.” | Logs; `ErrorHandler::handle()`. | `ERROR … 403 user=3 role=user …`. |
| 2:25 | “Now an outside failure: I’ll take the exchange-rate service down.” | `./normal/lab/lab.sh rates down`; reload dashboard. | Converter: “Exchange rates are not available right now…”. |
| 2:45 | “Five-oh-three, only for the rates request. The balance and the chart loaded fine, so it’s not the database and not the login. error-dot-log names the exact URL that failed.” | Network; logs. | `503`; “Exchange rate API unreachable: GET http://127.0.0.1:9/…”. |
| 3:15 | “Back up. Now the worst case: the database stops.” | `rates up`; `./normal/lab/lab.sh db down`; try to log in. | “Something went wrong. Please try again later.” |
| 3:35 | “Five hundred, with a deliberately vague message. The user never sees SQL, file paths or stack traces. The real reason is only in error-dot-log: a PDOException, can’t connect to the database host, Database dot php line fifteen.” | Logs; `ErrorHandler` generic branch. | `PDOException: SQLSTATE[HY000] [2002] …`. |
| 4:10 | “Bring it back.” | `./normal/lab/lab.sh db up`. | — |
| 4:20 | “So read it like this. Four hundred: a rule, look at the message. Four-oh-one: the token. Four-oh-three: permission. Four-oh-nine: wrong state. Five hundred: something unexpected, check error-dot-log. Five-oh-three: the outside service.” | Lesson table. | — |
| 4:50 | “In the lab, reproduce one failure and write one sentence: it failed in this layer, because of this, as shown by this response and this log line.” | Lesson page, Lab. | — |

## Answer key
| Reproduced | Status | Layer | Evidence |
|---|---|---|---|
| Tarik pays €500 | 400 | business rule (`moveMoney()`) | response message; info.log only |
| Tarik reads #3 | 403 | permission (`assertCanAccess()`) | response; info.log + error.log |
| `rates down` + dashboard | 503 | outside service (`ExchangeRateService`) | error.log “Exchange rate API unreachable” |
| `db down` + login | 500 | database (PDO) | generic response; error.log `PDOException` |
| No token | 401 | authentication (`AuthMiddleware`) | response; both logs |

Knowledge checks: 1 → **No, info.log only** · 2 → **something unexpected, such as the database** · 3 → **the exchange-rate service**.

## Instructor notes
- `rates down/up` recreates the app container, which empties both logs; record the log views right after each failure.
- `db down/up` keeps data (the container is only stopped).
