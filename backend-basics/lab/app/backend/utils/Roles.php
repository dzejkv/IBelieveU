<?php
require_once __DIR__ . '/exceptions.php';

// Week 8: the two roles, as constants instead of strings typed by hand in every check.
final class Roles
{
    public const MEMBER = 'member';
    public const LIBRARIAN = 'librarian';
}

/**
 * Week 8: is this object yours? A librarian may reach everything; a member only rows with their own id.
 * $actor is the member from the token (null in scripts and in the lab's earlier weeks: no check then).
 */
function requireOwner(int $ownerId, ?array $actor, string $message): void
{
    if ($actor === null || $actor['role'] === Roles::LIBRARIAN) {
        return;
    }
    if ($ownerId !== (int) $actor['id']) {
        throw new Forbidden($message);
    }
}
