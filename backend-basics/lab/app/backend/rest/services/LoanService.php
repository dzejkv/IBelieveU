<?php
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/clock.php';
require_once __DIR__ . '/../../utils/fees.php';
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../dao/MemberDao.php';
require_once __DIR__ . '/../dao/BookDao.php';
require_once __DIR__ . '/../dao/LoanDao.php';

class LoanService
{
    public const MAX_ACTIVE_LOANS = 2;
    public const LOAN_DAYS = 14;

    public function __construct(
        private LoanDao $loans = new LoanDao(),
        private MemberDao $members = new MemberDao(),
        private BookDao $books = new BookDao(),
    ) {}

    public function get(int $id): array
    {
        return $this->loans->findById($id) ?? throw new NotFound("Loan $id not found");
    }

    /** Week 8: same URL, different data. A librarian sees every loan, a member only their own. */
    public function list(?array $actor = null): array
    {
        return $actor === null || $actor['role'] === Roles::LIBRARIAN ? $this->loans->findAllNamed() : $this->loans->findByMember((int) $actor['id']);
    }

    public function borrow(array $data, ?array $actor = null): array
    {
        if ($actor !== null && $actor['role'] !== Roles::LIBRARIAN) {
            $data['member_id'] = $actor['id'];   // Week 8: a member always borrows for themselves; overwrite, do not trust the body
        }
        $memberId = Validator::id($data['member_id'] ?? null, 'member_id');
        $bookId = Validator::id($data['book_id'] ?? null, 'book_id');

        $member = $this->members->findById($memberId) ?? throw new NotFound("Member $memberId not found");
        $book = $this->books->findById($bookId) ?? throw new NotFound("Book $bookId not found");
        if ($book['on_loan']) {
            throw new Conflict("{$book['title']} is already on loan");
        }
        if ($this->loans->countActiveByMember($memberId) >= self::MAX_ACTIVE_LOANS) {
            throw new Conflict("{$member['name']} already has " . self::MAX_ACTIVE_LOANS . ' books; return one first');
        }

        // Two tables change together, so both changes happen or neither does.
        $id = $this->loans->transaction(function () use ($memberId, $bookId, $book) {
            if ($this->books->markOnLoan($bookId) === 0) {   // someone took it a moment ago
                throw new Conflict("{$book['title']} is already on loan");
            }
            return $this->loans->insert([
                'member_id' => $memberId, 'book_id' => $bookId,
                'borrowed_on' => today(), 'due_on' => addDays(today(), self::LOAN_DAYS),
            ]);
        });
        return $this->get($id);
    }

    /** Returns the loan with the late fee the member owes (0 within the grace days). */
    public function giveBack(int $id, ?array $actor = null): array
    {
        $loan = $this->get($id);
        requireOwner($loan['member_id'], $actor, 'You can only return your own loans');
        if ($loan['returned_on'] !== null) {
            throw new Conflict("Loan $id was already returned on {$loan['returned_on']}");
        }
        $this->loans->transaction(function () use ($loan) {
            $this->loans->update($loan['id'], ['returned_on' => today()]);
            $this->books->markReturned($loan['book_id']);
        });
        $daysLate = max(0, daysBetween($loan['due_on'], today()));
        return $this->get($id) + ['days_late' => $daysLate, 'late_fee' => lateFee($daysLate)];
    }
}
