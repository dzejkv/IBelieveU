<?php
require_once __DIR__ . '/BaseDao.php';

class BookDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('books', ['title', 'author', 'year']);
    }

    public function findAvailable(): array
    {
        return $this->rows('SELECT * FROM books WHERE on_loan = 0 ORDER BY title');
    }

    public function searchTitle(string $text): array
    {
        return $this->rows('SELECT * FROM books WHERE title LIKE :text ORDER BY title', ['text' => "%$text%"]);
    }

    /** Takes the book off the shelf in one statement. 0 rows changed = it was already out. */
    public function markOnLoan(int $id): int
    {
        return $this->run('UPDATE books SET on_loan = 1 WHERE id = :id AND on_loan = 0', ['id' => $id]);
    }

    public function markReturned(int $id): int
    {
        return $this->run('UPDATE books SET on_loan = 0 WHERE id = :id', ['id' => $id]);
    }
}
