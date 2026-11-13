<?php
// The front controller: every API request enters here (server.php or .htaccess sends it).
require __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/rest/services/BookService.php';
require_once __DIR__ . '/rest/services/MemberService.php';
require_once __DIR__ . '/rest/services/LoanService.php';

// One instance of each service per request; routes reach them as Flight::books() and so on.
Flight::register('books', 'BookService');
Flight::register('members', 'MemberService');
Flight::register('loans', 'LoanService');

// Every uncaught exception becomes one JSON shape. A service error keeps its status and message;
// anything else (a PDOException, a bug) is a 500 whose details go only to the server log.
Flight::map('error', function (Throwable $e) {
    $known = $e instanceof HttpError;
    if (!$known) {
        error_log(get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    }
    Flight::response()->clearBody()->status($known ? $e->status() : 500)
        ->header('Content-Type', 'application/json')
        ->write(json_encode(['error' => $known ? $e->getMessage() : 'Something went wrong on the server']))
        ->send();
});

Flight::map('notFound', function () {
    $r = Flight::request();
    Flight::response()->clearBody()->status(404)->header('Content-Type', 'application/json')
        ->write(json_encode(['error' => "No route for {$r->method} " . strtok($r->url, '?')]))
        ->send();
});

// The path exists but not with this method (PATCH /books/2): 405, in the same JSON shape.
Flight::map('methodNotFound', function () {
    $r = Flight::request();
    Flight::response()->clearBody()->status(405)->header('Content-Type', 'application/json')
        ->write(json_encode(['error' => "{$r->method} is not allowed on " . strtok($r->url, '?')]))
        ->send();
});

require_once __DIR__ . '/rest/routes/routes.php';

Flight::start();   // last line: routes defined after it would never run
