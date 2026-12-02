<?php
use PHPUnit\Framework\TestCase;

// Week 9: the service's rules with fake DAOs (Week 4 passes the DAOs in through the constructor).
// No SQL runs: no server, no database, milliseconds per test.
class LoanServiceTest extends TestCase
{
    private const LEJLA = ['id' => 1, 'name' => 'Lejla Hadžić', 'role' => 'member'];
    private const VEDRAN = ['id' => 4, 'name' => 'Vedran Marić', 'role' => 'librarian'];

    private function service(LoanDao $loans, bool $bookOnLoan = false): LoanService
    {
        $members = $this->createStub(MemberDao::class);
        $members->method('findById')->willReturnCallback(fn(int $id) => ['id' => $id, 'name' => "Member $id", 'email' => "m$id@shelfie.test", 'joined_on' => '2026-09-01']);
        $books = $this->createStub(BookDao::class);
        $books->method('findById')->willReturn(['id' => 4, 'title' => 'The Little Prince', 'author' => 'Antoine de Saint-Exupéry', 'year' => 1943, 'on_loan' => (int) $bookOnLoan]);
        $books->method('markOnLoan')->willReturn(1);
        return new LoanService($loans, $members, $books);
    }

    public function test_a_member_with_two_active_loans_cannot_borrow_a_third(): void
    {
        $loans = $this->createMock(LoanDao::class);
        $loans->method('countActiveByMember')->willReturn(2);    // Arrange: the fake says "2 already"
        $loans->expects($this->never())->method('insert');        // and nothing may be saved

        $this->expectException(Conflict::class);
        $this->expectExceptionMessage('already has 2 books');
        $this->service($loans)->borrow(['member_id' => 1, 'book_id' => 4]);   // Act
    }

    public function test_a_book_that_is_out_cannot_be_borrowed(): void
    {
        $loans = $this->createMock(LoanDao::class);
        $loans->expects($this->never())->method('insert');

        $this->expectException(Conflict::class);
        $this->expectExceptionMessage('The Little Prince is already on loan');
        $this->service($loans, bookOnLoan: true)->borrow(['member_id' => 2, 'book_id' => 4]);
    }

    public function test_a_member_always_borrows_for_themselves(): void
    {
        $loans = $this->createMock(LoanDao::class);
        $loans->method('countActiveByMember')->willReturn(0);
        $loans->method('transaction')->willReturnCallback(fn(callable $work) => $work());
        $loans->expects($this->once())->method('insert')
            ->with($this->callback(fn(array $row) => $row['member_id'] === 1 && $row['due_on'] === '2026-11-27'))
            ->willReturn(5);
        $loans->method('findById')->willReturn(['id' => 5]);

        putenv('SHELFIE_TODAY=2026-11-13');
        $this->service($loans)->borrow(['member_id' => 3, 'book_id' => 4], self::LEJLA);   // she asks for member 3
    }

    public function test_a_member_cannot_return_someone_elses_loan(): void
    {
        $loans = $this->createMock(LoanDao::class);
        $loans->method('findById')->willReturn(['id' => 4, 'member_id' => 3, 'book_id' => 5, 'due_on' => '2026-11-03', 'returned_on' => null]);
        $loans->expects($this->never())->method('update');

        $this->expectException(Forbidden::class);
        $this->service($loans)->giveBack(4, self::LEJLA);
    }

    public function test_a_librarian_may_return_anyones_loan(): void
    {
        $loans = $this->createMock(LoanDao::class);
        $loans->method('findById')->willReturn(['id' => 4, 'member_id' => 3, 'book_id' => 5, 'due_on' => '2026-11-03', 'returned_on' => null]);
        $loans->method('transaction')->willReturnCallback(fn(callable $work) => $work());
        $loans->expects($this->once())->method('update');

        putenv('SHELFIE_TODAY=2026-11-13');
        $this->assertSame(2.0, $this->service($loans)->giveBack(4, self::VEDRAN)['late_fee']);
    }
}
