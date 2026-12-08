// Week 9 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 09).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-09'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-09', course: 'backend-basics', notes: 'notes.md',
  objective: 'Replace "send it and look" with tests that decide by themselves: PHPUnit unit tests for the rules with fake DAOs, API tests over real HTTP for the whole stack, and know which kind catches which bug.',
  question: 'Someone deletes `->addMiddleware(onlyFor([Roles::LIBRARIAN]))` from the `DELETE /books` route. All 13 unit tests stay green. Why, and which test turns red?',
  explanation: `Weeks 5–8 checked the API by sending a request and reading the answer. That is a **demo**, not a test: a human decides, and a broken endpoint prints just as happily as a working one. A **test** is a call plus the expected result plus an automatic pass or fail.

**PHPUnit** is PHP's test framework. It is a “development” dependency (\`composer require --dev phpunit/phpunit\`, so \`composer install --no-dev\` leaves it off a production server). \`phpunit.xml\` defines two suites, and Composer scripts run them: \`composer test\` (unit) and \`composer test:api\` (API).

Every test has three parts, **Arrange – Act – Assert**: prepare inputs and fakes, call exactly one thing, let the computer compare (\`assertSame\` also compares the type: \`assertSame(201, '201')\` fails). The test name is the rule in words: \`test_a_member_cannot_return_someone_elses_loan\`.

**Unit tests** call one class directly. Because Week 4 passes the DAOs in through the constructor, a test can hand \`LoanService\` **fakes**: \`createStub(MemberDao::class)\` answers whatever you tell it (\`willReturn(...)\`), and \`createMock(LoanDao::class)\` can also check how it was used (\`expects($this->never())->method('insert')\`: nothing may be saved). No SQL runs, so 13 tests take milliseconds and work without the lab. **API tests** send real HTTP requests to the running lab, through routes, middleware, services and MySQL. They are slower, need the server (they are “skipped”, not failed, when it is down) and change data, so they clean up and run on a freshly reset database.

The answer to the question: unit tests call the service directly and never see routes or middleware, so they cannot notice a missing \`RoleMiddleware\`. The API test \`test_a_member_cannot_delete_a_book\` sends the real request and fails with “200 is identical to 403”. The opposite happens when someone changes \`MAX_ACTIVE_LOANS\` to 3: only the unit test of that rule turns red, because no API test tries a third loan. Neither suite catches everything; together they cover each other.

The same idea in Postman: a request's **Tests** tab holds checks such as \`pm.test("Status is 403", () => pm.response.to.have.status(403));\`, the Collection Runner runs them all, and **newman** runs the collection from a terminal or a CI job.`,
  terms: [
    { term: 'Test', def: 'A call + the expected result + an automatic pass/fail. Printing a response is not one.' },
    { term: 'Arrange – Act – Assert', def: 'Prepare (inputs, fakes), call one thing, compare. In PHPUnit an expected exception is declared before the Act.' },
    { term: 'Stub / mock', def: '`createStub()`: a fake that returns what you tell it. `createMock()`: a fake that also checks calls (`expects($this->once())`, `never()`).' },
    { term: 'Data provider', def: '`#[DataProvider(\'cases\')]`: the same test with many inputs, e.g. five late-fee cases from 0 to 40 days.' },
    { term: 'Unit vs API test', def: 'Unit: one class, fakes, no server, milliseconds. API: real HTTP through the whole stack, needs the lab, cleans up.' },
    { term: 'require-dev', def: 'Packages only developers need (PHPUnit). `composer install` adds them; `composer install --no-dev` does not.' },
  ],
  diagrams: [{
    title: 'What each suite sees',
    steps: [
      { label: 'API test', sub: 'cURL request', kind: 'ext' },
      { label: 'Routes', sub: 'Week 5' },
      { label: 'Middleware', sub: 'Weeks 7–8' },
      { label: 'Service', sub: 'rules', kind: 'ok' },
      { label: 'DAO + MySQL', sub: 'Week 3' },
      { label: 'Unit test', sub: 'service + fake DAOs only', kind: 'ext' },
    ],
    note: 'Unit tests start at the service and replace everything below it with fakes. API tests start at the top and go all the way down.',
  }],
  walkthroughIntro: 'Set the lab to the finished app and reset it: `./backend-basics/lab/lab.sh week 9`, then `./backend-basics/lab/lab.sh reset`. The tests run inside the app container: `docker exec -w /app/backend backend-lab-app composer test`.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: '`docker exec -w /app/backend backend-lab-app composer test`', expected: '`OK (13 tests, 21 assertions)` in a few milliseconds: Validator, the five late-fee cases and five LoanService rules, none of them touching MySQL.' },
    { actor: 'You', screen: 'terminal', action: '`docker stop backend-lab-db`, run `composer test` again, then `docker start backend-lab-db`.', expected: 'Still `OK (13 tests, 21 assertions)`: unit tests do not need the database.' },
    { actor: 'You', screen: 'terminal', action: 'Reset, then `docker exec -w /app/backend backend-lab-app composer test:api`.', expected: '`OK (7 tests, 15 assertions)`: 401 without a token, the same 401 for a wrong password and an unknown email, 403 for a member deleting a book or reading Sara\'s loans, the librarian\'s 4 loans, Omar\'s borrow-and-return round trip and a 404.' },
    { actor: 'You', screen: 'terminal', action: 'Run only one test: `… vendor/bin/phpunit --filter test_a_member_cannot_return_someone_elses_loan`.', expected: '`OK (1 test, 2 assertions)`: the expected `Forbidden` and the mock\'s `never()` on `update`.' },
    { actor: 'You', screen: 'editor + terminal', action: 'Plant a bug: in `LoanService.php` set `MAX_ACTIVE_LOANS = 3`. Run both suites, then undo the change.', expected: 'Unit: 1 failure, `LoanServiceTest::test_a_member_with_two_active_loans_cannot_borrow_a_third`. API: still `OK (7 tests, 15 assertions)`: no API test tries a third loan.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/tests/unit/LoanServiceTest.php (a rule tested with a mock)', text: `public function test_a_member_with_two_active_loans_cannot_borrow_a_third(): void
{
    $loans = $this->createMock(LoanDao::class);
    $loans->method('countActiveByMember')->willReturn(2);    // Arrange: the fake says "2 already"
    $loans->expects($this->never())->method('insert');        // and nothing may be saved

    $this->expectException(Conflict::class);                  // Assert (declared before the Act)
    $this->expectExceptionMessage('already has 2 books');
    $this->service($loans)->borrow(['member_id' => 1, 'book_id' => 4]);   // Act
}` },
      { label: 'PHP · backend/tests/api/LoansApiTest.php (the whole stack, cleaning up)', text: `$loan = $this->request('POST', '/loans', ['book_id' => 2], $omar);
$this->assertSame(201, $loan['status']);
$this->assertSame(2, $loan['body']['member_id']);              // from the token: Omar's id

$again = $this->request('POST', '/loans', ['book_id' => 2], $omar);
$this->assertSame([409, 'The Hobbit is already on loan'], [$again['status'], $again['body']['error']]);

$back = $this->request('PUT', "/loans/{$loan['body']['id']}/return", null, $omar);   // clean up
$this->assertSame(0, $back['body']['late_fee']);` },
      { label: 'XML · backend/phpunit.xml', text: `<phpunit bootstrap="tests/bootstrap.php" colors="true">
  <testsuites>
    <testsuite name="unit"><directory>tests/unit</directory></testsuite>
    <testsuite name="api"><directory>tests/api</directory></testsuite>
  </testsuites>
</phpunit>` },
    ],
    tables: [
      { caption: 'The two suites', head: ['', 'Unit (`composer test`)', 'API (`composer test:api`)'], rows: [['Calls', 'a service method directly', 'real HTTP requests'], ['Database', 'none: fake DAOs', 'the lab\'s MySQL, reset first'], ['Speed', 'milliseconds', 'about a second'], ['Sees routes and middleware', 'no', 'yes'], ['Server down', 'still runs', 'skipped']] },
    ],
  },
  lab: {
    prerequisites: prereqs(9, 'Reset before every API run: the tests create and return loans.'),
    start: { head: ['Suite', 'Tests', 'Assertions'], rows: [['unit', '13', '21'], ['api', '7', '15']] },
    steps: [
      { actor: 'You', do: 'In `rest/routes/routes.php` delete `->addMiddleware(onlyFor([Roles::LIBRARIAN]))` from the `DELETE /books` route (leave `});`). Reset and run both suites. Undo the change afterwards.', predict: 'Which suite turns red, and with which message?' },
      { actor: 'You', do: 'In `LateFeeTest::cases()` add `\'one day late\' => [1, 0.25]` and run `composer test`. Remove it again.', predict: 'Is the test wrong or the code?' },
      { actor: 'You', do: '`./backend-basics/lab/lab.sh stop`, then run `vendor/bin/phpunit --testsuite api --display-skipped` with the local PHP in `backend-basics/lab/app/backend` (after `composer install`). Start the lab again afterwards.', predict: 'Fail or skip?' },
    ],
    expected: [{ head: ['Step', 'Result'], rows: [['Middleware removed', 'unit: `OK (13 tests, 21 assertions)`; API: 1 failure, `AccessApiTest::test_a_member_cannot_delete_a_book`, “Failed asserting that 200 is identical to 403.”'], ['One day late', '1 failure: `lateFee(1)` is `0.0`, not `0.25`. The **test** is wrong: day 1 is inside the two grace days. A test is only as right as the rule it encodes.'], ['Server stopped', '7 tests skipped with “The API is not running at http://127.0.0.1”, no failures: a missing server is a setup problem, not a bug']] }],
    explain: 'A planted bug that no test checks stays green everywhere. That is why both suites exist, and why each rule in the permission matrix deserves its own API test.',
  },
  checks: [
    { predict: true, q: 'The RoleMiddleware is removed from `DELETE /books`. Which suite fails?', options: ['Unit only', 'API only', 'Both'], answer: 1, why: 'Unit tests call the service directly and never pass through routes or middleware. Observed: API 1 failure (200 instead of 403), unit still OK.' },
    { q: 'Does `$this->assertSame(201, \'201\')` pass?', options: ['Yes, the values are equal', 'No, assertSame also compares the type (int vs string)', 'Only in PHP 8'], answer: 1, why: '`assertSame` is `===`. A JSON status read as text would fail it, which is why the API test reads `curl_getinfo(…, CURLINFO_HTTP_CODE)`, an int.' },
    { q: 'Why can the unit tests run while MySQL is stopped?', options: ['They use SQLite', 'The DAOs are replaced by stubs and mocks, so no SQL runs', 'PHPUnit caches the database'], answer: 1, why: 'Observed: `OK (13 tests, 21 assertions)` with `backend-lab-db` stopped. Constructor injection (Week 4) is what makes the fakes possible.' },
  ],
  misconception: {
    myth: 'All the tests pass, so the API has no bugs.',
    truth: 'Green only means that nothing the tests check is broken. Changing the loan limit to 3 leaves every API test green; removing a middleware leaves every unit test green. Ask of every rule: which test would turn red if it broke?',
  },
};
