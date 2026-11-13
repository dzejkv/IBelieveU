# Routes, JSON and Status Codes: one-page cheat sheet

## Definitions
- **Presentation layer** the routes: read the request, call one service method, answer JSON with a status.
- **Micro-framework** routing, request and response, little else (FlightPHP). **Full-stack** brings ORM, auth, templates (Laravel, Symfony).
- **Composer** PHP's package manager: `composer.json` + `composer.lock` in Git, `vendor/` not.
- **Front controller** `index.php`: every URL that is not a file enters here (`.htaccess` or `server.php`). `Flight::start()` last.

## Key rules
| Input | Example | Read with |
|---|---|---|
| path | `/books/2` | `@id:[0-9]+` → `function ($id)` |
| query | `/books?available=1` | `Flight::request()->query['available']` |
| JSON body | `POST /loans` | `Flight::request()->data->getData()` + header `Content-Type: application/json` |

| Status | When |
|---|---|
| 200 | read, update, delete worked |
| 201 | POST created something (return it) |
| 400 | invalid input |
| 404 | no such thing, or no such route |
| 405 | path exists, method does not |
| 409 | valid, but the state forbids it |
| 500 | anything unexpected: general message, details in the log |

- REST: plural nouns, the method is the verb, filters in the query, an action as a sub-path (`/loans/4/return`).
- One `Flight::map('error')`, plus `notFound` and `methodNotFound`, so every answer is JSON.

## Common mistakes
1. Verbs in URLs (`/getBook?id=2`).
2. Answering 200 for errors.
3. `echo` instead of `Flight::json()` (no JSON header, no status).
4. Forgetting `Content-Type: application/json` on a POST.
5. Committing `vendor/`, or defining routes after `Flight::start()`.

## 3 practice questions
1. Which request returns a book, and which status means it is not there?
2. Why does `GET /books/abc` get 404 without the service ever running?
3. What does the visitor see when MySQL is down, and where are the details?

<details><summary>Answers</summary>

1. `GET /books/2`; 404 (`Book 99 not found`).
2. `@id:[0-9]+` only matches digits, so no route matches and `notFound` answers.
3. 500 `{"error":"Something went wrong on the server"}`; the `PDOException` is in the server log.

</details>
