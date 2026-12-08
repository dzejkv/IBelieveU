// Intro to dB drills: each make(r) builds a new problem from the seed. Answers about Harmony are computed by the
// same table engine the lessons animate (assets/table-engine.js) on the baseline rows of ../lab/harmony.js,
// which tests/table-engine.test.mjs keeps equal to the real MySQL lab. Nothing here is a hand-typed result.
import { ROWS, COLUMNS, harmony } from '../lab/harmony.js';
import * as db from '../../assets/table-engine.js';
import { pick, int, shuffle } from '../../assets/study-engine.js';

// The Week 8 and 11 labs add Tarik (no lessons) and Flute (never taught), so outer joins have something to keep.
const TARIK = { id: 7, first_name: 'Tarik', last_name: 'Mehić', email: 'tarik@mail.test', birth_date: '2013-05-05', city: 'Bihać' };
const students = tarik => { const t = harmony('students'); if (tarik) t.rows.push({ ...TARIK }); return t; };
const instruments = flute => { const t = harmony('instruments'); if (flute) t.rows.push({ id: 5, name: 'Flute', family: 'winds' }); return t; };
// Week 13's wallets: Amar 50.00, Kenan 10.00, CHECK (balance >= 0).
const WALLETS = { name: 'wallets', key: 'student_id', min: 0, check: 'wallets_not_negative', cols: [{ name: 'student_id', type: 'int unsigned', pk: true }, { name: 'balance', type: 'decimal(6,2)', notNull: true }], rows: [{ student_id: 1, balance: '50.00' }, { student_id: 3, balance: '10.00' }] };

const ask = (op, args, ...tables) => db.run(op, db.create({ tables: tables.map(t => (typeof t === 'string' ? harmony(t) : t)) }), [args]);
const sql = r => r.pseudocode.join('\n');
// Typed numbers are accepted as MySQL prints them (22.50) or plainly (22.5); averages also rounded to 2 places.
const num = v => (v === null ? ['NULL'] : [...new Set([String(v), String(Number(v)), Number(v).toFixed(2)])]);
const list = vals => (vals.length ? vals.join(', ') : 'none');
const choose = (r, right, wrong) => { const options = shuffle([...new Set([right, ...wrong])], r); return { options, answer: options.indexOf(right) }; };
const first = id => ROWS.students.find(s => s.id === id)?.first_name ?? TARIK.first_name;
const statusCond = s => (s === 'any' ? [] : s === 'notCancelled' ? [{ col: 'status', cmp: '<>', value: 'cancelled' }] : [{ col: 'status', cmp: '=', value: s }]);

