// Week 4 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 04).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-04'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-04', course: 'backend-basics', notes: 'notes.md',
  objective: 'Write the service layer: validate every input on the server, enforce business rules that need the database, report each broken rule as an exception that already knows its HTTP status, and test a rule with fake DAOs and no database.',
  question: 'Lejla already has 2 books. The page hides the Borrow button for her. Why must the backend still check?',
  explanation: `A DAO does whatever it is told. It would happily record a third loan for Lejla, lend a book that is already out, or store a due date the client made up. The **service layer** is where the backend says no.

A service checks two kinds of things. **Validation** looks at one value alone: is \`member_id\` a whole number of at least 1, is the email an email. **Business rules** need the data: does member 99 exist, is Dune on the shelf, does Lejla already hold 2 books. The answer to the question: the hidden button only helps honest visitors. Anyone can send the same request with \`curl\`, and only the service sees every request.

When a rule breaks, the service **throws** instead of returning \`false\`, so no caller can forget to check. Shelfie's exceptions carry their status: \`BadInput\` (400, the input itself is wrong), \`NotFound\` (404), \`Conflict\` (409, the input is fine but the current state forbids it, like a book that is already out). In Week 5 the routes pass that status straight on.

Values that protect the data are always set by the server: the due date is today plus 14 days, the join date is today, and anything the client sends for them is ignored. And because each service receives its DAOs through the constructor, a test can hand it fakes and check a rule without MySQL.`,
  terms: [
    { term: 'Validation', def: 'Checking one value on its own: required, length, whole number, a real email. Shelfie\'s `Validator` returns the clean value or throws `BadInput`.' },
    { term: 'Business rule', def: 'A rule of the library, not of PHP: at most 2 active loans, a book lent once at a time, a book with history is never deleted.' },
    { term: '400 / 404 / 409', def: '400: the input is wrong. 404: the thing does not exist. 409 Conflict: the input is valid but the current state refuses it.' },
    { term: 'Server-set values', def: '`due_on`, `joined_on` and `on_loan` are decided by the service. A value the client sends for them is dropped.' },
    { term: 'Dependency injection', def: 'A service gets its DAOs through the constructor (`new LoanService($loans, $members, $books)`), so a test can pass fakes.' },
  ],
  diagrams: [{
    title: 'LoanService::borrow(), in order',
    steps: [
      { label: 'Validate ids', sub: '400 BadInput' },
      { label: 'Member and book exist?', sub: '404 NotFound' },
      { label: 'Book free? under 2 loans?', sub: '409 Conflict', kind: 'stop' },
      { label: 'Transaction', sub: 'markOnLoan + insert loan', kind: 'db' },
      { label: 'The saved loan', sub: 'due 14 days later', kind: 'ok' },
    ],
    note: 'Cheap checks first, then the ones that read the database, then the one write. A refused request never reaches the transaction.',
  }],
  walkthroughIntro: 'Reset the lab, then run `./backend-basics/lab/lab.sh php backend/scripts/try-services.php`. It tries to break every rule and prints what each attempt got.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: 'Read the first four lines: bad input, an unknown member, a book that is out, and Lejla\'s third book.', expected: '`BadInput 400: member_id must be a whole number of at least 1`, `NotFound 404: Member 99 not found`, `Conflict 409: Dune is already on loan`, `Conflict 409: Lejla Hadžić already has 2 books; return one first`.' },
    { actor: 'You', screen: 'terminal', action: 'Read Omar\'s loan of The Hobbit.', expected: '`OK (id 5)` with `due_on: 2026-11-27`: today (the lab\'s fixed 2026-11-13) plus 14 days, set by the service.' },
    { actor: 'You', screen: 'terminal', action: 'Read the two returns.', expected: 'Loan 3: `Conflict 409: Loan 3 was already returned on 2026-10-20`. Sara\'s Coraline: `OK`, `days_late: 10, late_fee: 2` (8 days after the grace, €0.25 each).' },
    { actor: 'You', screen: 'terminal', action: 'Read the three join attempts.', expected: 'An empty name is `BadInput 400`. `Lejla@Shelfie.test` is a `Conflict 409` (emails are compared lowercase). Ana joins: `email: ana@shelfie.test, joined_on: 2026-11-13`, although the script sent `1999-01-01`.' },
    { actor: 'You', screen: 'terminal', action: 'Read the deletes and the last line.', expected: 'The Hobbit and Matilda are on loan (`Conflict 409`), Frankenstein was never lent and is deleted (`OK`), and book 99 is `NotFound 404`.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php backend/scripts/fake-dao-test.php`', expected: 'Two `PASS` lines: a member with 2 loans is refused with the limit message, and a member with 1 loan may borrow, due 2026-11-27. The fakes never touch MySQL: it passes the same with the database stopped.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/utils/exceptions.php', text: `class HttpError extends RuntimeException
{
    protected int $status = 500;
    public function status(): int { return $this->status; }
}

class BadInput extends HttpError { protected int $status = 400; }   // the input itself is wrong
class NotFound extends HttpError { protected int $status = 404; }   // the thing does not exist
class Conflict extends HttpError { protected int $status = 409; }   // valid input, but the current state forbids it` },
      { label: 'PHP · LoanService::borrow() (backend/rest/services/LoanService.php)', text: `$memberId = Validator::id($data['member_id'] ?? null, 'member_id');
$bookId = Validator::id($data['book_id'] ?? null, 'book_id');

$member = $this->members->findById($memberId) ?? throw new NotFound("Member $memberId not found");
$book = $this->books->findById($bookId) ?? throw new NotFound("Book $bookId not found");
if ($book['on_loan']) {
    throw new Conflict("{$book['title']} is already on loan");
}
if ($this->loans->countActiveByMember($memberId) >= self::MAX_ACTIVE_LOANS) {
    throw new Conflict("{$member['name']} already has " . self::MAX_ACTIVE_LOANS . ' books; return one first');
}

$id = $this->loans->transaction(function () use ($memberId, $bookId, $book) {
    if ($this->books->markOnLoan($bookId) === 0) {   // someone took it a moment ago
        throw new Conflict("{$book['title']} is already on loan");
    }
    return $this->loans->insert([
        'member_id' => $memberId, 'book_id' => $bookId,
        'borrowed_on' => today(), 'due_on' => addDays(today(), self::LOAN_DAYS),
    ]);
});` },
      { label: 'PHP · a fake DAO (backend/scripts/fake-dao-test.php, shortened)', text: `class FakeLoans extends LoanDao {
    public array $saved = [];
    public function __construct(private int $active) {}           // no database connection
    public function countActiveByMember(int $memberId): int { return $this->active; }
    public function transaction(callable $work): mixed { return $work(); }
    public function insert(array $data): int { $this->saved[] = $data; return 1; }
}

$service = new LoanService(new FakeLoans(2), new FakeMembers(), new FakeBooks());
$service->borrow(['member_id' => 1, 'book_id' => 1]);   // throws Conflict, saves nothing` },
    ],
    tables: [
      { caption: 'Validation in three places', head: ['Where', 'Job', 'Can a visitor skip it?'], rows: [['The page', 'fast feedback', 'yes, with `curl`'], ['The service', 'the real check', 'no, every request passes it'], ['The database', 'NOT NULL, UNIQUE, foreign keys: the last safety net', 'no']] },
    ],
  },
  lab: {
    prerequisites: prereqs(4),
    start: { head: ['Member', 'Open loans'], rows: [['Lejla', '2 (Dune, Matilda): at the limit'], ['Omar', '0 (returned The Hobbit)'], ['Sara', '1 (Coraline, due 2026-11-03)'], ['Vedran', '0']] },
    steps: [
      { actor: 'You', do: 'Before running `try-services.php`, write the status you expect next to each of its 15 attempts.', predict: 'Which attempts end in 409 rather than 400?' },
      { actor: 'You', do: 'Run it and compare.' },
      { actor: 'You', do: 'Change `MAX_ACTIVE_LOANS` to 3 in `LoanService.php`, reset, and run it again. Then change it back and reset.', predict: 'What do Lejla\'s third loan and Omar\'s Hobbit print now?' },
      { actor: 'You', do: 'In `fake-dao-test.php`, change the first `new FakeLoans(2)` to `new FakeLoans(1)` and run it. Then change it back.' },
    ],
    expected: [{ head: ['Check', 'Observed'], rows: [['400s', 'bad `member_id`, empty name'], ['404s', 'member 99, book 99'], ['409s', 'Dune out, Lejla\'s 3rd book, loan 3 already returned, Lejla\'s email again, The Hobbit and Matilda on loan'], ['Sara\'s late fee', '2 (10 days late)'], ['With `MAX_ACTIVE_LOANS = 3`', 'Lejla\'s 3rd book: `OK (id 5)`; Omar\'s Hobbit: `Conflict 409: The Hobbit is already on loan`'], ['Fake test, first fake with 1 loan', '`FAIL: 2 active loans: refused`: the test catches the broken rule']] }],
    explain: 'With a limit of 3 Lejla takes The Hobbit (book 2) first, so Omar\'s attempt now meets a book that is out: one rule change moved a later result, which is why every test run starts from a reset. The fake test failing on purpose shows it really checks the rule, not just "some exception".',
  },
  checks: [
    { predict: true, q: 'Ana joins with `"joined_on": "1999-01-01"` in her request. What is saved?', options: ['1999-01-01', '2026-11-13, the server\'s today', 'An error: unknown field'], answer: 1, why: 'Observed: `joined_on: 2026-11-13`. The service builds the row itself and only reads name and email from the request.' },
    { q: 'Dune is already on loan. Which status does borrowing it get?', options: ['400', '404', '409'], answer: 2, why: 'The request is valid and Dune exists; the current state forbids it. That is a conflict.' },
    { q: 'Why does `markOnLoan()` run again inside the transaction after the service already checked `on_loan`?', options: ['It is a mistake', 'Two requests can pass the first check at the same moment; only the atomic UPDATE decides who gets the book', 'MySQL needs it to open the transaction'], answer: 1, why: 'The first check gives a clear message; the `WHERE on_loan = 0` update is what actually prevents a double loan.' },
  ],
  misconception: {
    myth: 'If the form checks the input, the server does not need to.',
    truth: 'The form only runs in the visitor\'s browser. Every check that protects data or money must be in the service, because any request can arrive without the form.',
  },
};
