// Week 6 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 06).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-06'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-06', course: 'backend-basics', notes: 'notes.md',
  objective: 'Write the API\'s manual as an OpenAPI document next to the routes, show it in Swagger UI, keep it true, and call somebody else\'s API from the backend without letting it break yours.',
  question: 'The shared book catalogue Shelfie asks for subjects goes down. What should `GET /books/1/catalogue` answer, how long may it take, and what happens to `GET /books`?',
  explanation: `After Week 5 the routes answer, but only someone who reads \`routes.php\` knows what they accept and return. A frontend developer, a tester or another program should not have to read our PHP. They need a **contract**: every endpoint, its input and every possible answer, written once.

**OpenAPI** is the standard for that contract: one JSON or YAML document with four main parts, \`info\` (title, version), \`servers\` (the base URL), \`paths\` (one entry per URL, one operation per method) and \`components\` (reusable schemas such as \`Book\` and \`Error\`). **Swagger** is the family of tools around it: Swagger UI draws the document and sends real requests with “Try it out”.

Shelfie works **code first**: the routes exist, so the description goes next to them as PHP attributes (\`#[OA\\Get(...)]\` on an empty method in \`backend/docs/paths/\`), and the **swagger-php** library turns them into the document (\`backend/docs/openapi.php\`). The opposite, **design first**, writes the document before any code so that two teams can start at once. Either way the document only has value while it is true, so the docs change in the same commit as the route, and \`backend/scripts/check-docs.php\` compares the two lists.

The second half of the week makes Shelfie a **client**: \`GET /books/@id/catalogue\` asks a shared catalogue (somebody else's server) for the book's language and subjects. The answer to the question: our backend gives up after **3 seconds** (cURL timeout), checks the status and that the body is JSON, and if anything is wrong answers **503** with a friendly message while the real reason goes to the log. \`GET /books\` does not depend on the catalogue, so it keeps answering 200.`,
  terms: [
    { term: 'OpenAPI', def: 'The standard format for describing an HTTP API (version 3.0 here). Formerly called Swagger; renamed in 2015.' },
    { term: 'Swagger UI', def: 'A web page that draws an OpenAPI document and sends real requests from it. In the lab: `http://127.0.0.1:8250/backend/docs/index.html`.' },
    { term: 'Schema', def: 'The shape of a JSON object, described once in `components` and referenced with `ref: \'#/components/schemas/Book\'`.' },
    { term: 'Input vs output schema', def: '`MemberInput` is what the client sends (name, email); `Member` adds what the server sets (id, joined_on) with `allOf`.' },
    { term: 'Timeout', def: 'How long the backend waits for another server. Without one, a slow API makes every request of ours slow.' },
    { term: '503 Service Unavailable', def: 'Our server works, but something it depends on does not. Shelfie throws `Unavailable` for it.' },
  ],
  diagrams: [{
    title: 'One endpoint, two HTTP calls',
    steps: [
      { label: 'Client', sub: '`GET /books/1/catalogue`' },
      { label: 'Route', sub: 'one line' },
      { label: 'BookService', sub: 'finds Dune (404 if not)' },
      { label: 'CatalogueService', sub: 'cURL, 3 s timeout', kind: 'ext' },
      { label: 'Catalogue', sub: 'someone else\'s server', kind: 'ext' },
      { label: 'Checked answer', sub: 'language + subjects', kind: 'ok' },
      { label: 'Any failure', sub: '503 + log', kind: 'stop' },
    ],
    note: 'The browser never talks to the catalogue. If it ever needs an API key, the key lives in the backend\'s configuration, not in the frontend and not in Git.',
  }],
  walkthroughIntro: 'Set the lab to this week and reset it: `./backend-basics/lab/lab.sh week 6`, `./backend-basics/lab/lab.sh reset`, and make sure the catalogue is up: `./backend-basics/lab/lab.sh catalogue up`. Open the URLs in your browser or use `curl -i`.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8250/backend/docs/openapi.php`, then `http://127.0.0.1:8250/backend/docs/index.html`.', expected: 'The raw document starts with `"openapi": "3.0.0"` and lists 11 paths; Swagger UI draws them in five groups: api, books, members, loans and auth. (The lab holds the finished app, so the document already includes the routes of Weeks 7 and 8; their padlocks are next week\'s topic.) (Swagger UI loads from a CDN, so it needs internet.)' },
    { actor: 'You', screen: 'Swagger UI', action: 'Open `GET /books/{id}`, click **Try it out**, keep the example id 2 and press **Execute**.', expected: 'Swagger UI shows the curl command it sent and the real answer: 200 with The Hobbit. The documented responses list 200 and 404.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php backend/scripts/check-docs.php`', expected: '`13 routes, 13 documented operations` (counting the Week 7–8 routes), then `Not documented: none` and `Documented, no route: none`.' },
    { actor: 'You', screen: 'terminal', action: '`GET /books/1/catalogue`, `GET /books/5/catalogue`, `GET /books/99/catalogue`.', expected: '200 `{"book_id":1,"title":"Dune","found":true,"language":"English","subjects":["science fiction","ecology"]}`; 200 with `"found":false` for Coraline (the catalogue has no entry, which is not an error); 404 `Book 99 not found` without calling the catalogue at all.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh catalogue down`, then `GET /books/1/catalogue`, `GET /books`, and `./backend-basics/lab/lab.sh logs`.', expected: '503 `{"error":"The catalogue is not available right now. Try again later."}` at once; `GET /books` still 200 with 6 books; the log has `CATALOGUE FAILED cURL: Could not resolve host: catalogue.invalid`.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh catalogue slow` (it answers after 6 s), then `time curl -s 127.0.0.1:8250/books/1/catalogue`. Finish with `catalogue up`.', expected: 'The same 503, after about 3 seconds instead of 6: the timeout decided, not the catalogue. The log says `Operation timed out after 3…`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/docs/paths/BookPaths.php (one endpoint)', text: `#[OA\\Get(path: '/books/{id}', tags: ['books'], summary: 'One book', parameters: [
    new OA\\Parameter(name: 'id', in: 'path', required: true, example: 2, schema: new OA\\Schema(type: 'integer')),
], responses: [
    new OA\\Response(response: 200, description: 'The book', content: new OA\\JsonContent(ref: '#/components/schemas/Book')),
    new OA\\Response(response: 404, description: 'No such book', content: new OA\\JsonContent(ref: '#/components/schemas/Error')),
])]
public function getBook() {}` },
      { label: 'PHP · backend/docs/spec.php (input is not output)', text: `#[OA\\Schema(schema: 'MemberInput', required: ['name', 'email'], properties: [ /* name, email */ ])]
#[OA\\Schema(schema: 'Member', allOf: [new OA\\Schema(ref: '#/components/schemas/MemberInput')], properties: [
    new OA\\Property(property: 'id', type: 'integer', example: 5),
    new OA\\Property(property: 'joined_on', type: 'string', format: 'date', example: '2026-11-13'),
])]` },
      { label: 'PHP · backend/rest/services/CatalogueService.php (every check in one place)', text: `curl_setopt_array($curl, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 2,                                        // seconds to connect
    CURLOPT_TIMEOUT => (int) Config::get('CATALOGUE_TIMEOUT', '3'),     // seconds in total, always
    CURLOPT_HTTPHEADER => ['Accept: application/json'],
]);
$body = curl_exec($curl);
if ($body === false)        $this->fail('cURL: ' . curl_error($curl));   // timeout, DNS, refused
if ($status !== 200)        $this->fail("HTTP $status");                 // their error
if (!is_array($data))       $this->fail('the answer is not JSON');       // a 200 with HTML is still a failure
// fail(): error_log() the reason, throw new Unavailable(...)  -> 503` },
    ],
    tables: [
      { caption: 'Two notations for one URL', head: ['Where', 'Path parameter', 'Example'], rows: [['Flight route', '`@id:[0-9]+`', "`Flight::route('GET /books/@id:[0-9]+', …)`"], ['OpenAPI', '`{id}` + an `OA\\Parameter` with `in: \'path\'`', "`path: '/books/{id}'`"]] },
      { caption: 'The four catalogue settings of the lab', head: ['`lab.sh catalogue …`', 'CATALOGUE_URL points to', 'Shelfie answers'], rows: [['`up`', 'the working stand-in', '200 with language and subjects'], ['`down`', 'a host that cannot exist', '503 at once'], ['`slow`', 'a stand-in that waits 6 s', '503 after 3 s'], ['`broken`', 'a stand-in that sends HTML with status 200', '503 at once']] },
    ],
  },
  lab: {
    prerequisites: prereqs(6, 'Swagger UI loads from a CDN: the browser needs internet for that page (the API itself does not).', 'Start with `./backend-basics/lab/lab.sh catalogue up`.'),
    start: { head: ['Book', 'In the catalogue?'], rows: [['1 Dune, 2 The Hobbit, 3 Matilda, 4 The Little Prince, 6 Frankenstein', 'yes'], ['5 Coraline', 'no']] },
    steps: [
      { actor: 'You', do: 'Send `GET /books/4/catalogue`.', predict: 'Which language comes back? (Check the language the book was written in, not the one on your shelf.)' },
      { actor: 'You', do: 'Add a route to `rest/routes/routes.php` without documenting it: `Flight::route(\'GET /members/@id:[0-9]+\', fn($id) => Flight::json(Flight::members()->get((int) $id)));`. Run `check-docs.php`, then delete the route again.', predict: 'What does the script print, and in which notation?' },
      { actor: 'You', do: '`./backend-basics/lab/lab.sh catalogue broken`, then `GET /books/1/catalogue`. Look at the log. Finish with `catalogue up`.' },
      { actor: 'You', do: 'In Swagger UI, **Try it out** on `DELETE /books/{id}` with id 6, then `GET /books`.', predict: 'Is Frankenstein still there?' },
    ],
    expected: [{ head: ['Step', 'Result'], rows: [['Book 4', '200, `"title":"The Little Prince","found":true,"language":"French"` with subjects fable and friendship'], ['Undocumented route', '`14 routes, 13 documented operations`, `Not documented: GET /members/{id}`; the script exits with 1, so a CI job could stop on it'], ['Catalogue broken', '503 with the same friendly message; the log says `CATALOGUE FAILED the answer is not JSON`'], ['Try it out on DELETE', '200 `{"message":"Book deleted"}`, and `GET /books` returns 5 books: Swagger UI sends real requests. Reset the lab afterwards.']] }],
    explain: 'The script prints OpenAPI\'s `{id}` because it turns each Flight `@id:[0-9]+` into `{id}` before comparing. A route and its documentation are two files, so a check that compares them catches what a reviewer misses.',
  },
  checks: [
    { predict: true, q: 'The catalogue takes 6 seconds and Shelfie\'s timeout is 3. What does the client get, and when?', options: ['200 after 6 seconds', '503 after about 3 seconds', '500 at once'], answer: 1, why: 'cURL gives up at the timeout; `CatalogueService` turns that into `Unavailable` (503). Observed: 503 after about 3 seconds.' },
    { q: 'A route returns 201 but its attribute documents 200. What is wrong?', options: ['Nothing, both mean success', 'The documentation: change it in the same commit as the route', 'The route: POST should return 200'], answer: 1, why: 'A client written from the docs would check for the wrong status. A POST that creates something returns 201 (Week 5), so the docs must say 201.' },
    { q: 'Why does `found: false` for Coraline come back as 200 and not 404?', options: ['A bug', 'The book exists in Shelfie; the catalogue simply has no entry, which is a normal answer', 'Because 404 is only for routes'], answer: 1, why: '404 means the thing asked for (book 5) does not exist. It does; the extra information is just missing, and the client can show "no catalogue entry".' },
  ],
  misconception: {
    myth: 'Calling another API is just `file_get_contents($url)`; it works when I try it.',
    truth: 'It works while the other side is fast and healthy. Without a timeout, a slow API holds every one of your requests; without checks, an HTML error page or an empty answer turns into PHP warnings and a 500. Set a timeout, check status and JSON, keep only the fields you need, and answer 503 with a friendly message.',
  },
};