export const drills = [
  // ---------- Week 1 ----------
  {
    id: 'idb-01-shape-drill', week: 1, title: 'Read the metadata of Harmony',
    make(r) {
      const t = pick(r, Object.keys(COLUMNS));
      const what = pick(r, ['columns', 'rows', 'foreign keys']);
      const fks = COLUMNS[t].filter(c => c.fk).map(c => c.name);
      const n = what === 'columns' ? COLUMNS[t].length : what === 'rows' ? ROWS[t].length : fks.length;
      const code = {
        columns: `SELECT COUNT(*) FROM information_schema.columns\nWHERE table_schema = 'harmony' AND table_name = '${t}';`,
        rows: `SELECT COUNT(*) FROM harmony.${t};`,
        'foreign keys': `SELECT COUNT(*) FROM information_schema.key_column_usage\nWHERE table_schema = 'harmony' AND table_name = '${t}'\n  AND referenced_table_name IS NOT NULL;`,
      }[what];
      const why = what === 'columns' ? `${t} has ${COLUMNS[t].map(c => c.name).join(', ')}.` : what === 'rows' ? `The baseline ${t} table has ${n} rows.` : n ? `${fks.join(', ')}: a lesson connects a student, a teacher and an instrument.` : `${t} describes one kind of thing and refers to nobody; all three foreign keys live in lessons.`;
      return { prompt: `How many **${what}** does \`harmony.${t}\` have on the baseline?`, code, answer: String(n), placeholder: 'A number', why };
    },
  },
  {
    id: 'idb-01-quant-drill', week: 1, title: 'Quantitative or qualitative?',
    make(r) {
      const [col, kind, why] = pick(r, [
        ['lessons.minutes', 'quantitative', 'You add and average lesson lengths.'],
        ['lessons.price', 'quantitative', 'You sum and average prices.'],
        ['teachers.hourly_rate', 'quantitative', 'You calculate with a rate.'],
        ['students.city', 'qualitative', 'A city is a category.'],
        ['students.email', 'qualitative', 'An email is a label.'],
        ['a postal code such as 71000', 'qualitative', 'Digits, but nobody averages postal codes.'],
        ['a phone number', 'qualitative', 'A label made of digits.'],
        ['lessons.status', 'qualitative', 'One of a fixed set of categories.'],
        ['students.id', 'qualitative', 'An id identifies a row; adding ids means nothing.'],
        ['instruments.family', 'qualitative', 'A category.'],
      ]);
      return { prompt: `Is **${col}** quantitative or qualitative data?`, ...choose(r, kind, ['quantitative', 'qualitative']), why };
    },
  },
  // ---------- Week 2 ----------
  {
    id: 'idb-02-nf-drill', week: 2, title: 'Which normal form does this table break?',
    make(r) {
      const LABELS = ['1NF: a cell holds a list or a repeating group', '2NF: a column depends on only part of the key', '3NF: a column depends on another non-key column', 'None: it is already in 3NF'];
      const [nf, table, sample, deps, why] = pick(r, [
        [0, 'students (id PK, full_name, phones)', "(1, 'Amar Begić', '061 111 222, 062 333 444')", '', 'phones holds two values in one cell.'],
        [0, 'lesson_log (log_id PK, student, instruments)', "(1, 'Amar Begić', 'Guitar, Theory')", '', 'instruments holds a list; split it into one row per instrument.'],
        [0, 'teachers (id PK, full_name, instrument1, instrument2, instrument3)', "(1, 'Lejla Hodžić', 'Piano', 'Violin', NULL)", '', 'instrument1–3 is a repeating group of columns.'],
        [0, 'orders (id PK, customer, items)', "(7, 'Ena', 'strings, rosin, tuner')", '', 'items holds a list in one cell.'],
        [1, 'enrolments (student_id, instrument_id) PK, student_city, start_date', "(1, 2, 'Sarajevo', '2026-09-01')", 'student_id → student_city; (student_id, instrument_id) → start_date', 'student_city depends on student_id alone, part of the composite key.'],
        [1, 'lesson_topics (lesson_id, topic) PK, lesson_date', "(4, 'scales', '2026-10-07')", 'lesson_id → lesson_date', 'lesson_date depends on lesson_id only, not on the whole key.'],
        [1, 'order_lines (order_id, product_id) PK, quantity, product_name', "(7, 3, 2, 'rosin')", 'product_id → product_name; (order_id, product_id) → quantity', 'product_name depends on product_id alone.'],
        [1, 'teacher_rooms (teacher_id, room_id) PK, teacher_email, weekday', "(2, 1, 'damir@harmony.test', 'Mon')", 'teacher_id → teacher_email; (teacher_id, room_id) → weekday', 'teacher_email depends on teacher_id alone.'],
        [2, 'lessons (id PK, teacher_id, teacher_phone, price)', "(1, 2, '062 300 400', 25.00)", 'id → teacher_id → teacher_phone', 'teacher_phone describes the teacher, not the lesson: it goes to teachers.'],
        [2, 'students (id PK, full_name, city, city_postcode)', "(1, 'Amar Begić', 'Sarajevo', '71000')", 'id → city → city_postcode', 'city_postcode depends on city, a non-key column.'],
        [2, 'instruments (id PK, name, family, family_shelf)', "(1, 'Piano', 'keys', 'A')", 'id → family → family_shelf', 'family_shelf depends on family, not on the instrument.'],
        [2, 'orders (id PK, customer_id, customer_email, total)', "(7, 2, 'ena@mail.test', 31.50)", 'id → customer_id → customer_email', 'customer_email belongs in the customers table.'],
        [3, 'teachers (id PK, full_name, email UNIQUE, hourly_rate)', "(1, 'Lejla Hodžić', 'lejla@harmony.test', 30.00)", 'id → full_name, email, hourly_rate', 'every column describes the teacher and depends only on id.'],
        [3, 'lessons (id PK, student_id, teacher_id, starts_at, price)', "(1, 1, 1, '2026-10-05 16:00', 22.50)", 'id → student_id, teacher_id, starts_at, price', 'each column is a fact about that lesson; the names live in their own tables.'],
        [3, 'enrolments (student_id, instrument_id) PK, start_date', "(1, 2, '2026-09-01')", '(student_id, instrument_id) → start_date', 'start_date depends on the whole pair.'],
        [3, 'rooms (id PK, name, floor)', "(1, 'Blue', 2)", 'id → name, floor', 'single-column key, atomic cells, no column depends on another.'],
      ]);
      return {
        prompt: 'Which is the **first** normal form this table breaks?',
        code: `${table}\n-- sample row: ${sample}${deps ? `\n-- dependencies: ${deps}` : ''}`,
        options: LABELS, answer: nf, why: `${LABELS[nf].split(':')[0]}: ${why}`,
      };
    },
  },
  {
    id: 'idb-02-fk-drill', week: 2, title: 'Where does the foreign key go?',
    make(r) {
      const [kind, a, as, b, bs, rule] = pick(r, [
        ['1:N', 'teacher', 'teachers', 'lesson', 'lessons', 'a teacher gives many lessons; a lesson has one teacher'],
        ['1:N', 'student', 'students', 'lesson', 'lessons', 'a student takes many lessons; a lesson has one student'],
        ['1:N', 'instrument', 'instruments', 'lesson', 'lessons', 'an instrument is used in many lessons; a lesson is for one instrument'],
        ['1:N', 'room', 'rooms', 'booking', 'bookings', 'a room has many bookings; a booking is for one room'],
        ['M:N', 'student', 'students', 'instrument', 'instruments', 'a student learns many instruments; an instrument is learnt by many students'],
        ['M:N', 'teacher', 'teachers', 'instrument', 'instruments', 'a teacher teaches many instruments; an instrument has many teachers'],
        ['M:N', 'student', 'students', 'course', 'courses', 'a student enrols in many courses; a course has many students'],
        ['1:1', 'teacher', 'teachers', 'locker', 'lockers', 'a teacher has at most one locker; a locker belongs to at most one teacher'],
        ['1:1', 'student', 'students', 'card', 'cards', 'each student has one ID card; each card belongs to one student'],
      ]);
      const opts = [`\`${bs}.${a}_id\``, `\`${as}.${b}_id\``, `a junction table \`${a}_${bs}\` with both ids`, 'either table, as a UNIQUE foreign key'];
      const right = { '1:N': 0, 'M:N': 2, '1:1': 3 }[kind];
      const why = { '1:N': `1:N: the key goes on the many side, ${bs}.${a}_id. One ${a} column could not hold many ${bs}.`, 'M:N': `M:N: neither table can hold “many”, so a junction table ${a}_${bs} stores one row per pair.`, '1:1': '1:1: either side can hold the key; UNIQUE stops it from becoming 1:N.' }[kind];
      return { prompt: `Rule: ${rule}. Where does the foreign key go?`, ...choose(r, opts[right], opts), why };
    },
  },
  // ---------- Week 3 ----------
  {
    id: 'idb-03-decimal-drill', week: 3, title: 'DECIMAL(p, s): stored as what?',
    make(r) {
      const p = pick(r, [4, 5, 6]), s = pick(r, [1, 2]), before = p - s;
      // Integer arithmetic on s + 1 decimals, so no float drift: n is the value × 10^(s+1).
      let intPart, frac;
      if (r() < 0.3) { intPart = '9'.repeat(before); frac = '9'.repeat(s) + int(r, 5, 9); }
      else { const d = int(r, Math.max(1, before - 1), before + 1); intPart = String(int(r, d === 1 ? 0 : 10 ** (d - 1), 10 ** d - 1)); frac = Array.from({ length: s + 1 }, () => int(r, 0, 9)).join(''); }
      const raw = `${intPart}.${frac}`;
      const n = Number(intPart + frac);
      const fmt = u => { const t = String(u).padStart(s + 1, '0'); return `${t.slice(0, -s)}.${t.slice(-s)}`; };
      const rounded = fmt(Math.floor(n / 10) + (n % 10 >= 5 ? 1 : 0)), truncated = fmt(Math.floor(n / 10));
      const fits = rounded.split('.')[0].replace(/^0+(?=\d)/, '').length <= before;
      const err = 'ERROR 1264: out of range';
      const right = fits ? `stored as ${rounded}` : err;
      return {
        prompt: `Strict mode, \`fee DECIMAL(${p},${s})\`. What happens?`,
        code: `INSERT INTO t (fee) VALUES (${raw});`,
        ...choose(r, right, [`stored as ${rounded}`, `stored as ${truncated}`, `stored as ${raw}`, err]),
        why: `DECIMAL(${p},${s}) keeps ${s} decimal${s > 1 ? 's' : ''} and at most ${before} digit${before > 1 ? 's' : ''} before the point. ${raw} rounds (half away from zero) to ${rounded}${fits ? ', which fits.' : `, which needs ${rounded.split('.')[0].length} digits before the point: out of range.`}`,
      };
    },
  },
  {
    id: 'idb-03-type-drill', week: 3, title: 'Pick the most precise type',
    make(r) {
      const [what, right, wrong, why] = pick(r, [
        ["a student's number of absences (0–60)", 'TINYINT UNSIGNED', ['DECIMAL(5,2)', 'VARCHAR(2)', 'FLOAT'], 'A small whole number that is never negative: 0–255 is plenty.'],
        ['a lesson price such as 22.50', 'DECIMAL(6,2)', ['FLOAT', 'INT', 'VARCHAR(10)'], 'Money must be exact: DECIMAL, never FLOAT.'],
        ['a 13-digit ISBN', 'CHAR(13)', ['BIGINT', 'INT', 'DECIMAL(13,0)'], 'A fixed-length code: nobody calculates with it, and leading zeros must stay.'],
        ['the time a bus arrives', 'TIME', ['DATETIME', 'VARCHAR(5)', 'YEAR'], 'Only a clock time, no date.'],
        ['a birth date', 'DATE', ['DATETIME', 'VARCHAR(10)', 'YEAR'], 'A calendar day with no time; DATE also checks the calendar.'],
        ['a phone number such as 061 100 200', 'VARCHAR(20)', ['INT', 'BIGINT', 'DECIMAL(9,0)'], 'A label with a leading zero and spaces: text.'],
        ['a postal code such as 07100', 'CHAR(5)', ['INT', 'SMALLINT UNSIGNED', 'DECIMAL(5,0)'], "Fixed length, and INT would turn '07100' into 7100."],
        ['a lesson status: booked, done or cancelled', "ENUM('booked','done','cancelled')", ["SET('booked','done','cancelled')", 'VARCHAR(255)', 'FLOAT'], 'Exactly one value from a short fixed list.'],
        ['the weekdays a teacher works (any of Mon–Fri)', "SET('mon','tue','wed','thu','fri')", ["ENUM('mon','tue','wed','thu','fri')", 'DATE', 'TINYINT UNSIGNED'], 'Any combination from a fixed list: SET. ENUM allows only one.'],
        ['a reminder planned for 2045, date and time', 'DATETIME', ['TIMESTAMP', 'DATE', 'YEAR'], 'TIMESTAMP ends on 2038-01-19; DATETIME runs to 9999.'],
        ["a teacher's long biography", 'TEXT', ['CHAR(255)', 'VARCHAR(20)', 'DATE'], 'Long free text.'],
        ['an email address', 'VARCHAR(100)', ['CHAR(100)', 'INT', 'DATE'], 'Text whose length varies.'],
        ['a yes/no flag such as is_active', 'BOOLEAN', ['CHAR(3)', 'DECIMAL(1,0)', 'DATE'], 'BOOLEAN is TINYINT(1): 0 false, 1 true.'],
        ['a lesson length in minutes, up to 300', 'SMALLINT UNSIGNED', ['TINYINT UNSIGNED', 'DECIMAL(5,2)', 'VARCHAR(3)'], 'Whole and never negative, but it can pass 255, so TINYINT UNSIGNED is too small.'],
        ['the id of a table that will hold billions of rows', 'BIGINT UNSIGNED', ['INT', 'SMALLINT UNSIGNED', 'VARCHAR(20)'], 'INT UNSIGNED stops at about 4.29 billion.'],
        ['user settings whose shape differs per user', 'JSON', ['INT', 'DATE', 'CHAR(10)'], 'A validated document for data whose shape varies.'],
      ]);
      return { prompt: `Which type fits **${what}** best?`, ...choose(r, right, wrong), why };
    },
  },
  // ---------- Week 4 ----------
  {
    id: 'idb-04-collation-drill', week: 4, title: 'Which name sorts first?',
    make(r) {
      const names = ['Begić', 'Ćosić', 'Cvijetić', 'Čolić', 'Džeko', 'Đurić', 'Dizdar', 'Šarić', 'Selimović', 'Zukić', 'Žujo', 'Hodžić', 'Kovač'];
      const a = pick(r, names);
      const b = pick(r, names.filter(x => x !== a));
      const coll = pick(r, Object.keys(db.COLLATIONS));
      const d = db.COLLATIONS[coll].compare(a, b);
      const right = d < 0 ? a : d > 0 ? b : 'They are equal';
      return {
        prompt: `With \`ORDER BY last_name COLLATE ${coll}\`, which comes first?`,
        code: `SELECT last_name FROM t\nWHERE last_name IN ('${a}', '${b}')\nORDER BY last_name COLLATE ${coll};`,
        ...choose(r, right, [a, b, 'They are equal']),
        why: `${coll} ${db.COLLATIONS[coll].rule}.`,
      };
    },
  },
  {
    id: 'idb-04-fk-type-drill', week: 4, title: 'Which column can reference this key?',
    make(r) {
      const types = ['TINYINT UNSIGNED', 'SMALLINT UNSIGNED', 'SMALLINT', 'INT UNSIGNED', 'INT', 'BIGINT UNSIGNED'];
      const parent = pick(r, types);
      const others = shuffle(types.filter(t => t !== parent), r).slice(0, 3);
      return {
        prompt: `\`rooms.id\` is \`${parent}\`. Which \`bookings.room_id\` can have a FOREIGN KEY to it?`,
        ...choose(r, `room_id ${parent}`, others.map(t => `room_id ${t}`)),
        why: `Type and sign must match exactly; any other type fails with Error 3780 (incompatible columns).`,
      };
    },
  },
  // ---------- Week 5 ----------
  {
    id: 'idb-05-autoinc-drill', week: 5, title: 'DELETE or TRUNCATE: what is left?',
    make(r) {
      const n = int(r, 2, 6);
      const how = pick(r, ['DELETE FROM log;', `DELETE FROM log WHERE id = ${n};`, 'TRUNCATE TABLE log;']);
      const trunc = how.startsWith('TRUNCATE');
      const inserts = `INSERT INTO log (msg) VALUES ${Array.from({ length: n }, (_, i) => `('m${i + 1}')`).join(', ')};`;
      if (r() < 0.5) {
        return {
          prompt: 'Which id does the new row get?', placeholder: 'A number',
          code: `-- log (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, msg VARCHAR(20)), empty\n${inserts}\n${how}\nINSERT INTO log (msg) VALUES ('new');`,
          answer: String(trunc ? 1 : n + 1),
          why: trunc ? 'TRUNCATE recreates the table empty and resets AUTO_INCREMENT: 1.' : `DELETE removes rows but the counter continues: ${n + 1}.`,
        };
      }
      const left = trunc ? 0 : n;
      return {
        prompt: 'How many rows does `log` have at the end?', placeholder: 'A number',
        code: `${inserts}\nSTART TRANSACTION;\n${how}\nROLLBACK;\nSELECT COUNT(*) FROM log;`,
        answer: String(left),
        why: trunc ? 'TRUNCATE is DDL: it commits on the spot, so ROLLBACK has nothing to undo: 0 rows.' : `DELETE is DML, so ROLLBACK undoes it: all ${n} rows are back.`,
      };
    },
  },
  {
    id: 'idb-05-family-drill', week: 5, title: 'DDL, DML or DCL?',
    make(r) {
      const [stmt, fam] = pick(r, [
        ['CREATE TABLE rooms (…);', 'DDL'], ['ALTER TABLE bookings ADD note VARCHAR(40);', 'DDL'], ['DROP TABLE log;', 'DDL'],
        ['TRUNCATE TABLE log;', 'DDL'], ['RENAME TABLE rooms TO practice_rooms;', 'DDL'], ['CREATE INDEX students_city_idx ON students (city);', 'DDL'],
        ["INSERT INTO instruments (name, family) VALUES ('Flute', 'winds');", 'DML'], ["UPDATE lessons SET status = 'done' WHERE id = 9;", 'DML'],
        ['DELETE FROM log;', 'DML'], ['SELECT * FROM students;', 'DML'],
        ["GRANT SELECT ON harmony.* TO 'reception'@'%';", 'DCL'], ["REVOKE SELECT ON harmony.* FROM 'reception'@'%';", 'DCL'],
      ]);
      const why = { DDL: 'It changes structure, and it commits by itself.', DML: 'It works with rows, so it can be rolled back inside a transaction.', DCL: 'It decides who may do what.' }[fam];
      return { prompt: 'Which family is this statement?', code: stmt, ...choose(r, fam, ['DDL', 'DML', 'DCL']), why };
    },
  },
  // ---------- Week 6 ----------
  {
    id: 'idb-06-autoinc-gap-drill', week: 6, title: 'Which id after failed inserts?',
    make(r) {
      const steps = Array.from({ length: int(r, 1, 3) }, () => pick(r, ['ok', 'dup', 'null'])).concat('ok');
      let next = 7, last;
      const lines = steps.map((k, i) => {
        const nm = `S${i + 1}`;
        if (k === 'ok') { last = next++; return `INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('${nm}', 'Test', '${nm.toLowerCase()}@mail.test', '2010-01-01', 'Mostar');  -- OK`; }
        if (k === 'dup') { next++; return `INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('${nm}', 'Test', 'amar@mail.test', '2010-01-01', 'Mostar');  -- ERROR 1062 Duplicate entry`; }
        return `INSERT INTO students (first_name, last_name, email, birth_date, city) VALUES ('${nm}', NULL, '${nm.toLowerCase()}@mail.test', '2010-01-01', 'Mostar');  -- ERROR 1048 cannot be null`;
      });
      const dups = steps.filter(k => k === 'dup').length, nulls = steps.filter(k => k === 'null').length;
      return {
        prompt: 'The baseline has students 1–6. Which id does the **last** student get?', placeholder: 'A number',
        code: lines.join('\n'), answer: String(last),
        why: `Each successful insert takes the next id, each 1062 duplicate also uses one up (InnoDB hands out the id before it finds the duplicate${dups ? `: ${dups} lost` : ''}), and a 1048 NULL fails before any id is taken${nulls ? ` (${nulls} cost nothing)` : ''}.`,
      };
    },
  },
  {
    id: 'idb-06-explain-drill', week: 6, title: 'What will EXPLAIN say?',
    make(r) {
      const [index, where, type, why] = pick(r, [
        ['email is UNIQUE', "email = 'ena@mail.test'", 'const', 'A UNIQUE index finds at most one row.'],
        ['id is the PRIMARY KEY', 'id = 3', 'const', 'The primary key finds exactly one row.'],
        ['no index on city', "city = 'Sarajevo'", 'ALL', 'Without an index every row is read.'],
        ['students_city_idx on (city)', "city = 'Sarajevo'", 'ref', 'A non-unique index lookup.'],
        ['students_name_idx on (last_name, first_name)', "last_name = 'Begić'", 'ref', 'last_name is the leftmost column of the index.'],
        ['students_name_idx on (last_name, first_name)', "first_name = 'Amar'", 'ALL', 'first_name alone is not the leftmost column: like searching a phone book by first name.'],
        ['students_city_idx on (city)', "UPPER(city) = 'SARAJEVO'", 'ALL', 'A function on the column hides it from the index.'],
        ['FULLTEXT students_name_ft on (first_name, last_name)', "MATCH (first_name, last_name) AGAINST ('Amar')", 'fulltext', 'MATCH … AGAINST uses the FULLTEXT index.'],
      ]);
      return { prompt: `Index: ${index}. What \`type\` does EXPLAIN show?`, code: `EXPLAIN SELECT * FROM students WHERE ${where};`, ...choose(r, type, ['ALL', 'ref', 'const', 'fulltext']), why };
    },
  },
  // ---------- Week 7 ----------
  {
    id: 'idb-count-where', week: 7, title: 'Count the rows a WHERE returns',
    make(r) {
      const status = pick(r, ['done', 'booked', 'cancelled']);
      const value = pick(r, [30, 45, 60]);
      const cmp = pick(r, ['>=', '=', '<', '<>']);
      const res = ask('where', { table: 'lessons', conds: [{ col: 'status', cmp: '=', value: status }, { col: 'minutes', cmp, value }], select: ['id'] }, 'lessons');
      const ids = res.result.map(x => x.id);
      return { prompt: 'How many rows does this query return on the Harmony baseline?', code: sql(res).replace('SELECT id', 'SELECT *'), answer: String(ids.length), placeholder: 'A number', why: `Lessons with status '${status}' and minutes ${cmp} ${value}: ${list(ids)}.` };
    },
  },
  {
    id: 'idb-07-between-drill', week: 7, title: 'BETWEEN on a DATETIME',
    make(r) {
      const days = [...new Set(ROWS.lessons.map(l => l.starts_at.slice(0, 10)))].sort();
      const i = int(r, 0, days.length - 2), j = int(r, i + 1, Math.min(days.length - 1, i + 4));
      const useDate = r() < 0.5;
      const res = ask('where', { table: 'lessons', conds: [{ col: 'starts_at', ...(useDate ? { fn: 'date' } : {}), cmp: 'between', from: days[i], to: days[j] }], select: ['id', 'starts_at'] }, 'lessons');
      const lastDay = ROWS.lessons.filter(l => l.starts_at.startsWith(days[j])).map(l => l.id);
      return {
        prompt: 'How many lessons does this return?', placeholder: 'A number', code: sql(res), answer: String(res.result.length),
        why: useDate ? `DATE() compares only the day, so lessons on ${days[j]} count: ${list(res.result.map(x => x.id))}.` : `'${days[j]}' means ${days[j]} 00:00:00, so lesson${lastDay.length > 1 ? 's' : ''} ${lastDay.join(', ')} later that day ${lastDay.length > 1 ? 'are' : 'is'} outside the range. Rows: ${list(res.result.map(x => x.id))}.`,
      };
    },
  },
  {
    id: 'idb-07-page-drill', week: 7, title: 'ORDER BY … LIMIT … OFFSET',
    make(r) {
      const col = pick(r, ['price', 'minutes', 'starts_at']);
      const desc = r() < 0.5, limit = int(r, 1, 3), offset = int(r, 0, 4);
      const res = ask('where', { table: 'lessons', select: ['id', col], order: { col, desc, then: 'id' }, limit, offset }, 'lessons');
      const ids = res.result.map(x => x.id);
      return {
        prompt: 'Which lesson ids does this return, in order?', placeholder: 'e.g. 7, 2', code: sql(res).replace('-- no WHERE: every row\n', ''), answer: ids.join(', '),
        why: `Sorted by ${col}${desc ? ' DESC' : ''}, ties broken by id; skip ${offset}, take ${limit}: ${res.result.map(x => `${x.id} (${x[col]})`).join(', ')}.`,
      };
    },
  },
  // ---------- Week 8 ----------
  {
    id: 'idb-join-kind', week: 8, title: 'Which JOIN keeps these rows?',
    make(r) {
      const cases = [
        ['every student, even those with no lessons (their lesson columns are NULL)', 'LEFT JOIN from students to lessons'],
        ['only students who have at least one lesson', 'INNER JOIN'],
        ['every pair of a student and an instrument, matching or not', 'CROSS JOIN'],
        ['each student next to another student from the same city', 'a self join of students'],
        ['every lesson, even one whose student row is missing, written with students first', 'RIGHT JOIN from students to lessons'],
      ];
      const [want, right] = pick(r, cases);
      return { prompt: `You want ${want}. Which join?`, ...choose(r, right, cases.map(c => c[1])), why: `${right}.` };
    },
  },
  {
    id: 'idb-08-count-drill', week: 8, title: 'Predict a JOIN row count',
    make(r) {
      const scene = pick(r, ['students', 'instruments', 'cross', 'self']);
      const extra = r() < 0.6;
      let res, note;
      if (scene === 'students' || scene === 'instruments') {
        const type = pick(r, ['inner', 'left', 'right']);
        const isS = scene === 'students';
        res = ask('join', { left: { table: scene, as: isS ? 's' : 'i' }, right: { table: 'lessons', as: 'l' }, type, on: ['id', isS ? 'student_id' : 'instrument_id'], select: [isS ? 's.first_name' : 'i.name', 'l.id'] }, isS ? students(extra) : instruments(extra), 'lessons');
        note = extra ? (isS ? 'The lab has added Tarik (id 7), who has no lessons.' : 'The lab has added Flute (id 5), which nobody plays.') : 'Baseline data.';
      } else if (scene === 'cross') {
        res = ask('join', { left: { table: 'teachers', as: 't' }, right: { table: 'instruments', as: 'i' }, type: 'cross', select: ['t.full_name', 'i.name'] }, 'teachers', instruments(extra));
        note = extra ? 'The lab has added Flute, so there are 5 instruments.' : 'Baseline: 3 teachers, 4 instruments.';
      } else {
        res = ask('join', { left: { table: 'students', as: 'a' }, right: { table: 'students', as: 'b' }, on: ['city', 'city', 'id'], select: ['a.first_name', 'b.first_name', 'a.city'] }, students(extra));
        note = extra ? 'The lab has added Tarik from Bihać.' : 'Baseline students.';
      }
      return { prompt: `${note} How many rows does this return?`, placeholder: 'A number', code: sql(res), answer: String(res.result.length), why: `${res.message} ${res.complexity.why}` };
    },
  },
  {
    id: 'idb-08-on-where-drill', week: 8, title: 'LEFT JOIN: condition in ON or WHERE?',
    make(r) {
      const status = pick(r, ['booked', 'done', 'cancelled']);
      const inOn = r() < 0.5;
      const res = ask('join', { left: { table: 'students', as: 's' }, right: { table: 'lessons', as: 'l' }, type: 'left', on: ['id', 'student_id'], ...(inOn ? { also: [{ col: 'status', cmp: '=', value: status }] } : { where: [{ as: 'l', col: 'status', cmp: '=', value: status }] }), select: ['s.first_name', 'l.id'] }, students(true), 'lessons');
      const padded = res.result.filter(x => x['l.id'] === null).map(x => x['s.first_name']);
      return {
        prompt: 'The lab has added Tarik (no lessons). How many rows does this return?', placeholder: 'A number', code: sql(res), answer: String(res.result.length),
        why: inOn ? `In ON the status test only decides which lessons match; every student stays. ${padded.length} get NULLs: ${list(padded)}.` : `WHERE runs after the join and NULL = '${status}' is never true, so the NULL-padded students vanish: the LEFT JOIN acts like an INNER JOIN. Kept: ${list(res.result.map(x => `${x['s.first_name']} ${x['l.id']}`))}.`,
      };
    },
  },
  // ---------- Week 9 ----------
  {
    id: 'idb-09-setop-drill', week: 9, title: 'UNION, UNION ALL, INTERSECT, EXCEPT',
    make(r) {
      const [a, b] = shuffle([1, 2, 3], r);
      const op = pick(r, ['union', 'unionAll', 'intersect', 'except']);
      const res = ask('setop', { table: 'lessons', col: 'student_id', a: { conds: [{ col: 'teacher_id', cmp: '=', value: a }] }, b: { conds: [{ col: 'teacher_id', cmp: '=', value: b }] }, op }, 'lessons');
      const lists = [a, b].map(t => ROWS.lessons.filter(l => l.teacher_id === t).map(l => l.student_id).join(', '));
      return {
        prompt: 'Which student_ids come back, in order? Type `none` if no row.', placeholder: 'e.g. 1, 2, 3', code: sql(res), answer: list(res.result),
        why: `Teacher ${a}'s list: ${lists[0]}; teacher ${b}'s: ${lists[1]}. ${res.complexity.why} Result: ${list(res.result)}.`,
      };
    },
  },
  {
    id: 'idb-09-case-drill', week: 9, title: 'Which CASE branch wins?',
    make(r) {
      const hi = pick(r, [24, 25, 28]), lo = pick(r, [18, 20, 22]);
      const ordered = r() < 0.6;
      const whens = [{ col: 'price', cmp: '>=', value: hi, then: 'premium' }, { col: 'price', cmp: '>=', value: lo, then: 'standard' }];
      const res = ask('cases', { table: 'lessons', select: ['id', 'price'], whens: ordered ? whens : whens.reverse(), otherwise: 'short', as: 'band' }, 'lessons');
      const row = pick(r, res.result);
      return {
        prompt: `Which band does lesson ${row.id} (price ${row.price}) get?`, code: sql(res), ...choose(r, row.band, ['premium', 'standard', 'short']),
        why: `CASE stops at the first true WHEN. ${ordered ? '' : `Here >= ${lo} is tested first, so no lesson that reaches it can ever be premium. `}${row.price} → ${row.band}.`,
      };
    },
  },
  {
    id: 'idb-09-round-drill', week: 9, title: 'ROUND, TRUNCATE, CEIL, FLOOR',
    make(r) {
      const c = int(r, 10, 40) * 100 + int(r, 1, 99);   // the value × 100, so the arithmetic stays exact
      const x = `${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}`;
      const fn = pick(r, ['ROUND1', 'TRUNCATE1', 'CEIL', 'FLOOR', 'ROUND0']);
      const tenth = t => `${Math.floor(t / 10)}.${t % 10}`;
      const [expr, v] = {
        ROUND1: [`ROUND(${x}, 1)`, tenth(Math.floor(c / 10) + (c % 10 >= 5 ? 1 : 0))],
        TRUNCATE1: [`TRUNCATE(${x}, 1)`, tenth(Math.floor(c / 10))],
        CEIL: [`CEIL(${x})`, String(Math.ceil(c / 100))],
        FLOOR: [`FLOOR(${x})`, String(Math.floor(c / 100))],
        ROUND0: [`ROUND(${x})`, String(Math.floor(c / 100) + (c % 100 >= 50 ? 1 : 0))],
      }[fn];
      const why = { ROUND1: 'ROUND rounds half away from zero to 1 decimal.', TRUNCATE1: 'TRUNCATE cuts after 1 decimal, never rounds.', CEIL: 'CEIL goes up to the next whole number.', FLOOR: 'FLOOR goes down to the whole number.', ROUND0: 'ROUND with no places rounds to a whole number, half away from zero.' }[fn];
      return { prompt: 'What does MySQL return?', code: `SELECT ${expr};`, answer: [v, String(Number(v))], placeholder: 'A number', why: `${why} ${expr} = ${v}.` };
    },
  },
  // ---------- Week 10 ----------
  {
    id: 'idb-group-count', week: 10, title: 'GROUP BY: lessons per student',
    make(r) {
      const s = pick(r, ROWS.students);
      const res = ask('group', { table: 'lessons', by: 'student_id', aggs: [{ fn: 'count', as: 'n' }], where: [{ col: 'status', cmp: '<>', value: 'cancelled' }] }, 'lessons');
      const n = res.result.find(x => x.student_id === s.id)?.n ?? 0;
      return {
        prompt: `What is \`n\` in the row for **${s.first_name}** (student ${s.id})? Type 0 if there is no row.`, code: sql(res), answer: String(n), placeholder: 'A number',
        why: n ? `${s.first_name} has ${n === 1 ? '1 lesson that is' : `${n} lessons that are`} not cancelled.` : `${s.first_name} has none, so GROUP BY gives no row for them at all (not a row with 0).`,
      };
    },
  },
  {
    id: 'idb-10-value-drill', week: 10, title: 'Read a value from a GROUP BY',
    make(r) {
      const by = pick(r, ['teacher_id', 'student_id', 'instrument_id', 'status']);
      const [fn, col] = pick(r, [['count'], ['sum', 'price'], ['avg', 'price'], ['min', 'price'], ['max', 'price'], ['sum', 'minutes'], ['avg', 'minutes']]);
      const filter = by === 'status' ? 'any' : pick(r, ['any', 'done', 'notCancelled']);
      const res = ask('group', { table: 'lessons', by, aggs: [{ fn, ...(col ? { col } : {}), as: 'v' }], where: statusCond(filter) }, 'lessons');
      const row = pick(r, res.result);
      return {
        prompt: `What is \`v\` in the row where ${by} = ${typeof row[by] === 'string' ? `'${row[by]}'` : row[by]}?`, code: sql(res), answer: num(row.v), placeholder: 'A value',
        why: `${res.result.map(x => `${by} ${x[by]}: ${x.v}`).join(' · ')}.${fn === 'avg' && col === 'price' ? ' MySQL gives AVG of a DECIMAL(6,2) four extra decimals.' : ''}`,
      };
    },
  },
  {
    id: 'idb-10-having-drill', week: 10, title: 'How many groups survive HAVING?',
    make(r) {
      const by = pick(r, ['teacher_id', 'student_id', 'instrument_id']);
      const useSum = r() < 0.5;
      const filter = pick(r, ['any', 'done', 'notCancelled']);
      const value = useSum ? pick(r, [25, 40, 50, 60]) : pick(r, [1, 2]);
      const cmp = pick(r, ['>', '>=']);
      const agg = useSum ? { fn: 'sum', col: 'price', as: 'total' } : { fn: 'count', as: 'n' };
      const res = ask('group', { table: 'lessons', by, aggs: [agg], where: statusCond(filter), having: { as: agg.as, cmp, value } }, 'lessons');
      const all = ask('group', { table: 'lessons', by, aggs: [agg], where: statusCond(filter) }, 'lessons').result;
      return {
        prompt: 'How many rows does this return?', placeholder: 'A number', code: sql(res), answer: String(res.result.length),
        why: `Before HAVING: ${all.map(x => `${by} ${x[by]} → ${x[agg.as]}`).join(' · ')}. HAVING ${agg.as} ${cmp} ${value} keeps ${res.result.length}.`,
      };
    },
  },
  // ---------- Week 11 ----------
  {
    id: 'idb-11-scalar-drill', week: 11, title: 'Compare with a scalar subquery',
    make(r) {
      const col = pick(r, ['price', 'minutes']);
      const cmp = pick(r, ['>', '<']);
      const filter = pick(r, ['any', 'done']);
      const res = ask('subquery', { kind: 'scalar', cmp, outer: { table: 'lessons', select: ['id'], col }, inner: { table: 'lessons', col, conds: statusCond(filter) } }, 'lessons');
      const avg = ask('group', { table: 'lessons', aggs: [{ fn: 'avg', col, as: 'a' }], where: statusCond(filter) }, 'lessons').result[0].a;
      return {
        prompt: 'How many rows does this return?', placeholder: 'A number', code: sql(res), answer: String(res.result.length),
        why: `The inner query runs once: AVG(${col}) = ${avg}. Lessons with ${col} ${cmp} ${avg}: ${list(res.result.map(x => x.id))}.`,
      };
    },
  },
  {
    id: 'idb-11-exists-drill', week: 11, title: 'EXISTS, NOT EXISTS and the NOT IN trap',
    make(r) {
      if (r() < 0.2) {
        return {
          prompt: 'The lab has added Tarik (no lessons). How many rows does this return?', placeholder: 'A number', answer: '0',
          code: 'SELECT first_name FROM students\nWHERE id NOT IN (SELECT student_id FROM lessons UNION SELECT NULL);',
          why: 'With a NULL in the list, `id <> NULL` is unknown for every student, so nobody passes, not even Tarik. NOT EXISTS would find him.',
        };
      }
      const kind = pick(r, ['exists', 'notExists']);
      const status = pick(r, ['any', 'booked', 'done', 'cancelled']);
      const res = ask('subquery', { kind, outer: { table: 'students', select: ['first_name'], col: 'id' }, inner: { table: 'lessons', col: 'student_id', conds: statusCond(status) } }, students(true), 'lessons');
      return {
        prompt: 'The lab has added Tarik (no lessons). How many rows does this return?', placeholder: 'A number', code: sql(res), answer: String(res.result.length),
        why: `The subquery runs once per student and only asks whether a matching lesson exists. Result: ${list(res.result.map(x => x.first_name))}.`,
      };
    },
  },
  {
    id: 'idb-11-correlated-drill', week: 11, title: 'Correlated: above its own group',
    make(r) {
      const by = pick(r, ['teacher_id', 'instrument_id', 'student_id']);
      const cmp = pick(r, ['>', '>=']);
      const filter = pick(r, ['any', 'done']);
      const res = ask('subquery', { kind: 'correlated', cmp, outer: { table: 'lessons', select: ['id'], col: 'price', conds: statusCond(filter) }, inner: { table: 'lessons', col: 'price', by, conds: statusCond(filter) } }, 'lessons');
      const avgs = ask('group', { table: 'lessons', by, aggs: [{ fn: 'avg', col: 'price', as: 'a' }], where: statusCond(filter) }, 'lessons').result;
      return {
        prompt: 'Which lesson ids come back, in id order? Type `none` if no row.', placeholder: 'e.g. 1, 2, 5', code: sql(res), answer: list(res.result.map(x => x.id)),
        why: `The inner query runs once per lesson, for its own ${by}. Averages: ${avgs.map(x => `${by} ${x[by]} → ${x.a}`).join(' · ')}. Result: ${list(res.result.map(x => x.id))}.`,
      };
    },
  },
  // ---------- Week 12 ----------
  {
    id: 'idb-12-rank-drill', week: 12, title: 'ROW_NUMBER, RANK or DENSE_RANK',
    make(r) {
      const fn = pick(r, ['rank', 'dense_rank', 'row_number']);
      const partition = r() < 0.5 ? 'teacher_id' : undefined;
      const order = { col: pick(r, ['price', 'minutes']), desc: r() < 0.6, ...(fn === 'row_number' ? { then: 'id' } : {}) };
      const filter = pick(r, ['any', 'done']);
      const res = ask('window', { table: 'lessons', where: statusCond(filter), partition, order, fn, as: 'pos', select: ['id', ...(partition ? [partition] : []), order.col] }, 'lessons');
      const row = pick(r, res.result);
      const peers = res.result.filter(x => (!partition || x[partition] === row[partition]) && x[order.col] === row[order.col]).length;
      return {
        prompt: `What is \`pos\` for lesson ${row.id}?`, placeholder: 'A number', code: sql(res), answer: String(row.pos),
        why: `Lesson ${row.id} has ${order.col} ${row[order.col]}${partition ? ` in teacher ${row[partition]}'s window` : ''}${peers > 1 ? `, tied with ${peers - 1} other row${peers > 2 ? 's' : ''}` : ''}. ${{ rank: 'RANK gives ties the same rank and then skips.', dense_rank: 'DENSE_RANK gives ties the same rank and never skips.', row_number: 'ROW_NUMBER numbers every row; id breaks ties.' }[fn]} → ${row.pos}.`,
      };
    },
  },
  {
    id: 'idb-12-running-drill', week: 12, title: 'Running total: RANGE or ROWS',
    make(r) {
      const col = pick(r, ['price', 'starts_at']);
      const rows = col === 'price' && r() < 0.5;
      const partition = r() < 0.4 ? 'teacher_id' : undefined;
      const filter = pick(r, ['done', 'notCancelled']);
      const res = ask('window', { table: 'lessons', where: statusCond(filter), partition, order: { col, ...(rows ? { then: 'id' } : {}) }, fn: 'sum', col: 'price', as: 'running', ...(rows ? { frame: 'rows' } : {}), select: ['id', ...(partition ? [partition] : []), ...(col === 'price' ? ['price'] : ['starts_at', 'price'])] }, 'lessons');
      const row = pick(r, res.result);
      const tie = col === 'price' && res.result.some(x => x !== row && x.price === row.price && (!partition || x[partition] === row[partition]));
      return {
        prompt: `What is \`running\` for lesson ${row.id}?`, placeholder: 'A value', code: sql(res), answer: num(row.running),
        why: `${tie && !rows ? `The default RANGE frame counts every row with the same price (${row.price}) as the current row, so the tied lessons share one total. ` : ''}${tie && rows ? 'ROWS counts row by row; id fixes the order between the tied prices. ' : ''}Lesson ${row.id} → ${row.running}.`,
      };
    },
  },
  {
    id: 'idb-12-lag-drill', week: 12, title: 'LAG: the previous row',
    make(r) {
      const partition = pick(r, [undefined, 'teacher_id', 'student_id']);
      const col = pick(r, ['price', 'minutes']);
      const filter = pick(r, ['any', 'done']);
      const res = ask('window', { table: 'lessons', where: statusCond(filter), partition, order: { col: 'starts_at' }, fn: 'lag', col, as: 'previous', select: ['id', ...(partition ? [partition] : []), col] }, 'lessons');
      const row = pick(r, res.result);
      return {
        prompt: `What is \`previous\` for lesson ${row.id}? Type NULL if there is none.`, placeholder: 'A value or NULL', code: sql(res), answer: num(row.previous),
        why: row.previous === null ? `Lesson ${row.id} is the first row of its window${partition ? ` (${partition} ${row[partition]})` : ''}, so LAG is NULL.` : `The previous lesson by starts_at${partition ? ` with the same ${partition}` : ''} has ${col} ${row.previous}.`,
      };
    },
  },
  // ---------- Week 13 ----------
  {
    id: 'idb-13-sessions-drill', week: 13, title: 'What does the session see?',
    make(r) {
      const x = pick(r, [5, 10, 12.5, 20, 22.5]), y = pick(r, [2.5, 5, 7.5]);
      const pay = (s, add, key = 1) => ({ s, do: 'update', table: 'wallets', key, col: 'balance', add });
      const read = s => ({ s, do: 'read', table: 'wallets', key: 1, col: 'balance' });
      const scene = pick(r, ['dirty', 'end', 'snapshot', 'lock', 'savepoint', 'failed']);
      let script, note = '';
      if (scene === 'dirty') script = [{ s: 'A', do: 'begin' }, pay('A', -x), read('B')];
      else if (scene === 'end') script = [{ s: 'A', do: 'begin' }, pay('A', -x), { s: 'A', do: pick(r, ['commit', 'rollback']) }, read('B')];
      else if (scene === 'snapshot') script = [{ s: 'B', do: 'level', level: pick(r, ['rr', 'rc']) }, { s: 'B', do: 'begin' }, read('B'), pay('A', -x), read('B')];
      else if (scene === 'lock') script = [{ s: 'A', do: 'begin' }, pay('A', -x), pay('B', 1)];
      else if (scene === 'savepoint') script = [{ s: 'A', do: 'begin' }, pay('A', -x), { s: 'A', do: 'savepoint', name: 'paid' }, pay('A', -y), { s: 'A', do: 'rollbackTo', name: 'paid' }, { s: 'A', do: 'commit' }, read('B')];
      else { script = [{ s: 'A', do: 'begin' }, { s: 'A', do: 'update', table: 'lessons', key: 10, col: 'status', value: 'done' }, pay('A', -25, 3), { s: 'A', do: pick(r, ['commit', 'rollback']) }, { s: 'B', do: 'read', table: 'lessons', key: 10, col: 'status' }]; note = ' Kenan (student 3) has 10.00 in his wallet; lesson 10 is booked.'; }
      const lessons = { ...harmony('lessons'), key: 'id' };
      const res = db.run('txn', db.create({ tables: [WALLETS, lessons] }), [{ script, sessions: ['A', 'B'] }]);
      const err = res.errors.at(-1);
      const lockErr = scene === 'lock';
      const seen = res.reads.at(-1);
      const answer = lockErr ? ['ERROR 1205', '1205', 'error 1205'] : scene === 'failed' ? [seen] : num(seen);
      const last = res.steps.at(-1).text;
      return {
        prompt: `Two sessions, A and B, on the Week 13 wallets (Amar, student 1, has 50.00).${note} What does B's **last** statement give? (A value, or an error code.)`,
        placeholder: 'A value or an error code', code: sql(res), answer,
        why: `${err && !lockErr ? `${err}: that statement changed nothing, but the transaction stayed open. ` : ''}${last}`,
      };
    },
  },
  {
    id: 'idb-13-acid-drill', week: 13, title: 'Which ACID property?',
    make(r) {
      const [scene, prop] = pick(r, [
        ['A payment takes money from the wallet and marks the lesson done: either both happen or neither.', 'Atomicity'],
        ['The server crashes one second after COMMIT; after the restart the payment is still there.', 'Durability'],
        ['While A has not committed, B still reads the old balance.', 'Isolation'],
        ['CHECK (balance >= 0) holds before the transaction and after it.', 'Consistency'],
        ['ROLLBACK undoes every change since START TRANSACTION.', 'Atomicity'],
        ['A foreign key never lets a transaction commit a lesson for a student who does not exist.', 'Consistency'],
        ['Two sessions updating the same row cannot both change it at once: B waits for A\'s lock.', 'Isolation'],
        ['Committed changes are written to the log on disk, not only kept in memory.', 'Durability'],
      ]);
      return { prompt: scene, ...choose(r, prop, ['Atomicity', 'Consistency', 'Isolation', 'Durability']), why: { Atomicity: 'All or nothing.', Consistency: 'The rules hold before and after.', Isolation: 'Others do not see your unfinished work.', Durability: 'After COMMIT the change survives a crash.' }[prop] };
    },
  },
  // ---------- Week 14 ----------
  {
    id: 'idb-14-clause-drill', week: 14, title: 'Which tool does the wording ask for?',
    make(r) {
      const tools = ['GROUP BY', 'HAVING', 'LEFT JOIN + COUNT(col)', 'correlated subquery', 'window function', 'EXCEPT', 'CASE', 'a transaction', 'WHERE'];
      const [words, tool, wk] = pick(r, [
        ['“For every instrument, the number of lessons.”', 'GROUP BY', 10],
        ['“…only the teachers whose lessons add up to more than 50.”', 'HAVING', 10],
        ['“Every student, including those with no lessons, with their number of lessons.”', 'LEFT JOIN + COUNT(col)', '8 and 10'],
        ['“Lessons that cost more than the average lesson of the same teacher.”', 'correlated subquery', 11],
        ['“Each lesson with its place by price, and a running total.”', 'window function', 12],
        ['“Cities that have students but no booked lesson.”', 'EXCEPT', 9],
        ['“A column that says yes when a student spent more than 25.”', 'CASE', 9],
        ['“Take the money and mark the lesson paid: both changes or neither.”', 'a transaction', 13],
        ['“…lessons that are not cancelled.”', 'WHERE', 7],
        ['“The previous lesson\'s price next to each lesson.”', 'window function', 12],
        ['“For every city, how much its students spent.”', 'GROUP BY', 10],
      ]);
      const opts = [tool, ...shuffle(tools.filter(t => t !== tool), r).slice(0, 3)];
      return { prompt: `The task says: ${words} Which tool does that part need?`, ...choose(r, tool, opts), why: `${tool} (Week ${wk}).` };
    },
  },
];
