# The Data Access Layer with PDO: one-page cheat sheet

## Definitions
- **DAO** one class per table with all its SQL. Shelfie: `MemberDao`, `BookDao`, `LoanDao` extend `BaseDao`.
- **PDO** PHP's database extension. **DSN** `mysql:host=…;dbname=…;charset=utf8mb4`.
- **SQL injection** input glued into SQL text changes the query. **Prepared statement** SQL with placeholders, values sent separately.
- **Transaction** several changes saved together (`commit`) or undone together (`rollBack`).

## Key rules
| Method | Returns | Use for |
|---|---|---|
| `fetch()` | one row, or **false** | find by id or email |
| `fetchAll()` | all rows, or `[]` | lists |
| `rowCount()` | rows changed (0 if nothing really changed) | UPDATE, DELETE |
| `lastInsertId()` | the new id as a **string** | after INSERT, cast with `(int)` |

- Set `ERRMODE_EXCEPTION` and `FETCH_ASSOC` on every connection; share one connection (`static`).
- Placeholders only for **values**: not table names, not column names.
- Keep passwords out of the code: environment variables, and a database account with only SELECT/INSERT/UPDATE/DELETE.
- "Take it only if free" is one statement: `UPDATE … WHERE on_loan = 0`; 0 rows changed = someone was first.

## Common mistakes
1. `"… WHERE email = '$email'"`: injection.
2. Expecting `null` from `fetch()` (it is `false`).
3. Passing request keys straight into a generic insert.
4. Read the seat, check it in PHP, then update: two requests can pass the check at once.
5. Connecting as root from the app.

## 3 practice questions
1. Why does `' OR '1'='1` return every row in a glued query but nothing in a prepared one?
2. The same UPDATE runs twice. What does `rowCount()` report the second time?
3. A loan insert fails after the book was marked on loan, inside `transaction()`. What is `on_loan` afterwards?

<details><summary>Answers</summary>

1. Glued, the quote ends the string and `OR '1'='1'` becomes part of the condition. Prepared, the whole text is one value, and no email equals it.
2. 0: MySQL counts only rows whose values really changed.
3. 0: the exception rolled back the first change too.

</details>
