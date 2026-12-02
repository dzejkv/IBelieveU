<?php
use PHPUnit\Framework\TestCase;

// Week 9: no fakes needed. Each test checks one rule; its name says the rule.
class ValidatorTest extends TestCase
{
    public function test_an_id_must_be_a_whole_number_of_at_least_one(): void
    {
        $this->expectException(BadInput::class);                                     // Assert (the expectation comes first)
        $this->expectExceptionMessage('member_id must be a whole number of at least 1');

        Validator::id('0', 'member_id');                                             // Act
    }

    public function test_an_id_given_as_text_comes_back_as_an_int(): void
    {
        $this->assertSame(7, Validator::id('7', 'book_id'));                         // assertSame also compares the type
    }

    public function test_an_email_is_trimmed_and_lowercased(): void
    {
        $this->assertSame('ana@shelfie.test', Validator::email(['email' => '  ANA@Shelfie.test '], 'email'));
    }
}
