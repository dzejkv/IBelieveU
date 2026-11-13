<?php
// Router for PHP's built-in server (the job .htaccess does under Apache):
// a real file (a page in frontend/, a script in week2/) is served as it is; every other URL goes to the API.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path !== '/' && is_file(__DIR__ . $path)) {
    return false;
}
// The built-in server sets SCRIPT_NAME from the URL (/books/2 -> "/books"), and Flight would take that as the
// base path and see only "/2". Under Apache it is the real script, so say so here too.
$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/backend/index.php';
