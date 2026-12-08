// The animated part of every Intro to dB week: the captioned walkthrough segments, the playground and the predict challenge.
// Each lesson.js spreads its entry (`...visuals['intro-db-NN']`). Every run uses assets/table-engine.js,
// whose answers tests/table-engine.test.mjs checks against the real lab.
import { harmony, sandbox, lessonEngine } from './harmony.js';

const STUDENTS = ['id', 'first_name', 'last_name', 'city'];
const LESSONS = ['id', 'student_id', 'starts_at', 'minutes', 'price', 'status'];
const setup = (kind, ...tables) => ({ kind, tables });
const say = text => ['show', { text }];
const inRange = (v, lo, hi, then, what) => (v >= lo && v <= hi ? then() : say(`Pick ${what} from ${lo} to ${hi}.`));
const city = value => [{ col: 'city', cmp: '=', value }];
const byId = value => [{ col: 'id', cmp: '=', value }];

// ---------- Week 1 ----------
const w1 = setup('harmony', harmony('students', STUDENTS), harmony('lessons', LESSONS));
const week1 = {
  engine: lessonEngine({
    look: () => say('Two Harmony tables. Follow a key or ask a question.'),
    followStudent: v => inRange(v, 1, 10, () => ['follow', { table: 'lessons', id: v, col: 'student_id' }], 'a lesson id'),
    sarajevo: () => ['where', { table: 'students', conds: city('Sarajevo') }],
    context: v => inRange(v, 1, 10, () => ['context', { table: 'lessons', row: v - 1 }], 'a lesson id'),
  }),
  segments: [
    { id: 'tables', title: 'Tables, rows and columns', setup: w1,
      say: ["This is Harmony, a small music school, stored in a MySQL database.", 'Each table holds one kind of thing: here, students and lessons.', 'Every row is one record, and every column is one field with one type.'],
      beginner: ['Think of a sheet in a spreadsheet: columns across the top, one person or lesson per row.'] },
    { id: 'context', title: 'Data or information?', setup: w1,
      say: ['Here is a single lesson row. Watch what changes when the column names appear.'],
      run: { op: 'context', args: [{ table: 'lessons', row: 0 }] },
      after: ['Same values, now with context. That turns data into information.'] },
    { id: 'keys', title: 'Keys connect tables', setup: w1,
      say: ["The lessons table doesn't store Amar's name. It stores his id."],
      run: { op: 'follow', args: [{ table: 'lessons', id: 1, col: 'student_id' }] },
      after: ["That id is a foreign key. Amar's details live in one row, so changing them is one update."] },
    { id: 'query', title: 'Asking a question', setup: w1,
      say: ['A question to a database is a query. Which students live in Sarajevo?'],
      run: { op: 'where', args: [{ table: 'students', conds: city('Sarajevo') }] },
      after: ['Three students. Answering many questions like this is how information becomes knowledge.'] },
  ],
  playground: {
    intro: 'Follow any lesson\'s student_id to its student, show a row as data and then as information, or run the Sarajevo query.',
    kinds: [{ label: 'Harmony', setup: w1, start: 'look', resetText: 'Back to the baseline tables.' }],
    fields: [{ name: 'value', label: 'Lesson id', value: 1 }],
    buttons: [{ op: 'followStudent', label: 'Follow student_id', args: 'value' }, { op: 'context', label: 'Data → information', args: 'value' }, { op: 'sarajevo', label: 'Students in Sarajevo' }],
  },
  predict: {
    setup: w1, run: { op: 'where', args: [{ table: 'students', conds: city('Sarajevo') }] }, pauseAtLine: 1,
    question: 'MySQL is checking row 1. Row 2 (Ena) lives in Mostar. What happens to it?',
    options: ['It is returned', 'It is skipped', 'MySQL stops reading'], answer: 1,
    why: 'WHERE keeps only rows whose city is Sarajevo. MySQL still reads Ena\'s row, then skips it, and goes on to row 3.',
  },
};

// ---------- Week 2 ----------
const logCols = ['log_id', 'student', 'student_city', 'teacher', 'teacher_phone', 'instruments'].map(name => ({ name, type: 'varchar(60)' }));
const logRows = [
  ['1', 'Amar Begić', 'Sarajevo', 'Lejla Hodžić', '061 100 200', 'Piano'], ['2', 'Ena Šarić', 'Mostar', 'Damir Kovač', '062 300 400', 'Guitar, Theory'],
  ['3', 'Kenan Ćosić', 'Sarajevo', 'Lejla Hodžić', '061 100 200', 'Piano'], ['4', 'Lana Džeko', 'Tuzla', 'Damir Kovač', '062 300 400', 'Drums'],
  ['5', 'Mirza Cvijetić', 'Sarajevo', 'Damir Kovač', '062 300 499', 'Guitar, Theory'], ['6', 'Amar Begić', 'Sarajevo', 'Sara Čolić', '063 500 600', 'Violin'],
].map(v => Object.fromEntries(logCols.map((c, i) => [c.name, v[i]])));
const w2 = setup('sheet', sandbox('lesson_log', logCols, logRows));
const splitTeacher = { table: 'lesson_log', key: 'teacher', cols: ['teacher_phone'], into: 'teachers', fkCol: 'teacher_id' };
const splitStudent = { table: 'lesson_log', key: 'student', cols: ['student_city'], into: 'students', fkCol: 'student_id' };
const week2 = {
  engine: lessonEngine({
    look: () => say('The lesson log, kept in one sheet. Normalize it one step at a time.'),
    nf1: () => ['explode', { table: 'lesson_log', col: 'instruments' }],
    teachers: () => ['split', splitTeacher],
    students: () => ['split', splitStudent],
  }),
  segments: [
    { id: 'sheet', title: 'One messy sheet', setup: w2,
      say: ['A receptionist kept every lesson in one sheet. It is quick to fill in, and it causes trouble.', 'Look closely: some cells hold two instruments, and every teacher\'s phone is typed again on each row.'] },
    { id: 'nf1', title: '1NF: one value per cell', setup: w2,
      say: ['First normal form asks one question: is every cell a single value?'],
      run: { op: 'explode', args: [{ table: 'lesson_log', col: 'instruments' }] },
      after: ['Now every cell is atomic. But notice: the teacher and phone repeat even more than before.'] },
    { id: 'teachers', title: 'A teacher has one phone', setup: w2,
      say: ['The phone belongs to the teacher, not to the lesson. So it should live with the teacher.'],
      run: { op: 'split', args: [splitTeacher] },
      after: ['Damir now has exactly one row. The second phone number was an update anomaly waiting to happen.'],
      beginner: ['A dependency like teacher → phone means: know the teacher, and you know the phone.'] },
    { id: 'students', title: 'A student has one city', setup: w2,
      say: ['The same move for students: the city depends on the student.'],
      run: { op: 'split', args: [splitStudent] },
      after: ['That is third normal form: every fact has one home, and the log keeps only ids. Harmony is built exactly like this.'] },
  ],
  playground: {
    intro: 'Apply the steps in any order and watch the tables appear. Reset to start again from the sheet.',
    kinds: [{ label: 'Lesson log', setup: w2, start: 'look', resetText: 'Back to the one-sheet log.' }],
    buttons: [{ op: 'nf1', label: '1NF: split lists' }, { op: 'teachers', label: 'Move phones to teachers' }, { op: 'students', label: 'Move cities to students' }],
  },
  predict: {
    setup: w2, run: { op: 'split', args: [splitTeacher] }, pauseAtLine: 0,
    question: 'Damir appears in 3 rows, but one row has a different phone. What does moving phones into a teachers table reveal?',
    options: ['Nothing, the phones are identical', 'An update anomaly: two phones for one teacher', 'An error from MySQL'], answer: 1,
    why: 'One copy of Damir\'s phone was changed and the others were not. In a teachers table he has one row, so this cannot happen again.',
  },
};

