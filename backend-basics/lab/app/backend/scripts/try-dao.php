<?php
// Week 3: every DAO method once, before any route exists. Reset first; the script undoes what it adds.
// Run: ./backend-basics/lab/lab.sh php backend/scripts/try-dao.php
require_once __DIR__ . '/../rest/dao/MemberDao.php';
require_once __DIR__ . '/../rest/dao/BookDao.php';
require_once __DIR__ . '/../rest/dao/LoanDao.php';

$members = new MemberDao();
$books = new BookDao();
$loans = new LoanDao();

echo 'Members: ', count($members->findAll()), ', books: ', count($books->findAll()), "\n";
echo 'Book 2:  ', json_encode($books->findById(2), JSON_UNESCAPED_UNICODE), "\n";
echo 'Book 99: ', var_export($books->findById(99), true), "\n";
echo 'On the shelf: ', implode(', ', array_column($books->findAvailable(), 'title')), "\n";

// insert() keeps only the writable columns: is_admin is silently dropped.
$id = $members->insert(['name' => 'Test Member', 'email' => 'test@shelfie.test', 'joined_on' => '2026-11-13', 'is_admin' => 1]);
echo "Inserted member id: $id (", gettype($id), ")\n";
echo 'Its columns: ', implode(', ', array_keys($members->findById($id))), "\n";
echo 'update() changed: ', $members->update($id, ['name' => 'Renamed Member']), " row\n";
echo 'Same update again: ', $members->update($id, ['name' => 'Renamed Member']), " rows\n";
echo 'delete() removed: ', $members->delete($id), " row\n";

// The atomic "take it off the shelf": the WHERE refuses a book that is already out.
echo 'markOnLoan(Dune, already out): ', $books->markOnLoan(1), " rows\n";
echo 'markOnLoan(The Hobbit):        ', $books->markOnLoan(2), " row\n";
$books->markReturned(2);

// A transaction: the book is taken first, then the loan insert fails on the foreign key (member 99).
try {
    $loans->transaction(function () use ($books, $loans) {
        $books->markOnLoan(6);
        $loans->insert(['member_id' => 99, 'book_id' => 6, 'borrowed_on' => '2026-11-13', 'due_on' => '2026-11-27']);
    });
} catch (PDOException $e) {
    echo 'Loan for member 99: refused, SQLSTATE ', $e->getCode(), "\n";
}
echo 'Frankenstein on_loan after rollback: ', $books->findById(6)['on_loan'], "\n";
