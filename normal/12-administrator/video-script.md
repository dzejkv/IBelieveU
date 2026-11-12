# Video 12 · What can an administrator do?

**Length:** about 6 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset`. Only disposable records are written in this video: the category “Lab Disposable”.

## Browser setup
- Window B: Tarik (`http://127.0.0.1:8190`). Private window: admin (`http://localhost:8190`, `admin@nummo.com`).
- Swagger with two tokens prepared off-camera (Tarik and admin), both blurred.
- Editor: `Guards.php`, `RoleMiddleware.php`, `router.js` (routes with `access: 'admin'`), `index.html` (`data-show="admin"`).

## Show on screen
- The Admin dropdown (admin) vs. no dropdown (Tarik).
- `adminOnly()` = `[new AuthMiddleware(), new RoleMiddleware('admin')]`.
- Swagger answers 403 / 200 / 201 / 409 for the same operations.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “If Tarik types hash-users into the address bar, can he manage users? Let’s try.” | Window B, type `#users`. | “This page is only for administrators”; back to the dashboard. |
| 0:20 | “He’s bounced. That’s the router in the browser: the users page is marked admin-only. But that wall is made of JavaScript. Anyone can call the API without it.” | `router.js` route table. | `access: 'admin'`. |
| 0:45 | “So let’s call the API as Tarik: GET api-users.” | Swagger, Tarik’s token. | `403 {"error":"You do not have permission to do this"}`. |
| 1:05 | “Four-oh-three. That’s the real wall: RoleMiddleware on the server, attached to every admin route through adminOnly.” | `Guards.php`, `RoleMiddleware.php`. | — |
| 1:30 | “Now the admin. The menu has an Admin dropdown that Tarik never sees.” | Admin window. | **Admin** → Users, Categories. |
| 1:45 | “Users: everyone, with role, balance and currency. Edit on every row, delete on every row except the admin’s own.” | Users page. | Three users. |
| 2:05 | “Transactions: every payment in the system. Admins pass every ownership check.” | Transactions. | 5 seed rows. |
| 2:20 | “A write demo, on a disposable record only. Categories: add Lab Disposable.” | Categories → add. | id 7 appears. |
| 2:40 | “The same request as Tarik? Four-oh-three. As admin, a second time? Four-oh-nine, a category with this name already exists.” | Swagger: Tarik, then admin twice. | 403, 201, 409. |
| 3:05 | “And delete it again.” | Delete category 7. | “Category deleted”. |
| 3:20 | “Admins can also set any balance and change roles. One surprise: if the admin promotes Tarik, Tarik’s current token still says role user. It only changes when he logs in again, because the role is read from the token, not the database.” | Lesson excerpt (observed: 403 with old token, 200 after login). | — |
| 3:55 | “And a warning: deleting a user deletes every payment they took part in. The foreign keys cascade. Deleting Tarik would wipe Amina’s side of their payments too, without fixing her balance. That’s why we practise on disposable records.” | Schema `ON DELETE CASCADE` lines. | — |
| 4:30 | “Even admins have limits: the admin can’t delete their own account. Four-oh-nine.” | Swagger `DELETE /api/users/1`. | `409 {"error":"You cannot delete your own account"}`. |
| 4:50 | “Menus and redirects are for comfort; the server is where permissions are enforced. In the lab, predict every cell of the role table, then check it in Swagger.” | Lesson page, Lab. | — |

## Answer key
| Call | Tarik | Admin |
|---|---|---|
| `GET /api/users` | 403 | 200 (3 users) |
| `POST /api/categories` “Lab Disposable” | 403 | 201 (id 7) |
| same again | 403 | 409 |
| `DELETE /api/categories/7` | 403 | 200 |
| `DELETE /api/users/1` | 403 | 409 |

Knowledge checks: 1 → **403** · 2 → **No, until he logs in again** · 3 → **deleting cascades**.

## Instructor notes
- Do not delete Amina or Tarik on camera. If it happens, run `./normal/lab/lab.sh reset`.
- Deleting a category that payments use sets their `category_id` to NULL (`ON DELETE SET NULL`); they show “Uncategorized” in charts.