// ---------- Week 3 ----------
const typeCols = [{ name: 'age', type: 'tinyint unsigned' }, { name: 'code', type: 'char(5)' }, { name: 'fee', type: 'decimal(5,2)' }, { name: 'zip', type: 'int' }];
const w3 = setup('types', sandbox('type_test', typeCols, []));
const w3sum = setup('sum', sandbox('nums', [{ name: 'f', type: 'float' }, { name: 'd', type: 'decimal(4,1)' }], [{ f: 0.1, d: '0.1' }, { f: 0.1, d: '0.1' }, { f: 0.1, d: '0.1' }]));
const into = (col, v) => ['insert', { table: 'type_test', row: { [col]: v } }];
const week3 = {
  engine: lessonEngine({
    look: () => say('An empty test table: age TINYINT UNSIGNED, code CHAR(5), fee DECIMAL(5,2), zip INT.'),
    age: v => into('age', v), fee: v => into('fee', v), zip: v => into('zip', v),
  }),
  segments: [
    { id: 'range', title: 'A type is a rule', setup: w3,
      say: ['Every column has a type, and MySQL checks each value against it before storing anything.', 'age is TINYINT UNSIGNED. Let us try to store 300.'],
      run: { op: 'insert', args: [{ table: 'type_test', row: { age: 300 } }] },
      after: ['Refused. TINYINT UNSIGNED stops at 255. This loud error is the good kind of mistake.'] },
    { id: 'length', title: 'A length is a rule too', setup: w3,
      say: ['code is CHAR(5). What about the eight letters of Sarajevo?'],
      run: { op: 'insert', args: [{ table: 'type_test', row: { code: 'SARAJEVO' } }] },
      after: ['Refused again, with error 1406. In strict mode MySQL never cuts text short silently.'] },
    { id: 'decimal', title: 'DECIMAL rounds, then checks', setup: w3,
      say: ['fee is DECIMAL(5,2): five digits, two after the point. Let us store 123.456.'],
      run: { op: 'insert', args: [{ table: 'type_test', row: { fee: 123.456 } }] },
      after: ['Stored as 123.46. MySQL rounded to two places first, then checked that three digits remain before the point.'] },
    { id: 'zip', title: 'A quiet mistake', setup: w3,
      say: ['Now a postal code with a leading zero, into an INT column.'],
      run: { op: 'insert', args: [{ table: 'type_test', row: { zip: '07100' } }] },
      after: ['No error at all, and the zero is gone for good. Codes are labels, so they belong in text columns.'] },
    { id: 'float', title: 'FLOAT is approximate', setup: w3sum,
      say: ['Last one: the same three values of 0.1, once as FLOAT and once as DECIMAL.'],
      run: { op: 'sum', args: [{ table: 'nums', cols: ['f', 'd'] }] },
      after: ['That tiny error is why money is always DECIMAL.'] },
  ],
  playground: {
    intro: 'Type a whole number and send it into a column. Try 255 and 256 for age, 999 and 1000 for fee, and 7100 for zip.',
    kinds: [{ label: 'type_test', setup: w3, start: 'look', resetText: 'Back to an empty test table.' }],
    fields: [{ name: 'value', label: 'Value', value: 300 }],
    buttons: [{ op: 'age', label: 'Into age (TINYINT UNSIGNED)', args: 'value' }, { op: 'fee', label: 'Into fee (DECIMAL(5,2))', args: 'value' }, { op: 'zip', label: 'Into zip (INT)', args: 'value' }],
  },
  predict: {
    setup: w3sum, run: { op: 'sum', args: [{ table: 'nums', cols: ['f', 'd'] }] }, pauseAtLine: 0,
    question: 'f is FLOAT and holds 0.1 three times. What does SUM(f) return?',
    options: ['0.3', '0.30000000447034836', '0.1'], answer: 1,
    why: 'FLOAT stores the nearest binary fraction to 0.1, slightly more than 0.1. Three of them add up to 0.30000000447034836; DECIMAL gives exactly 0.3.',
  },
};

// ---------- Week 4 ----------
const w4 = setup('harmony', harmony('students', STUDENTS), harmony('lessons', LESSONS));
const roomCols = [{ name: 'id', type: 'smallint unsigned', pk: true, ai: true }, { name: 'name', type: 'varchar(30)', notNull: true }];
const bookingCols = [{ name: 'id', type: 'int unsigned', pk: true, ai: true },
  { name: 'room_id', type: 'smallint unsigned', notNull: true, fk: { table: 'rooms', col: 'id', name: 'room_bookings_rooms_fk', onDelete: 'cascade' } },
  { name: 'lesson_id', type: 'int unsigned', notNull: true }];
const w4rooms = setup('rooms', sandbox('rooms', roomCols, [{ id: 1, name: 'Blue' }, { id: 2, name: 'Red' }]),
  sandbox('room_bookings', bookingCols, [{ id: 1, room_id: 1, lesson_id: 1 }, { id: 2, room_id: 1, lesson_id: 3 }, { id: 3, room_id: 2, lesson_id: 2 }]));
const sortBy = collation => ['sort', { table: 'students', col: 'last_name', collation }];
const lessonFor = student_id => ({ table: 'lessons', row: { student_id, teacher_id: 1, instrument_id: 1, starts_at: '2026-11-20 16:00:00', minutes: 45, price: 22.5 } });
const week4 = {
  engine: lessonEngine({
    look: () => say('Students and lessons, linked by lessons_students_fk.'),
    lookRooms: () => say('Rooms and their bookings. room_bookings_rooms_fk uses ON DELETE CASCADE.'),
    sortDefault: () => sortBy('utf8mb4_0900_ai_ci'), sortBosnian: () => sortBy('utf8mb4_bs_0900_ai_ci'), sortBin: () => sortBy('utf8mb4_bin'),
    addLesson: v => inRange(v, 1, 99, () => ['insert', lessonFor(v)], 'a student id'),
    deleteStudent: v => inRange(v, 1, 99, () => ['delete', { table: 'students', conds: byId(v) }], 'a student id'),
    deleteRoom: v => inRange(v, 1, 9, () => ['delete', { table: 'rooms', conds: byId(v) }], 'a room id'),
  }),
  segments: [
    { id: 'collation', title: 'Collations decide the order', setup: w4,
      say: ['The same six surnames can sort in different orders. The collation decides.', 'First, the MySQL default.'],
      run: { op: 'sort', args: [{ table: 'students', col: 'last_name', collation: 'utf8mb4_0900_ai_ci' }] },
      after: ['Ćosić landed before Cvijetić, because this collation reads Ć as a plain C.'] },
    { id: 'bosnian', title: 'The Bosnian collation', setup: w4,
      say: ['Now the Bosnian collation, which knows the Bosnian alphabet.'],
      run: { op: 'sort', args: [{ table: 'students', col: 'last_name', collation: 'utf8mb4_bs_0900_ai_ci' }] },
      after: ['C before Ć, and Dž before Đ: the order a Bosnian reader expects.'] },
    { id: 'orphan', title: 'A foreign key says no', setup: w4,
      say: ['Let us book a lesson for student 99, who does not exist.'],
      run: { op: 'insert', args: [lessonFor(99)] },
      after: ['Error 1452. The constraint name in the message tells you exactly which rule refused the row.'] },
    { id: 'restrict', title: 'RESTRICT protects history', setup: w4,
      say: ['Now try to delete Amar, who has lessons.'],
      run: { op: 'delete', args: [{ table: 'students', conds: byId(1) }] },
      after: ['Error 1451. RESTRICT, the default, keeps his lesson history safe.'] },
    { id: 'cascade', title: 'CASCADE follows', setup: w4rooms,
      say: ['A room booking means nothing without its room, so this key uses ON DELETE CASCADE.'],
      run: { op: 'delete', args: [{ table: 'rooms', conds: byId(1) }] },
      after: ['The room and its two bookings are gone together. One booking remains, for the Red room.'] },
  ],
  playground: {
    intro: 'Sort with each collation, book a lesson for any student id, or delete a student or a room.',
    kinds: [{ label: 'Students and lessons', setup: w4, start: 'look' }, { label: 'Rooms (CASCADE)', setup: w4rooms, start: 'lookRooms' }],
    fields: [{ name: 'value', label: 'Id', value: 99 }],
    buttons: [
      { op: 'sortDefault', label: 'Sort: default', kinds: 'harmony' }, { op: 'sortBosnian', label: 'Sort: Bosnian', kinds: 'harmony' }, { op: 'sortBin', label: 'Sort: binary', kinds: 'harmony' },
      { op: 'addLesson', label: 'Book lesson for student', args: 'value', kinds: 'harmony' }, { op: 'deleteStudent', label: 'Delete student', args: 'value', kinds: 'harmony' },
      { op: 'deleteRoom', label: 'Delete room', args: 'value', kinds: 'rooms' },
    ],
  },
  predict: {
    setup: w4rooms, run: { op: 'delete', args: [{ table: 'rooms', conds: byId(1) }] }, pauseAtLine: 1,
    question: 'Room 1 has 2 of the 3 bookings, and the key uses ON DELETE CASCADE. How many bookings are left after deleting room 1?',
    options: ['3', '1', '0', 'None: error 1451'], answer: 1,
    why: 'CASCADE deletes the two bookings of room 1 together with the room. The Red room\'s booking stays.',
  },
};

