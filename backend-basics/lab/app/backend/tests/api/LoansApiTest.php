<?php
require_once __DIR__ . '/ApiTestCase.php';

// Week 9: the whole stack in one test: route, middleware, service, SQL and JSON. It cleans up after itself.
class LoansApiTest extends ApiTestCase
{
    public function test_omar_borrows_the_hobbit_and_returns_it_without_a_fee(): void
    {
        $omar = $this->token('omar');

        $loan = $this->request('POST', '/loans', ['book_id' => 2], $omar);
        $this->assertSame(201, $loan['status']);
        $this->assertSame(2, $loan['body']['member_id']);              // from the token: Omar's id
        $this->assertSame('2026-11-27', $loan['body']['due_on']);       // the lab's today + 14 days

        $again = $this->request('POST', '/loans', ['book_id' => 2], $omar);
        $this->assertSame([409, 'The Hobbit is already on loan'], [$again['status'], $again['body']['error']]);

        $back = $this->request('PUT', "/loans/{$loan['body']['id']}/return", null, $omar);   // clean up: the book is on the shelf again
        $this->assertSame(200, $back['status']);
        $this->assertSame(0, $back['body']['late_fee']);
    }

    public function test_an_unknown_book_is_404(): void
    {
        $this->assertSame(404, $this->request('GET', '/books/99', null, $this->token('omar'))['status']);
    }
}
