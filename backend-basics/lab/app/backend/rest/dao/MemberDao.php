<?php
require_once __DIR__ . '/BaseDao.php';

class MemberDao extends BaseDao
{
    // Week 7: the table now holds password hashes, so normal reads name their columns instead of SELECT *.
    private const PUBLIC_COLUMNS = 'id, name, email, joined_on';

    public function __construct()
    {
        parent::__construct('members', ['name', 'email', 'joined_on', 'password_hash']);   // never 'role': no client sets it
    }

    public function findById(int $id): ?array
    {
        return $this->row('SELECT ' . self::PUBLIC_COLUMNS . ' FROM members WHERE id = :id', ['id' => $id]);
    }

    public function findByEmail(string $email): ?array
    {
        return $this->row('SELECT ' . self::PUBLIC_COLUMNS . ' FROM members WHERE email = :email', ['email' => $email]);
    }

    /** Only the login needs the hash and the role. */
    public function findLogin(string $email): ?array
    {
        return $this->row('SELECT id, name, email, role, password_hash FROM members WHERE email = :email', ['email' => $email]);
    }
}