// ---------- Week 5 ----------
const logTable = () => sandbox('log', [{ name: 'id', type: 'int unsigned', pk: true, ai: true }, { name: 'msg', type: 'varchar(20)' }], [{ id: 1, msg: 'a' }, { id: 2, msg: 'b' }, { id: 3, msg: 'c' }]);
const w5 = setup('log', logTable());
const empty = (how, more) => ['empty', { table: 'log', how, ...more }];
const week5 = {
  engine: lessonEngine({
    look: () => say('A log table with ids 1, 2 and 3.'),
    deleteInsert: () => empty('delete', { thenInsert: { msg: 'new' } }), truncateInsert: () => empty('truncate', { thenInsert: { msg: 'new' } }),
    deleteRollback: () => empty('delete', { rollback: true }), truncateRollback: () => empty('truncate', { rollback: true }),
  }),
  segments: [
    { id: 'delete', title: 'DELETE keeps counting', setup: w5,
      say: ['Two ways to empty a table. First DELETE, then a new row.'],
      run: { op: 'empty', args: [{ table: 'log', how: 'delete', thenInsert: { msg: 'd' } }] },
      after: ['Id 4. DELETE removes rows, but AUTO_INCREMENT carries on where it was.'] },
    { id: 'truncate', title: 'TRUNCATE starts over', setup: w5,
      say: ['Now TRUNCATE, then the same new row.'],
      run: { op: 'empty', args: [{ table: 'log', how: 'truncate', thenInsert: { msg: 'e' } }] },
      after: ['Id 1. TRUNCATE recreates the table empty, counter and all.'] },
    { id: 'rollback', title: 'DELETE can be undone', setup: w5,
      say: ['Inside a transaction, a DELETE can be rolled back.'],
      run: { op: 'empty', args: [{ table: 'log', how: 'delete', rollback: true }] },
      after: ['All three rows are back, because DELETE is DML.'] },
    { id: 'no-rollback', title: 'TRUNCATE cannot', setup: w5,
      say: ['Same again with TRUNCATE.'],
      run: { op: 'empty', args: [{ table: 'log', how: 'truncate', rollback: true }] },
      after: ['Zero rows. TRUNCATE is DDL and commits by itself, so ROLLBACK had nothing to undo. Think twice before running it.'] },
  ],
  playground: {
    intro: 'Empty the log four different ways and compare the ids and the rows that survive.',
    kinds: [{ label: 'log', setup: w5, start: 'look', resetText: 'Back to ids 1, 2, 3.' }],
    buttons: [{ op: 'deleteInsert', label: 'DELETE, then INSERT' }, { op: 'truncateInsert', label: 'TRUNCATE, then INSERT' }, { op: 'deleteRollback', label: 'DELETE + ROLLBACK' }, { op: 'truncateRollback', label: 'TRUNCATE + ROLLBACK' }],
  },
  predict: {
    setup: w5, run: { op: 'empty', args: [{ table: 'log', how: 'truncate', rollback: true }] }, pauseAtLine: 1,
    question: 'The TRUNCATE ran inside START TRANSACTION. How many rows does ROLLBACK bring back?',
    options: ['3', '0'], answer: 1,
    why: 'TRUNCATE is DDL and commits immediately, so the transaction has nothing to roll back.',
  },
};

// ---------- Week 6 ----------
const w6 = setup('harmony', harmony('students', STUDENTS), harmony('lessons', LESSONS));
const SEL = { priv: 'SELECT', on: 'harmony.*' };
const STATUS = { priv: 'UPDATE', on: 'harmony.lessons', cols: ['status'] };
const upd = (col, value) => ({ priv: 'UPDATE', table: 'harmony.lessons', col, value, id: 9 });
const minutesChk = [{ col: 'minutes', min: 15, max: 120, name: 'lessons_minutes_chk' }];
const lessonMinutes = minutes => ({ table: 'lessons', row: { student_id: 2, teacher_id: 1, instrument_id: 1, starts_at: '2026-11-20 16:00:00', minutes, price: 22.5 }, checks: minutesChk });
const week6 = {
  engine: lessonEngine({
    look: () => say('Students and lessons. Compare a full scan with an index, or test the CHECK on minutes.'),
    scan: () => ['where', { table: 'students', conds: city('Sarajevo') }],
    index: () => ['indexLookup', { table: 'students', col: 'city', value: 'Sarajevo', name: 'students_city_idx' }],
    minutes: v => ['insert', lessonMinutes(v)],
  }),
  segments: [
    { id: 'grant', title: 'Least privilege', setup: w6,
      say: ['The receptionist gets an account that can read Harmony and nothing else. Now they try to cancel a lesson.'],
      run: { op: 'grant', args: [{ user: 'reception', grants: [SEL], action: upd('status', 'cancelled') }] },
      after: ['Denied with error 1142. Reading was granted; changing was not.'] },
    { id: 'column', title: 'Rights down to one column', setup: w6,
      say: ['The admin adds one right: UPDATE on the status column only. Now the receptionist tries to change a price.'],
      run: { op: 'grant', args: [{ user: 'reception', grants: [SEL, STATUS], action: upd('price', 0) }] },
      after: ['Error 1143, for the column. Cancelling works; prices stay safe.'] },
    { id: 'check', title: 'A CHECK constraint', setup: w6,
      say: ['A rule on the table itself: a lesson lasts 15 to 120 minutes. Here comes a 200-minute lesson.'],
      run: { op: 'insert', args: [lessonMinutes(200)] },
      after: ['Error 3819. Every application that writes to this table is held to the same rule.'] },
    { id: 'scan', title: 'Without an index', setup: w6,
      say: ['Find the Sarajevo students without an index.'],
      run: { op: 'where', args: [{ table: 'students', conds: city('Sarajevo') }] },
      after: ['Six rows read for three answers. EXPLAIN calls this type ALL.'] },
    { id: 'index', title: 'With an index', setup: w6,
      say: ['Now with an index on city.'],
      run: { op: 'indexLookup', args: [{ table: 'students', col: 'city', value: 'Sarajevo', name: 'students_city_idx' }] },
      after: ['Three rows read. EXPLAIN calls this type ref. On a big table, that is the difference between instant and slow.'] },
  ],
  playground: {
    intro: 'Run the Sarajevo search both ways and compare rows read, or insert lessons of different lengths against the CHECK.',
    kinds: [{ label: 'Students and lessons', setup: w6, start: 'look' }],
    fields: [{ name: 'value', label: 'Minutes', value: 200 }],
    buttons: [{ op: 'scan', label: 'Full scan for Sarajevo' }, { op: 'index', label: 'Index lookup for Sarajevo' }, { op: 'minutes', label: 'Insert lesson (minutes)', args: 'value' }],
  },
  predict: {
    setup: w6, run: { op: 'indexLookup', args: [{ table: 'students', col: 'city', value: 'Sarajevo', name: 'students_city_idx' }] }, pauseAtLine: 1,
    question: 'The index has jumped to the first Sarajevo entry. How many student rows will MySQL read in total?',
    options: ['1', '3', '6'], answer: 1,
    why: 'There are three Sarajevo entries next to each other in the sorted index, so MySQL reads exactly those three rows and stops at Tuzla.',
  },
};

