<?php
// Shelfie's late fee rule, in one place: two days of grace, then €0.25 a day, never more than €5.00.
declare(strict_types=1);

const GRACE_DAYS = 2;
const FEE_PER_DAY = 0.25;
const FEE_CAP = 5.00;

function lateFee(int $daysLate): float
{
    if ($daysLate < 0) {
        throw new InvalidArgumentException('Days late cannot be negative');
    }
    return match (true) {
        $daysLate <= GRACE_DAYS => 0.0,
        default => min(FEE_CAP, ($daysLate - GRACE_DAYS) * FEE_PER_DAY),
    };
}
