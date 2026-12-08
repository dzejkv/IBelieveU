// Week 3 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 03).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-03'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-03', course: 'backend-basics', notes: 'notes.md',
  objective: 'Connect PHP to MySQL with PDO, stop SQL injection with prepared statements, and build a data access layer: one shared parent class with generic CRUD and one small DAO per table, including an all-or-nothing transaction.',
  question: 'A login box looks a user up by email. Someone types `\' OR \'1\'=\'1`. Why does one version of the code return every member and the other none?',
  explanation: `A **DAO** (Data Access Object) is the one class per table that holds all of that table's SQL. The rest of the backend calls methods with clear names, such as \`findById(2)\` or \`markOnLoan(6)\`, and never writes SQL itself. Shelfie has three: \`MemberDao\`, \`BookDao\` and \`LoanDao\`, all extending one \`BaseDao\`.

**PDO** is PHP's database extension. You open one connection with a **DSN** (driver, host, database, character set) and two options worth setting every time: \`ERRMODE_EXCEPTION\`, so a failed query throws instead of returning \`false\`, and \`FETCH_ASSOC\`, so rows come back as arrays keyed by column name.

Now the question. When the typed text is **glued into the SQL string**, the quote in it closes the email, and \`OR '1'='1'\` becomes part of the query: it is always true, so every row comes back. That is **SQL injection**. A **prepared statement** sends the SQL with a placeholder (\`:email\`) first and the value separately, so the value can only ever be compared as text. No member has that email, so you get nothing.

Two more things belong in the DAO. A change that must not be split, such as "take the book off the shelf **and** record the loan", runs in a **transaction**: commit saves both, an exception rolls both back. And "take it only if it is free" is one statement, \`UPDATE … WHERE on_loan = 0\`, whose row count tells you whether you got it.`,
  terms: [
    { term: 'DSN', def: '`mysql:host=…;dbname=shelfie;charset=utf8mb4`: which driver, server, database and character set PDO opens. `utf8mb4` stores every letter, including č and ć.' },
    { term: 'Prepared statement', def: '`prepare()` sends SQL with placeholders, `execute([...])` sends the values. Values can never change the query.' },
    { term: 'fetch / fetchAll / rowCount', def: '`fetch()` one row or **false**; `fetchAll()` all rows or `[]`; `rowCount()` how many rows an INSERT, UPDATE or DELETE changed.' },
    { term: 'lastInsertId', def: 'The id MySQL gave the row you just inserted. PDO returns it as a **string**; cast it with `(int)`.' },
    { term: 'Writable columns', def: 'Column names cannot be placeholders, so the generic `insert()` only uses keys from the DAO\'s own list and drops the rest.' },
    { term: 'Transaction', def: '`beginTransaction()` … `commit()`, or `rollBack()` on failure: several changes are saved together or not at all.' },
  ],
  diagrams: [{
    title: 'Where a value goes in each version',
    steps: [
      { label: 'Glued', sub: '`"… email = \'$typed\'"`', kind: 'stop' },
      { label: 'Query changed', sub: '4 rows found', kind: 'stop' },
      { label: 'Prepared', sub: '`email = :email`', kind: 'db' },
      { label: 'Value compared as text', sub: 'NULL: no such member', kind: 'ok' },
    ],
    note: 'The fix is not "escape the quotes yourself". It is to never put a value into the SQL text at all.',
  }],
  walkthroughIntro: 'Reset the lab. Both scripts live in `backend-basics/lab/app/backend/scripts/` and leave the data as they found it.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php backend/scripts/injection-demo.php`', expected: '`Glued SQL:  SELECT name FROM members WHERE email = \'\' OR \'1\'=\'1\'`, then `Rows found: 4` (every member) and `Prepared:   NULL`.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php backend/scripts/try-dao.php` and read the first four lines.', expected: '4 members and 6 books; book 2 is The Hobbit with `"year":1937` and `"on_loan":0` as **numbers**; book 99 is `NULL`; on the shelf: Frankenstein, The Hobbit, The Little Prince.' },
    { actor: 'You', screen: 'terminal', action: 'Read the insert lines. The script passed an extra `is_admin` key.', expected: '`Inserted member id: 5 (integer)` and `Its columns: id, name, email, joined_on`: `is_admin` never reached the SQL.' },
    { actor: 'You', screen: 'terminal', action: 'Read the update and delete lines.', expected: '`update() changed: 1 row`, then the same update again: **0 rows** (MySQL counts only rows that really changed), then `delete() removed: 1 row`.' },
    { actor: 'You', screen: 'terminal', action: 'Read the last four lines.', expected: '`markOnLoan` on Dune (already out) changes **0** rows, on The Hobbit **1**. The loan for member 99 is refused with SQLSTATE 23000 (foreign key), and Frankenstein is back to `on_loan 0`: the rollback undid the first step.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/rest/dao/BaseDao.php (the shared part, shortened)', text: `protected static function db(): PDO
{
    return self::$pdo ??= new PDO(Config::dsn(), Config::get('DB_USER'), Config::get('DB_PASSWORD'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}

protected function row(string $sql, array $params = []): ?array
{
    $stmt = self::db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetch() ?: null;          // PDO says false; callers get null
}

public function insert(array $data): int
{
    $data = $this->onlyWritable($data);      // keeps only this table's own column list
    $cols = array_keys($data);
    $this->run("INSERT INTO {$this->table} (" . implode(', ', $cols) . ') VALUES (:' . implode(', :', $cols) . ')', $data);
    return (int) self::db()->lastInsertId();
}

public function transaction(callable $work): mixed
{
    self::db()->beginTransaction();
    try { $result = $work(); self::db()->commit(); return $result; }
    catch (Throwable $e) { self::db()->rollBack(); throw $e; }
}` },
      { label: 'PHP · a child DAO is short (BookDao.php)', text: `class BookDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('books', ['title', 'author', 'year']);   // on_loan is not writable from outside
    }

    /** Takes the book off the shelf in one statement. 0 rows changed = it was already out. */
    public function markOnLoan(int $id): int
    {
        return $this->run('UPDATE books SET on_loan = 1 WHERE id = :id AND on_loan = 0', ['id' => $id]);
    }
}` },
    ],
    tables: [
      { caption: 'The config, kept out of the code', head: ['Setting', 'Comes from', 'In the lab'], rows: [['`DB_HOST`', 'environment variable', '`backend-lab-db`'], ['`DB_USER`', 'environment variable', '`shelfie_app` (not root)'], ['`DB_PASSWORD`', 'environment variable', 'set by `lab.sh`, never in a file in Git']] },
      { caption: 'What the app account may do', head: ['Statement', 'Allowed'], rows: [['SELECT, INSERT, UPDATE, DELETE', 'yes'], ['`DROP TABLE loans`', 'no: ERROR 1142']] },
    ],
  },
  lab: {
    prerequisites: prereqs(3),
    start: { head: ['Table', 'Rows'], rows: [['`members`', '4'], ['`books`', '6 (Dune, Matilda and Coraline are out)'], ['`loans`', '4 (3 still open)']] },
    steps: [
      { actor: 'You', do: 'Run `injection-demo.php`.', predict: 'How many rows will the glued query return, and what will the prepared one return?' },
      { actor: 'You', do: 'Run `try-dao.php`.', predict: 'The same `update()` runs twice. What does the second one report?' },
      { actor: 'You', do: 'Try to drop a table as the app account: `docker exec -it backend-lab-db mysql -ushelfie_app -plab-only-app shelfie -e "DROP TABLE loans"`' },
      { actor: 'You', do: 'Check that the script cleaned up: `./backend-basics/lab/lab.sh sql "SELECT COUNT(*) FROM members WHERE id > 4"`' },
    ],
    expected: [{ head: ['Check', 'Observed'], rows: [['Glued query', '`Rows found: 4`'], ['Prepared query', '`NULL`'], ['New member id', '`5 (integer)` after the `(int)` cast'], ['Second identical update', '0 rows'], ['`markOnLoan` on a book that is out', '0 rows'], ['Loan for member 99', 'refused, SQLSTATE 23000; Frankenstein `on_loan` stays 0'], ['`DROP TABLE` as `shelfie_app`', 'ERROR 1142'], ['Members with id > 4 afterwards', '0']] }],
    explain: 'Two layers of protection, each with its own job: prepared statements keep values out of the SQL, and a database account with only the rights it needs limits the damage if something still goes wrong.',
  },
  checks: [
    { predict: true, q: 'The glued query receives `\' OR \'1\'=\'1` as the email. How many of the 4 members does it return?', options: ['0', '1', '4'], answer: 2, why: 'Observed: `Rows found: 4`. The typed text closed the quote and added a condition that is always true.' },
    { q: 'What does PDO\'s `fetch()` return when no row matches?', options: ['`null`', '`false`', 'an empty array'], answer: 1, why: '`false`. Shelfie\'s `row()` turns it into `null` with `?: null`, which is why book 99 printed `NULL`.' },
    { q: 'Why does `insert()` drop the `is_admin` key instead of putting it in a placeholder?', options: ['Placeholders cannot hold numbers', 'Column names cannot be placeholders, so only known columns may reach the SQL', 'MySQL has no booleans'], answer: 1, why: 'Values go in placeholders; column names are written into the SQL text. A key from a request must never become a column name.' },
  ],
  misconception: {
    myth: 'Escaping the quotes in user input is enough to stop SQL injection.',
    truth: 'Hand-made escaping misses cases (other encodings, numbers without quotes, LIKE patterns). Prepared statements solve it at the root: the SQL is fixed before any value arrives, so no value can change it.',
  },
};