// ---------- Week 7 ----------
const w7 = setup('harmony', harmony('students', STUDENTS), harmony('lessons', LESSONS));
const w7cancelled = setup('harmony', harmony('students', STUDENTS), (() => { const t = harmony('lessons', LESSONS); t.rows[9].status = 'cancelled'; return t; })());
const between = fn => ({ table: 'lessons', conds: [{ col: 'starts_at', ...(fn ? { fn } : {}), cmp: 'between', from: '2026-10-05', to: '2026-10-07' }] });
const week7 = {
  engine: lessonEngine({
    look: () => say('Students and lessons. Filter, update and delete, and watch which rows are touched.'),
    priceAbove: v => ['where', { table: 'lessons', conds: [{ col: 'price', cmp: '>', value: v }], order: { col: 'price', desc: true, then: 'id' } }],
    cancel: v => inRange(v, 1, 99, () => ['update', { table: 'lessons', set: { status: 'cancelled' }, conds: byId(v) }], 'a lesson id'),
    deleteStudent: v => inRange(v, 1, 99, () => ['delete', { table: 'students', conds: byId(v) }], 'a student id'),
    noWhere: () => ['update', { table: 'lessons', set: { price: 0 }, safe: true }],
  }),
  segments: [
    { id: 'select', title: 'WHERE and ORDER BY', setup: w7,
      say: ['Which finished lessons cost more than 20, most expensive first?'],
      run: { op: 'where', args: [{ table: 'lessons', conds: [{ col: 'status', cmp: '=', value: 'done' }, { col: 'price', cmp: '>', value: 20 }], order: { col: 'price', desc: true, then: 'id' } }] },
      after: ['Four lessons. The second sort key, id, decides between the two lessons at 25.'] },
    { id: 'between', title: 'The BETWEEN trap', setup: w7,
      say: ['Now all lessons from the 5th to the 7th of October. Watch lesson 4, at six in the evening on the 7th.'],
      run: { op: 'where', args: [between()] },
      after: ['Lesson 4 is missing. The 7th, compared with a date and time, means midnight at the start of the day.'] },
    { id: 'date', title: 'Fixing it', setup: w7,
      say: ['Compare only the date part instead.'],
      run: { op: 'where', args: [between('date')] },
      after: ['Four rows: lesson 4 is back.'] },
    { id: 'update', title: 'UPDATE touches what WHERE says', setup: w7cancelled,
      say: ['Lesson 10 was just cancelled. Now raise every booked lesson by ten percent.'],
      run: { op: 'update', args: [{ table: 'lessons', set: { price: { mul: 1.1 } }, conds: [{ col: 'status', cmp: '=', value: 'booked' }] }] },
      after: ['Exactly one row changed: lesson 9 now costs 24.75. Always run the same WHERE as a SELECT first.'] },
    { id: 'safe', title: 'Forgetting the WHERE', setup: w7,
      say: ['With safe updates on, try an UPDATE with no WHERE at all.'],
      run: { op: 'update', args: [{ table: 'lessons', set: { price: 0 }, safe: true }] },
      after: ['Error 1175, and nothing changed. Without the guard, every price would now be zero.'] },
  ],
  playground: {
    intro: 'Filter lessons by price, cancel or delete by id, or try an UPDATE with no WHERE under safe updates.',
    kinds: [{ label: 'Students and lessons', setup: w7, start: 'look' }],
    fields: [{ name: 'value', label: 'Value', value: 20 }],
    buttons: [{ op: 'priceAbove', label: 'Lessons with price above', args: 'value' }, { op: 'cancel', label: 'Cancel lesson id', args: 'value' }, { op: 'deleteStudent', label: 'Delete student id', args: 'value' }, { op: 'noWhere', label: 'UPDATE without WHERE' }],
  },
  predict: {
    setup: w7, run: { op: 'where', args: [between()] }, pauseAtLine: 1,
    question: 'Lesson 4 starts at 2026-10-07 18:00:00. Will WHERE starts_at BETWEEN \'2026-10-05\' AND \'2026-10-07\' return it?',
    options: ['Yes, BETWEEN includes the 7th', 'No, the upper bound means 2026-10-07 00:00:00'], answer: 1,
    why: 'Compared with a DATETIME, the date \'2026-10-07\' becomes midnight at the start of that day, so 18:00 is past the end of the range.',
  },
};

// ---------- Week 8 ----------
// The Week 8 lab first adds Tarik (no lessons yet) and Flute (nobody plays it), so the outer joins have something to keep.
const TARIK = { id: 7, first_name: 'Tarik', last_name: 'Mehić', email: 'tarik@mail.test', birth_date: '2013-05-05', city: 'Bihać' };
const withTarik = show => { const t = harmony('students', show); t.rows.push({ ...TARIK }); return t; };
const withFlute = () => { const t = harmony('instruments'); t.rows.push({ id: 5, name: 'Flute', family: 'winds' }); return t; };
const w8 = setup('harmony', withTarik(['id', 'first_name', 'city']), harmony('lessons', ['id', 'student_id', 'price', 'status']));
const w8cross = setup('catalog', harmony('teachers', ['id', 'full_name']), withFlute());
const sl = (type, more = {}) => ({ left: { table: 'students', as: 's' }, right: { table: 'lessons', as: 'l' }, type, on: ['id', 'student_id'], select: ['s.first_name', 'l.id', 'l.status'], ...more });
const booked = { col: 'status', cmp: '=', value: 'booked' };
const sameCity = { left: { table: 'students', as: 'a' }, right: { table: 'students', as: 'b' }, on: ['city', 'city', 'id'], select: ['a.first_name', 'b.first_name', 'a.city'] };
const week8 = {
  engine: lessonEngine({
    look: () => say('Students (with Tarik, who has no lessons yet) and lessons. Pick a join and watch who is kept.'),
    lookCatalog: () => say('Teachers and instruments (with Flute). A CROSS JOIN pairs every row with every row.'),
    inner: () => ['join', sl('inner')],
    left: () => ['join', sl('left')],
    right: () => ['join', sl('right')],
    noLessons: () => ['join', sl('left', { where: [{ as: 'l', col: 'id', cmp: 'isnull' }] })],
    sameCity: () => ['join', sameCity],
    cross: () => ['join', { left: { table: 'teachers', as: 't' }, right: { table: 'instruments', as: 'i' }, type: 'cross', select: ['t.full_name', 'i.name'] }],
  }),
  segments: [
    { id: 'why', title: 'Why joins exist', setup: w8,
      say: ['After normalizing, a lesson row stores student_id, not a name.', 'To answer "who had which lesson", SQL has to put the rows back together. That is a join.'],
      beginner: ['Picture two lists side by side, and a ruler lining up every lesson with the student whose id it carries.'] },
    { id: 'inner', title: 'INNER JOIN: only pairs', setup: w8,
      say: ['An inner join keeps only the pairs where the ON condition is true. Watch Tarik.'],
      run: { op: 'join', args: [sl('inner')] },
      after: ['Ten rows, one per lesson. Tarik has no lesson, so the inner join simply left him out.'] },
    { id: 'left', title: 'LEFT JOIN keeps every student', setup: w8,
      say: ['Same query, now LEFT JOIN. The left table, students, is preserved.'],
      run: { op: 'join', args: [sl('left')] },
      after: ['Eleven rows. Tarik is back, with NULL in every lessons column.'] },
    { id: 'isnull', title: 'Who has no lessons?', setup: w8,
      say: ['Those NULLs are useful. Keep only the rows where the lesson id is NULL.'],
      run: { op: 'join', args: [sl('left', { where: [{ as: 'l', col: 'id', cmp: 'isnull' }] })] },
      after: ['LEFT JOIN plus IS NULL on the right key: the students with no match. Only Tarik.'] },
    { id: 'where', title: 'ON or WHERE?', setup: w8,
      say: ['Now we want every student and their booked lessons. Put the status test in WHERE and see what happens.'],
      run: { op: 'join', args: [sl('left', { where: [{ as: 'l', ...booked }] })] },
      after: ['Only two rows. WHERE ran after the join and threw away every NULL row. Moved into ON, the same test keeps all seven students.'] },
    { id: 'self', title: 'A table joined to itself', setup: w8,
      say: ['Which students live in the same city? Use the students table twice, as a and b.'],
      run: { op: 'join', args: [sameCity] },
      after: ['Three pairs, all in Sarajevo. a.id < b.id stops each pair from appearing twice, and a student from pairing with themselves.'] },
  ],
  playground: {
    intro: 'Run the same students-and-lessons query as INNER, LEFT and RIGHT JOIN and compare who survives, or switch to teachers and instruments for a CROSS JOIN.',
    kinds: [{ label: 'Students and lessons', setup: w8, start: 'look' }, { label: 'Teachers and instruments', setup: w8cross, start: 'lookCatalog' }],
    fields: [],
    buttons: [{ op: 'inner', label: 'INNER JOIN', kinds: 'harmony' }, { op: 'left', label: 'LEFT JOIN', kinds: 'harmony' }, { op: 'right', label: 'RIGHT JOIN', kinds: 'harmony' },
      { op: 'noLessons', label: 'LEFT JOIN … IS NULL', kinds: 'harmony' }, { op: 'sameCity', label: 'Self join: same city', kinds: 'harmony' }, { op: 'cross', label: 'CROSS JOIN', kinds: 'catalog' }],
  },
  predict: {
    setup: w8, run: { op: 'join', args: [sl('left')] }, pauseAtLine: 2,
    question: 'The LEFT JOIN is about to look at Amar (id 1). Lessons 1, 4 and 9 have student_id = 1. How many result rows does Amar produce?',
    options: ['1, a join gives one row per student', '3, one per matching lesson', '0, his lesson 4 was cancelled'], answer: 1,
    why: 'A join produces one row per matching pair. Amar matches three lessons, so he appears three times. The status does not matter: ON only compares the ids.',
  },
};

