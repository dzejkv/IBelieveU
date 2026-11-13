<?php
// Week 2: every request runs this file from the top, so a plain variable can never remember anything.
declare(strict_types=1);
session_start();

$visits = 0;
$visits++;

$_SESSION['visits'] = ($_SESSION['visits'] ?? 0) + 1;

header('Content-Type: application/json');
echo json_encode(['plain_variable' => $visits, 'session' => $_SESSION['visits']]);
