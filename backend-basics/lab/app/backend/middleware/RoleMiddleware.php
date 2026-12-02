<?php
// Week 8: one class for any list of roles. Added after AuthMiddleware, so 401 always comes before 403.
require_once __DIR__ . '/../utils/exceptions.php';

class RoleMiddleware
{
    public function __construct(private array $allowedRoles) {}

    public function before(array $params): void
    {
        $role = Flight::get('member')['role'] ?? null;
        if (!in_array($role, $this->allowedRoles, true)) {   // strict, and a missing role is never in the list
            throw new Forbidden('You do not have permission to do this');
        }
    }
}