// ---------- Week 9 ----------
const w9 = setup('harmony', harmony('lessons', ['id', 'student_id', 'teacher_id', 'price', 'status']));
const byTeacher = (op, a = 1, b = 2) => ({ table: 'lessons', col: 'student_id', op, a: { conds: [{ col: 'teacher_id', cmp: '=', value: a }] }, b: { conds: [{ col: 'teacher_id', cmp: '=', value: b }] } });
const BANDS = [{ col: 'price', cmp: '>=', value: 25, then: 'premium' }, { col: 'price', cmp: '>=', value: 20, then: 'standard' }];
const bands = whens => ({ table: 'lessons', select: ['id', 'price'], whens, otherwise: 'short', as: 'band' });
const week9 = {
  engine: lessonEngine({
    look: () => say('The lessons, with teacher_id. Teacher 1 is Lejla, 2 is Damir, 3 is Sara. Combine their students\' lists, or label every lesson with CASE.'),
    union: (a, b) => inRange(a, 1, 3, () => inRange(b, 1, 3, () => ['setop', byTeacher('union', a, b)], 'a second teacher'), 'a first teacher'),
    unionAll: (a, b) => inRange(a, 1, 3, () => inRange(b, 1, 3, () => ['setop', byTeacher('unionAll', a, b)], 'a second teacher'), 'a first teacher'),
    intersect: (a, b) => inRange(a, 1, 3, () => inRange(b, 1, 3, () => ['setop', byTeacher('intersect', a, b)], 'a second teacher'), 'a first teacher'),
    except: (a, b) => inRange(a, 1, 3, () => inRange(b, 1, 3, () => ['setop', byTeacher('except', a, b)], 'a second teacher'), 'a first teacher'),
    bands: () => ['cases', bands(BANDS)],
    bandsWrong: () => ['cases', bands([...BANDS].reverse())],
  }),
  segments: [
    { id: 'stack', title: 'Joins go sideways, UNION goes down', setup: w9,
      say: ['A join puts columns side by side. Set operators stack whole results on top of each other.', 'Here are two questions with the same shape: which students does Lejla teach, and which does Damir teach?'],
      beginner: ['Think of two guest lists. UNION is one list of everyone, INTERSECT is who is on both, EXCEPT is who is only on the first.'] },
    { id: 'union-all', title: 'UNION ALL keeps everything', setup: w9,
      say: ['UNION ALL simply stacks the two lists.'],
      run: { op: 'setop', args: [byTeacher('unionAll')] },
      after: ['Eight rows. Amar appears twice from Lejla\'s list, and Ena and Kenan are in both lists.'] },
    { id: 'union', title: 'UNION removes duplicates', setup: w9,
      say: ['Plain UNION also removes repeated rows. Watch the second copies drop out.'],
      run: { op: 'setop', args: [byTeacher('union')] },
      after: ['Five students in total. Removing duplicates costs work, so use UNION ALL when you know there are none.'] },
    { id: 'intersect', title: 'INTERSECT: in both', setup: w9,
      say: ['Which students take lessons with both Lejla and Damir?'],
      run: { op: 'setop', args: [byTeacher('intersect')] },
      after: ['Students 2 and 3: Ena and Kenan. MySQL has had INTERSECT since version 8.0.31.'] },
    { id: 'except', title: 'EXCEPT: only in the first', setup: w9,
      say: ['And who learns with Lejla but never with Damir?'],
      run: { op: 'setop', args: [byTeacher('except')] },
      after: ['Only student 1, Amar. Swap the two queries and the answer changes: EXCEPT is not symmetric.'] },
    { id: 'case', title: 'CASE: the first true branch wins', setup: w9,
      say: ['Functions work row by row. CASE picks a label for each lesson: premium from 25, standard from 20, short below that.'],
      run: { op: 'cases', args: [bands(BANDS)] },
      after: ['Four premium, three standard, three short. Put the most specific test first: in the other order, nothing would ever be premium.'] },
  ],
  playground: {
    intro: 'Pick two teachers (1 Lejla, 2 Damir, 3 Sara) and combine the lists of their students, or label the lessons with CASE in the right and the wrong order.',
    kinds: [{ label: 'Lessons', setup: w9, start: 'look' }],
    fields: [{ name: 'a', label: 'First teacher', value: 1 }, { name: 'b', label: 'Second teacher', value: 2 }],
    buttons: [{ op: 'union', label: 'UNION', args: 'a b' }, { op: 'unionAll', label: 'UNION ALL', args: 'a b' }, { op: 'intersect', label: 'INTERSECT', args: 'a b' }, { op: 'except', label: 'EXCEPT', args: 'a b' },
      { op: 'bands', label: 'CASE: premium first' }, { op: 'bandsWrong', label: 'CASE: standard first' }],
  },
  predict: {
    setup: w9, run: { op: 'cases', args: [bands([...BANDS].reverse())] }, pauseAtLine: 1,
    question: 'Here the branches are in the wrong order: WHEN price >= 20 THEN \'standard\' comes before WHEN price >= 25 THEN \'premium\'. Lesson 2 costs 25.00. Which label does it get?',
    options: ['premium, it is the better match', 'standard, the first true branch wins', 'NULL, two branches are true'], answer: 1,
    why: '25.00 >= 20 is already true, so CASE stops there and never looks at the premium branch. In this order no lesson is ever premium: 7 standard, 3 short.',
  },
};

