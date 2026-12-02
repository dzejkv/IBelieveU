# Authorization and Logging: one-page cheat sheet

## Definitions
- **Authorization** may *this* member do *this* to *this* object? Fails with **403 Forbidden**.
- **Permission matrix** resources × roles. **Deny by default**, **least privilege**.
- **RBAC** roles → permissions (Shelfie: `member`, `librarian`). Also: permission-based, ABAC, ReBAC.
- **RoleMiddleware** `new RoleMiddleware([Roles::LIBRARIAN])`, one line per route or per group.
- **Ownership check** in the service, with the row: `requireOwner($ownerId, $actor, $message)`.
- **IDOR / BOLA** reaching another member's row by changing the id (OWASP API1:2023). **BFLA** calling an admin endpoint (API5). **BOPLA / mass assignment** setting fields you should not (API3).

## Key rules
| Question | Who answers | Status |
|---|---|---|
| Who are you? | AuthMiddleware | 401 |
| May your role call this? | RoleMiddleware | 403 |
| Is this row yours? | the service | 403 |
| Do the business rules allow it? | the service | 400 / 404 / 409 |

- Group middleware runs before route middleware: **401 before 403**.
- Identity comes from the token (`Flight::get('member')`), never from the body: overwrite `member_id` for members.
- Same URL, different data: `GET /loans` = all for a librarian, own for a member, filtered in SQL.
- A role change counts after the next login (the old token keeps the old role until `exp`).
- Log every 401/403 with member, role and route; never tokens or passwords.

## Common mistakes
1. Only hiding buttons in the frontend.
2. Checking ownership in middleware (it has no row) or not at all.
3. Trusting `member_id` / `role` from the request body.
4. Copying `if ($role !== 'librarian')` into every route.
5. Answering 404 for one member's id and 403 for another's (it leaks which ids exist).

## 3 practice questions
1. Lejla returns Sara's loan with a valid token. Which layer stops her, with which status?
2. Why does a member get 401, not 403, for `DELETE /books/6` without a token?
3. Omar is promoted in the database. Why can his old token still not delete books?

<details><summary>Answers</summary>

1. `LoanService::giveBack` via `requireOwner`: 403 "You can only return your own loans".
2. AuthMiddleware runs first (group), so the request never reaches RoleMiddleware.
3. The role is inside the signed token; it changes only when he logs in again.

</details>
