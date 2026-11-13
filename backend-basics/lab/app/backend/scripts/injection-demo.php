<?php
// Week 3: the same lookup written two ways. Run: ./backend-basics/lab/lab.sh php backend/scripts/injection-demo.php
require_once __DIR__ . '/../rest/dao/MemberDao.php';

$typed = "' OR '1'='1";   // what an attacker types into the email box

// WRONG: the input is glued into the SQL text, so it becomes part of the query.
$pdo = new PDO(Config::dsn(), Config::get('DB_USER'), Config::get('DB_PASSWORD'));
$sql = "SELECT name FROM members WHERE email = '$typed'";
echo "Glued SQL:  $sql\n";
echo 'Rows found: ', count($pdo->query($sql)->fetchAll()), "\n";

// RIGHT: a placeholder; the input travels separately and is only ever compared as a value.
$found = (new MemberDao())->findByEmail($typed);
echo 'Prepared:   ', var_export($found, true), "\n";