// ---------- Week 10 ----------
const w10 = setup('harmony', harmony('lessons', ['id', 'teacher_id', 'minutes', 'price', 'status']));
const done = [{ col: 'status', cmp: '=', value: 'done' }];
const perTeacher = (value = 50) => ({ table: 'lessons', by: 'teacher_id', aggs: [{ fn: 'count', as: 'lessons' }, { fn: 'sum', col: 'price', as: 'earned' }], where: done, ...(value !== null ? { having: { as: 'earned', cmp: '>', value } } : {}) });
const week10 = {
  engine: lessonEngine({
    look: () => say('The ten lessons. Aggregate functions turn many rows into one value; GROUP BY does it once per group.'),
    whole: () => ['group', { table: 'lessons', aggs: [{ fn: 'count' }, { fn: 'sum', col: 'price' }, { fn: 'avg', col: 'price' }, { fn: 'min', col: 'price' }, { fn: 'max', col: 'price' }] }],
    byStatus: () => ['group', { table: 'lessons', by: 'status', aggs: [{ fn: 'count', as: 'lessons' }, { fn: 'sum', col: 'minutes', as: 'minutes' }] }],
    byTeacher: () => ['group', perTeacher(null)],
    having: v => inRange(v, 0, 200, () => ['group', perTeacher(v)], 'an amount'),
  }),
  segments: [
    { id: 'collapse', title: 'Many rows, one value', setup: w10,
      say: ['How many lessons are there, what do they add up to, and what does one cost on average?'],
      run: { op: 'group', args: [{ table: 'lessons', aggs: [{ fn: 'count' }, { fn: 'sum', col: 'price' }, { fn: 'avg', col: 'price' }] }] },
      after: ['Ten rows went in, one row came out: 10 lessons, 218.63 in total, 21.863 on average. MySQL keeps four extra decimals in an average.'],
      beginner: ['An aggregate is like the total line under a column in a spreadsheet.'] },
    { id: 'group', title: 'GROUP BY: one row per group', setup: w10,
      say: ['Now the same per teacher, counting only finished lessons. WHERE removes the other rows first.'],
      run: { op: 'group', args: [perTeacher(null)] },
      after: ['Three groups, one row each. Lejla earned 52.50, Damir 68.75, Sara 28.50.'] },
    { id: 'having', title: 'HAVING filters groups', setup: w10,
      say: ['Which teachers earned more than 50? That is a question about a group, so it goes in HAVING, not WHERE.'],
      run: { op: 'group', args: [perTeacher(50)] },
      after: ['Two teachers. WHERE filters rows before grouping; HAVING filters the groups after. An aggregate in WHERE is an error.'] },
    { id: 'status', title: 'Grouping by a text column', setup: w10,
      say: ['Any column can define the groups. Here: how many lessons, and minutes, per status?'],
      run: { op: 'group', args: [{ table: 'lessons', by: 'status', aggs: [{ fn: 'count', as: 'lessons' }, { fn: 'sum', col: 'minutes', as: 'minutes' }] }] },
      after: ['Two booked, one cancelled, seven done. Every column in the SELECT is either grouped or inside an aggregate.'] },
  ],
  playground: {
    intro: 'Collapse the whole table, group by status or teacher, or change the amount in HAVING and watch which teachers survive.',
    kinds: [{ label: 'Lessons', setup: w10, start: 'look' }],
    fields: [{ name: 'value', label: 'HAVING earned >', value: 50 }],
    buttons: [{ op: 'whole', label: 'Whole table' }, { op: 'byStatus', label: 'GROUP BY status' }, { op: 'byTeacher', label: 'Done, per teacher' }, { op: 'having', label: 'HAVING earned >', args: 'value' }],
  },
  predict: {
    setup: w10, run: { op: 'group', args: [perTeacher(50)] }, pauseAtLine: 3,
    question: 'Lejla\'s group (3 done lessons, 52.50) is formed. Sara has one done lesson at 28.50. Will Sara\'s group survive HAVING earned > 50?',
    options: ['Yes, every teacher gets a row', 'No, HAVING drops her group', 'Error: HAVING needs a WHERE'], answer: 1,
    why: 'HAVING tests each group after the sums are made. 28.50 is not more than 50, so Sara\'s row is removed; Lejla (52.50) and Damir (68.75) stay.',
  },
};

// ---------- Week 11 ----------
const w11 = setup('harmony', withTarik(['id', 'first_name']), harmony('lessons', ['id', 'student_id', 'teacher_id', 'price', 'status']));
const LP = { table: 'lessons', col: 'price', select: ['id', 'price'] };
const SID = { table: 'students', col: 'id', select: ['first_name'] };
const doneOnly = [{ col: 'status', cmp: '=', value: 'done' }];
const aboveAvg = { kind: 'scalar', outer: LP, inner: { table: 'lessons', col: 'price' } };
const bookedIn = { kind: 'in', outer: SID, inner: { table: 'lessons', col: 'student_id', conds: [booked] } };
const noLessons = { kind: 'notExists', outer: SID, inner: { table: 'lessons', col: 'student_id' } };
const aboveTeacher = { kind: 'correlated', outer: { ...LP, conds: doneOnly }, inner: { table: 'lessons', col: 'price', by: 'teacher_id', conds: doneOnly } };
const cheaperThanAll = t => ({ kind: 'all', cmp: '<', outer: LP, inner: { table: 'lessons', col: 'price', conds: [{ col: 'teacher_id', cmp: '=', value: t }] } });
const week11 = {
  engine: lessonEngine({
    look: () => say('Students (with Tarik) and lessons. Ask questions whose answer needs another question first.'),
    aboveAvg: () => ['subquery', aboveAvg],
    bookedIn: () => ['subquery', bookedIn],
    noLessons: () => ['subquery', noLessons],
    hasLessons: () => ['subquery', { ...noLessons, kind: 'exists' }],
    aboveTeacher: () => ['subquery', aboveTeacher],
    cheaperThanAll: v => inRange(v, 1, 3, () => ['subquery', cheaperThanAll(v)], 'a teacher'),
  }),
  segments: [
    { id: 'inner-first', title: 'Inner first, outer second', setup: w11,
      say: ['Which lessons cost more than the average lesson? You need the average before you can compare.', 'A subquery in brackets answers the inner question first.'],
      run: { op: 'subquery', args: [aboveAvg] },
      after: ['The average is 21.863. Six lessons cost more. Lesson 4, at 21.38, just misses.'],
      beginner: ['It is like asking a friend for the class average, then checking your own mark against it.'] },
    { id: 'in', title: 'A list: IN', setup: w11,
      say: ['Which students have a booked lesson? The inner query returns a list of ids, so compare with IN, not =.'],
      run: { op: 'subquery', args: [bookedIn] },
      after: ['Amar and Kenan. With = MySQL would refuse, because the subquery returns more than one row.'] },
    { id: 'not-exists', title: 'NOT EXISTS: nothing found', setup: w11,
      say: ['Who has no lessons at all? NOT EXISTS asks, for each student, whether the inner query finds anything.'],
      run: { op: 'subquery', args: [noLessons] },
      after: ['Only Tarik. The inner query ran once per student, seven times: that is a correlated subquery.'] },
    { id: 'correlated', title: 'Compared with your own group', setup: w11,
      say: ['Which finished lessons cost more than the average of the same teacher\'s finished lessons?'],
      run: { op: 'subquery', args: [aboveTeacher] },
      after: ['Lessons 1, 2 and 5. Each lesson was compared with its own teacher\'s average, recomputed for every row.'] },
    { id: 'all', title: 'ALL: beat every value', setup: w11,
      say: ['Which lessons are cheaper than every one of Damir\'s lessons?'],
      run: { op: 'subquery', args: [cheaperThanAll(2)] },
      after: ['Damir\'s cheapest is 18.75, so only the two 15.00 lessons, 3 and 8, are cheaper than all of them.'] },
  ],
  playground: {
    intro: 'Run each kind of subquery and count how often the inner query runs: once for a plain subquery, once per row for a correlated one.',
    kinds: [{ label: 'Students and lessons', setup: w11, start: 'look' }],
    fields: [{ name: 'value', label: 'Teacher (1–3)', value: 2 }],
    buttons: [{ op: 'aboveAvg', label: 'Above the average' }, { op: 'bookedIn', label: 'IN: booked students' }, { op: 'hasLessons', label: 'EXISTS' }, { op: 'noLessons', label: 'NOT EXISTS' },
      { op: 'aboveTeacher', label: 'Correlated: above own teacher' }, { op: 'cheaperThanAll', label: '< ALL of teacher', args: 'value' }],
  },
  predict: {
    setup: w11, run: { op: 'subquery', args: [noLessons] }, pauseAtLine: 2,
    question: 'NOT EXISTS (SELECT 1 FROM lessons i WHERE i.student_id = o.id) is about to start. There are 7 students. How many times will the inner query run?',
    options: ['Once, like any subquery', '7 times, once per student', '10 times, once per lesson'], answer: 1,
    why: 'The inner query uses o.id from the outer row, so it is correlated: it has to run again for every student. Seven runs, and only Tarik\'s finds nothing.',
  },
};

