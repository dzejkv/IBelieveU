// Week 2 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 02).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-02'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-02', course: 'backend-basics', notes: 'notes.md',
  objective: 'Write typed PHP that compares safely with `===`, returns JSON, and explain why PHP forgets everything between requests. Then place any piece of backend code in the right layer: route, service or DAO.',
  question: 'A PHP page adds 1 to a counter on every visit. Why does it say 1 every single time?',
  explanation: `PHP runs **on the server, once per request**. The web server hands the \`.php\` file to PHP, PHP runs it from the first line to the last, and whatever it prints becomes the response body. The browser receives only that output, never the code.

When the response is sent, every variable is thrown away. That is the answer to the question, and it is called **shared-nothing**: the next request starts from zero. Anything that must survive goes somewhere outside the script: a database (from Week 3), a session, or a token the client sends back.

Two habits make PHP predictable. Put \`declare(strict_types=1);\` at the top of every file, so a typed function refuses a string instead of quietly converting it (it applies to the calls made **in that file**). And compare with \`===\`, which checks type and value, because \`==\` converts first and gives surprising answers (see the lab).

A backend grows best in three **layers**, each with one job: **routes** speak HTTP, **services** hold the rules, the **DAO** is the only code that touches the database. A request goes down through them and the answer comes back up.`,
  terms: [
    { term: 'Shared-nothing', def: 'Each request runs the script from scratch with empty variables. State lives in a database, a session or a token, never in a variable.' },
    { term: 'strict_types', def: '`declare(strict_types=1);` as the first statement: typed calls made in this file reject the wrong type with a `TypeError` instead of converting it.' },
    { term: '== vs ===', def: '`==` converts types before comparing (`"7" == 7` is true); `===` also compares the type (`"7" === 7` is false). Use `===`.' },
    { term: 'match', def: 'An expression that returns a value, compares with `===`, needs no `break`, and throws if nothing matches and there is no `default`.' },
    { term: 'json_encode', def: 'Turns a PHP array into JSON text: an associative array becomes an object, a list becomes an array, `null` stays `null`.' },
    { term: 'Tier vs layer', def: 'A tier is where code runs (browser, PHP server, MySQL server). A layer is how the backend code is split (routes, services, DAO).' },
  ],
  diagrams: [{
    title: 'The three layers of the Shelfie backend',
    steps: [
      { label: 'Route', sub: 'HTTP in, JSON out' },
      { label: 'Service', sub: 'rules: max 2 loans' },
      { label: 'DAO', sub: 'the only SQL', kind: 'db' },
      { label: 'MySQL', sub: 'the data tier', kind: 'db' },
    ],
    note: 'Calls only go down one layer at a time, and results come back up. A route never runs SQL; a DAO never decides a rule.',
  }],
  walkthroughIntro: 'Reset the lab. The Week 2 scripts are in `backend-basics/lab/app/week2/`; `lab.sh php` runs a file inside the app container.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: 'Call the counter three times with a cookie jar: `curl -b jar -c jar http://127.0.0.1:8250/week2/counter.php` (repeat it).', expected: '`plain_variable` is **1** every time; `session` goes 1, 2, 3. The plain variable starts at 0 on every request; the session is stored on the server and found again by the cookie.' },
    { actor: 'You', screen: 'terminal', action: 'Call it once more **without** the cookie jar.', expected: '`{"plain_variable":1,"session":1}`: no cookie, so the server sees a new visitor.' },
    { actor: 'You', screen: 'terminal', action: '`curl -s http://127.0.0.1:8250/week2/counter.php | grep -c "<?php"`', expected: '**0**: the response has the output, not the code.' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php week2/compare.php`', expected: '`"7" == 7`, `"7.0" == "7"`, `null == 0`, `"" == null` and `"0" == false` are all **true** with `==` and all **false** with `===`. Only `"abc" == 0` is false both ways (PHP 8 compares it as text).' },
    { actor: 'You', screen: 'terminal', action: '`./backend-basics/lab/lab.sh php week2/late-fee.php`', expected: '€0.00 for 0 and 2 days, €0.25 for 3, €2.00 for 10, €5.00 for 40, an exception for -1, and a `TypeError` for the string `"10"`.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'PHP · backend/utils/fees.php (Shelfie\'s late fee rule)', text: `declare(strict_types=1);

const GRACE_DAYS = 2;
const FEE_PER_DAY = 0.25;
const FEE_CAP = 5.00;

function lateFee(int $daysLate): float
{
    if ($daysLate < 0) {
        throw new InvalidArgumentException('Days late cannot be negative');
    }
    return match (true) {
        $daysLate <= GRACE_DAYS => 0.0,
        default => min(FEE_CAP, ($daysLate - GRACE_DAYS) * FEE_PER_DAY),
    };
}` },
      { label: 'Output · week2/late-fee.php', text: `  0 days late: €0.00
  2 days late: €0.00
  3 days late: €0.25
 10 days late: €2.00
 40 days late: €5.00
 -1 days late: Days late cannot be negative
lateFee("10"): TypeError
{"member":"Sara Jukić","book":"Coraline","days_late":10,"fee":2,"returned":null}` },
    ],
    tables: [
      { caption: 'Which layer does it belong to?', head: ['Code', 'Layer', 'Why'], rows: [['`SELECT * FROM loans WHERE member_id = :member`', 'DAO', 'SQL lives only in the DAO'], ['A member may hold at most 2 books', 'Service', 'a business rule'], ['Read `@id` from `/books/@id`', 'Route', 'it comes from the URL'], ['The late fee for 10 days', 'Service', 'a calculation'], ['Answer with status 201', 'Route', 'status codes are HTTP']] },
      { caption: 'PHP features used all course', head: ['Feature', 'Example'], rows: [['Null coalescing', '`$q = $_GET[\'q\'] ?? null;`'], ['Interpolation', '`"Book $id not found"` (double quotes only)'], ['Join strings', '`\'€\' . number_format($fee, 2)` (`.` not `+`)'], ['Typed function', '`function lateFee(int $daysLate): float`'], ['Exception', '`throw new InvalidArgumentException(\'…\');`']] },
    ],
  },
  lab: {
    prerequisites: prereqs(2),
    start: { head: ['File', 'What it does'], rows: [['`week2/counter.php`', 'counts visits two ways'], ['`week2/compare.php`', 'six comparisons, `==` and `===`'], ['`week2/late-fee.php`', 'the late fee for six cases, then JSON']] },
    steps: [
      { actor: 'You', do: 'Before running `compare.php`, write down true or false for each `==`.', predict: 'How many of the six `==` comparisons are true?' },
      { actor: 'You', do: 'Run `compare.php` and compare with your guesses.' },
      { actor: 'You', do: 'Run `late-fee.php`.', predict: 'The JSON for `"fee"` when the fee is `2.0`: is it `2.0`, `2` or `"2.00"`?' },
      { actor: 'You', do: 'In `late-fee.php` (the file that makes the call), remove `declare(strict_types=1);` and run it again. Then put it back.' },
    ],
    expected: [
      { head: ['Check', 'Observed'], rows: [['`==` comparisons that are true', '5 of 6 (only `"abc" == 0` is false)'], ['`===` comparisons that are true', '0 of 6'], ['`"fee"` in the JSON', '`2` (a float with no fraction prints as 2)'], ['`lateFee("10")` with strict types', '`TypeError`'], ['`lateFee("10")` without them', 'no error: the `TypeError` line is gone'], ['The counter\'s plain variable', 'always 1']] },
    ],
    explain: 'Without `strict_types`, PHP quietly turns `"10"` into 10 and the call succeeds, so a wrong type can slip through unnoticed. A display value like `€2.00` is formatting: keep the number a number and format it only where you print it.',
  },
  checks: [
    { predict: true, q: 'What does `"0" == false` give in PHP 8, and `"0" === false`?', options: ['true, then false', 'false, then false', 'true, then true'], answer: 0, why: 'Observed in compare.php: `"0"` is falsy, so `==` says true; `===` sees a string and a bool.' },
    { q: 'A script stores a new loan in an array during one request. Where is it in the next request?', options: ['Still in the array', 'Gone: every request starts with empty variables', 'In the session automatically'], answer: 1, why: 'Shared-nothing: the counter\'s plain variable was 1 on every call. Keep data in a database or a session.' },
    { q: 'Where does "a member may hold at most 2 books" belong?', options: ['In the route', 'In the service', 'In the DAO'], answer: 1, why: 'It is a business rule. The DAO only answers how many loans a member has; the service decides.' },
  ],
  misconception: {
    myth: 'Data sent with POST is hidden, so it is secure.',
    truth: 'POST only keeps the data out of the URL. Without HTTPS anyone on the network can read it, and anyone can send any POST with `curl`. Security comes from HTTPS, from checking every value on the server, and from escaping output.',
  },
};
