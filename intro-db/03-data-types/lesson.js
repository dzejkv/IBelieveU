// Week 3 of "Intro to dB". Every result here was observed in the lab (intro-db/lab/check-labs.sh, section 03).
import { PREREQS } from '../lab/prereqs.js';
import { visuals } from '../lab/visuals.js';

export default {
  id: 'intro-db-03', course: 'intro-db', notes: 'notes.md',
  ...visuals['intro-db-03'],   // the walkthrough, the playground and the predict challenge
  objective: 'Choose the most precise MySQL type for a column, and predict when MySQL will **refuse** a value and when it will quietly **change** it.',
  question: 'Why is `price` a `DECIMAL(6,2)` and not a `FLOAT`, and why is a postal code not an `INT`?',
  explanation: `A data type is a rule. Before MySQL stores a value it checks it against the column's type, and in **strict mode** (the default since MySQL 5.7) a value that does not fit is refused with an error. That is the loud kind of mistake, and it is the good kind.

The dangerous kind is quiet. A postal code typed into an \`INT\` column loses its leading zero. Three \`FLOAT\` values of 0.1 add up to 0.30000000447034836, so \`WHERE f = 0.1\` finds nothing. Numbers stored as text sort as 10, 100, 25, 9. Nothing fails, and the answer is simply wrong.

So ask about the **values**, not the column name. Will you calculate with it? Must it be exact? Does it always have the same length? Is it one moment in time, or a date on a calendar? Then pick the strictest type that fits, so the server can reject bad data at the door.`,
  terms: [
    { term: 'Strict mode', def: '`STRICT_TRANS_TABLES` in `sql_mode`: invalid values cause an error instead of a warning and a silently changed value.' },
    { term: 'Integer types', def: '`TINYINT` (1 byte, 0–255 unsigned), `SMALLINT` (2), `MEDIUMINT` (3), `INT` (4), `BIGINT` (8). `UNSIGNED` gives up negatives and doubles the positive range.' },
    { term: 'DECIMAL(p, s)', def: 'Exact: p digits in total, s of them after the point, so p − s before it. `DECIMAL(5,2)` holds up to 999.99. Use it for money.' },
    { term: 'FLOAT / DOUBLE', def: 'Approximate binary numbers (about 7 / 15 significant digits). Fast, but 0.1 cannot be stored exactly.' },
    { term: 'CHAR / VARCHAR / TEXT', def: '`CHAR(n)` fixed length, padded; `VARCHAR(n)` variable length up to n characters; `TEXT` for long text. n counts characters, not bytes.' },
    { term: 'DATETIME vs TIMESTAMP', def: '`DATETIME` stores a calendar date and clock time as given. `TIMESTAMP` stores one moment in UTC and converts it per session time zone; it ends on 2038-01-19.' },
    { term: 'ENUM / SET / JSON', def: '`ENUM`: exactly one value from a short fixed list. `SET`: any combination from a list. `JSON`: a validated document for data whose shape varies.' },
  ],
  diagrams: [{
    title: 'Choosing a type: ask about the values',
    steps: [
      { label: 'Whole number?', sub: 'smallest INT type that fits, UNSIGNED if never negative' },
      { label: 'Exact decimal or money?', sub: '`DECIMAL(p, s)`' },
      { label: 'A code or label made of digits?', sub: '`CHAR` / `VARCHAR`, never INT' },
      { label: 'A date or a moment?', sub: '`DATE`, `DATETIME`, `TIMESTAMP`', kind: 'db' },
      { label: 'A short fixed list?', sub: '`ENUM` (one) or `SET` (several)', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Reset the lab, open a prompt (`./intro-db/lab/lab.sh shell`), run `USE sandbox;` and create the test table from **Under the hood**. Then try each value.',
  walkthrough: [
    { actor: 'You', screen: 'mysql prompt', action: 'Put 300 into a `TINYINT UNSIGNED`: `INSERT INTO type_test (age) VALUES (300);`', expected: '`ERROR 1264`: Out of range value for column \'age\'. TINYINT UNSIGNED stops at 255.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Put 8 letters into `CHAR(5)`: `INSERT INTO type_test (code) VALUES (\'SARAJEVO\');`', expected: '`ERROR 1406`: Data too long for column \'code\'. A length is a rule, not a hint.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Try a date that does not exist: `INSERT INTO type_test (day) VALUES (\'2026-02-30\');`', expected: '`ERROR 1292`: Incorrect date value. `DATE` checks the calendar.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Store 123.456 and 1234.5 in `fee DECIMAL(5,2)`.', expected: '123.456 is stored as **123.46** (rounded to 2 places). 1234.5 fails with `ERROR 1264`: after rounding it needs 4 digits before the point, and 5 − 2 allows 3.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Store the postal code `\'07100\'` in `zip INT`, then read it back.', expected: '**7100**. No error, and the leading zero is gone for good.' },
    { actor: 'You', screen: 'mysql prompt', action: 'Insert 0.1 three times into both `f FLOAT` and `d DECIMAL(4,1)`, then `SELECT SUM(f), SUM(d)` and count `WHERE f = 0.1`.', expected: '`SUM(f)` = **0.30000000447034836**, `SUM(d)` = **0.3**. `WHERE f = 0.1` finds **0** rows; `WHERE d = 0.1` finds 3.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'SQL · the test table (in sandbox)', text: `USE sandbox;
CREATE TABLE type_test (
  age  TINYINT UNSIGNED,
  code CHAR(5),
  day  DATE,
  fee  DECIMAL(5,2),
  zip  INT,
  f    FLOAT,
  d    DECIMAL(4,1)
);` },
      { label: 'SQL · how Harmony chose its types', text: `minutes     SMALLINT UNSIGNED   -- whole, never negative, can pass 255
price       DECIMAL(6,2)        -- money must be exact: up to 9999.99
email       VARCHAR(100)        -- length varies
birth_date  DATE                -- a day, no time
starts_at   DATETIME            -- calendar + clock in the school's town
status      ENUM('booked','done','cancelled')   -- one of a short fixed list` },
    ],
    tables: [
      { caption: 'Loud and quiet mistakes, as observed', head: ['Try', 'What MySQL does', 'Lesson'], rows: [['300 into TINYINT UNSIGNED', 'Error 1264', 'choose the range on purpose'], ['`\'SARAJEVO\'` into CHAR(5)', 'Error 1406', 'a length is a rule'], ['`\'2026-02-30\'` into DATE', 'Error 1292', 'DATE checks the calendar'], ['2038-01-20 into TIMESTAMP', 'Error 1292; DATETIME accepts it', 'far-future dates need DATETIME'], ['`\'07100\'` into INT', 'stored as 7100, no error', 'codes are text'], ['0.1 × 3 in FLOAT', 'sum 0.30000000447034836', 'money needs DECIMAL'], ['`\'10\', \'9\', \'100\', \'25\'` in VARCHAR, sorted', '10, 100, 25, 9', 'numbers belong in numeric columns']] },
      { caption: 'Two more surprises worth knowing', head: ['Expression', 'Result', 'Why'], rows: [['`TIME(\'10:45\')`', '10:45:00', 'with a colon it reads hours first'], ['`TIME(\'1045\')`', '00:10:45', 'without a colon it fills from the right'], ['`7 IS TRUE`, `0 IS TRUE`', '1, 0', 'BOOLEAN is TINYINT(1): only 0 is false'], ['`CAST(2.25 AS DECIMAL(3,1))`', '2.3', 'DECIMAL rounds half away from zero']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS, 'In the prompt: `USE sandbox;` and create `type_test` from **Under the hood**.'],
    start: { head: ['What', 'Value'], rows: [['Rows in `sandbox.type_test`', '0'], ['Server mode', 'strict (`STRICT_TRANS_TABLES`)']] },
    steps: [
      { actor: 'You', do: 'For each value, predict "error" or "stored as …" before you run it.', predict: '300 → `age`; `\'SARAJEVO\'` → `code`; 123.456 → `fee`; `\'07100\'` → `zip`.' },
      { actor: 'You', do: 'Run the four inserts, then `SELECT fee, zip FROM type_test;`' },
      { actor: 'You', do: 'Create `CREATE TABLE ts (t TIMESTAMP, dt DATETIME);` and insert `\'2038-01-20 00:00:00\'` into each column separately.' },
      { actor: 'You', do: 'Pick a type for each: a student\'s number of absences (0–60), a bus ticket price (1.80), a 13-digit ISBN, the time a bus arrives.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['300 → age', 'Error 1264'], ['`SARAJEVO` → code', 'Error 1406'], ['123.456 → fee', 'stored as 123.46'], ['`07100` → zip', 'stored as 7100'], ['2038-01-20 → TIMESTAMP / DATETIME', 'Error 1292 / stored'], ['Absences, price, ISBN, arrival', '`TINYINT UNSIGNED`, `DECIMAL(5,2)`, `CHAR(13)`, `TIME`']] }],
    explain: 'The errors are MySQL protecting you; the two quiet changes are the ones that reach a report weeks later. If an insert only gives a **warning**, your server is not in strict mode: run `SET SESSION sql_mode = \'STRICT_TRANS_TABLES\';` and try again.',
  },
  checks: [
    { predict: true, q: '`fee DECIMAL(5,2)`. What happens to `INSERT ... VALUES (999.999)`?', options: ['Stored as 999.99', 'Stored as 1000.00', 'Error 1264: out of range'], answer: 2, why: 'MySQL rounds to the scale first: 999.999 → 1000.00. That needs 4 digits before the point, and DECIMAL(5,2) allows only 3.' },
    { q: 'A lesson reminder is planned for 2045. Which type can store its moment?', options: ['TIMESTAMP', 'DATETIME', 'YEAR'], answer: 1, why: 'TIMESTAMP ends on 2038-01-19 (observed: Error 1292 for 2038-01-20). DATETIME runs to the year 9999.' },
    { q: 'Why is `phone INT` a bad choice?', options: ['INT is too slow', 'Leading zeros vanish and nobody calculates with phone numbers', 'INT cannot be indexed'], answer: 1, why: 'A phone number is a label. `\'061 100 200\'` has a leading zero and spaces; text keeps both.' },
  ],
  misconception: {
    myth: 'VARCHAR(255) for everything is the safe choice.',
    truth: 'It is the choice that checks nothing. Dates stored as text accept 30 February, prices as text sort wrongly and cannot be summed, and a typo in a status goes straight in. The most precise type is the safest, because the server rejects the bad value before it exists.',
  },
};
