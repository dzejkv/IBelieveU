<?php
use PHPUnit\Framework\TestCase;

// Week 9: real HTTP requests against the running lab. Logs in once per member per run.
// If the server does not answer, the API tests are skipped (not failed): that is a setup problem, not a bug.
abstract class ApiTestCase extends TestCase
{
    private static array $tokens = [];

    protected function setUp(): void
    {
        if ($this->request('GET', '/')['status'] === 0) {
            $this->markTestSkipped('The API is not running at ' . self::base());
        }
    }

    private static function base(): string
    {
        return getenv('API_URL') ?: 'http://127.0.0.1';   // inside the app container the server listens on port 80
    }

    /** @return array{status: int, body: mixed} */
    protected function request(string $method, string $path, ?array $json = null, ?string $token = null): array
    {
        $curl = curl_init(self::base() . $path);
        $headers = ['Accept: application/json'];
        if ($json !== null) {
            $headers[] = 'Content-Type: application/json';
            curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($json));
        }
        if ($token !== null) {
            $headers[] = "Authorization: Bearer $token";
        }
        curl_setopt_array($curl, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => $headers]);
        $body = curl_exec($curl);
        return ['status' => curl_getinfo($curl, CURLINFO_HTTP_CODE), 'body' => is_string($body) ? json_decode($body, true) : null];
    }

    /** A token for one of the seeded test-only accounts (password shelfie-lab-pass). */
    protected function token(string $who): string
    {
        return self::$tokens[$who] ??= $this->request('POST', '/auth/login', ['email' => "$who@shelfie.test", 'password' => 'shelfie-lab-pass'])['body']['token'];
    }
}
