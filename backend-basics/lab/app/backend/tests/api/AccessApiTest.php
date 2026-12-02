<?php
require_once __DIR__ . '/ApiTestCase.php';

// Week 9: one test per cell of the Week 7-8 rules that matter most. Reset the lab before running.
class AccessApiTest extends ApiTestCase
{
    public function test_a_request_without_a_token_gets_401(): void
    {
        $response = $this->request('GET', '/books');
        $this->assertSame(401, $response['status']);
        $this->assertSame('Missing authentication token', $response['body']['error']);
    }

    public function test_a_wrong_password_gets_the_same_401_as_an_unknown_email(): void
    {
        $wrong = $this->request('POST', '/auth/login', ['email' => 'lejla@shelfie.test', 'password' => 'wrong-password']);
        $unknown = $this->request('POST', '/auth/login', ['email' => 'nobody@shelfie.test', 'password' => 'wrong-password']);
        $this->assertSame([401, 'Invalid email or password'], [$wrong['status'], $wrong['body']['error']]);
        $this->assertSame($wrong, $unknown);
    }

    public function test_a_member_cannot_delete_a_book(): void
    {
        $this->assertSame(403, $this->request('DELETE', '/books/6', null, $this->token('lejla'))['status']);
    }

    public function test_a_member_cannot_read_someone_elses_loans(): void
    {
        $this->assertSame(403, $this->request('GET', '/members/3/loans', null, $this->token('lejla'))['status']);
    }

    public function test_a_librarian_sees_every_loan_and_a_member_only_their_own(): void
    {
        $all = $this->request('GET', '/loans', null, $this->token('vedran'))['body'];
        $own = $this->request('GET', '/loans', null, $this->token('sara'))['body'];
        $this->assertCount(4, $all);
        $this->assertSame([3], array_values(array_unique(array_column($own, 'member_id'))));
    }
}
