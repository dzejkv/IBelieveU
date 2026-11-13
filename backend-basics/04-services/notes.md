# Business Logic and Services: one-page cheat sheet

## Definitions
- **Service** a class per area (members, books, loans) that validates, applies rules, calculates and calls DAOs. No SQL, no HTTP.
- **Validation** one value on its own. **Business rule** needs the data (exists? free? under the limit?).
- **Exception with a status** `BadInput` 400, `NotFound` 404, `Conflict` 409. The service throws; the route answers.
- **Dependency injection** DAOs arrive through the constructor, so tests can pass fakes.

## Key rules
| Situation | Shelfie example | Status |
|---|---|---|
| input is malformed | `member_id` is `"abc"` | 400 |
| the thing does not exist | member 99 | 404 |
| valid, but the state forbids it | Dune is out; Lejla has 2 books | 409 |
| everything fine | the saved loan | 200 / 201 (Week 5) |

- Order: validate → does it exist → rules → one transaction for the writes.
- Server-set values (`due_on`, `joined_on`, `on_loan`) are never read from the request.
- Compare emails lowercase and trimmed.
- One rule, one place: `MAX_ACTIVE_LOANS = 2` is a constant in `LoanService`.
- A fake-DAO test must check the exact rule (its message) and must not reach the real database.

## Common mistakes
1. Checks only in the page.
2. Returning `false` or an error array instead of throwing.
3. Trusting a due date, price or role sent by the client.
4. Passing the whole request array to the DAO.
5. A test that passes on any exception, so it passes for the wrong reason.

## 3 practice questions
1. Is "a book with loan history cannot be deleted" validation or a business rule?
2. Sara returns Coraline 10 days late (2 days of grace, €0.25 a day). What fee does the service return?
3. Why can `fake-dao-test.php` check the 2-loan rule with MySQL stopped?

<details><summary>Answers</summary>

1. A business rule: it needs to count the book's loans in the database.
2. 2 (8 chargeable days × €0.25), returned as `late_fee: 2`.
3. `LoanService` receives its DAOs in the constructor, and the fakes override every method the rule calls, so no query runs.

</details>
