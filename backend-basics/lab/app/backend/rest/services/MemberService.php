<?php
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/clock.php';
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../dao/MemberDao.php';
require_once __DIR__ . '/../dao/LoanDao.php';

class MemberService
{
    public function __construct(private MemberDao $members = new MemberDao(), private LoanDao $loans = new LoanDao()) {}

    public function get(int $id): array
    {
        return $this->members->findById($id) ?? throw new NotFound("Member $id not found");
    }

    /** Only name and email come from the client; the join date is the server's. */
    public function join(array $data): array
    {
        $name = Validator::text($data, 'name', 2, 80);
        $email = Validator::email($data, 'email');
        if ($this->members->findByEmail($email)) {
            throw new Conflict("$email is already a member");
        }
        $id = $this->members->insert(['name' => $name, 'email' => $email, 'joined_on' => today()]);
        return $this->get($id);
    }

    public function loans(int $id, ?array $actor = null): array
    {
        requireOwner($id, $actor, 'You can only see your own loans');   // Week 8: before the lookup, so it reveals nothing
        $this->get($id);   // 404 for an unknown member, [] for a member without loans
        return $this->loans->findByMember($id);
    }
}
