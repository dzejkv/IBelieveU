<?php
// Week 7: prints a correctly signed token for Lejla that was issued two hours ago, so it expired an hour ago.
// Only the server can make one, because only the server knows JWT_SECRET.
// Run: ./backend-basics/lab/lab.sh php backend/scripts/expired-token.php
require_once __DIR__ . '/../rest/services/AuthService.php';

echo AuthService::token(['id' => 1, 'name' => 'Lejla Hadžić', 'role' => 'member'], time() - 2 * 3600), "\n";
