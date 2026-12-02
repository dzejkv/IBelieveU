<?php
// Week 7: register, log in, and issue the token that replaces the password on every later request.
require_once __DIR__ . '/../../vendor/autoload.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/clock.php';
require_once __DIR__ . '/../dao/MemberDao.php';

use Firebase\JWT\JWT;

class AuthService
{
    public const TOKEN_SECONDS = 3600;   // one hour: a token cannot be cancelled before it expires, so keep it short

    public function __construct(private MemberDao $members = new MemberDao()) {}

    /** Everybody who registers is a member: a "role" in the body is ignored, because no client may choose it. */
    public function register(array $data): array
    {
        $name = Validator::text($data, 'name', 2, 80);
        $email = Validator::email($data, 'email');
        $password = (string) ($data['password'] ?? '');
        if (strlen($password) < 8 || strlen($password) > 72) {   // bcrypt reads only the first 72 bytes
            throw new BadInput('password must be 8 to 72 characters');
        }
        if ($this->members->findByEmail($email)) {
            throw new Conflict("$email is already a member");
        }
        $id = $this->members->insert([
            'name' => $name, 'email' => $email, 'joined_on' => today(),
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),   // bcrypt, salted, cost 12 on PHP 8.4
        ]);
        return $this->members->findById($id);
    }

    /** Wrong email and wrong password get the same answer, so nobody can find out which accounts exist. */
    public function login(array $data): array
    {
        $email = strtolower(trim((string) ($data['email'] ?? '')));
        $member = $this->members->findLogin($email);
        if (!$member || $member['password_hash'] === null || !password_verify((string) ($data['password'] ?? ''), $member['password_hash'])) {
            error_log("LOGIN FAILED email=$email");   // never the password
            throw new Unauthorized('Invalid email or password');
        }
        unset($member['password_hash']);
        error_log("LOGIN member={$member['id']} role={$member['role']}");
        return ['member' => $member, 'token' => self::token($member)];
    }

    /** The payload is readable by anyone (base64url), so it holds who you are, never a secret. */
    public static function token(array $member, int $issuedAt = 0): string
    {
        $issuedAt = $issuedAt ?: time();
        $payload = [
            'member' => ['id' => $member['id'], 'name' => $member['name'], 'role' => $member['role']],
            'iat' => $issuedAt,
            'exp' => $issuedAt + self::TOKEN_SECONDS,
        ];
        return JWT::encode($payload, self::secret(), 'HS256');
    }

    public static function secret(): string
    {
        $secret = Config::get('JWT_SECRET');
        if (strlen($secret) < 32) {   // php-jwt 7 refuses short HS256 keys too; better a clear 500 than a weak token
            throw new RuntimeException('JWT_SECRET is missing or shorter than 32 characters');
        }
        return $secret;
    }
}
