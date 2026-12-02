<?php
// Week 7: the token check, written once. Flight runs before() ahead of every route in the protected group.
require_once __DIR__ . '/../rest/services/AuthService.php';

use Firebase\JWT\ExpiredException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    public function before(array $params): void
    {
        $header = Flight::request()->getHeader('Authorization');
        if (!str_starts_with($header, 'Bearer ')) {
            throw new Unauthorized('Missing authentication token');
        }
        try {
            // decode() checks the signature, the exp claim and that the token uses our algorithm (HS256).
            $decoded = JWT::decode(substr($header, 7), new Key(AuthService::secret(), 'HS256'));
        } catch (ExpiredException) {
            throw new Unauthorized('Your session has expired. Please log in again');
        } catch (UnexpectedValueException | DomainException | InvalidArgumentException) {
            throw new Unauthorized('Invalid authentication token');
        }
        Flight::set('member', (array) $decoded->member);   // routes take the member from here, never from the body
    }
}
