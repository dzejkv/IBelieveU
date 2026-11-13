<?php
// Week 2: what == and === really answer in PHP 8. Run: ./backend-basics/lab/lab.sh php week2/compare.php
declare(strict_types=1);

$cases = [
    ['"7" == 7',        "7" == 7,        "7" === 7],
    ['"7.0" == "7"',    "7.0" == "7",    "7.0" === "7"],
    ['"abc" == 0',      "abc" == 0,      "abc" === 0],
    ['null == 0',       null == 0,       null === 0],
    ['"" == null',      "" == null,      "" === null],
    ['"0" == false',    "0" == false,    "0" === false],
];

foreach ($cases as [$label, $loose, $strict]) {
    printf("%-14s ==: %-5s ===: %s\n", $label, var_export($loose, true), var_export($strict, true));
}
