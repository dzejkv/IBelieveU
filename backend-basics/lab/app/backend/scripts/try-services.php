<?php
// Week 4: try to break every rule, then do the things that must work. Reset first.
// Run: ./backend-basics/lab/lab.sh php backend/scripts/try-services.php
require_once __DIR__ . '/../rest/services/MemberService.php';
require_once __DIR__ . '/../rest/services/BookService.php';
require_once __DIR__ . '/../rest/services/LoanService.php';

function attempt(string $label, callable $action): mixed
{
    echo str_pad($label, 40, '.'), ' ';
    try {
        $result = $action();
        echo 'OK', isset($result['id']) ? " (id {$result['id']})" : '', "\n";
        return $result;
    } catch (HttpError $e) {
        echo get_class($e), " {$e->status()}: {$e->getMessage()}\n";
        return null;
    }
}

$members = new MemberService();
$books = new BookService();
$loans = new LoanService();

attempt('borrow with member_id "abc"', fn() => $loans->borrow(['member_id' => 'abc', 'book_id' => 2]));
attempt('borrow for member 99', fn() => $loans->borrow(['member_id' => 99, 'book_id' => 2]));
attempt('Omar borrows Dune (out)', fn() => $loans->borrow(['member_id' => 2, 'book_id' => 1]));
attempt('Lejla borrows a 3rd book', fn() => $loans->borrow(['member_id' => 1, 'book_id' => 2]));
$loan = attempt('Omar borrows The Hobbit', fn() => $loans->borrow(['member_id' => 2, 'book_id' => 2]));
echo "    due_on: {$loan['due_on']}\n";
attempt('return loan 3 (already back)', fn() => $loans->giveBack(3));
$back = attempt('Sara returns Coraline', fn() => $loans->giveBack(4));
echo "    days_late: {$back['days_late']}, late_fee: {$back['late_fee']}\n";
attempt('join with an empty name', fn() => $members->join(['name' => ' ', 'email' => 'x@shelfie.test']));
attempt('join as Lejla@Shelfie.test', fn() => $members->join(['name' => 'Lejla Again', 'email' => 'Lejla@Shelfie.test']));
$new = attempt('join as Ana', fn() => $members->join(['name' => 'Ana Perić', 'email' => ' ANA@shelfie.test ', 'joined_on' => '1999-01-01']));
echo "    email: {$new['email']}, joined_on: {$new['joined_on']}\n";
attempt('delete The Hobbit (on loan now)', fn() => $books->remove(2));
attempt('delete Matilda (on loan)', fn() => $books->remove(3));
attempt('delete Frankenstein (never lent)', fn() => $books->remove(6));
attempt('get book 99', fn() => $books->get(99));
