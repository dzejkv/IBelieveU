<?php
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

// Week 9: one rule, many inputs. The data provider feeds the same test five times.
class LateFeeTest extends TestCase
{
    public static function cases(): array
    {
        return ['on time' => [0, 0.0], 'last grace day' => [2, 0.0], 'first paid day' => [3, 0.25], 'Sara, 10 days' => [10, 2.0], 'capped' => [40, 5.0]];
    }

    #[DataProvider('cases')]
    public function test_the_late_fee_follows_the_rule(int $daysLate, float $fee): void
    {
        $this->assertSame($fee, lateFee($daysLate));
    }
}
