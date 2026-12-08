// Week 5 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 05).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-05'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-05', course: 'backend-basics', notes: 'notes.md',
  objective: 'Put a REST API on top of the services with a micro-framework: one entry point, routes that read path, query and JSON input, the right status code for every answer, and one error handler that turns every exception into the same JSON shape.',
  question: 'The database goes down in the middle of a request. What should the visitor see, and what should only you see?',
  explanation: `The **presentation layer** is the backend's front door. A route reads the request, calls **one** service method and answers with JSON and a status code. It holds no SQL and no rules; Weeks 3 and 4 already did that work.

Shelfie uses **FlightPHP**, a micro-framework: it matches a method and a path to a function, gives you the request's input and sends JSON. **Composer** installs it: \`composer.json\` and \`composer.lock\` go into Git, the \`vendor/\` folder does not (\`composer install\` rebuilds it). Every URL that is not a real file goes to **one entry point**, \`backend/index.php\` (under Apache an \`.htaccess\` rewrite does this; in the lab, \`server.php\`).

**REST** names things with plural nouns and lets the method be the verb: \`GET /books/2\`, \`POST /loans\`, \`PUT /loans/4/return\`. The path identifies one thing, the query string filters a list (\`?available=1\`), and the JSON body carries the data of a POST or PUT.

The answer to the question: an **error handler** in \`index.php\` catches every exception no route caught. A service error already knows its status (400, 404, 409) and a message written for users, so it is passed on. Anything else, such as a dead database, becomes a plain **500** with a general message, and the real details go only to the server log, never to the visitor.`,
  terms: [
    { term: 'Front controller', def: 'The single file every API request enters through: `backend/index.php`. `Flight::start()` is its last line.' },
    { term: 'Route', def: '`Flight::route(\'GET /books/@id:[0-9]+\', fn($id) => …)`: a method, a path pattern and the function that answers it.' },
    { term: 'Path, query, body', def: '`@id` in the path identifies one thing; `Flight::request()->query` filters a list; `Flight::request()->data->getData()` is the JSON body (needs `Content-Type: application/json`).' },
    { term: 'Flight::json', def: 'Sends an array as JSON with the right header; the second argument is the status: `Flight::json($loan, 201)`.' },
    { term: 'Error handler', def: '`Flight::map(\'error\', …)`: one place that turns every uncaught exception into `{"error": "…"}` with the right status.' },
    { term: '405', def: 'The path exists, but not with that method (`PATCH /books/2`). Shelfie maps `methodNotFound` so it is JSON too.' },
  ],
  diagrams: [{
    title: 'An exception travels up to one handler',
    steps: [
      { label: 'Service throws', sub: '`Conflict` 409' },
      { label: 'Route', sub: 'no try/catch' },
      { label: 'Flight error handler', sub: '`index.php`', kind: 'ext' },
      { label: 'HttpError', sub: 'its status + message', kind: 'ok' },
      { label: 'Anything else', sub: '500 + log only', kind: 'stop' },
    ],
    note: 'One handler instead of a try/catch in every route: a forgotten catch can no longer leak a stack trace.',
  }],
  walkthroughIntro: 'Reset the lab. Send each request with `curl -i` (add `-H "Content-Type: application/json" -d \'…\'` for a body) or from Postman, and read the status before the body.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: '`GET /books/2`, then `GET /books/99`, then `GET /books/abc`.', expected: '200 with The Hobbit; 404 `{"error":"Book 99 not found"}` (the service); 404 `{"error":"No route for GET \\/books\\/abc"}` (`abc` does not match `[0-9]+`, so no route ran).' },
    { actor: 'You', screen: 'terminal', action: '`GET /books?available=1` and `GET /books?q=the`, then `GET /books?q=a`.', expected: 'Frankenstein, The Hobbit, The Little Prince; then The Hobbit, The Little Prince; then 400 `{"error":"q must be 2 to 50 characters"}`.' },
    { actor: 'Omar', screen: 'terminal', action: '`POST /loans` with `{"member_id":2,"book_id":2}`, then the same request again.', expected: '**201** with the new loan (`"due_on":"2026-11-27"`, `"member":"Omar Kurtovi\\u0107"`), then **409** `{"error":"The Hobbit is already on loan"}`.' },
    { actor: 'Sara', screen: 'terminal', action: '`PUT /loans/4/return`, then again.', expected: '200 with `"days_late":10,"late_fee":2`, then 409 `{"error":"Loan 4 was already returned on 2026-11-13"}`.' },
    { actor: 'You', screen: 'terminal', action: '`PATCH /books/2`, and `POST /members` with a JSON body but **without** the `Content-Type` header.', expected: '405 `{"error":"PATCH is not allowed on \\/books\\/2"}`; 400 `{"error":"name is required"}`: without the header the body was not read as JSON.' },
    { actor: 'You', screen: 'terminal', action: '`docker stop backend-lab-db`, then `GET /books`, then `./backend-basics/lab/lab.sh logs`. Start the database again afterwards: `docker start backend-lab-db`.', expected: '500 `{"error":"Something went wrong on the server"}` for the visitor; the log holds the `PDOException` with the real cause.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/rest/routes/routes.php (three of the routes)', text: `Flight::route('GET /books/@id:[0-9]+', function ($id) {
    Flight::json(Flight::books()->get((int) $id));
});

Flight::route('POST /loans', function () {
    Flight::json(Flight::loans()->borrow(Flight::request()->data->getData()), 201);
});

Flight::route('PUT /loans/@id:[0-9]+/return', function ($id) {
    Flight::json(Flight::loans()->giveBack((int) $id));
});` },
      { label: 'PHP · the error handler (backend/index.php)', text: `Flight::map('error', function (Throwable $e) {
    $known = $e instanceof HttpError;
    if (!$known) {
        error_log(get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());   // for you only
    }
    Flight::response()->clearBody()->status($known ? $e->status() : 500)
        ->header('Content-Type', 'application/json')
        ->write(json_encode(['error' => $known ? $e->getMessage() : 'Something went wrong on the server']))
        ->send();
});` },
      { label: 'Apache · backend/.htaccess (what server.php does in the lab)', text: `RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]` },
    ],
    tables: [
      { caption: 'The Shelfie API', head: ['Method and path', 'Does', 'Success', 'Errors'], rows: [['`GET /books`', 'list; `?available=1`, `?q=text`', '200', '400'], ['`GET /books/@id`', 'one book', '200', '404'], ['`DELETE /books/@id`', 'remove a never-lent book', '200', '404, 409'], ['`POST /members`', 'join', '201', '400, 409'], ['`GET /members/@id/loans`', 'a member\'s loans', '200 (maybe `[]`)', '404'], ['`POST /loans`', 'borrow', '201', '400, 404, 409'], ['`PUT /loans/@id/return`', 'return, with the late fee', '200', '404, 409']] },
      { caption: 'Composer files', head: ['File', 'Holds', 'In Git?'], rows: [['`composer.json`', 'what the project needs (`flightphp/core ^3.0`)', 'yes'], ['`composer.lock`', 'the exact versions installed (3.19.5)', 'yes'], ['`vendor/`', 'the downloaded code', 'no: `composer install`']] },
    ],
  },
  lab: {
    prerequisites: prereqs(5, 'Postman, or `curl` in a terminal.'),
    start: { head: ['Book', 'State'], rows: [['1 Dune, 3 Matilda, 5 Coraline', 'on loan'], ['2 The Hobbit', 'on the shelf, lent before (loan history)'], ['4 The Little Prince', 'on the shelf'], ['6 Frankenstein', 'on the shelf, never lent']] },
    steps: [
      { actor: 'You', do: 'Send `DELETE /books/2`, `DELETE /books/3` and `DELETE /books/6`.', predict: 'Write the status of each before you send it.' },
      { actor: 'Lejla', do: '`POST /loans` with `{"member_id":1,"book_id":4}`.' },
      { actor: 'Sara', do: '`POST /loans` with `{"member_id":3,"book_id":4,"due_on":"2027-12-31"}`.', predict: 'Which due date comes back?' },
      { actor: 'You', do: '`GET /members/4/loans`, then `GET /members/9/loans`.' },
      { actor: 'You', do: '`POST /members` with `{"name":"Ana Perić","email":"ANA@shelfie.test"}`, then the same body again.' },
    ],
    expected: [{ head: ['Request', 'Status', 'Body'], rows: [['`DELETE /books/2`', '409', 'The Hobbit has loan history and cannot be deleted'], ['`DELETE /books/3`', '409', 'Matilda is on loan'], ['`DELETE /books/6`', '200', '`{"message":"Book deleted"}`'], ['Lejla borrows book 4', '409', 'Lejla Hadžić already has 2 books; return one first'], ['Sara borrows book 4', '201', '`"due_on":"2026-11-27"` (her date was ignored)'], ['`GET /members/4/loans`', '200', '`[]`: Vedran exists, no loans'], ['`GET /members/9/loans`', '404', 'Member 9 not found'], ['First `POST /members`', '201', 'id 5, `"email":"ana@shelfie.test"`, `"joined_on":"2026-11-13"`'], ['Second `POST /members`', '409', 'ana@shelfie.test is already a member']] }],
    explain: 'In the raw JSON, PHP writes `ć` as `\\u0107` and `/` as `\\/`. Both are valid JSON; any client that parses the body gets the original text back.',
  },
  checks: [
    { predict: true, q: '`POST /loans` succeeds. Which status should it return?', options: ['200 OK', '201 Created', '204 No Content'], answer: 1, why: 'A new loan exists: `Flight::json($loan, 201)`. Observed: 201 with the saved loan.' },
    { q: 'Why does `/members/4/loans` answer `200 []` but `/members/9/loans` `404`?', options: ['They are the same', 'Vedran exists with no loans; member 9 does not exist at all', 'A bug in the route'], answer: 1, why: 'An empty list is a correct answer about a real member. A missing member is a different answer, and the client should be able to tell them apart.' },
    { q: 'The database is down. What does the visitor get?', options: ['The PDOException message', 'A stack trace', '500 with a general message; the details go to the log'], answer: 2, why: 'Observed: `{"error":"Something went wrong on the server"}`. SQL, file paths and stack traces would help an attacker.' },
  ],
  misconception: {
    myth: 'Every route needs its own try/catch to return clean errors.',
    truth: 'Copying try/catch into every route is how one gets forgotten. Let services throw, keep routes to one line of work, and handle every exception once in `Flight::map(\'error\')`.',
  },
};
