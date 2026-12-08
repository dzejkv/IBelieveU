# What can an administrator do? (one-page cheat sheet)

## Definitions

## Key rules
- **Two walls, only one of them is security:** Menu (`data-show="admin"` hides **Admin**) → Router guard (`access: 'admin'` → back to Dashboard) → AuthMiddleware (valid token? else 401) → RoleMiddleware('admin') (role in the token ≠ admin → **403**) → Admin route

| Call | Tarik | Admin |
|---|---|---|
| `GET /api/users` | 403 | 200 (3 users) |
| `POST /api/categories` (first) | 403 | 201 (id 7) |
| `POST /api/categories` (again) | 403 | 409 “A category with this name already exists” |
| `DELETE /api/categories/7` | 403 | 200 “Category deleted” |
| `DELETE /api/users/1` (self) | 403 | 409 “You cannot delete your own account” |

## Common mistakes
1. “Hiding the Admin menu is what keeps normal users out of admin features.” The hidden menu and the router redirect are just for comfort; Swagger or curl skips both. The protection is `RoleMiddleware` on the server, which answered 403 to every admin call Tarik made.
2. Trusting the README over the code: Observed beyond the docs: 1. A role change takes effect only after that user logs in again, because the role is read from the JWT, not the database. 2. Deleting a user removes their transactions, contacts and requests through `ON DELETE CASCADE`. The other party’s balance is not corrected, so history and balances stop matching. A real ledger never deletes records; it adds a correcting entry instead.

## 3 practice questions
1. Tarik sends `POST /api/categories` with his valid token. What comes back?
2. An admin promotes Tarik to admin. Tarik keeps using the app without logging out. Can he open `/api/users` now?
3. Why does this lesson only write to a disposable category, never to Amina or Tarik?

<details><summary>Answers</summary>

1. **403 “You do not have permission to do this”** The token is valid (no 401), but `adminOnly()` includes `RoleMiddleware('admin')`, which rejects role `user` with 403.
2. **No: his token still says role user until he logs in again** The role is copied into the JWT at login, and `RoleMiddleware` reads it from the token. Observed: 403 with the old token, 200 after a new login.
3. **Deleting a user cascades and removes every payment they were part of** The foreign keys use `ON DELETE CASCADE`. Deleting Tarik in the lab removed four of the five seed payments, including Amina’s side, with no balance correction.

</details>
