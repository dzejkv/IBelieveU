<?php
// "Today" for Shelfie. The lab pins it (SHELFIE_TODAY=2026-11-13) so due dates and fees are the same on every run.
function today(): string
{
    return getenv('SHELFIE_TODAY') ?: date('Y-m-d');
}

function addDays(string $date, int $days): string
{
    return (new DateTimeImmutable($date))->modify("+$days days")->format('Y-m-d');
}

function daysBetween(string $from, string $to): int
{
    return (int) (new DateTimeImmutable($from))->diff(new DateTimeImmutable($to))->format('%r%a');
}
