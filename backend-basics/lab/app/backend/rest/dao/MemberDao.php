<?php
require_once __DIR__ . '/BaseDao.php';

class MemberDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('members', ['name', 'email', 'joined_on']);
    }

    public function findByEmail(string $email): ?array
    {
        return $this->row('SELECT * FROM members WHERE email = :email', ['email' => $email]);
    }
}
