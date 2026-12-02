<?php
require_once __DIR__ . '/BaseDao.php';

class LoanDao extends BaseDao
{
    private const WITH_NAMES = 'SELECT l.*, m.name AS member, b.title AS book
                                FROM loans l JOIN members m ON m.id = l.member_id JOIN books b ON b.id = l.book_id';

    public function __construct()
    {
        parent::__construct('loans', ['member_id', 'book_id', 'borrowed_on', 'due_on', 'returned_on']);
    }

    public function findById(int $id): ?array
    {
        return $this->row(self::WITH_NAMES . ' WHERE l.id = :id', ['id' => $id]);
    }

    public function findAllNamed(): array
    {
        return $this->rows(self::WITH_NAMES . ' ORDER BY l.id');
    }

    public function findByMember(int $memberId): array
    {
        return $this->rows(self::WITH_NAMES . ' WHERE l.member_id = :member ORDER BY l.borrowed_on', ['member' => $memberId]);
    }

    public function countActiveByMember(int $memberId): int
    {
        return (int) $this->row('SELECT COUNT(*) AS n FROM loans WHERE member_id = :member AND returned_on IS NULL', ['member' => $memberId])['n'];
    }

    public function countByBook(int $bookId): int
    {
        return (int) $this->row('SELECT COUNT(*) AS n FROM loans WHERE book_id = :book', ['book' => $bookId])['n'];
    }
}
