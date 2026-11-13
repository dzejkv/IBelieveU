<?php
// Week 4: LoanService's 2-loan rule tested with fake DAOs. Nothing here may touch the database:
// check-labs.sh runs it with MySQL stopped. Run: ./backend-basics/lab/lab.sh php backend/scripts/fake-dao-test.php
require_once __DIR__ . '/../rest/services/LoanService.php';

class FakeMembers extends MemberDao {
    public function __construct() {}   // no connection
    public function findById(int $id): ?array { return ['id' => $id, 'name' => 'Test Reader']; }
}
class FakeBooks extends BookDao {
    public function __construct() {}
    public function findById(int $id): ?array { return ['id' => $id, 'title' => 'Any Book', 'on_loan' => 0]; }
    public function markOnLoan(int $id): int { return 1; }
}
class FakeLoans extends LoanDao {
    public array $saved = [];
    public function __construct(private int $active) {}
    public function countActiveByMember(int $memberId): int { return $this->active; }
    public function transaction(callable $work): mixed { return $work(); }
    public function insert(array $data): int { $this->saved[] = $data; return 1; }
    public function findById(int $id): ?array { return ['id' => $id] + $this->saved[0]; }
}

function check(string $label, bool $ok): void { echo ($ok ? 'PASS' : 'FAIL'), ": $label\n"; }

// A member who already has 2 loans is refused with the limit message, and nothing is saved.
$loans = new FakeLoans(2);
try {
    (new LoanService($loans, new FakeMembers(), new FakeBooks()))->borrow(['member_id' => 1, 'book_id' => 1]);
    check('2 active loans: refused', false);
} catch (Conflict $e) {
    check('2 active loans: refused (' . $e->getMessage() . ')', $e->getMessage() === 'Test Reader already has 2 books; return one first' && !$loans->saved);
}

// A member with 1 loan may borrow, and the service sets the due date itself.
$loans = new FakeLoans(1);
$loan = (new LoanService($loans, new FakeMembers(), new FakeBooks()))->borrow(['member_id' => 1, 'book_id' => 1, 'due_on' => '2099-01-01']);
check("1 active loan: allowed, due {$loan['due_on']}", $loan['due_on'] === addDays(today(), LoanService::LOAN_DAYS));
