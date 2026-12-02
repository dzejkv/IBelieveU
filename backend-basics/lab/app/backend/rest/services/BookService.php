<?php
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../dao/BookDao.php';
require_once __DIR__ . '/../dao/LoanDao.php';
require_once __DIR__ . '/CatalogueService.php';

class BookService
{
    public function __construct(
        private BookDao $books = new BookDao(),
        private LoanDao $loans = new LoanDao(),
        private CatalogueService $catalogue = new CatalogueService(),
    ) {}

    public function list(?string $search = null, bool $availableOnly = false): array
    {
        if ($search !== null) {
            return $this->books->searchTitle(Validator::text(['q' => $search], 'q', 2, 50));
        }
        return $availableOnly ? $this->books->findAvailable() : $this->books->findAll();
    }

    public function get(int $id): array
    {
        return $this->books->findById($id) ?? throw new NotFound("Book $id not found");
    }

    /** A book that was ever lent keeps its loan history, so it cannot be deleted. */
    public function remove(int $id): void
    {
        $book = $this->get($id);
        if ($book['on_loan']) {
            throw new Conflict("{$book['title']} is on loan");
        }
        if ($this->loans->countByBook($id) > 0) {
            throw new Conflict("{$book['title']} has loan history and cannot be deleted");
        }
        $this->books->delete($id);
    }

    /** Week 6: what the shared catalogue knows about the book. 404 for our missing book, 503 when the catalogue fails. */
    public function catalogue(int $id): array
    {
        $book = $this->get($id);
        $entry = $this->catalogue->lookup($book['title']);
        return ['book_id' => $id, 'title' => $book['title'], 'found' => $entry !== null] + ($entry ?? []);
    }
}