// ---------- Week 12 ----------
const w12 = setup('harmony', harmony('lessons', ['id', 'teacher_id', 'starts_at', 'price', 'status']));
const win = more => ({ table: 'lessons', where: doneOnly, select: ['id', 'teacher_id', 'price'], ...more });
const running = win({ fn: 'sum', col: 'price', order: { col: 'starts_at' }, as: 'running' });
const rankBy = fn => win({ fn, partition: 'teacher_id', order: { col: 'price', desc: true, ...(fn === 'row_number' ? { then: 'id' } : {}) }, as: fn });
const byPrice = frame => win({ fn: 'sum', col: 'price', order: { col: 'price', ...(frame ? { then: 'id' } : {}) }, ...(frame ? { frame } : {}), as: 'running' });
const week12 = {
  engine: lessonEngine({
    look: () => say('The lessons. A window function adds a value to every row, computed over the rows around it, and keeps them all.'),
    running: () => ['window', running],
    share: () => ['window', win({ fn: 'sum', col: 'price', partition: 'teacher_id', as: 'teacher_total' })],
    rowNumber: () => ['window', rankBy('row_number')],
    rank: () => ['window', rankBy('rank')],
    denseRank: () => ['window', rankBy('dense_rank')],
    lag: () => ['window', win({ fn: 'lag', col: 'price', order: { col: 'starts_at' }, as: 'previous' })],
    range: () => ['window', byPrice()],
    rows: () => ['window', byPrice('rows')],
  }),
  segments: [
    { id: 'keep', title: 'GROUP BY collapses, a window keeps', setup: w12,
      say: ['Last week, GROUP BY turned seven finished lessons into one row per teacher.', 'A window function computes the same kind of value, but writes it next to every row instead.'],
      run: { op: 'window', args: [win({ fn: 'sum', col: 'price', partition: 'teacher_id', as: 'teacher_total' })] },
      after: ['Seven rows in, seven rows out, each with its teacher\'s total. Now you can compare a lesson with its group in the same row.'],
      beginner: ['Imagine every row looking through a window at its neighbours, and writing down what it sees.'] },
    { id: 'running', title: 'ORDER BY inside OVER: a running total', setup: w12,
      say: ['Add ORDER BY inside OVER, and the sum only counts the rows up to this one: a running total, in date order.'],
      run: { op: 'window', args: [running] },
      after: ['The total grows lesson by lesson, from 22.50 to 149.75, the same 149.75 as last week\'s SUM.'] },
    { id: 'ranks', title: 'ROW_NUMBER, RANK, DENSE_RANK', setup: w12,
      say: ['Rank each teacher\'s lessons by price. Damir has two lessons at 25.00: watch the tie.'],
      run: { op: 'window', args: [rankBy('rank')] },
      after: ['RANK gives both 25.00 lessons rank 1, then skips to 3. DENSE_RANK would say 2, ROW_NUMBER would number them 1, 2, 3 anyway.'] },
    { id: 'lag', title: 'LAG: the previous row', setup: w12,
      say: ['LAG reads a column from the previous row in the window. What did the lesson before this one cost?'],
      run: { op: 'window', args: [win({ fn: 'lag', col: 'price', order: { col: 'starts_at' }, as: 'previous' })] },
      after: ['The first lesson has no previous row, so it gets NULL. LEAD does the same with the next row.'] },
    { id: 'frame', title: 'The default frame and ties', setup: w12,
      say: ['A running total ordered by price. Two lessons cost 15.00. With the default frame, they are peers.'],
      run: { op: 'window', args: [byPrice()] },
      after: ['Both 15.00 lessons show 30.00: the default RANGE frame includes every row with the same price. ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW counts row by row: 15.00, then 30.00.'] },
  ],
  playground: {
    intro: 'Compare the three ranking functions on the same tie, a running total with the RANGE and the ROWS frame, or look back one row with LAG.',
    kinds: [{ label: 'Finished lessons', setup: w12, start: 'look' }],
    fields: [],
    buttons: [{ op: 'share', label: 'SUM per teacher' }, { op: 'running', label: 'Running total' }, { op: 'rowNumber', label: 'ROW_NUMBER' }, { op: 'rank', label: 'RANK' }, { op: 'denseRank', label: 'DENSE_RANK' },
      { op: 'lag', label: 'LAG(price)' }, { op: 'range', label: 'By price, RANGE' }, { op: 'rows', label: 'By price, ROWS' }],
  },
  predict: {
    setup: w12, run: { op: 'window', args: [byPrice()] }, pauseAtLine: 1,
    question: 'SUM(price) OVER (ORDER BY price), default frame. Lessons 3 and 8 both cost 15.00 and come first. What running total does lesson 3 get?',
    options: ['15.00, only itself so far', '30.00, both 15.00 lessons', 'NULL, there is no previous row'], answer: 1,
    why: 'With ORDER BY and no frame, MySQL uses RANGE: all rows with the same price as the current one are inside the frame. So both 15.00 lessons get 30.00. With ROWS … CURRENT ROW, lesson 3 would get 15.00.',
  },
};

// ---------- Week 13 ----------
// The Week 13 lab creates harmony.wallets (prepaid lesson credit) with CHECK (balance >= 0): Amar 50.00, Kenan 10.00.
const WALLETS = { name: 'wallets', key: 'student_id', min: 0, check: 'wallets_not_negative', cols: [{ name: 'student_id', type: 'int unsigned', pk: true }, { name: 'balance', type: 'decimal(6,2)', notNull: true }], rows: [{ student_id: 1, balance: '50.00' }, { student_id: 3, balance: '10.00' }] };
const booked13 = () => { const t = harmony('lessons', ['id', 'student_id', 'price', 'status']); t.rows = t.rows.filter(x => x.id >= 9); t.key = 'id'; return t; };
const w13 = setup('harmony', structuredClone(WALLETS), booked13());
const w13two = setup('harmony', structuredClone(WALLETS));
const A = (verb, more = {}) => ({ s: 'A', do: verb, ...more });
const pay = (key, add, s = 'A') => ({ s, do: 'update', table: 'wallets', key, col: 'balance', add });
const mark = (id, value) => ({ s: 'A', do: 'update', table: 'lessons', key: id, col: 'status', value });
const peek = s => ({ s, do: 'read', table: 'wallets', key: 1, col: 'balance' });
const SCENES = {
  pay: { script: [A('begin'), pay(1, -22.5), mark(9, 'done'), A('commit')] },
  fail: { script: [A('begin'), mark(10, 'done'), pay(3, -25), A('rollback')] },
  autocommit: { script: [mark(10, 'done'), pay(3, -25)] },
  savepoint: { script: [A('begin'), pay(1, -22.5), A('savepoint', { name: 'paid' }), pay(1, -10), A('rollbackTo', { name: 'paid' }), A('commit')] },
  lock: { sessions: ['A', 'B'], script: [A('begin'), pay(1, -22.5), peek('B'), pay(1, 1, 'B'), A('commit'), peek('B')] },
  repeatable: { sessions: ['A', 'B'], script: [{ s: 'B', do: 'begin' }, peek('B'), pay(1, -22.5), peek('B'), { s: 'B', do: 'commit' }, peek('B')] },
  readCommitted: { sessions: ['A', 'B'], script: [{ s: 'B', do: 'level', level: 'rc' }, { s: 'B', do: 'begin' }, peek('B'), pay(1, -22.5), peek('B'), { s: 'B', do: 'commit' }, peek('B')] },
};
const week13 = {
  engine: lessonEngine({
    look: () => say('Prepaid credit in wallets, and the two booked lessons. Paying is two changes that must happen together.'),
    lookTwo: () => say('One wallet, two sessions: A and B are two separate connections to the same database.'),
    ...Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, () => ['txn', v]])),
  }),
  segments: [
    { id: 'unit', title: 'One unit of work', setup: w13,
      say: ['Amar pays for lesson 9: take 22.50 from his wallet, and mark the lesson done.', 'Those are two statements, but one piece of work. Either both happen, or neither.'],
      run: { op: 'txn', args: [SCENES.pay] },
      after: ['After COMMIT both changes are permanent together: 27.50 left, lesson 9 done. Until then, only Amar\'s session could see them.'],
      beginner: ['A transaction is like a shopping basket: nothing is yours until you pay at the till, and you can still put everything back.'] },
    { id: 'rollback', title: 'An error does not undo itself', setup: w13,
      say: ['Kenan tries to pay 25.00 for lesson 10, but has only 10.00. The lesson is marked first.'],
      run: { op: 'txn', args: [SCENES.fail] },
      after: ['The CHECK refused the wallet update, but the lesson was still marked done inside the transaction. Only ROLLBACK put it back. Always end a failed transaction with ROLLBACK.'] },
    { id: 'autocommit', title: 'Without a transaction', setup: w13,
      say: ['The same two statements with autocommit, the default: every statement commits on its own.'],
      run: { op: 'txn', args: [SCENES.autocommit] },
      after: ['Now lesson 10 is done, and Kenan never paid. Half a payment was committed. That is exactly what transactions prevent.'] },
    { id: 'savepoint', title: 'SAVEPOINT: undo only part', setup: w13,
      say: ['Inside a transaction, a savepoint lets you undo just the last steps.'],
      run: { op: 'txn', args: [SCENES.savepoint] },
      after: ['The extra 10.00 was undone, the 22.50 payment stayed and was committed: 27.50.'] },
    { id: 'two-sessions', title: 'Two sessions, one row', setup: w13two,
      say: ['Now two connections at once. A starts paying and has not committed yet. What does B see, and can B change the same row?'],
      run: { op: 'txn', args: [SCENES.lock] },
      after: ['B still saw 50.00: no dirty reads. B\'s update had to wait for A\'s lock and timed out. After A committed, B saw 27.50. That is the I in ACID: isolation.'] },
    { id: 'isolation', title: 'REPEATABLE READ keeps a snapshot', setup: w13two,
      say: ['B opens a transaction and reads. Meanwhile A pays and commits. B reads again.'],
      run: { op: 'txn', args: [SCENES.repeatable] },
      after: ['B saw 50.00 twice: MySQL\'s default level, REPEATABLE READ, keeps the snapshot of the first read until the transaction ends. Under READ COMMITTED the second read would show 27.50.'] },
  ],
  playground: {
    intro: 'Replay each scene and watch the committed tables next to what each session sees. Scenes continue from what the last one committed; Reset goes back to Amar 50.00 and Kenan 10.00.',
    kinds: [{ label: 'One session: wallets and lessons', setup: w13, start: 'look' }, { label: 'Two sessions: one wallet', setup: { ...w13two, kind: 'two' }, start: 'lookTwo' }],
    fields: [],
    buttons: [{ op: 'pay', label: 'Pay lesson 9', kinds: 'harmony' }, { op: 'fail', label: 'Failed payment + ROLLBACK', kinds: 'harmony' }, { op: 'autocommit', label: 'Same, with autocommit', kinds: 'harmony' }, { op: 'savepoint', label: 'SAVEPOINT', kinds: 'harmony' },
      { op: 'lock', label: 'Lock and no dirty read', kinds: 'two' }, { op: 'repeatable', label: 'REPEATABLE READ', kinds: 'two' }, { op: 'readCommitted', label: 'READ COMMITTED', kinds: 'two' }],
  },
  predict: {
    setup: w13two, run: { op: 'txn', args: [SCENES.lock] }, pauseAtLine: 2,
    question: 'A changed Amar\'s balance to 27.50 and has not committed. B just read 50.00. Now B runs UPDATE wallets SET balance = balance + 1.00 on the same row. What happens?',
    options: ['It works: 28.50', 'B waits for A\'s lock, then gives up with Error 1205', 'B overwrites A: 51.00'], answer: 1,
    why: 'A row changed by an open transaction stays locked until COMMIT or ROLLBACK. B waits (innodb_lock_wait_timeout) and then fails with Error 1205; nothing is overwritten.',
  },
};

