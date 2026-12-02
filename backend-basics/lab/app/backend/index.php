<?php
// The front controller: every API request enters here (server.php or .htaccess sends it).
require __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/rest/services/BookService.php';
require_once __DIR__ . '/rest/services/MemberService.php';
require_once __DIR__ . '/rest/services/LoanService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';

// Lab only: `lab.sh week N` sets SHELFIE_WEEK so that the locks of later weeks are off and every earlier
// lesson runs exactly as written. A real app has no such switch; read LAB_WEEK as "10".
define('LAB_WEEK', (int) Config::get('SHELFIE_WEEK', '10'));

/** Week 8: the logged-in member for the services' ownership checks (null = no checks). */
function actor(): ?array
{
    return LAB_WEEK >= 8 ? Flight::get('member') : null;
}

/** Week 8: a RoleMiddleware for one route, as a list Flight's addMiddleware() accepts. */
function onlyFor(array $roles): array
{
    return LAB_WEEK >= 8 ? [new RoleMiddleware($roles)] : [];
}

// One instance of each service per request; routes reach them as Flight::books() and so on.
Flight::register('books', 'BookService');
Flight::register('members', 'MemberService');
Flight::register('loans', 'LoanService');
Flight::register('auth', 'AuthService');

// Every uncaught exception becomes one JSON shape. A service error keeps its status and message;
// anything else (a PDOException, a bug) is a 500 whose details go only to the server log.
Flight::map('error', function (Throwable $e) {
    $known = $e instanceof HttpError;
    $r = Flight::request();
    $who = 'member=' . (Flight::get('member')['id'] ?? '-') . ' role=' . (Flight::get('member')['role'] ?? '-');
    if (!$known) {
        error_log("ERROR {$r->method} {$r->url} 500 $who " . get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    } elseif (in_array($e->status(), [401, 403], true)) {
        error_log("ERROR {$r->method} {$r->url} {$e->status()} $who {$e->getMessage()}");   // Week 7/8: who was refused, never the token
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

require_once __DIR__ . '/rest/routes/AuthRoutes.php';   // public

// Week 7: protected by default. Every route in routes.php runs only after AuthMiddleware accepted the token.
Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/routes.php';
}, LAB_WEEK >= 7 ? [new AuthMiddleware()] : []);

Flight::start();   // last line: routes defined after it would never run
