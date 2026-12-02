# API Testing: one-page cheat sheet

## Definitions
- **Test** a call + the expected result + automatic pass/fail. A printed response is not a test.
- **PHPUnit** PHP's test framework; a `require-dev` package. `composer test` (unit), `composer test:api` (API).
- **Arrange – Act – Assert** prepare, call one thing, compare.
- **Stub** `createStub()` returns what you tell it. **Mock** `createMock()` also checks calls (`once()`, `never()`).
- **Unit test** one class with fake DAOs, no server. **API test** real HTTP through the whole stack.
- **pm.test / newman** the same idea in Postman and in a terminal.

## Key rules
| Assertion | Checks |
|---|---|
| `assertSame($a, $b)` | `===`: value **and** type |
| `assertCount(4, $list)` | number of items |
| `expectException(Conflict::class)` | the call must throw (declare before the Act) |
| `expectExceptionMessage('…')` | part of the message |
| `$mock->expects($this->never())->method('insert')` | nothing was saved |

- One rule per test; the name says the rule.
- API tests: reset the data first, clean up after, skip when the server is down.
- Unit tests do not see routes or middleware; API tests do. Use both.

## Common mistakes
1. Printing responses and calling it testing.
2. `assertEquals` where the type matters (`201` vs `'201'`).
3. API tests that depend on each other's leftovers.
4. Unit tests that open a real database connection.
5. Writing the expected value from the code instead of from the rule.

## 3 practice questions
1. Which suite notices a removed RoleMiddleware, and why not the other?
2. What does `expects($this->never())->method('insert')` prove?
3. Why are API tests skipped, not failed, when the server is down?

<details><summary>Answers</summary>

1. The API suite (200 instead of 403); unit tests call the service directly and never pass through middleware.
2. That the refused borrow saved nothing.
3. A missing server is a setup problem; failing would hide real bugs among false alarms.

</details>
