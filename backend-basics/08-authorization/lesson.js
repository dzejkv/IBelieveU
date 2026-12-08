// Week 8 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 08).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-08'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-08', course: 'backend-basics', notes: 'notes.md',
  objective: 'Turn a permission matrix into checks: a reusable RoleMiddleware for whole endpoints, ownership checks in the services for single rows, the member id always taken from the token, and a log line for every refusal.',
  question: 'Lejla changes the number in `PUT /loans/4/return` to return Sara\'s book. Her token is valid and members may return books. Which part of the backend stops her, and why can no middleware do it?',
  explanation: `After Week 7 Shelfie knows **who** is calling, but every logged-in member can still do everything: delete books, read anyone's loans, borrow in someone else's name. **Authorization** decides, for every request, whether “this” member may do “this” to “this” object. Three questions, in order, and the first "no" stops the request before the route runs:

1. **Who are you?** \`AuthMiddleware\` (Week 7) → 401.
2. **May your role call this endpoint?** \`RoleMiddleware\` → 403. It needs only the URL and the token.
3. **Is this object yours?** The **service**, with the row from the database → 403. Then the business rules (Week 4) → 400, 404, 409.

Design comes first: a **permission matrix** lists every resource and role. Anything not in it is denied (**deny by default**), and nobody gets more than the job needs (**least privilege**). Shelfie uses **RBAC**, role-based access control with two roles, \`member\` and \`librarian\`, plus ownership rules. The role travels in the signed token (Week 7), never in the body; a role changed in the database counts from the member's next login.

\`RoleMiddleware\` is one class that takes the allowed roles as a constructor argument, so a librarian-only route gets one line: \`->addMiddleware(onlyFor([Roles::LIBRARIAN]))\`. Group middleware runs before route middleware, so **401 always comes before 403**.

The answer to the question: a middleware only sees the URL and the token. Whether loan 4 belongs to Lejla is in the database, so the **service** checks it: \`requireOwner($loan['member_id'], $actor, …)\` in \`LoanService::giveBack\` answers 403 “You can only return your own loans”. Changing an id in the URL to reach someone else's data is the most common API attack: **IDOR**, called **BOLA** (Broken Object Level Authorization, API1:2023) by OWASP. The same rule protects writes: when a member borrows, the service overwrites \`member_id\` with the id from the token instead of trusting the body. And one URL may return different data: \`GET /loans\` lists every loan for a librarian and only your own for a member.

Every 401 and 403 leaves a line in the log with the member, the role and the route, so a burst of refusals is easy to spot. Hiding a button in the frontend (Week 10) is only convenience: anyone can send the request with curl, so every rule must also be in the backend.`,
  terms: [
    { term: 'Permission matrix', def: 'A table of resources × roles saying who may do what. Written before the code; anything missing is denied.' },
    { term: 'RBAC', def: 'Role-based access control: members get roles, roles get permissions. Other models: permissions (`loans:delete`), ABAC (attributes), ReBAC (relations).' },
    { term: 'RoleMiddleware', def: '`new RoleMiddleware([Roles::LIBRARIAN])`: 403 unless the token\'s role is in the list (strict `in_array`, so a missing role is never allowed).' },
    { term: 'Ownership check', def: '`requireOwner($ownerId, $actor, $message)` in the service: a librarian passes, a member only for rows with their own id.' },
    { term: 'IDOR / BOLA', def: 'Reaching someone else\'s object by changing its id. OWASP API1:2023; access control is also #1 in the OWASP Top 10.' },
    { term: 'Mass assignment', def: 'Copying the whole body into a row lets a client set fields it should not (`role`, `member_id`). Shelfie lists writable columns and overwrites ids from the token.' },
  ],
  diagrams: [{
    title: 'Three questions, three places',
    steps: [
      { label: 'Request', sub: '`PUT /loans/4/return`' },
      { label: 'AuthMiddleware', sub: 'valid token? else 401', kind: 'ext' },
      { label: 'RoleMiddleware', sub: 'role allowed? else 403', kind: 'ext' },
      { label: 'Service', sub: 'your loan? else 403' },
      { label: 'Business rules', sub: 'already back? 409' },
      { label: 'Route answers', sub: '200 + late fee', kind: 'ok' },
    ],
    note: 'Each check sits where it has the information it needs: the token, the route and the role, or the row itself.',
  }],
  walkthroughIntro: 'Set the lab to this week and reset it: `./backend-basics/lab/lab.sh week 8`, then `./backend-basics/lab/lab.sh reset`. Log in as Lejla, Sara, Omar and Vedran (test-only password `shelfie-lab-pass`) and keep four tokens; in Postman, one environment variable per member.',
  walkthrough: [
    { actor: 'Lejla', screen: 'terminal', action: '`DELETE /books/6` with her token; then without any token; then Vedran sends the same request.', expected: '403 `{"error":"You do not have permission to do this"}`; 401 `Missing authentication token` (the token is checked first); Vedran: 200 `{"message":"Book deleted"}`.' },
    { actor: 'Lejla', screen: 'terminal', action: '`PUT /loans/4/return` (Sara\'s loan). Then Sara sends it.', expected: '403 `{"error":"You can only return your own loans"}`, from `LoanService`, after the loan was read. Sara: 200 with `"days_late":10,"late_fee":2`.' },
    { actor: 'Lejla', screen: 'terminal', action: '`GET /members/3/loans`, `GET /members/9/loans`, `GET /members/1/loans`. Then Vedran asks for `GET /members/9/loans`.', expected: '403 `You can only see your own loans` for 3 **and** for 9: the check runs before the lookup, so Lejla cannot even learn that member 9 does not exist. Her own: 200 with Dune and Matilda. Vedran: 404 `Member 9 not found`.' },
    { actor: 'Omar', screen: 'terminal', action: '`POST /loans` with `{"member_id":3,"book_id":4}`.', expected: '201 with `"member_id":2,"member":"Omar Kurtovi\\u0107"`: the service replaced Sara\'s id with Omar\'s from the token. Overwrite, do not trust.' },
    { actor: 'Sara, Vedran', screen: 'terminal', action: '`GET /loans` with Sara\'s token, then with Vedran\'s.', expected: 'Sara: 1 loan (her Coraline). Vedran: all 5 loans, including the one Omar just made. Same URL, different data, filtered in SQL (`WHERE l.member_id = :member`).' },
    { actor: 'Vedran', screen: 'terminal', action: '`POST /members` with `{"name":"Ana Perić","email":"ana@shelfie.test"}`; Lejla tries the same with `ana2@shelfie.test`. Then try to log in as Ana with any password.', expected: 'Vedran: 201, Ana is a walk-in member. Lejla: 403. Ana\'s login: 401 `Invalid email or password`: she has no password (`password_hash` is NULL), so she cannot log in until she registers online.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh logs`', expected: 'One line per refusal, e.g. `ERROR DELETE /books/6 403 member=1 role=member You do not have permission to do this` and `ERROR PUT /loans/4/return 403 member=1 role=member You can only return your own loans`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/middleware/RoleMiddleware.php', text: `class RoleMiddleware
{
    public function __construct(private array $allowedRoles) {}

    public function before(array $params): void
    {
        $role = Flight::get('member')['role'] ?? null;
        if (!in_array($role, $this->allowedRoles, true)) {   // strict, and a missing role is never in the list
            throw new Forbidden('You do not have permission to do this');
        }
    }
}` },
      { label: 'PHP · backend/rest/routes/routes.php (one line per protected route)', text: `Flight::route('DELETE /books/@id:[0-9]+', function ($id) {
    Flight::books()->remove((int) $id);
    Flight::json(['message' => 'Book deleted']);
})->addMiddleware(onlyFor([Roles::LIBRARIAN]));

Flight::route('PUT /loans/@id:[0-9]+/return', function ($id) {
    Flight::json(Flight::loans()->giveBack((int) $id, actor()));   // the service checks ownership
});` },
      { label: 'PHP · backend/utils/Roles.php and LoanService (ownership, identity from the token)', text: `function requireOwner(int $ownerId, ?array $actor, string $message): void
{
    if ($actor === null || $actor['role'] === Roles::LIBRARIAN) {
        return;
    }
    if ($ownerId !== (int) $actor['id']) {
        throw new Forbidden($message);
    }
}

// LoanService::borrow()
if ($actor !== null && $actor['role'] !== Roles::LIBRARIAN) {
    $data['member_id'] = $actor['id'];   // a member always borrows for themselves
}` },
    ],
    tables: [
      { caption: 'Shelfie\'s permission matrix', head: ['Endpoint', 'member', 'librarian'], rows: [['`GET /books`, `/books/@id`, `/books/@id/catalogue`', 'yes', 'yes'], ['`DELETE /books/@id`', 'no (403)', 'yes'], ['`POST /members` (walk-in)', 'no (403)', 'yes'], ['`GET /members/@id/loans`', 'own id only', 'any'], ['`GET /loans`', 'own loans', 'all loans'], ['`POST /loans`', 'for themselves (body id replaced)', 'for anyone'], ['`PUT /loans/@id/return`', 'own loans only', 'any']] },
      { caption: 'Where each rule lives', head: ['Layer', 'Knows', 'Example', 'Status'], rows: [['AuthMiddleware', 'the token', 'no or expired token', '401'], ['RoleMiddleware', 'route + role', 'member deletes a book', '403'], ['Service (ownership)', 'route + member + the row', 'Lejla returns Sara\'s loan', '403'], ['Service (rules)', 'everything + the rules', 'the loan is already back', '409'], ['Frontend', 'what to show', 'hide Delete for members', 'none: only convenience']] },
    ],
  },
  lab: {
    prerequisites: prereqs(8, 'Keep a token for Omar, Sara and Vedran (test-only password `shelfie-lab-pass`).'),
    start: { head: ['Member', 'Role', 'Loans'], rows: [['1 Lejla Hadžić', 'member', 'loans 1 (Dune) and 2 (Matilda), active'], ['2 Omar Kurtović', 'member', 'loan 3 (The Hobbit), returned'], ['3 Sara Jukić', 'member', 'loan 4 (Coraline), 10 days late'], ['4 Vedran Marić', 'librarian', 'none']] },
    steps: [
      { actor: 'Sara', do: '`GET /members/1/loans`, then `PUT /loans/1/return`.', predict: 'Which layer answers each one?' },
      { actor: 'You', do: 'Promote Omar in the database: `./backend-basics/lab/lab.sh sql "UPDATE members SET role = \'librarian\' WHERE id = 2"`. With Omar\'s **old** token send `DELETE /books/6`. Then log him in again and repeat with the new token.', predict: 'Does the old token know about the promotion?' },
      { actor: 'You', do: '`PUT /loans/4/return` without a token, and with Lejla\'s token.' },
      { actor: 'Vedran', do: '`POST /loans` with `{"member_id":3,"book_id":4}`.', predict: 'Whose loan is it this time?' },
    ],
    expected: [{ head: ['Request', 'Status', 'Body'], rows: [['Sara reads Lejla\'s loans', '403', 'You can only see your own loans (service)'], ['Sara returns Lejla\'s loan', '403', 'You can only return your own loans (service)'], ['Omar, old token, DELETE', '403', 'You do not have permission to do this: the token still says `member`'], ['Omar, new token, DELETE', '200', '`{"message":"Book deleted"}`'], ['Return without a token', '401', 'Missing authentication token'], ['Lejla returns loan 4', '403', 'You can only return your own loans'], ['Vedran lends to Sara', '201', '`"member_id":3,"member":"Sara Juki\\u0107"`: a librarian\'s `member_id` counts (Sara had 1 active loan, so the limit of 2 allows it)']] }],
    explain: 'The role is read from the token, so a promotion (or a removal!) counts only after the next login, or at the latest when the old token expires after one hour. That is the price of keeping no sessions; apps that need instant changes read the role from the database on every request or keep tokens very short.',
  },
  checks: [
    { predict: true, q: 'A member sends `DELETE /books/6` **without** a token. 401 or 403?', options: ['403: members may not delete books', '401: the token is checked first', '404'], answer: 1, why: 'AuthMiddleware runs in the group, before the route\'s RoleMiddleware. Observed: 401 “Missing authentication token”. 401 always comes before 403.' },
    { q: 'Why does Lejla get 403 (not 404) for `GET /members/9/loans`, a member that does not exist?', options: ['A bug', 'The ownership check runs before the lookup, so the answer reveals nothing about other ids', 'Member 9 is a librarian'], answer: 1, why: 'For a member, any id but their own is 403, whether or not it exists. A librarian, who may see everyone, gets the real 404.' },
    { q: 'Omar sends `{"member_id":3,"book_id":4}` to `POST /loans`. What does the service do with `member_id`?', options: ['Rejects the request with 400', 'Uses 3: Sara gets the loan', 'Replaces it with 2, Omar\'s id from the token'], answer: 2, why: 'Observed: 201 with `"member_id":2`. Identity comes from the signed token; the body is untrusted. Only a librarian\'s `member_id` counts.' },
  ],
  misconception: {
    myth: 'If the frontend hides the Delete button from members, members cannot delete books.',
    truth: 'Hiding a button is convenience. Anyone can send `DELETE /books/6` with curl or Postman in ten seconds, or un-hide the button in DevTools. The backend must refuse it (403), and it does whether the button is visible or not.',
  },
};
