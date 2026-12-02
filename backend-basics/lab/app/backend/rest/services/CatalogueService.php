<?php
// Week 6: Shelfie becomes a client of another API, a shared book catalogue run by somebody else.
// The browser never calls the catalogue; our backend does, checks everything, and answers in its own shape.
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/exceptions.php';

class CatalogueService
{
    private const UNAVAILABLE = 'The catalogue is not available right now. Try again later.';

    /** Language and subjects of a title, or null when the catalogue has no entry for it. */
    public function lookup(string $title): ?array
    {
        $data = $this->request(Config::get('CATALOGUE_URL', 'http://127.0.0.1/catalogue/search.php') . '?' . http_build_query(['title' => $title]));
        if (!isset($data['results']) || !is_array($data['results'])) {
            $this->fail('no results list in the answer');
        }
        $hit = $data['results'][0] ?? null;
        // Keep only the two fields our clients need; the catalogue's internal ids and dates stay out.
        return $hit === null ? null : ['language' => (string) $hit['language'], 'subjects' => array_values($hit['subjects'])];
    }

    /** One place for every check of a call over the network. */
    private function request(string $url): array
    {
        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 2,                                        // seconds to connect
            CURLOPT_TIMEOUT => (int) Config::get('CATALOGUE_TIMEOUT', '3'),     // seconds in total, always
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        if ($body === false) {
            $this->fail('cURL: ' . curl_error($curl));                        // timeout, DNS, refused
        }
        if ($status !== 200) {
            $this->fail("HTTP $status");                                       // their error
        }
        $data = json_decode($body, true);
        if (!is_array($data)) {
            $this->fail('the answer is not JSON');                             // a 200 with HTML is still a failure
        }
        return $data;
    }

    private function fail(string $reason): never
    {
        error_log("CATALOGUE FAILED $reason");   // the real reason, for us
        throw new Unavailable(self::UNAVAILABLE); // a friendly 503, for the client
    }
}
