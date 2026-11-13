<?php
// The presentation layer: each route reads the request, calls one service method and answers with JSON.
// No SQL, no rules, no try/catch here: a service exception goes to the error handler in index.php.

Flight::route('GET /', function () {
    Flight::json(['app' => 'Shelfie API', 'today' => today()]);
});

Flight::route('GET /books', function () {
    $q = Flight::request()->query;
    Flight::json(Flight::books()->list($q['q'] ?? null, ($q['available'] ?? '') === '1'));
});

Flight::route('GET /books/@id:[0-9]+', function ($id) {
    Flight::json(Flight::books()->get((int) $id));
});

Flight::route('DELETE /books/@id:[0-9]+', function ($id) {
    Flight::books()->remove((int) $id);
    Flight::json(['message' => 'Book deleted']);
});

Flight::route('POST /members', function () {
    Flight::json(Flight::members()->join(Flight::request()->data->getData()), 201);
});

Flight::route('GET /members/@id:[0-9]+/loans', function ($id) {
    Flight::json(Flight::members()->loans((int) $id));
});

Flight::route('POST /loans', function () {
    Flight::json(Flight::loans()->borrow(Flight::request()->data->getData()), 201);
});

Flight::route('PUT /loans/@id:[0-9]+/return', function ($id) {
    Flight::json(Flight::loans()->giveBack((int) $id));
});