// ---------- Week 14 ----------
// Revision: the same three questions (group, compare with my group, rank in my group) for any grouping column.
const w14 = setup('harmony', harmony('lessons', ['id', 'student_id', 'teacher_id', 'instrument_id', 'price']));
const GROUP_COLS = ['teacher_id', 'student_id', 'instrument_id'];
const pickCol = (v, then) => inRange(v, 1, 3, () => then(GROUP_COLS[v - 1]), 'a column: 1 teacher, 2 student, 3 instrument');
const perGroup = by => ({ table: 'lessons', by, aggs: [{ fn: 'count', as: 'lessons' }, { fn: 'avg', col: 'price', as: 'avg_price' }] });
const aboveGroup = by => ({ kind: 'correlated', outer: { table: 'lessons', col: 'price', select: ['id', by, 'price'] }, inner: { table: 'lessons', col: 'price', by } });
const rankIn = by => ({ table: 'lessons', select: ['id', by, 'price'], fn: 'rank', partition: by, order: { col: 'price', desc: true }, as: 'rank_in_group' });
const week14 = {
  engine: lessonEngine({
    look: () => say('All ten lessons. Pick a column (1 teacher, 2 student, 3 instrument) and ask the three classic exam questions about its groups.'),
    groupBy: v => pickCol(v, by => ['group', perGroup(by)]),   // playground names must not reuse engine op names
    aboveGroup: v => pickCol(v, by => ['subquery', aboveGroup(by)]),
    rankInGroup: v => pickCol(v, by => ['window', rankIn(by)]),
  }),
  segments: [
    { id: 'order', title: 'One query, thirteen weeks', setup: w14,
      say: ['Most exam questions are one SELECT that uses several weeks at once.', 'Read it in the order MySQL does: FROM and JOIN, WHERE, GROUP BY, HAVING, the window functions, SELECT, then ORDER BY and LIMIT.'],
      beginner: ['Before writing anything, say the question as "for every …, show …, only when …". Each part maps to a clause.'] },
    { id: 'group', title: 'For every instrument…', setup: w14,
      say: ['"For every instrument, how many lessons and what average price?" For every means GROUP BY.'],
      run: { op: 'group', args: [perGroup('instrument_id')] },
      after: ['Four groups. Piano is cheapest on average, 18.75; Drums has a single lesson at 25.00.'] },
    { id: 'above', title: '…compared with its own group', setup: w14,
      say: ['"Which lessons cost more than the average of their instrument?" Each lesson needs its own group\'s average: a correlated subquery.'],
      run: { op: 'subquery', args: [aboveGroup('instrument_id')] },
      after: ['Lessons 1, 2, 7, 9 and 10. The Drums lesson equals its own average, and equal is not more.'] },
    { id: 'rank', title: '…ranked inside its group', setup: w14,
      say: ['"Rank the lessons of each instrument by price." Keep every row and number it inside its group: a window function.'],
      run: { op: 'window', args: [rankIn('instrument_id')] },
      after: ['Ties share a rank: both 25.00 guitar lessons are first, the 18.75 one is third. Same groups, three different tools.'] },
  ],
  playground: {
    intro: 'Choose the grouping column with the number (1 teacher_id, 2 student_id, 3 instrument_id), then ask each question. Predict the answer before you press.',
    kinds: [{ label: 'Lessons', setup: w14, start: 'look' }],
    fields: [{ name: 'value', label: 'Group by (1–3)', value: 3 }],
    buttons: [{ op: 'groupBy', label: 'GROUP BY: count and average', args: 'value' }, { op: 'aboveGroup', label: 'Above my group\'s average', args: 'value' }, { op: 'rankInGroup', label: 'RANK inside my group', args: 'value' }],
  },
  predict: {
    setup: w14, run: { op: 'subquery', args: [aboveGroup('instrument_id')] }, pauseAtLine: 2,
    question: 'Each lesson is compared with the average price of its own instrument. Lesson 5 is the only Drums lesson, at 25.00. Will it be in the result?',
    options: ['Yes, 25.00 is a high price', 'No, its group average is also 25.00, and 25.00 > 25.00 is false', 'Error: a group of one has no average'], answer: 1,
    why: 'A group of one row has that row\'s value as its average. The test is strictly greater than, so lesson 5 is left out. Observed: 1, 2, 7, 9, 10.',
  },
};

export const visuals = {
  'intro-db-01': week1, 'intro-db-02': week2, 'intro-db-03': week3, 'intro-db-04': week4,
  'intro-db-05': week5, 'intro-db-06': week6, 'intro-db-07': week7, 'intro-db-08': week8,
  'intro-db-09': week9, 'intro-db-10': week10, 'intro-db-11': week11, 'intro-db-12': week12, 'intro-db-13': week13, 'intro-db-14': week14,
};
