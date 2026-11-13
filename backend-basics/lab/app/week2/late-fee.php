<?php
// Week 2: a typed function, match, exceptions and JSON. Run: ./backend-basics/lab/lab.sh php week2/late-fee.php
declare(strict_types=1);
require_once __DIR__ . '/../backend/utils/fees.php';

foreach ([0, 2, 3, 10, 40, -1] as $days) {
    try {
        printf("%3d days late: €%s\n", $days, number_format(lateFee($days), 2));
    } catch (InvalidArgumentException $e) {
        printf("%3d days late: %s\n", $days, $e->getMessage());
    }
}

try {
    lateFee("10");
} catch (TypeError $e) {
    echo "lateFee(\"10\"): TypeError\n";
}

$loan = ['member' => 'Sara Jukić', 'book' => 'Coraline', 'days_late' => 10, 'fee' => lateFee(10), 'returned' => null];
echo json_encode($loan, JSON_UNESCAPED_UNICODE), "\n";
