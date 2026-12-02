<?php
// Week 7: the only public routes. Nobody can need a token to get a token.

Flight::route('POST /auth/register', function () {
    Flight::json(Flight::auth()->register(Flight::request()->data->getData()), 201);
});

Flight::route('POST /auth/login', function () {
    Flight::json(Flight::auth()->login(Flight::request()->data->getData()));
});

// Public file, protected route: the middleware is added to this one route only.
Flight::route('GET /auth/me', function () {
    Flight::json(Flight::get('member'));
})->addMiddleware(new AuthMiddleware());
