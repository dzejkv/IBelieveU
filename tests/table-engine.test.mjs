// Run with: node tests/table-engine.test.mjs
// The tables engine must answer exactly like the real lab (MySQL 8.4, intro-db/lab/check-labs.sh),
// and its copy of Harmony must match harmony.sql row for row.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { create, run, castValue } from '../assets/table-engine.js';
import { harmony, sandbox, ROWS, COLUMNS } from '../intro-db/lab/harmony.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const db = (...tables) => create({ tables });
const ids = r => r.result.map(x => x.id);

test('harmony.js matches the INSERTs in harmony.sql', () => {
  const sql = readFileSync(new URL('../intro-db/lab/harmony.sql', import.meta.url), 'utf8');
  for (const [table, rows] of Object.entries(ROWS)) {
    const block = sql.match(new RegExp(`INSERT INTO ${table} \\(([^)]*)\\) VALUES([\\s\\S]*?);`));
    const cols = block[1].split(',').map(s => s.trim());
    const tuples = [...block[2].matchAll(/\(([^()]*)\)/g)].map(m => m[1].match(/'[^']*'|[^,\s]+/g).map(v => v.replace(/^'|'$/g, '')));
    assert.equal(tuples.length, rows.length, table);
    tuples.forEach((t, i) => cols.forEach((c, k) => assert.equal(String(rows[i][c]), t[k], `${table} row ${i + 1} ${c}`)));
    assert.deepEqual(COLUMNS[table].map(c => c.name).filter(n => n !== 'id'), cols, `${table} columns`);
  }
});

test('collations sort the surnames like MySQL', () => {
  const s = db(harmony('students'));
  assert.deepEqual(run('sort', s, [{ table: 'students', col: 'last_name', collation: 'utf8mb4_0900_ai_ci' }]).order, ['Begić', 'Ćosić', 'Cvijetić', 'Đurić', 'Džeko', 'Šarić']);
  assert.deepEqual(run('sort', s, [{ table: 'students', col: 'last_name', collation: 'utf8mb4_bs_0900_ai_ci' }]).order, ['Begić', 'Cvijetić', 'Ćosić', 'Džeko', 'Đurić', 'Šarić']);
  assert.deepEqual(run('sort', s, [{ table: 'students', col: 'last_name', collation: 'utf8mb4_bin' }]).order, ['Begić', 'Cvijetić', 'Džeko', 'Ćosić', 'Đurić', 'Šarić']);
});

test('WHERE, ORDER BY and LIMIT return the lab rows', () => {
  const s = db(harmony('students'), harmony('lessons'));
  assert.deepEqual(ids(run('where', s, [{ table: 'students', conds: [{ col: 'city', cmp: '=', value: 'Sarajevo' }] }])), [1, 3, 5]);
  assert.deepEqual(ids(run('where', s, [{ table: 'lessons', conds: [{ col: 'status', cmp: '=', value: 'done' }, { col: 'price', cmp: '>', value: 20 }], order: { col: 'price', desc: true, then: 'id' } }])), [7, 2, 5, 1]);
  assert.deepEqual(ids(run('where', s, [{ table: 'lessons', conds: [{ col: 'starts_at', cmp: 'between', from: '2026-10-05', to: '2026-10-07' }] }])), [1, 2, 3]);
  assert.deepEqual(ids(run('where', s, [{ table: 'lessons', conds: [{ col: 'starts_at', fn: 'date', cmp: 'between', from: '2026-10-05', to: '2026-10-07' }] }])), [1, 2, 3, 4]);
  assert.deepEqual(ids(run('where', s, [{ table: 'students', conds: [{ col: 'last_name', cmp: 'like', pattern: 'C%' }] }])), [3, 5]);
  assert.deepEqual(ids(run('where', s, [{ table: 'students', conds: [{ col: 'last_name', cmp: 'like', pattern: 'C%', collation: 'utf8mb4_bin' }] }])), [5]);
  assert.equal(run('where', s, [{ table: 'lessons', conds: [{ col: 'status', cmp: '<>', value: 'done' }] }]).result.length, 3);
  assert.equal(run('where', s, [{ table: 'students', conds: [{ col: 'city', cmp: '=null' }] }]).result.length, 0);
  assert.deepEqual(ids(run('where', s, [{ table: 'students', order: { col: 'id' }, limit: 2, offset: 2 }])), [3, 4]);
});

test('an index reads 3 rows where a full scan reads 6', () => {
  const s = db(harmony('students'));
  assert.equal(run('where', s, [{ table: 'students', conds: [{ col: 'city', cmp: '=', value: 'Sarajevo' }] }]).steps.at(-1).roles.read, 6);
  assert.equal(run('indexLookup', s, [{ table: 'students', col: 'city', value: 'Sarajevo', name: 'students_city_idx' }]).read, 3);
});

test('types refuse or change values like strict-mode MySQL', () => {
  const c = (type, v) => castValue({ name: 'x', type }, v);
  assert.equal(c('tinyint unsigned', 300).error, 1264);
  assert.equal(c('char(5)', 'SARAJEVO').error, 1406);
  assert.equal(c('date', '2026-02-30').error, 1292);
  assert.equal(c('decimal(5,2)', 1234.5).error, 1264);
  assert.equal(c('decimal(5,2)', 999.999).error, 1264);
  assert.equal(c('decimal(5,2)', 123.456).value, '123.46');
  assert.equal(c('decimal(3,1)', 2.25).value, '2.3');
  assert.equal(c('int', '07100').value, 7100);
  assert.equal(c('timestamp', '2038-01-20 00:00:00').error, 1292);
  assert.equal(c('datetime', '2038-01-20 00:00:00').value, '2038-01-20 00:00:00');
  const f = db(sandbox('nums', [{ name: 'f', type: 'float' }, { name: 'd', type: 'decimal(4,1)' }], [{ f: 0.1, d: '0.1' }, { f: 0.1, d: '0.1' }, { f: 0.1, d: '0.1' }]));
  assert.deepEqual(run('sum', f, [{ table: 'nums', cols: ['f', 'd'] }]).totals, { f: '0.30000000447034836', d: '0.3' });
});

test('constraints refuse rows with the lab error codes, and ids are used up like InnoDB', () => {
  const s = db(harmony('students'), harmony('lessons'), harmony('teachers'), harmony('instruments'));
  const amar = { first_name: 'T', last_name: 'Dup', email: 'amar@mail.test', birth_date: '2010-01-01', city: 'Bihać' };
  const tarik = { first_name: 'Tarik', last_name: 'Mehić', email: 'tarik@mail.test', birth_date: '2013-05-05', city: 'Bihać' };
  const dup = run('insert', s, [{ table: 'students', row: amar }]);
  assert.equal(dup.error, 1062);
  assert.equal(run('insert', dup.state, [{ table: 'students', row: tarik }]).insertId, 8);
  const nul = run('insert', s, [{ table: 'students', row: { ...tarik, last_name: null } }]);
  assert.equal(nul.error, 1048);
  assert.equal(run('insert', nul.state, [{ table: 'students', row: tarik }]).insertId, 7);
  const { last_name, ...noLast } = tarik;
  assert.equal(run('insert', s, [{ table: 'students', row: noLast }]).error, 1364);
  const lesson = { student_id: 2, teacher_id: 1, instrument_id: 1, starts_at: '2026-11-20 16:00:00', minutes: 200, price: 50 };
  const chk = [{ col: 'minutes', min: 15, max: 120, name: 'lessons_minutes_chk' }];
  const bad = run('insert', s, [{ table: 'lessons', row: lesson, checks: chk }]);
  assert.equal(bad.error, 3819);
  const ok = run('insert', bad.state, [{ table: 'lessons', row: { ...lesson, minutes: 45, price: 22.5 }, checks: chk }]);
  assert.equal(ok.insertId, 11);
  assert.equal(ok.state.tables.find(t => t.name === 'lessons').rows.at(-1).status, 'booked');
  assert.equal(run('insert', s, [{ table: 'lessons', row: { ...lesson, student_id: 99, minutes: 45 } }]).error, 1452);
});

test('RESTRICT refuses, CASCADE follows', () => {
  const s = db(harmony('students'), harmony('lessons'));
  assert.equal(run('delete', s, [{ table: 'students', conds: [{ col: 'id', cmp: '=', value: 1 }] }]).error, 1451);
  const rooms = db(
    sandbox('rooms', [{ name: 'id', type: 'smallint unsigned', ai: true }, { name: 'name', type: 'varchar(30)' }], [{ id: 1, name: 'Blue' }, { id: 2, name: 'Red' }]),
    sandbox('room_bookings', [{ name: 'id', type: 'int unsigned', ai: true }, { name: 'room_id', type: 'smallint unsigned', fk: { table: 'rooms', col: 'id', name: 'room_bookings_rooms_fk', onDelete: 'cascade' } }, { name: 'lesson_id', type: 'int unsigned' }],
      [{ id: 1, room_id: 1, lesson_id: 1 }, { id: 2, room_id: 1, lesson_id: 3 }, { id: 3, room_id: 2, lesson_id: 2 }]));
  assert.equal(run('delete', rooms, [{ table: 'rooms', conds: [{ col: 'id', cmp: '=', value: 1 }] }]).state.tables[1].rows.length, 1);
  assert.equal(run('insert', rooms, [{ table: 'room_bookings', row: { room_id: 9, lesson_id: 1 } }]).error, 1452);
});

test('DELETE vs TRUNCATE: counters and ROLLBACK', () => {
  const log = () => db(sandbox('log', [{ name: 'id', type: 'int unsigned', ai: true }, { name: 'msg', type: 'varchar(20)' }], [{ id: 1, msg: 'a' }, { id: 2, msg: 'b' }, { id: 3, msg: 'c' }]));
  assert.equal(run('empty', log(), [{ table: 'log', how: 'delete', thenInsert: { msg: 'd' } }]).insertId, 4);
  assert.equal(run('empty', log(), [{ table: 'log', how: 'truncate', thenInsert: { msg: 'e' } }]).insertId, 1);
  assert.equal(run('empty', log(), [{ table: 'log', how: 'delete', rollback: true }]).rowsLeft, 3);
  assert.equal(run('empty', log(), [{ table: 'log', how: 'truncate', rollback: true }]).rowsLeft, 0);
});

test('grants: table, column and revoked rights', () => {
  const s = db(harmony('lessons'));
  const sel = { priv: 'SELECT', on: 'harmony.*' };
  const statusOnly = { priv: 'UPDATE', on: 'harmony.lessons', cols: ['status'] };
  const upd = (col, value) => ({ priv: 'UPDATE', table: 'harmony.lessons', col, value, id: 9 });
  assert.equal(run('grant', s, [{ user: 'reception', grants: [sel], action: { priv: 'SELECT', table: 'harmony.students' } }]).ok, true);
  assert.equal(run('grant', s, [{ user: 'reception', grants: [sel], action: upd('status', 'cancelled') }]).error, 1142);
  assert.equal(run('grant', s, [{ user: 'reception', grants: [sel, statusOnly], action: upd('status', 'cancelled') }]).ok, true);
  assert.equal(run('grant', s, [{ user: 'reception', grants: [sel, statusOnly], action: upd('price', 0) }]).error, 1143);
  assert.equal(run('grant', s, [{ user: 'reception', grants: [statusOnly], action: { priv: 'SELECT', table: 'harmony.students' } }]).error, 1142);
});

test('upserts: ROW_COUNT 2, then 0, and the new teacher gets id 6', () => {
  const s = db(harmony('teachers'));
  const damir = { full_name: 'Damir Kovač', email: 'damir@harmony.test', hired_on: '2021-02-15', hourly_rate: 27 };
  const a = run('insert', s, [{ table: 'teachers', row: damir, upsert: ['hourly_rate'] }]);
  assert.equal(a.rowCount, 2);
  assert.equal(a.state.tables[0].rows[1].hourly_rate, '27.00');
  const b = run('insert', a.state, [{ table: 'teachers', row: damir, upsert: ['hourly_rate'] }]);
  assert.equal(b.rowCount, 0);
  assert.equal(run('insert', b.state, [{ table: 'teachers', row: { full_name: 'Mia Lukić', email: 'mia@harmony.test', hired_on: '2026-11-01', hourly_rate: 26 }, upsert: ['hourly_rate'] }]).insertId, 6);
});

test('UPDATE and safe updates', () => {
  const s = db(harmony('lessons'));
  const a = run('update', s, [{ table: 'lessons', set: { status: 'cancelled' }, conds: [{ col: 'id', cmp: '=', value: 10 }] }]);
  assert.equal(a.rowCount, 1);
  const b = run('update', a.state, [{ table: 'lessons', set: { price: { mul: 1.1 } }, conds: [{ col: 'status', cmp: '=', value: 'booked' }] }]);
  assert.equal(b.rowCount, 1);
  assert.equal(b.state.tables[0].rows[8].price, '24.75');
  assert.equal(run('update', s, [{ table: 'lessons', set: { price: 0 }, safe: true }]).error, 1175);
});

test('normalizing the lesson log: lists split, one phone conflict found', () => {
  const log = sandbox('lesson_log', ['log_id', 'student', 'teacher', 'teacher_phone', 'instruments'].map(name => ({ name, type: 'varchar(60)' })), [
    ['1', 'Amar Begić', 'Lejla Hodžić', '061 100 200', 'Piano'], ['2', 'Ena Šarić', 'Damir Kovač', '062 300 400', 'Guitar, Theory'],
    ['3', 'Kenan Ćosić', 'Lejla Hodžić', '061 100 200', 'Piano'], ['4', 'Lana Džeko', 'Damir Kovač', '062 300 400', 'Drums'],
    ['5', 'Mirza Cvijetić', 'Damir Kovač', '062 300 499', 'Guitar, Theory'], ['6', 'Amar Begić', 'Sara Čolić', '063 500 600', 'Violin'],
  ].map(v => ({ log_id: v[0], student: v[1], teacher: v[2], teacher_phone: v[3], instruments: v[4] })));
  assert.equal(run('explode', db(log), [{ table: 'lesson_log', col: 'instruments' }]).rowsAfter, 8);
  const s = run('split', db(log), [{ table: 'lesson_log', key: 'teacher', cols: ['teacher_phone'], into: 'teachers', fkCol: 'teacher_id' }]);
  assert.equal(s.conflicts, 1);
  assert.equal(s.newRows, 3);
});

// Week 8 and later run on Harmony plus the rows the Week 8 lab adds first (Tarik, no lessons; Flute, never taught).
const plusTarik = () => { const t = harmony('students'); t.rows.push({ id: 7, first_name: 'Tarik', last_name: 'Mehić', email: 'tarik@mail.test', birth_date: '2013-05-05', city: 'Bihać' }); return t; };
const plusFlute = () => { const t = harmony('instruments'); t.rows.push({ id: 5, name: 'Flute', family: 'winds' }); return t; };

test('joins: row counts and the ON-vs-WHERE trap match the lab', () => {
  const s = db(plusTarik(), harmony('lessons'), harmony('teachers'), plusFlute());
  const sl = (type, more = {}) => run('join', s, [{ left: { table: 'students', as: 's' }, right: { table: 'lessons', as: 'l' }, type, on: ['id', 'student_id'], select: ['s.first_name', 'l.id'], ...more }]).result;
  assert.equal(sl('inner').length, 10);
  assert.equal(sl('left').length, 11);
  assert.equal(sl('right').length, 10);
  assert.deepEqual(sl('left', { where: [{ as: 'l', col: 'id', cmp: 'isnull' }] }).map(x => x['s.first_name']), ['Tarik']);
  assert.equal(sl('left', { also: [{ col: 'status', cmp: '=', value: 'booked' }] }).length, 7);
  assert.deepEqual(sl('left', { where: [{ as: 'l', col: 'status', cmp: '=', value: 'booked' }] }).map(x => x['l.id']), [9, 10]);
  const flute = run('join', s, [{ left: { table: 'instruments', as: 'i' }, right: { table: 'lessons', as: 'l' }, type: 'left', on: ['id', 'instrument_id'], where: [{ as: 'l', col: 'id', cmp: 'isnull' }], select: ['i.name'] }]).result;
  assert.deepEqual(flute.map(x => x['i.name']), ['Flute']);
  assert.equal(run('join', s, [{ left: { table: 'teachers', as: 't' }, right: { table: 'instruments', as: 'i' }, type: 'cross', select: ['t.full_name', 'i.name'] }]).result.length, 15);
  const pairs = run('join', s, [{ left: { table: 'students', as: 'a' }, right: { table: 'students', as: 'b' }, on: ['city', 'city', 'id'], select: ['a.first_name', 'b.first_name'] }]).result;
  assert.deepEqual(pairs.map(p => `${p['a.first_name']}+${p['b.first_name']}`), ['Amar+Kenan', 'Amar+Mirza', 'Kenan+Mirza']);
});

test('set operators and CASE match the lab', () => {
  const s = db(harmony('lessons'));
  const set = op => run('setop', s, [{ table: 'lessons', col: 'student_id', op, a: { conds: [{ col: 'teacher_id', cmp: '=', value: 1 }] }, b: { conds: [{ col: 'teacher_id', cmp: '=', value: 2 }] } }]).result;
  assert.deepEqual(set('unionAll'), [1, 1, 2, 2, 3, 3, 4, 5]);
  assert.deepEqual(set('union'), [1, 2, 3, 4, 5]);
  assert.deepEqual(set('intersect'), [2, 3]);
  assert.deepEqual(set('except'), [1]);
  const whens = [{ col: 'price', cmp: '>=', value: 25, then: 'premium' }, { col: 'price', cmp: '>=', value: 20, then: 'standard' }];
  const band = w => run('cases', s, [{ table: 'lessons', select: ['id'], whens: w, otherwise: 'short', as: 'band' }]).result.map(x => x.band).join(',');
  assert.equal(band(whens), 'standard,premium,short,standard,premium,short,premium,short,standard,premium');
  assert.equal(band([...whens].reverse()), 'standard,standard,short,standard,standard,short,standard,short,standard,standard');
});

test('aggregates, GROUP BY and HAVING match the lab', () => {
  const s = db(harmony('lessons'));
  assert.deepEqual(run('group', s, [{ table: 'lessons', aggs: [{ fn: 'count' }, { fn: 'sum', col: 'price' }, { fn: 'avg', col: 'price' }, { fn: 'min', col: 'price' }, { fn: 'max', col: 'price' }] }]).result,
    [{ 'COUNT(*)': 10, 'SUM(price)': '218.63', 'AVG(price)': '21.863000', 'MIN(price)': '15.00', 'MAX(price)': '28.50' }]);
  const per = having => run('group', s, [{ table: 'lessons', by: 'teacher_id', aggs: [{ fn: 'count', as: 'n' }, { fn: 'sum', col: 'price', as: 'earned' }], where: [{ col: 'status', cmp: '=', value: 'done' }], having }]).result.map(x => `${x.teacher_id}:${x.n}:${x.earned}`);
  assert.deepEqual(per(), ['1:3:52.50', '2:3:68.75', '3:1:28.50']);
  assert.deepEqual(per({ as: 'earned', cmp: '>', value: 50 }), ['1:3:52.50', '2:3:68.75']);
  assert.deepEqual(run('group', s, [{ table: 'lessons', by: 'status', aggs: [{ fn: 'count', as: 'n' }, { fn: 'sum', col: 'minutes', as: 'm' }] }]).result.map(x => `${x.status}:${x.n}:${x.m}`), ['booked:2:105', 'cancelled:1:45', 'done:7:330']);
});

test('subqueries: scalar, IN, NOT EXISTS, correlated and ALL match the lab', () => {
  const s = db(plusTarik(), harmony('lessons'));
  const sub = a => run('subquery', s, [a]).result.map(x => x.id ?? x.first_name);
  const LP = { table: 'lessons', col: 'price', select: ['id', 'price'] }, SID = { table: 'students', col: 'id', select: ['first_name'] };
  const doneOnly = [{ col: 'status', cmp: '=', value: 'done' }];
  assert.deepEqual(sub({ kind: 'scalar', outer: LP, inner: { table: 'lessons', col: 'price' } }), [1, 2, 5, 7, 9, 10]);
  assert.deepEqual(sub({ kind: 'in', outer: SID, inner: { table: 'lessons', col: 'student_id', conds: [{ col: 'status', cmp: '=', value: 'booked' }] } }), ['Amar', 'Kenan']);
  assert.deepEqual(sub({ kind: 'notExists', outer: SID, inner: { table: 'lessons', col: 'student_id' } }), ['Tarik']);
  assert.equal(sub({ kind: 'exists', outer: SID, inner: { table: 'lessons', col: 'student_id' } }).length, 6);
  assert.deepEqual(sub({ kind: 'correlated', outer: { ...LP, conds: doneOnly }, inner: { table: 'lessons', col: 'price', by: 'teacher_id', conds: doneOnly } }), [1, 2, 5]);
  assert.deepEqual(sub({ kind: 'all', cmp: '<', outer: LP, inner: { table: 'lessons', col: 'price', conds: [{ col: 'teacher_id', cmp: '=', value: 2 }] } }), [3, 8]);
});

test('window functions: running totals, ranks, LAG and the two frames match the lab', () => {
  const s = db(harmony('lessons'));
  const w = a => run('window', s, [{ table: 'lessons', where: [{ col: 'status', cmp: '=', value: 'done' }], select: ['id'], as: 'v', ...a }]).result.map(x => `${x.id}:${x.v}`).join(' ');
  assert.equal(w({ fn: 'sum', col: 'price', order: { col: 'starts_at' } }), '1:22.50 2:47.50 3:62.50 5:87.50 6:106.25 7:134.75 8:149.75');
  assert.equal(w({ fn: 'rank', partition: 'teacher_id', order: { col: 'price', desc: true } }), '1:1 3:2 8:2 2:1 5:1 6:3 7:1');
  assert.equal(w({ fn: 'dense_rank', partition: 'teacher_id', order: { col: 'price', desc: true } }), '1:1 3:2 8:2 2:1 5:1 6:2 7:1');
  assert.equal(w({ fn: 'row_number', partition: 'teacher_id', order: { col: 'price', desc: true, then: 'id' } }), '1:1 3:2 8:3 2:1 5:2 6:3 7:1');
  assert.equal(w({ fn: 'lag', col: 'price', order: { col: 'starts_at' } }), '1:null 2:22.50 3:25.00 5:15.00 6:25.00 7:18.75 8:28.50');
  assert.equal(w({ fn: 'sum', col: 'price', order: { col: 'price' } }), '3:30.00 8:30.00 6:48.75 1:71.25 2:121.25 5:121.25 7:149.75');
  assert.equal(w({ fn: 'sum', col: 'price', order: { col: 'price', then: 'id' }, frame: 'rows' }), '3:15.00 8:30.00 6:48.75 1:71.25 2:96.25 5:121.25 7:149.75');
  assert.equal(w({ fn: 'sum', col: 'price', partition: 'teacher_id' }), '1:52.50 3:52.50 8:52.50 2:68.75 5:68.75 6:68.75 7:28.50');
});

test('transactions: commit, rollback after an error, autocommit, savepoints and two sessions match the lab', () => {
  const wallets = { name: 'wallets', key: 'student_id', min: 0, check: 'wallets_not_negative', cols: [{ name: 'student_id', type: 'int unsigned' }, { name: 'balance', type: 'decimal(6,2)' }], rows: [{ student_id: 1, balance: '50.00' }, { student_id: 3, balance: '10.00' }] };
  const lessons = { name: 'lessons', key: 'id', cols: [{ name: 'id', type: 'int unsigned' }, { name: 'status', type: 'varchar(10)' }], rows: [{ id: 9, status: 'booked' }, { id: 10, status: 'booked' }] };
  const s = db(wallets, lessons);
  const A = d => ({ s: 'A', do: d }), pay = (key, add, who = 'A') => ({ s: who, do: 'update', table: 'wallets', key, col: 'balance', add });
  const mark = (id, value) => ({ s: 'A', do: 'update', table: 'lessons', key: id, col: 'status', value });
  const peek = who => ({ s: who, do: 'read', table: 'wallets', key: 1, col: 'balance' });
  const t = (script, sessions) => run('txn', s, [{ script, sessions }]);
  const state = r => `${r.committed.wallets.map(x => x.balance).join('/')} ${r.committed.lessons.map(x => x.status).join('/')}`;
  assert.equal(state(t([A('begin'), pay(1, -22.5), mark(9, 'done'), A('commit')])), '27.50/10.00 done/booked');
  const fail = t([A('begin'), mark(10, 'done'), pay(3, -25), A('rollback')]);
  assert.deepEqual(fail.errors, ['ERROR 3819']);
  assert.equal(state(fail), '50.00/10.00 booked/booked');
  assert.equal(state(t([A('begin'), mark(10, 'done'), pay(3, -25), A('commit')])), '50.00/10.00 booked/done');
  assert.equal(state(t([mark(10, 'done'), pay(3, -25)])), '50.00/10.00 booked/done');
  assert.equal(state(t([A('begin'), pay(1, -22.5), { s: 'A', do: 'savepoint', name: 'p' }, pay(1, -10), { s: 'A', do: 'rollbackTo', name: 'p' }, A('commit')])), '27.50/10.00 booked/booked');
  assert.equal(state(t([A('begin'), pay(1, -10), { s: 'A', do: 'commit', chain: true }, pay(1, -5), A('rollback')])), '40.00/10.00 booked/booked');
  assert.equal(state(t([A('begin'), pay(1, -10), { s: 'A', do: 'ddl', sql: 'CREATE TABLE notes (id INT);' }, A('rollback')])), '40.00/10.00 booked/booked');
  const lock = t([A('begin'), pay(1, -22.5), peek('B'), pay(1, 1, 'B'), A('commit'), peek('B')], ['A', 'B']);
  assert.deepEqual([lock.reads, lock.errors], [['50.00', '27.50'], ['ERROR 1205']]);
  assert.deepEqual(t([{ s: 'B', do: 'begin' }, peek('B'), pay(1, -22.5), peek('B'), { s: 'B', do: 'commit' }, peek('B')], ['A', 'B']).reads, ['50.00', '50.00', '27.50']);
  assert.deepEqual(t([{ s: 'B', do: 'level', level: 'rc' }, { s: 'B', do: 'begin' }, peek('B'), pay(1, -22.5), peek('B'), { s: 'B', do: 'commit' }, peek('B')], ['A', 'B']).reads, ['50.00', '27.50', '27.50']);
});

test('revision: group, above-own-group and rank-in-group for each grouping column match the lab', () => {
  const s = db(harmony('lessons'));
  const g = by => run('group', s, [{ table: 'lessons', by, aggs: [{ fn: 'count', as: 'n' }, { fn: 'avg', col: 'price', as: 'a' }] }]).result.map(x => `${x[by]}:${x.n}:${x.a}`).join(' ');
  const above = by => run('subquery', s, [{ kind: 'correlated', outer: { table: 'lessons', col: 'price', select: ['id'] }, inner: { table: 'lessons', col: 'price', by } }]).result.map(x => x.id).join(',');
  const rank = by => run('window', s, [{ table: 'lessons', select: ['id'], fn: 'rank', partition: by, order: { col: 'price', desc: true }, as: 'r' }]).result.map(x => `${x.id}:${x.r}`).join(' ');
  assert.equal(g('instrument_id'), '1:4:18.750000 2:3:22.916667 3:2:24.940000 4:1:25.000000');
  assert.equal(g('teacher_id'), '1:4:18.750000 2:4:23.437500 3:2:24.940000');
  assert.equal(g('student_id'), '1:3:22.126667 2:2:20.000000 3:2:20.000000 4:1:25.000000 5:1:18.750000 6:1:28.500000');
  assert.equal(above('instrument_id'), '1,2,7,9,10');
  assert.equal(above('teacher_id'), '1,2,5,7,9,10');
  assert.equal(above('student_id'), '1,2,9,10');
  assert.equal(rank('instrument_id'), '1:1 9:1 3:3 8:3 2:1 10:1 6:3 7:1 4:2 5:1');
  assert.equal(rank('teacher_id'), '1:1 9:1 3:3 8:3 2:1 5:1 10:1 6:4 7:1 4:2');
  assert.equal(rank('student_id'), '1:1 9:1 4:3 2:1 8:2 10:1 3:2 5:1 6:1 7:1');
});

test('every step is a snapshot and has text', () => {
  const r = run('where', db(harmony('students')), [{ table: 'students', conds: [{ col: 'city', cmp: '=', value: 'Sarajevo' }] }]);
  assert.ok(r.steps.every(s => s.text && s.state.kind === 'db'));
  assert.notEqual(r.steps[0].state, r.steps[1].state);
});

console.log(`\n${passed} tests passed`);
