// The tables engine for "Intro to dB": a small in-memory model of MySQL tables. Each operation returns
// the exact steps to show ({ state, roles, text, line }) and never touches the screen, like the DSA engines.
// It is not a SQL interpreter: it knows a fixed set of operations, described as data, and each one
// reproduces what the real lab (intro-db/lab, MySQL 8.4) answers. tests/table-engine.test.mjs checks that.
//
// State: { kind: 'db', scenario, tables: [{ name, cols: [{ name, type, pk, ai, unique, notNull, default, fk }],
//          rows: [{ col: value }], nextId, show }], output, index }
// Roles: { rows: { table: { rowIndex: 'scan'|'match'|'skip'|'new'|'reject'|'deleted'|'conflict'|'parent'|'list' } },
//          cols: { table: [col] }, hideHeaders: table, error: 'ERROR nnnn: …', read: n, index: {}, out: {} }

const clone = x => structuredClone(x);
const MAX_ROWS = 12;

export function create(setup = {}) {
  return {
    kind: 'db', scenario: setup.kind || 'db',
    tables: clone(setup.tables || []).map(t => ({ nextId: Math.max(0, ...t.rows.map(r => r.id || 0)) + 1, ...t })),
    output: null, index: null,
  };
}

// The playground caps growth inside the engine (MAX_ROWS), so nothing here counts as a list length.
export const toArray = () => [];

// ---------- values: folding, collations, types ----------
// utf8mb4_0900_ai_ci ignores case and accents. Đ does not decompose in Unicode, so it is mapped by hand.
export const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

const BS = ['a', 'b', 'c', 'č', 'ć', 'd', 'dž', 'đ', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'lj', 'm', 'n', 'nj', 'o', 'p', 'r', 's', 'š', 't', 'u', 'v', 'z', 'ž'];
const bsKey = s => {
  const t = String(s).toLowerCase(), key = [];
  for (let i = 0; i < t.length;) {
    const two = t.slice(i, i + 2);
    if (two.length === 2 && BS.includes(two)) { key.push(BS.indexOf(two)); i += 2; continue; }
    const k = BS.indexOf(t[i]);
    key.push(k >= 0 ? k : 100 + t.charCodeAt(i));
    i++;
  }
  return key;
};
const cmpArrays = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? -1) - (b[i] ?? -1); if (d) return d; } return 0; };
const cmpText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const COLLATIONS = {
  utf8mb4_0900_ai_ci: { compare: (a, b) => cmpText(fold(a), fold(b)), rule: 'ignores accents and case: Ć sorts as C, Đ as D' },
  utf8mb4_bs_0900_ai_ci: { compare: (a, b) => cmpArrays(bsKey(a), bsKey(b)), rule: 'follows the Bosnian alphabet: C, Č, Ć, D, Dž, Đ … L, Lj … S, Š' },
  utf8mb4_bin: { compare: cmpText, rule: 'compares the bytes, so every accented letter comes after all plain ones' },
};

const INT_RANGES = { tinyint: [-128, 127, 255], smallint: [-32768, 32767, 65535], int: [-2147483648, 2147483647, 4294967295] };
const validDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; };

// Checks one value against a column type like strict-mode MySQL. Returns { value } or { error, message, why }.
export function castValue(col, raw) {
  if (raw === null || raw === undefined) return { value: null };
  const t = col.type;
  let m;
  if ((m = /^(tinyint|smallint|int)( unsigned)?$/.exec(t))) {
    const n = Number(raw);
    const [lo, hi, uhi] = INT_RANGES[m[1]];
    const [min, max] = m[2] ? [0, uhi] : [lo, hi];
    if (!Number.isFinite(n) || n < min || n > max) return { error: 1264, message: `Out of range value for column '${col.name}'`, why: `${t.toUpperCase()} holds ${min} to ${max}` };
    return { value: Math.round(n) };
  }
  if ((m = /^decimal\((\d+),(\d+)\)$/.exec(t))) {
    const [p, s] = [+m[1], +m[2]];
    const n = Number(raw);
    const rounded = Math.sign(n) * Math.round(Math.abs(n) * 10 ** s + 1e-9) / 10 ** s;   // half away from zero
    const before = String(Math.trunc(Math.abs(rounded))).replace(/^0$/, '').length;
    if (before > p - s) return { error: 1264, message: `Out of range value for column '${col.name}'`, why: `it rounds to ${rounded.toFixed(s)}, which needs ${before} digits before the point, and ${t.toUpperCase()} allows ${p - s}` };
    return { value: rounded.toFixed(s) };
  }
  if ((m = /^(var)?char\((\d+)\)$/.exec(t))) {
    const s = String(raw);
    if ([...s].length > +m[2]) return { error: 1406, message: `Data too long for column '${col.name}'`, why: `${[...s].length} characters, and ${t.toUpperCase()} allows ${m[2]}` };
    return { value: s };
  }
  if (t === 'date') return validDate(String(raw)) ? { value: String(raw) } : { error: 1292, message: `Incorrect date value: '${raw}'`, why: 'that day is not on the calendar' };
  if (t === 'datetime' || t === 'timestamp') {
    const [d, time = '00:00:00'] = String(raw).split(' ');
    if (!validDate(d)) return { error: 1292, message: `Incorrect datetime value: '${raw}'`, why: 'that day is not on the calendar' };
    const v = `${d} ${time}`;
    if (t === 'timestamp' && (v > '2038-01-19 03:14:07' || v < '1970-01-01 00:00:01')) return { error: 1292, message: `Incorrect datetime value: '${raw}'`, why: 'TIMESTAMP ends on 2038-01-19' };
    return { value: v };
  }
  if ((m = /^enum\((.*)\)$/.exec(t))) {
    const allowed = m[1].split(',').map(x => x.trim().replace(/^'|'$/g, ''));
    return allowed.includes(raw) ? { value: raw } : { error: 1265, message: `Data truncated for column '${col.name}'`, why: `'${raw}' is not in the list` };
  }
  return { value: raw };
}

// ---------- helpers ----------
const tableOf = (state, name) => { const t = state.tables.find(t => t.name === name); if (!t) throw new Error(`no table ${name}`); return t; };
const q = v => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${v}'`);
const label = row => (row.id !== undefined ? `Row ${row.id}` : 'This row');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const condSql = c => {
  const col = c.fn ? `${c.fn.toUpperCase()}(${c.col})` : c.col;
  if (c.cmp === 'between') return `${col} BETWEEN ${q(c.from)} AND ${q(c.to)}`;
  if (c.cmp === 'in') return `${col} IN (${c.values.map(q).join(', ')})`;
  if (c.cmp === 'like') return `${col} LIKE ${q(c.pattern)}${c.collation ? ` COLLATE ${c.collation}` : ''}`;
  if (c.cmp === 'isnull') return `${col} IS NULL`;
  if (c.cmp === '=null') return `${col} = NULL`;
  return `${col} ${c.cmp} ${q(c.value)}`;
};
export const whereSql = conds => (conds?.length ? `WHERE ${conds.map(condSql).join(' AND ')}` : '');

const isDay = v => /^\d{4}-\d{2}-\d{2}$/.test(v);
const likeRe = (p, bin) => new RegExp(`^${(bin ? p : fold(p)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.')}$`);
const eq = (a, b) => (typeof a === 'string' && typeof b === 'string' ? fold(a) === fold(b) : Number(a) === Number(b));

// Tests one condition on one row, and says in words what it saw.
function test(t, row, c) {
  const col = t.cols.find(x => x.name === c.col);
  let v = row[c.col];
  if (c.fn === 'date' && v) v = String(v).slice(0, 10);
  const show = `${c.fn ? `${c.fn.toUpperCase()}(${c.col})` : c.col} is ${q(v)}`;
  switch (c.cmp) {
    case '=': return { ok: eq(v, c.value), why: show };
    case '<>': return { ok: v !== null && !eq(v, c.value), why: show };
    case '>': return { ok: Number(v) > Number(c.value), why: show };
    case '<': return { ok: Number(v) < Number(c.value), why: show };
    case '>=': return { ok: v !== null && Number(v) >= Number(c.value), why: show };
    case '<=': return { ok: v !== null && Number(v) <= Number(c.value), why: show };
    case 'between': {
      const asDt = x => (!c.fn && col?.type === 'datetime' && isDay(x) ? `${x} 00:00:00` : x);
      const ok = v !== null && (typeof v === 'string' ? v >= asDt(c.from) && v <= asDt(c.to) : v >= c.from && v <= c.to);
      const note = !c.fn && col?.type === 'datetime' && isDay(c.to) ? `, and the upper bound means ${asDt(c.to)}` : '';
      return { ok, why: show + note };
    }
    case 'in': return { ok: c.values.some(x => eq(v, x)), why: show };
    case 'like': {
      const bin = c.collation === 'utf8mb4_bin';
      return { ok: likeRe(c.pattern, bin).test(bin ? String(v) : fold(v)), why: show + (bin ? ' (compared byte by byte)' : ' (accents ignored)') };
    }
    case 'isnull': return { ok: v === null, why: show };
    case '=null': return { ok: false, why: `${show}, and NULL = anything is unknown, never true` };
    default: throw new Error(`unknown comparison ${c.cmp}`);
  }
}
const matches = (t, row, conds = []) => {
  const results = conds.map(c => test(t, row, c));
  return { ok: results.every(r => r.ok), why: results.map(r => r.why).join(', ') };
};

// A run collects steps; every step snapshots the state, so the player can move back and forth freely.
function recorder(state, op, title, pseudocode) {
  const r = {
    op, title, heading: title, pseudocode, state, steps: [], ok: true, message: '',
    complexity: { time: '–', space: '–', why: '' },
    step(text, line, roles = {}) { r.steps.push({ state: clone(state), roles: clone(roles), text, line }); },
    fail(text, line, roles, code, message) {
      r.ok = false;
      r.error = code;
      r.message = `ERROR ${code}: ${message}`;
      r.step(`${text} MySQL answers ERROR ${code}: ${message}.`, line, { ...roles, error: r.message });
      return r;
    },
  };
  return r;
}

// ---------- operations ----------
const OPS = {
  // A still picture with one sentence, used by segments that only talk.
  show(state, { text = 'The tables as they are.' }) {
    const r = recorder(state, 'show', 'The tables', []);
    r.step(text, -1);
    return r;
  },

  // Week 1: the same row first as bare data, then with its column names (information).
  context(state, { table, row = 0 }) {
    const t = tableOf(state, table);
    const values = (t.show || t.cols.map(c => c.name)).map(c => t.rows[row][c]);
    const r = recorder(state, 'context', 'Data, then information', [`SELECT * FROM ${table}`, `WHERE id = ${t.rows[row].id};`]);
    const hl = { rows: { [table]: { [row]: 'match' } } };
    r.step(`One row, column names hidden: ${values.join(' | ')}. On their own these are just values: data.`, 1, { ...hl, hideHeaders: table });
    r.step('Now show the column names. The same values answer a question: who, when, how long, how much. That is information.', 0, hl);
    r.complexity = { time: '1 row read', space: '1 row', why: 'Context turns data into information.' };
    return r;
  },

  // Weeks 1 and 2: follow a foreign key from a child row to the one parent row it points at.
  follow(state, { table, id, col }) {
    const t = tableOf(state, table);
    const fk = t.cols.find(c => c.name === col).fk;
    const ci = t.rows.findIndex(x => x.id === id);
    const value = t.rows[ci][col];
    const pi = tableOf(state, fk.table).rows.findIndex(x => x[fk.col] === value);
    const r = recorder(state, 'follow', `Follow ${table}.${col}`, [`SELECT * FROM ${table} WHERE id = ${id};`, `SELECT * FROM ${fk.table} WHERE ${fk.col} = ${value};`]);
    r.step(`${label(t.rows[ci])} of ${table} stores ${col} = ${value}: not a name, just the key of a ${fk.table} row.`, 0, { rows: { [table]: { [ci]: 'match' } }, cols: { [table]: [col] } });
    r.step(`Look up ${fk.col} = ${value} in ${fk.table}: that row holds the details, stored once.`, 1, { rows: { [table]: { [ci]: 'match' }, [fk.table]: { [pi]: 'parent' } }, cols: { [table]: [col], [fk.table]: [fk.col] } });
    r.complexity = { time: '2 rows read', space: '1 row', why: 'A foreign key points at exactly one parent row.' };
    return r;
  },

  // Weeks 1, 6, 7: read rows one by one and keep those that pass WHERE.
  where(state, { table, conds = [], select, order, limit, offset = 0 }) {
    const t = tableOf(state, table);
    const cols = select || t.show || t.cols.map(c => c.name);
    const sql = [`SELECT ${select ? select.join(', ') : '*'} FROM ${table}`, whereSql(conds) || '-- no WHERE: every row'];
    if (order) sql.push(`ORDER BY ${order.col}${order.desc ? ' DESC' : ''}${order.then ? `, ${order.then}` : ''}`);
    if (limit) sql.push(`LIMIT ${limit}${offset ? ` OFFSET ${offset}` : ''}`);
    sql[sql.length - 1] += ';';
    const r = recorder(state, 'where', whereSql(conds) || 'Every row', sql);
    const marks = {}, hits = [];
    r.step(`There is no index to use, so MySQL reads ${table} from the first row to the last.`, 0, {});
    t.rows.forEach((row, i) => {
      const m = matches(t, row, conds);
      marks[i] = 'scan';
      r.step(`${label(row)}: ${m.why || 'no condition'}.${m.ok ? ' It passes.' : ' Skip it.'}`, 1, { rows: { [table]: { ...marks } }, read: i + 1 });
      marks[i] = m.ok ? 'match' : 'skip';
      if (m.ok) hits.push(row);
    });
    let out = hits;
    if (order) {
      const cmp = (a, b, col, desc) => { const x = a[col], y = b[col]; const d = typeof x === 'number' || (/^-?\d+(\.\d+)?$/.test(x) && /^-?\d+(\.\d+)?$/.test(y)) ? Number(x) - Number(y) : COLLATIONS.utf8mb4_0900_ai_ci.compare(x, y); return desc ? -d : d; };
      out = [...hits].sort((a, b) => cmp(a, b, order.col, order.desc) || (order.then ? cmp(a, b, order.then, false) : 0));
    }
    if (limit) out = out.slice(offset, offset + limit);
    state.output = { title: 'Result', cols, rows: out.map(row => Object.fromEntries(cols.map(c => [c, row[c]]))) };
    r.step(`${hits.length} of ${t.rows.length} rows pass${order ? `, sorted by ${order.col}` : ''}${limit ? `; LIMIT keeps ${out.length}` : ''}. MySQL read all ${t.rows.length} rows to find them.`, sql.length - 1, { rows: { [table]: { ...marks } }, read: t.rows.length });
    r.result = out;
    r.complexity = { time: `${t.rows.length} rows read`, space: `${plural(out.length, 'row')} returned`, why: 'Without an index, WHERE looks at every row.' };
    r.message = `${plural(out.length, 'row')} returned, ${t.rows.length} read.`;
    return r;
  },

  // Week 6: the same search through an index: a sorted copy of one column, each entry pointing at its row.
  indexLookup(state, { table, col, value, name }) {
    const t = tableOf(state, table);
    const entries = t.rows.map((row, i) => ({ v: row[col], row: i })).sort((a, b) => COLLATIONS.utf8mb4_0900_ai_ci.compare(a.v, b.v) || a.row - b.row);
    state.index = { name, table, col, entries: entries.map(e => ({ v: e.v, id: t.rows[e.row].id })) };
    const r = recorder(state, 'indexLookup', `Index lookup on ${col}`, [`CREATE INDEX ${name} ON ${table} (${col});`, `SELECT * FROM ${table} WHERE ${col} = ${q(value)};`]);
    r.step(`The index ${name} keeps every ${col} sorted, each entry pointing at its row.`, 0, {});
    const first = entries.findIndex(e => eq(e.v, value));
    const hits = entries.filter(e => eq(e.v, value));
    r.step(`Because it is sorted, MySQL jumps straight to the first ${q(value)} instead of starting at row 1.`, 1, { index: { [first]: 'match' } });
    const marks = {}, ix = {};
    hits.forEach((e, k) => {
      ix[first + k] = 'match';
      marks[e.row] = 'match';
      r.step(`Entry ${k + 1}: follow its pointer to ${label(t.rows[e.row]).toLowerCase()}.`, 1, { index: { ...ix }, rows: { [table]: { ...marks } }, read: k + 1 });
    });
    const after = first + hits.length;
    if (after < entries.length) ix[after] = 'skip';
    r.step(`${after < entries.length ? `The next entry is ${q(entries[after].v)}, so the matches are over.` : 'That is the end of the index.'} ${hits.length} rows read instead of ${t.rows.length}.`, 1, { index: { ...ix }, rows: { [table]: { ...marks } }, read: hits.length });
    r.read = hits.length;
    r.complexity = { time: `${hits.length} rows read`, space: `${plural(hits.length, 'row')} returned`, why: 'EXPLAIN shows type = ref: the index found the rows.' };
    r.message = `${hits.length} rows read through the index (EXPLAIN type = ref).`;
    return r;
  },

  // Weeks 3, 4, 6, 7: insert one row and check it the way InnoDB does: types, NOT NULL and CHECK first,
  // then the AUTO_INCREMENT id is handed out, then UNIQUE and foreign keys. A row refused after that
  // point has used up its id (observed: a duplicate email skips id 7; a NULL last name does not).
  insert(state, { table, row: given, checks = [], upsert }) {
    const t = tableOf(state, table);
    const named = Object.keys(given);
    const r = recorder(state, 'insert', `INSERT INTO ${table}`, [`INSERT INTO ${table} (${named.join(', ')})`, `VALUES (${named.map(k => q(given[k])).join(', ')})${upsert ? ' AS new' : ';'}`, ...(upsert ? [`ON DUPLICATE KEY UPDATE ${upsert.map(c => `${c} = new.${c}`).join(', ')};`] : [])]);
    const row = {};
    const hot = cols => ({ cols: { [table]: cols } });
    for (const col of t.cols) {
      if (col.ai && given[col.name] === undefined) continue;
      if (!(col.name in given)) {
        if (col.default !== undefined) { row[col.name] = col.default; continue; }
        if (col.notNull) return r.fail(`No value for ${col.name}, and it has no DEFAULT.`, 0, hot([col.name]), 1364, `Field '${col.name}' doesn't have a default value`);
        row[col.name] = null;
        continue;
      }
      if (given[col.name] === null && col.notNull) return r.fail(`${col.name} is NULL, but the column is NOT NULL.`, 1, hot([col.name]), 1048, `Column '${col.name}' cannot be null`);
      const c = castValue(col, given[col.name]);
      if (c.error) return r.fail(`${q(given[col.name])} does not fit ${col.name} ${col.type.toUpperCase()}: ${c.why}.`, 1, hot([col.name]), c.error, c.message);
      if (String(c.value) !== String(given[col.name])) r.step(`${q(given[col.name])} fits ${col.name} ${col.type.toUpperCase()}, but is stored as ${q(c.value)}. No error.`, 1, hot([col.name]));
      row[col.name] = c.value;
    }
    for (const ch of checks) {
      const v = row[ch.col];
      if (!(v >= ch.min && v <= ch.max)) return r.fail(`${ch.col} = ${v} breaks ${ch.name}: ${ch.col} BETWEEN ${ch.min} AND ${ch.max}.`, 1, hot([ch.col]), 3819, `Check constraint '${ch.name}' is violated`);
    }
    const ai = t.cols.find(c => c.ai);
    if (ai && row[ai.name] === undefined) {
      row[ai.name] = t.nextId++;
      r.step(`Types, NOT NULL and CHECK pass. AUTO_INCREMENT hands out id ${row[ai.name]} now, before the keys are checked.`, 1, hot([ai.name]));
    }
    for (const col of t.cols.filter(c => c.unique)) {
      const dup = t.rows.findIndex(x => eq(x[col.name], row[col.name]));
      if (dup < 0) continue;
      if (upsert) {
        const changed = upsert.filter(c => String(t.rows[dup][c]) !== String(row[c]));
        changed.forEach(c => { t.rows[dup][c] = row[c]; });
        r.rowCount = changed.length ? 2 : 0;
        r.step(changed.length ? `${col.name} ${q(row[col.name])} already exists, so that row is updated instead: ${changed.map(c => `${c} = ${q(row[c])}`).join(', ')}. ROW_COUNT() = 2.` : `${col.name} ${q(row[col.name])} already exists and nothing would change. ROW_COUNT() = 0.`, 2, { rows: { [table]: { [dup]: changed.length ? 'new' : 'match' } }, cols: { [table]: changed } });
        r.message = changed.length ? 'Updated the existing row (ROW_COUNT 2).' : 'Nothing changed (ROW_COUNT 0).';
        r.complexity = { time: '1 row', space: '–', why: `Id ${row[ai.name]} was used up anyway.` };
        return r;
      }
      return r.fail(`${col.name} ${q(row[col.name])} is already in ${label(t.rows[dup]).toLowerCase()}, and ${col.name} is UNIQUE.${ai ? ` Id ${row[ai.name]} stays used up.` : ''}`, 1, { rows: { [table]: { [dup]: 'reject' } }, cols: { [table]: [col.name] } }, 1062, `Duplicate entry '${row[col.name]}' for key '${table}.${col.name}'`);
    }
    for (const col of t.cols.filter(c => c.fk)) {
      const p = state.tables.find(x => x.name === col.fk.table);
      if (row[col.name] === null || !p) continue;
      const pi = p.rows.findIndex(x => x[col.fk.col] === row[col.name]);
      if (pi < 0) return r.fail(`${col.name} = ${row[col.name]}, but ${p.name} has no ${col.fk.col} = ${row[col.name]}.`, 1, { cols: { [table]: [col.name], [p.name]: [col.fk.col] } }, 1452, `Cannot add or update a child row: a foreign key constraint fails (${col.fk.name})`);
      r.step(`${col.name} = ${row[col.name]} exists in ${p.name}, so ${col.fk.name} is satisfied.`, 1, { rows: { [p.name]: { [pi]: 'parent' } }, cols: { [table]: [col.name] } });
    }
    if (t.rows.length >= MAX_ROWS) return r.fail('This table is full for the playground.', 0, {}, 0, 'Reset to try again');
    t.rows.push(row);
    r.rowCount = 1;
    r.insertId = ai ? row[ai.name] : undefined;
    r.step(`Stored as a new row${ai ? ` with id ${row[ai.name]}` : ''}. ROW_COUNT() = 1.`, upsert ? 2 : 1, { rows: { [table]: { [t.rows.length - 1]: 'new' } } });
    r.message = `Inserted${ai ? ` with id ${row[ai.name]}` : ''}.`;
    r.complexity = { time: '1 row', space: '1 row added', why: 'Every rule passed.' };
    return r;
  },

  // Weeks 4 and 7: delete matching rows; each child foreign key decides: RESTRICT refuses, CASCADE follows.
  delete(state, { table, conds = [] }) {
    const t = tableOf(state, table);
    const r = recorder(state, 'delete', `DELETE FROM ${table}`, [`DELETE FROM ${table}`, `${whereSql(conds) || '-- no WHERE: every row'};`]);
    const victims = t.rows.filter(row => matches(t, row, conds).ok);
    const marks = Object.fromEntries(t.rows.map((row, i) => [i, victims.includes(row) ? 'reject' : null]).filter(([, v]) => v));
    r.step(`${plural(victims.length, 'row')} match${victims.length === 1 ? 'es' : ''} the WHERE.`, 1, { rows: { [table]: { ...marks } } });
    const cascades = [];
    for (const c of state.tables) for (const col of c.cols.filter(x => x.fk?.table === table)) {
      const keys = victims.map(row => row[col.fk.col]);
      const hit = c.rows.map((row, i) => [row, i]).filter(([row]) => keys.includes(row[col.name]));
      if (!hit.length) continue;
      const kid = (cls) => Object.fromEntries(hit.map(([, i]) => [i, cls]));
      if ((col.fk.onDelete || 'restrict') === 'restrict') return r.fail(`${plural(hit.length, `${c.name} row`)} still point here through ${col.fk.name}, which uses RESTRICT. Nothing is deleted.`, 1, { rows: { [table]: { ...marks }, [c.name]: kid('reject') }, cols: { [c.name]: [col.name] } }, 1451, `Cannot delete or update a parent row: a foreign key constraint fails (${col.fk.name})`);
      r.step(`${col.fk.name} uses CASCADE, so the ${plural(hit.length, `${c.name} row`)} pointing here go too.`, 1, { rows: { [table]: { ...marks }, [c.name]: kid('deleted') }, cols: { [c.name]: [col.name] } });
      cascades.push([c, hit.map(([row]) => row)]);
    }
    for (const [c, rows] of cascades) c.rows = c.rows.filter(row => !rows.includes(row));
    t.rows = t.rows.filter(row => !victims.includes(row));
    r.rowCount = victims.length;
    r.step(`Deleted ${plural(victims.length, 'row')} from ${table}${cascades.length ? ` and ${cascades.reduce((n, [, rows]) => n + rows.length, 0)} from ${cascades.map(([c]) => c.name).join(', ')}` : ''}. ROW_COUNT() = ${victims.length}.`, 1, {});
    r.message = `Deleted ${plural(victims.length, 'row')}.`;
    r.complexity = { time: '–', space: `${plural(victims.length, 'row')} removed`, why: 'RESTRICT protects records; CASCADE removes rows that mean nothing alone.' };
    return r;
  },

  // Week 7: update matching rows; with safe updates on, a WHERE without a key column is refused.
  update(state, { table, set, conds = [], safe = false }) {
    const t = tableOf(state, table);
    const setSql = Object.entries(set).map(([c, v]) => `${c} = ${v && v.mul ? `${c} * ${v.mul}` : q(v)}`).join(', ');
    const r = recorder(state, 'update', `UPDATE ${table}`, [...(safe ? ['SET sql_safe_updates = 1;'] : []), `UPDATE ${table} SET ${setSql}`, `${whereSql(conds) || '-- no WHERE: every row'};`]);
    const L = safe ? 1 : 0;
    if (safe && !conds.some(c => c.col === 'id')) return r.fail('Safe updates are on, and this WHERE uses no key column.', L + 1, {}, 1175, 'You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column');
    const marks = {};
    let n = 0;
    t.rows.forEach((row, i) => {
      const m = matches(t, row, conds);
      if (!m.ok) { marks[i] = 'skip'; return; }
      for (const [c, v] of Object.entries(set)) row[c] = castValue(t.cols.find(x => x.name === c), v && v.mul ? Number(row[c]) * v.mul : v).value;
      marks[i] = 'new';
      n++;
      r.step(`${label(row)} matches (${m.why || 'no WHERE'}): ${Object.keys(set).map(c => `${c} is now ${q(row[c])}`).join(', ')}.`, L + 1, { rows: { [table]: { ...marks } }, cols: { [table]: Object.keys(set) } });
    });
    r.rowCount = n;
    r.step(`ROW_COUNT() = ${n}: ${n === t.rows.length ? 'every row changed' : `${n} of ${t.rows.length} rows changed`}.`, L + 1, { rows: { [table]: { ...marks } }, cols: { [table]: Object.keys(set) } });
    r.message = `${plural(n, 'row')} changed.`;
    r.complexity = { time: `${t.rows.length} rows read`, space: `${plural(n, 'row')} changed`, why: 'Run the same WHERE as a SELECT first.' };
    return r;
  },

  // Week 5: empty a table with DELETE or TRUNCATE (optionally inside a transaction that is rolled back),
  // then insert one row to see where AUTO_INCREMENT continues.
  empty(state, { table, how, rollback = false, thenInsert }) {
    const t = tableOf(state, table);
    const sql = [...(rollback ? ['START TRANSACTION;'] : []), how === 'truncate' ? `TRUNCATE TABLE ${table};` : `DELETE FROM ${table};`, ...(rollback ? ['ROLLBACK;'] : []), ...(thenInsert ? [`INSERT INTO ${table} (${Object.keys(thenInsert).join(', ')}) VALUES (${Object.values(thenInsert).map(q).join(', ')});`] : [])];
    const r = recorder(state, 'empty', how === 'truncate' ? 'TRUNCATE TABLE' : 'DELETE every row', sql);
    let L = 0;
    const saved = clone(t);
    if (rollback) r.step('START TRANSACTION: from here on, changes can be undone with ROLLBACK.', L++, {});
    if (how === 'truncate') {
      t.rows = [];
      t.nextId = 1;
      r.step('TRUNCATE is DDL: it empties the table in one go, resets AUTO_INCREMENT to 1, and commits on the spot.', L, {});
    } else {
      const marks = {};
      saved.rows.forEach((row, i) => { marks[i] = 'deleted'; r.step(`DELETE removes ${label(row).toLowerCase()}, one row at a time.`, L, { rows: { [table]: { ...marks } } }); });
      t.rows = [];
      r.step(`The table is empty, but the counter keeps going: the next id is still ${t.nextId}.`, L, {});
    }
    L++;
    if (rollback && how === 'truncate') r.step('ROLLBACK has nothing to undo: TRUNCATE already committed. The rows are gone for good.', L++, {});
    if (rollback && how !== 'truncate') { Object.assign(t, clone(saved)); r.step(`ROLLBACK undoes the DELETE: all ${t.rows.length} rows are back.`, L++, { rows: { [table]: Object.fromEntries(t.rows.map((_, i) => [i, 'new'])) } }); }
    if (thenInsert) {
      const row = { id: t.nextId++, ...thenInsert };
      t.rows.push(row);
      r.insertId = row.id;
      r.step(`The new row gets id ${row.id}.`, L, { rows: { [table]: { [t.rows.length - 1]: 'new' } } });
    }
    r.rowsLeft = t.rows.length;
    r.message = thenInsert ? `New id: ${r.insertId}.` : `${plural(t.rows.length, 'row')} left.`;
    r.complexity = { time: how === 'truncate' ? 'all at once' : 'row by row', space: `${plural(t.rows.length, 'row')} left`, why: how === 'truncate' ? 'DDL: no ROLLBACK, counter reset.' : 'DML: can be rolled back, counter continues.' };
    return r;
  },

  // Week 4: ORDER BY under one collation, placing one name at a time into the sorted result.
  sort(state, { table, col, collation }) {
    const t = tableOf(state, table);
    const c = COLLATIONS[collation];
    const r = recorder(state, 'sort', `COLLATE ${collation}`, [`SELECT ${col} FROM ${table}`, `ORDER BY ${col} COLLATE ${collation};`]);
    r.step(`This collation ${c.rule}.`, 1, { cols: { [table]: [col] } });
    const sorted = [];
    t.rows.forEach((row, i) => {
      const at = sorted.findIndex(x => c.compare(row[col], x[col]) < 0);
      const pos = at < 0 ? sorted.length : at;
      sorted.splice(pos, 0, row);
      state.output = { title: `Sorted (${collation})`, cols: [col], rows: sorted.map(x => ({ [col]: x[col] })) };
      r.step(`${row[col]} goes ${at < 0 ? 'last so far' : `before ${sorted[pos + 1][col]}`}.`, 1, { rows: { [table]: { [i]: 'match' } }, out: { [pos]: 'new' } });
    });
    r.order = sorted.map(x => x[col]);
    r.step(`Result: ${r.order.join(', ')}.`, 1, {});
    r.message = r.order.join(', ');
    r.complexity = { time: `${t.rows.length} rows`, space: `${t.rows.length} rows`, why: c.rule };
    return r;
  },

  // Week 2, 1NF: a cell holding a list becomes one row per value.
  explode(state, { table, col, sep = ', ' }) {
    const t = tableOf(state, table);
    const r = recorder(state, 'explode', `1NF: split the ${col} lists`, ['-- 1NF: is every cell one value?', `-- split the ${col} lists into rows`]);
    const lists = Object.fromEntries(t.rows.map((row, i) => [i, String(row[col]).includes(sep.trim())]).filter(([, v]) => v).map(([i]) => [i, 'list']));
    r.step(`${plural(Object.keys(lists).length, 'cell')} in ${col} hold a list. The database sees each as one string, so it cannot count them.`, 0, { rows: { [table]: lists }, cols: { [table]: [col] } });
    const out = [], marks = {};
    t.rows.forEach(row => String(row[col]).split(sep).forEach((v, k) => { out.push({ ...row, [col]: v.trim() }); if (k) marks[out.length - 1] = 'new'; }));
    t.rows = out;
    r.step(`Each value gets its own row: ${out.length} rows now. Every cell is atomic, but the other columns repeat even more.`, 1, { rows: { [table]: marks } });
    r.rowsAfter = out.length;
    r.complexity = { time: '–', space: `${out.length} rows`, why: '1NF fixes the shape, not the repetition.' };
    return r;
  },

  // Week 2, 2NF/3NF: columns that depend on another column move to their own table, one row per key.
  // Two different values for the same key are an update anomaly, and the step shows them in red.
  split(state, { table, key, cols, into, fkCol }) {
    const t = tableOf(state, table);
    const r = recorder(state, 'split', `${key} → ${cols.join(', ')}`, [`-- ${key} → ${cols.join(', ')}`, `CREATE TABLE ${into} (id, ${[key, ...cols].join(', ')});`, `-- ${table} keeps only ${fkCol}`]);
    r.step(`${cols.join(' and ')} describe${cols.length === 1 ? 's' : ''} the ${key}, not this row: ${key} → ${cols.join(', ')}.`, 0, { cols: { [table]: [key, ...cols] } });
    const parent = [], conflicts = {};
    t.rows.forEach((row, i) => {
      const found = parent.find(p => p[key] === row[key]);
      if (!found) parent.push({ id: parent.length + 1, [key]: row[key], ...Object.fromEntries(cols.map(c => [c, row[c]])) });
      else if (cols.some(c => found[c] !== row[c])) conflicts[i] = 'conflict';
    });
    if (Object.keys(conflicts).length) r.step(`Trouble: the same ${key} has a different ${cols.join('/')} in the red row. That is the update anomaly: one copy was changed, the others were not.`, 0, { rows: { [table]: conflicts }, cols: { [table]: cols } });
    state.tables.push({ name: into, cols: [{ name: 'id', type: 'int unsigned', ai: true }, ...[key, ...cols].map(name => ({ name, type: 'varchar(60)' }))], rows: parent, nextId: parent.length + 1 });
    r.step(`${into} gets one row per ${key}: ${plural(parent.length, 'row')}, each fact stored once.`, 1, { rows: { [into]: Object.fromEntries(parent.map((_, i) => [i, 'new'])) } });
    t.rows = t.rows.map(row => { const rest = { ...row }; const k = rest[key]; [key, ...cols].forEach(c => delete rest[c]); return { ...rest, [fkCol]: parent.find(p => p[key] === k).id }; });
    t.cols = [...t.cols.filter(c => c.name !== key && !cols.includes(c.name)), { name: fkCol, type: 'int unsigned', fk: { table: into, col: 'id', name: `${table}_${into}_fk` } }];
    if (t.show) t.show = [...t.show.filter(c => c !== key && !cols.includes(c)), fkCol];
    r.step(`${table} keeps only ${fkCol}, a foreign key to ${into}.`, 2, { cols: { [table]: [fkCol] } });
    r.conflicts = Object.keys(conflicts).length;
    r.newRows = parent.length;
    r.complexity = { time: '–', space: `${plural(parent.length, 'row')} in ${into}`, why: 'Each fact gets one home.' };
    return r;
  },

  // Week 6: may this account run this statement? Rights are checked per table, then per column.
  grant(state, { user, grants, action }) {
    const name = `grants for ${user}`;
    state.tables = [{ name, cols: [{ name: 'privilege', type: 'varchar(40)' }, { name: 'on', type: 'varchar(40)' }], rows: grants.map(g => ({ privilege: g.cols ? `${g.priv} (${g.cols.join(', ')})` : g.priv, on: g.on })) }, ...state.tables.filter(t => t.name !== name)];
    const g = state.tables[0];
    const tbl = action.table.split('.').pop();
    const sql = action.priv === 'SELECT' ? `SELECT COUNT(*) FROM ${tbl};` : `UPDATE ${tbl} SET ${action.col} = ${q(action.value)} WHERE id = ${action.id};`;
    const r = recorder(state, 'grant', `${action.priv} as ${user}`, [`-- logged in as '${user}'`, sql]);
    r.step(`${user} asks for ${action.priv}${action.col ? ` on the column ${action.col}` : ''} of ${tbl}. MySQL checks the grants first.`, 1, {});
    const db = action.table.split('.')[0];
    const covers = x => x.priv === action.priv && (x.on === `${db}.*` || x.on === action.table);
    const whole = grants.findIndex(x => covers(x) && !x.cols);
    const col = grants.findIndex(x => covers(x) && x.cols?.includes(action.col));
    const other = grants.findIndex(x => covers(x) && x.cols);
    if (whole >= 0 || col >= 0) {
      const i = whole >= 0 ? whole : col;
      r.step(`Allowed by GRANT ${g.rows[i].privilege} ON ${g.rows[i].on}.`, 1, { rows: { [name]: { [i]: 'match' } } });
      r.message = 'Allowed.';
      r.complexity = { time: '–', space: '–', why: 'Least privilege: only what the job needs.' };
      return r;
    }
    if (other >= 0) return r.fail(`${user} may only change ${grants[other].cols.join(', ')}, not ${action.col}.`, 1, { rows: { [name]: { [other]: 'reject' } } }, 1143, `${action.priv} command denied to user '${user}' for column '${action.col}'`);
    return r.fail(`No grant covers ${action.priv} on ${tbl}.`, 1, { rows: { [name]: Object.fromEntries(g.rows.map((_, i) => [i, 'skip'])) } }, 1142, `${action.priv} command denied to user '${user}' for table '${tbl}'`);
  },

  // Week 3: add up a FLOAT column and a DECIMAL column holding the same values.
  sum(state, { table, cols }) {
    const t = tableOf(state, table);
    const r = recorder(state, 'sum', `SUM(${cols.join('), SUM(')})`, [`SELECT ${cols.map(c => `SUM(${c})`).join(', ')}`, `FROM ${table};`]);
    const totals = {};
    for (const c of cols) {
      const col = t.cols.find(x => x.name === c);
      if (col.type === 'float') {
        totals[c] = String(t.rows.reduce((s, row) => s + Math.fround(Number(row[c])), 0));
        r.step(`${c} is FLOAT: each 0.1 is stored as the nearest binary fraction, ${Math.fround(0.1)}. Their sum is ${totals[c]}.`, 0, { cols: { [table]: [c] } });
      } else {
        const s = +col.type.match(/,(\d+)\)/)[1];
        totals[c] = String(t.rows.reduce((sum, row) => sum + Math.round(Number(row[c]) * 10 ** s), 0) / 10 ** s);
        r.step(`${c} is ${col.type.toUpperCase()}: stored digit by digit, so the sum is exactly ${totals[c]}.`, 0, { cols: { [table]: [c] } });
      }
    }
    state.output = { title: 'Result', cols: cols.map(c => `SUM(${c})`), rows: [Object.fromEntries(cols.map(c => [`SUM(${c})`, totals[c]]))] };
    r.step('Money, and anything you compare with =, belongs in DECIMAL.', 1, {});
    r.totals = totals;
    r.complexity = { time: `${t.rows.length} rows`, space: '1 row', why: 'FLOAT is approximate; DECIMAL is exact.' };
    return r;
  },

  // Week 8: join two tables (or one table with itself). Each row of the preserved side is compared with
  // every row of the other side; ON decides the pairs, an outer join keeps unmatched rows with NULLs,
  // and WHERE runs afterwards on the joined rows.
  // left/right: { table, as }; on: [leftCol, rightCol, ltCol?] (ltCol adds left.ltCol < right.ltCol, for self joins);
  // also: extra ON conditions on the right row; where: [{ as, col, cmp, value }]; select: ['s.first_name', …].
  join(state, { left, right, type = 'inner', on, also = [], where = [], select }) {
    const L = tableOf(state, left.table), R = tableOf(state, right.table);
    const kw = { inner: 'JOIN', left: 'LEFT JOIN', right: 'RIGHT JOIN', cross: 'CROSS JOIN' }[type];
    const onSql = on ? [`${left.as}.${on[0]} = ${right.as}.${on[1]}`, ...(on[2] ? [`${left.as}.${on[2]} < ${right.as}.${on[2]}`] : []), ...also.map(c => `${right.as}.${condSql(c)}`)].join(' AND ') : '';
    const sql = [`SELECT ${select.join(', ')}`, `FROM ${left.table} ${left.as}`, `${kw} ${right.table} ${right.as}${on ? ` ON ${onSql}` : ''}`];
    if (where.length) sql.push(`WHERE ${where.map(c => `${c.as}.${condSql(c)}`).join(' AND ')}`);
    sql[sql.length - 1] += ';';
    const r = recorder(state, 'join', `${kw} ${right.table}`, sql);
    const name = row => row.first_name || row.name || row.full_name || label(row);
    const pairOk = (l, rr) => !on || (eq(l[on[0]], rr[on[1]]) && (!on[2] || l[on[2]] < rr[on[2]]) && also.every(c => test(R, rr, c).ok));
    const [drive, other, dSide] = type === 'right' ? [R, L, right] : [L, R, left];
    const oSide = dSide === left ? right : left;
    const keep = type === 'left' || type === 'right';
    const pairs = [], dm = {}, out = [], om = {};
    const value = (pair, ref) => { const [as, col] = ref.split('.'); const row = pair[as]; return row ? row[col] : null; };
    const project = pair => Object.fromEntries(select.map(s => [s, value(pair, s) ?? null]));
    const show = () => { state.output = { title: 'Joined rows', cols: select, rows: [...out] }; };
    if (type === 'cross') r.step(`CROSS JOIN has no ON: every ${left.table} row is paired with every ${right.table} row.`, 2, {});
    else r.step(`${kw} compares every ${dSide.table} row with the ${oSide.table} rows and keeps the pairs where ${onSql} is true.`, 2, { cols: { [L.name]: [on[0]], [R.name]: [on[1]] } });
    drive.rows.forEach((d, i) => {
      const hits = other.rows.map((o, j) => [o, j]).filter(([o]) => (dSide === left ? pairOk(d, o) : pairOk(o, d)));
      const roles = { rows: { [drive.name]: { ...dm, [i]: 'scan' }, ...(drive !== other ? { [other.name]: Object.fromEntries(hits.map(([, j]) => [j, 'match'])) } : {}) } };
      if (drive === other) hits.forEach(([, j]) => { roles.rows[drive.name][j] = 'match'; });
      const key = dSide === left ? on?.[0] : on?.[1];
      if (hits.length) {
        hits.forEach(([o]) => { const p = { [dSide.as]: d, [oSide.as]: o }; pairs.push(p); out.push(project(p)); om[out.length - 1] = 'new'; });
        show();
        const ids = hits.map(([o]) => (type === 'cross' || drive === other ? name(o) : o.id)).join(', ');
        r.step(type === 'cross' ? `${name(d)} pairs with all ${hits.length}: ${ids}.` : `${name(d)}: ${drive !== other ? `${key} = ${d[key]} matches ${oSide.table} ${ids}` : `same ${on[0]} as ${ids}`}. ${plural(hits.length, 'result row')}.`, 2, { ...roles, out: { ...om } });
      } else if (keep) {
        const p = { [dSide.as]: d, [oSide.as]: null };
        pairs.push(p);
        out.push(project(p));
        om[out.length - 1] = 'list';
        show();
        r.step(`${name(d)} matches nothing. ${kw} keeps the row anyway, with NULL in every ${oSide.table} column.`, 2, { ...roles, out: { ...om } });
      } else {
        r.step(`${name(d)} matches nothing${drive === other ? ' further down' : ''}, so ${kw} adds no row for it.`, 2, roles);
      }
      dm[i] = hits.length || keep ? 'match' : 'skip';
    });
    if (keep) {
      const lost = other.rows.filter(o => !pairs.some(p => p[oSide.as] === o));
      if (lost.length) r.step(`${lost.map(name).join(', ')} never matched, and ${oSide.table} is not the preserved side, so ${lost.length === 1 ? 'it is' : 'they are'} not in the result.`, 2, { rows: { [other.name]: Object.fromEntries(other.rows.map((o, j) => [j, lost.includes(o) ? 'skip' : null]).filter(([, v]) => v)) } });
    }
    if (where.length) {
      const final = pairs.filter(p => where.every(c => { const v = p[c.as]?.[c.col] ?? null; return c.cmp === 'isnull' ? v === null : v !== null && test({ cols: [] }, { [c.col]: v }, c).ok; }));
      const marks = Object.fromEntries(pairs.map((p, k) => [k, final.includes(p) ? 'match' : 'skip']));
      const nullFails = pairs.some(p => !p[oSide.as]) && where.some(c => c.as === oSide.as && c.cmp !== 'isnull');
      r.step(`WHERE runs after the join: ${final.length} of ${pairs.length} joined rows pass${nullFails ? '. A NULL-padded row can never pass a comparison, so the kept rows are lost again' : ''}.`, sql.length - 1, { out: marks });
      out.length = 0;
      final.forEach(p => out.push(project(p)));
      show();
    }
    r.result = out;
    r.step(`${plural(out.length, 'row')}.`, sql.length - 1, { out: Object.fromEntries(out.map((_, k) => [k, 'match'])) });
    r.message = `${plural(out.length, 'row')} returned.`;
    r.complexity = { time: `${drive.rows.length} × ${other.rows.length} pairs compared`, space: plural(out.length, 'row'), why: { inner: 'Only matching pairs.', left: 'Every left row, NULLs where nothing matched.', right: 'Every right row, NULLs where nothing matched.', cross: 'Every combination: n × m.' }[type] };
    return r;
  },

  // Week 9: combine the results of two one-column SELECTs on the same table, then ORDER BY 1.
  // a/b: { conds } (WHERE of each SELECT); col: the selected column; op: union | unionAll | intersect | except.
  setop(state, { table, col, a, b, op }) {
    const t = tableOf(state, table);
    const kw = { union: 'UNION', unionAll: 'UNION ALL', intersect: 'INTERSECT', except: 'EXCEPT' }[op];
    const sql = [`SELECT ${col} FROM ${table} ${whereSql(a.conds)}`, kw, `SELECT ${col} FROM ${table} ${whereSql(b.conds)}`, 'ORDER BY 1;'];
    const r = recorder(state, 'setop', kw, sql);
    const pick = conds => t.rows.map((row, i) => [row, i]).filter(([row]) => matches(t, row, conds).ok);
    const A = pick(a.conds), B = pick(b.conds);
    const marks = Object.fromEntries(A.map(([, i]) => [i, 'match']));
    const out = [], om = {};
    const show = () => { state.output = { title: 'Result', cols: [col, 'from'], rows: out.map(x => ({ ...x })) }; };
    r.step(`First SELECT: ${whereSql(a.conds)} gives ${col} ${A.map(([row]) => row[col]).join(', ')}.`, 0, { rows: { [table]: { ...marks } }, cols: { [table]: [col] } });
    B.forEach(([, i]) => { marks[i] = marks[i] ? 'conflict' : 'parent'; });
    r.step(`Second SELECT: ${whereSql(b.conds)} gives ${col} ${B.map(([row]) => row[col]).join(', ')}.`, 2, { rows: { [table]: { ...marks } }, cols: { [table]: [col] } });
    const va = A.map(([row]) => row[col]), vb = B.map(([row]) => row[col]);
    if (op === 'unionAll') {
      va.forEach(v => { out.push({ [col]: v, from: 'first' }); om[out.length - 1] = 'new'; });
      vb.forEach(v => { out.push({ [col]: v, from: 'second' }); om[out.length - 1] = 'parent'; });
      show();
      r.step(`UNION ALL stacks the two lists as they are: ${va.length} + ${vb.length} = ${out.length} rows, duplicates included.`, 1, { out: { ...om } });
    } else if (op === 'union') {
      [...va.map(v => [v, 'first']), ...vb.map(v => [v, 'second'])].forEach(([v, from]) => {
        const dup = out.some(x => x[col] === v);
        out.push({ [col]: v, from });
        om[out.length - 1] = dup ? 'skip' : 'new';
        show();
        r.step(dup ? `${v} is already in the result, so UNION drops this copy.` : `${v} is new: keep it.`, 1, { out: { ...om } });
      });
      for (let k = out.length - 1; k >= 0; k--) if (om[k] === 'skip') out.splice(k, 1);
    } else {
      [...new Set(va)].forEach(v => {
        const inB = vb.includes(v);
        const keep = op === 'intersect' ? inB : !inB;
        out.push({ [col]: v, from: inB ? 'both' : 'first only' });
        om[out.length - 1] = keep ? 'new' : 'skip';
        show();
        r.step(`${v} is ${inB ? '' : 'not '}in the second list, so ${kw} ${keep ? 'keeps' : 'drops'} it.`, 1, { out: { ...om } });
      });
      for (let k = out.length - 1; k >= 0; k--) if (om[k] === 'skip') out.splice(k, 1);
    }
    const result = out.map(x => x[col]).sort((x, y) => x - y);
    state.output = { title: 'Result', cols: [col], rows: result.map(v => ({ [col]: v })) };
    r.result = result;
    r.step(`ORDER BY 1 sorts the combined list: ${result.join(', ')}. ${plural(result.length, 'row')}.`, 3, { out: Object.fromEntries(result.map((_, k) => [k, 'match'])) });
    r.message = `${plural(result.length, 'row')}: ${result.join(', ')}.`;
    r.complexity = { time: `${va.length} + ${vb.length} values`, space: plural(result.length, 'row'), why: { union: 'UNION removes duplicates.', unionAll: 'UNION ALL keeps every row and is faster.', intersect: 'Only values in both lists.', except: 'Values in the first list and not the second.' }[op] };
    return r;
  },

  // Week 9: a CASE expression, row by row. The WHENs are tested in order and the first true one wins.
  // whens: [{ col, cmp, value, then }]; otherwise: the ELSE value; select: columns shown next to the new one.
  cases(state, { table, select, whens, otherwise, as }) {
    const t = tableOf(state, table);
    const sql = [`SELECT ${select.join(', ')},`, ...whens.map((w, k) => `  ${k ? '    ' : 'CASE'} WHEN ${condSql(w)} THEN ${q(w.then)}`), `       ELSE ${q(otherwise)}`, `  END AS ${as}`, `FROM ${table};`];
    const r = recorder(state, 'cases', `CASE … AS ${as}`, sql);
    const cols = [...select, as], out = [], om = {};
    r.step('For every row, MySQL tests the WHEN branches from the top and stops at the first true one.', 0, {});
    t.rows.forEach((row, i) => {
      let k = whens.findIndex(w => test(t, row, w).ok);
      const value = k < 0 ? otherwise : whens[k].then;
      const tried = (k < 0 ? whens : whens.slice(0, k + 1)).map(w => `${condSql(w)}? ${test(t, row, w).ok ? 'yes' : 'no'}`).join(', ');
      out.push({ ...Object.fromEntries(select.map(c => [c, row[c]])), [as]: value });
      om[out.length - 1] = 'new';
      state.output = { title: 'Result', cols, rows: out.map(x => ({ ...x })) };
      r.step(`${label(row)}: ${tried}${k < 0 ? ', so ELSE' : ''} → ${q(value)}.`, k < 0 ? whens.length + 1 : k + 1, { rows: { [table]: { [i]: 'scan' } }, out: { ...om } });
      om[out.length - 1] = 'match';
    });
    r.result = out;
    const counts = Object.entries(out.reduce((m, x) => ({ ...m, [x[as]]: (m[x[as]] || 0) + 1 }), {})).map(([v, n]) => `${n} ${v}`).join(', ');
    r.step(`Done: ${counts}.`, sql.length - 1, {});
    r.message = counts;
    r.complexity = { time: `${t.rows.length} rows`, space: `1 new column`, why: 'The first true WHEN wins: order the branches from the most specific.' };
    return r;
  },

  // Week 10: WHERE filters rows, GROUP BY makes one group per value of `by` (or one group for the whole
  // table), the aggregates collapse each group to one row, and HAVING filters those rows.
  // aggs: [{ fn: count|sum|avg|min|max, col, as }] (count without col is COUNT(*)); having: { as, cmp, value }.
  group(state, { table, by, aggs, where = [], having }) {
    const t = tableOf(state, table);
    const aggSql = a => `${a.fn.toUpperCase()}(${a.col || '*'})${a.as ? ` AS ${a.as}` : ''}`;
    const name = a => a.as || `${a.fn.toUpperCase()}(${a.col || '*'})`;
    const sql = [`SELECT ${[...(by ? [by] : []), ...aggs.map(aggSql)].join(', ')}`, `FROM ${table}`];
    if (where.length) sql.push(whereSql(where));
    if (by) sql.push(`GROUP BY ${by}`);
    if (having) sql.push(`HAVING ${having.as} ${having.cmp} ${having.value}`);
    sql[sql.length - 1] += ';';
    const L = { where: 2, group: by ? sql.findIndex(s => s.startsWith('GROUP BY')) : 0, having: sql.length - 1 };
    const r = recorder(state, 'group', by ? `GROUP BY ${by}` : aggs.map(name).join(', '), sql);
    const scale = col => { const m = /decimal\(\d+,(\d+)\)/.exec(t.cols.find(c => c.name === col)?.type || ''); return m ? +m[1] : 0; };
    const calc = (a, rows) => {
      if (a.fn === 'count') return rows.filter(x => !a.col || x[a.col] !== null).length;
      const vals = rows.map(x => x[a.col]).filter(v => v !== null);
      if (!vals.length) return null;
      const s = scale(a.col), units = vals.reduce((n, v) => n + Math.round(Number(v) * 10 ** s), 0);
      if (a.fn === 'sum') return s ? (units / 10 ** s).toFixed(s) : units;
      if (a.fn === 'avg') return (units / 10 ** s / vals.length).toFixed(s + 4);   // MySQL: AVG keeps 4 more decimals
      return vals.reduce((m, v) => ((a.fn === 'min' ? Number(v) < Number(m) : Number(v) > Number(m)) ? v : m));
    };
    const kept = t.rows.map((row, i) => [row, i]).filter(([row]) => matches(t, row, where).ok);
    if (where.length) r.step(`WHERE runs first, on single rows: ${kept.length} of ${t.rows.length} rows pass.`, L.where, { rows: { [table]: Object.fromEntries(t.rows.map((row, i) => [i, kept.some(([, k]) => k === i) ? 'match' : 'skip'])) } });
    const groups = [];
    for (const [row, i] of kept) {
      const key = by ? row[by] : '*';
      let g = groups.find(x => x.key === key);
      if (!g) groups.push(g = { key, rows: [], idx: [] });
      g.rows.push(row);
      g.idx.push(i);
    }
    if (by) groups.sort((a, b) => (typeof a.key === 'number' ? a.key - b.key : COLLATIONS.utf8mb4_0900_ai_ci.compare(a.key, b.key)));
    const cols = [...(by ? [by] : []), ...aggs.map(name)], out = [], om = {};
    for (const g of groups) {
      const row = { ...(by ? { [by]: g.key } : {}), ...Object.fromEntries(aggs.map(a => [name(a), calc(a, g.rows)])) };
      out.push(row);
      om[out.length - 1] = 'new';
      state.output = { title: 'Groups', cols, rows: out.map(x => ({ ...x })) };
      r.step(`${by ? `${by} = ${q(g.key)}: ` : 'No GROUP BY, so every row is in one group: '}${plural(g.rows.length, 'row')} collapse into one: ${aggs.map(a => `${name(a)} = ${row[name(a)]}`).join(', ')}.`, L.group, { rows: { [table]: Object.fromEntries(g.idx.map(i => [i, 'match'])) }, out: { ...om } });
      om[out.length - 1] = 'match';
    }
    let result = out;
    if (having) {
      const ok = row => test({ cols: [] }, row, { col: having.as, cmp: having.cmp, value: having.value }).ok;
      const marks = Object.fromEntries(out.map((row, k) => [k, ok(row) ? 'match' : 'skip']));
      result = out.filter(ok);
      r.step(`HAVING runs on the groups, after the aggregates: ${result.length} of ${out.length} have ${having.as} ${having.cmp} ${having.value}.`, L.having, { out: marks });
      state.output = { title: 'Result', cols, rows: result.map(x => ({ ...x })) };
    }
    r.result = result;
    r.step(`${plural(result.length, 'row')} from ${t.rows.length}: one per ${by ? 'group' : 'table'}.`, sql.length - 1, { out: Object.fromEntries(result.map((_, k) => [k, 'match'])) });
    r.message = `${plural(result.length, 'row')}.`;
    r.complexity = { time: `${t.rows.length} rows read`, space: plural(result.length, 'group'), why: 'Many rows in, one row per group out.' };
    return r;
  },

  // Week 11: a query inside a query. kind:
  //  scalar      outer.col cmp (SELECT AVG(inner.col) FROM inner.table [WHERE inner.conds])      inner runs once
  //  in / notIn  outer.col [NOT] IN (SELECT inner.col FROM inner.table WHERE inner.conds)       inner runs once
  //  all         outer.col cmp ALL (SELECT inner.col …)                                          inner runs once
  //  exists / notExists   [NOT] EXISTS (SELECT 1 FROM inner.table WHERE inner.col = outer.col …)  once per outer row
  //  correlated  outer.col cmp (SELECT AVG(inner.col) … WHERE inner.by = outer row's inner.by)   once per outer row
  subquery(state, { kind, outer, inner, cmp = '>' }) {
    const O = tableOf(state, outer.table), I = tableOf(state, inner.table);
    const scale = col => { const m = /decimal\(\d+,(\d+)\)/.exec(I.cols.find(c => c.name === col)?.type || ''); return m ? +m[1] : 0; };
    const avg = rows => { const s = scale(inner.col); const u = rows.reduce((n, x) => n + Math.round(Number(x[inner.col]) * 10 ** s), 0); return (u / 10 ** s / rows.length).toFixed(s + 4); };
    const iw = extra => whereSql([...(extra || []), ...(inner.conds || [])].length ? [...(extra || []), ...(inner.conds || [])] : []);
    const innerRows = (extra = []) => I.rows.map((row, i) => [row, i]).filter(([row]) => matches(I, row, [...extra, ...(inner.conds || [])]).ok);
    const word = { scalar: cmp, in: 'IN', notIn: 'NOT IN', all: `${cmp} ALL`, exists: 'EXISTS', notExists: 'NOT EXISTS', correlated: cmp }[kind];
    const corr = kind === 'exists' || kind === 'notExists' || kind === 'correlated';
    const innerSql = kind === 'exists' || kind === 'notExists' ? `SELECT 1 FROM ${inner.table} i WHERE i.${inner.col} = o.${outer.col}${(inner.conds || []).map(c => ` AND i.${condSql(c)}`).join('')}`
      : kind === 'correlated' ? `SELECT AVG(i.${inner.col}) FROM ${inner.table} i WHERE i.${inner.by} = o.${inner.by}${(inner.conds || []).map(c => ` AND i.${condSql(c)}`).join('')}`
      : `SELECT ${kind === 'scalar' ? `AVG(${inner.col})` : inner.col} FROM ${inner.table} ${iw()}`.trim();
    const sql = [`SELECT ${outer.select.join(', ')} FROM ${outer.table}${corr ? ' o' : ''}`, `WHERE ${(outer.conds || []).map(c => `${corr ? 'o.' : ''}${condSql(c)} AND `).join('')}${kind.endsWith('xists') ? '' : `${corr ? 'o.' : ''}${outer.col} `}${word} (`, `  ${innerSql}`, ');'];
    const r = recorder(state, 'subquery', `${word} (subquery)`, sql);
    const out = [], om = {}, marks = {};
    const keep = (row, i) => { out.push(Object.fromEntries(outer.select.map(c => [c, row[c]]))); om[out.length - 1] = 'new'; marks[i] = 'match'; state.output = { title: 'Result', cols: outer.select, rows: out.map(x => ({ ...x })) }; };
    const outerRows = O.rows.map((row, i) => [row, i]).filter(([row]) => matches(O, row, outer.conds || []).ok);
    let list, value;
    if (!corr) {
      const rows = innerRows();
      if (kind === 'scalar') { value = avg(rows.map(([x]) => x)); r.step(`The inner query runs first, once: AVG(${inner.col}) = ${value}. The outer query now compares with that one number.`, 2, { rows: { [inner.table]: Object.fromEntries(rows.map(([, i]) => [i, 'parent'])) } }); }
      else { list = rows.map(([x]) => x[inner.col]); r.step(`The inner query runs first, once, and returns a list: ${list.join(', ')}.`, 2, { rows: { [inner.table]: Object.fromEntries(rows.map(([, i]) => [i, 'parent'])) } }); }
    } else r.step(`This subquery mentions o.${kind === 'correlated' ? inner.by : outer.col} from the outer row, so it cannot run on its own: it runs again for every outer row.`, 2, {});
    for (const [row, i] of outerRows) {
      let ok, why;
      if (kind === 'scalar') { ok = test(O, row, { col: outer.col, cmp, value }).ok; why = `${row[outer.col]} ${cmp} ${value}?`; }
      else if (kind === 'in' || kind === 'notIn') { const hit = list.some(v => eq(v, row[outer.col])); ok = kind === 'in' ? hit : !hit; why = `${outer.col} ${row[outer.col]} is ${hit ? '' : 'not '}in the list.`; }
      else if (kind === 'all') { ok = list.every(v => test(O, row, { col: outer.col, cmp, value: v }).ok); why = `${row[outer.col]} ${cmp} every one of ${list.join(', ')}?`; }
      else if (kind === 'correlated') {
        const rows = innerRows([{ col: inner.by, cmp: '=', value: row[inner.by] }]);
        value = avg(rows.map(([x]) => x));
        ok = test(O, row, { col: outer.col, cmp, value }).ok;
        why = `the inner query runs for ${inner.by} = ${row[inner.by]}: AVG = ${value}. ${row[outer.col]} ${cmp} ${value}?`;
        r.step(`${label(row)}: ${why} ${ok ? 'Yes, keep it.' : 'No.'}`, 2, { rows: { [outer.table]: { ...marks, [i]: 'scan' }, ...(inner.table !== outer.table ? { [inner.table]: Object.fromEntries(rows.map(([, k]) => [k, 'parent'])) } : {}) }, out: { ...om } });
        if (ok) keep(row, i); else marks[i] = 'skip';
        continue;
      } else {
        const rows = innerRows([{ col: inner.col, cmp: '=', value: row[outer.col] }]);
        ok = kind === 'exists' ? rows.length > 0 : rows.length === 0;
        why = rows.length ? `${inner.table} ${rows.map(([x]) => x.id).join(', ')} match, so EXISTS is true.` : `no ${inner.table} row matches, so EXISTS is false.`;
        r.step(`${row.first_name || label(row)}: ${why} ${ok ? 'Keep.' : 'Skip.'}`, 2, { rows: { [outer.table]: { ...marks, [i]: 'scan' }, [inner.table]: Object.fromEntries(rows.map(([, k]) => [k, 'parent'])) }, out: { ...om } });
        if (ok) keep(row, i); else marks[i] = 'skip';
        continue;
      }
      r.step(`${row.first_name || label(row)}: ${why} ${ok ? 'Keep.' : 'Skip.'}`, 1, { rows: { [outer.table]: { ...marks, [i]: 'scan' } }, out: { ...om } });
      if (ok) keep(row, i); else marks[i] = 'skip';
    }
    r.result = out;
    r.step(`${plural(out.length, 'row')}. The inner query ran ${corr ? `${outerRows.length} times, once per outer row` : 'once'}.`, 3, { rows: { [outer.table]: { ...marks } }, out: Object.fromEntries(out.map((_, k) => [k, 'match'])) });
    r.message = `${plural(out.length, 'row')}.`;
    r.complexity = { time: corr ? `inner query × ${outerRows.length}` : 'inner query × 1', space: plural(out.length, 'row'), why: corr ? 'Correlated: it depends on the outer row.' : 'Not correlated: runs once.' };
    return r;
  },

  // Week 12: a window function. Unlike GROUP BY, every row stays; each one gets a value computed over its
  // window: the rows of its partition, in the window's order, limited by the frame.
  // fn: row_number | rank | dense_rank | sum | lag; order: { col, desc, then }; frame: 'rows' (ROWS … CURRENT ROW),
  // otherwise MySQL's default RANGE frame (all peers with the same order value count as the current row).
  window(state, { table, where = [], partition, order, fn, col, as, frame, select }) {
    const t = tableOf(state, table);
    const over = [partition && `PARTITION BY ${partition}`, order && `ORDER BY ${order.col}${order.desc ? ' DESC' : ''}${order.then ? `, ${order.then}` : ''}`, frame === 'rows' && 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW'].filter(Boolean).join(' ');
    const sql = [`SELECT ${select.join(', ')},`, `  ${fn.toUpperCase()}(${col && fn !== 'rank' && fn !== 'dense_rank' && fn !== 'row_number' ? col : ''}) OVER (${over}) AS ${as}`, `FROM ${table}${where.length ? ` ${whereSql(where)}` : ''};`];
    const r = recorder(state, 'window', `${fn.toUpperCase()}() OVER (…)`, sql);
    const scale = c => { const m = /decimal\(\d+,(\d+)\)/.exec(t.cols.find(x => x.name === c)?.type || ''); return m ? +m[1] : 0; };
    const s = scale(col), units = v => Math.round(Number(v) * 10 ** s), fmt = u => (s ? (u / 10 ** s).toFixed(s) : u);
    const kept = t.rows.map((row, i) => [row, i]).filter(([row]) => matches(t, row, where).ok);
    if (where.length) r.step(`WHERE runs first: ${kept.length} of ${t.rows.length} rows. Window functions only see these.`, 2, { rows: { [table]: Object.fromEntries(t.rows.map((_, i) => [i, kept.some(([, k]) => k === i) ? 'match' : 'skip'])) } });
    const key = row => (order ? row[order.col] : null);
    const cmpRows = (a, b) => {
      if (!order) return 0;
      const num = x => (typeof x === 'number' || /^-?\d+(\.\d+)?$/.test(x));
      const d = num(a[order.col]) ? Number(a[order.col]) - Number(b[order.col]) : String(a[order.col]).localeCompare(String(b[order.col]));
      return (order.desc ? -d : d) || (order.then ? a[order.then] - b[order.then] : 0);
    };
    const parts = [];
    for (const [row, i] of kept) { const k = partition ? row[partition] : '*'; let p = parts.find(x => x.k === k); if (!p) parts.push(p = { k, rows: [] }); p.rows.push([row, i]); }
    parts.sort((a, b) => (a.k > b.k ? 1 : a.k < b.k ? -1 : 0));
    const cols = [...select, as], out = [], om = {};
    if (!partition) r.step(`No PARTITION BY: the window is all ${kept.length} rows${order ? `, in ORDER BY ${order.col} order` : ''}.`, 1, {});
    for (const p of parts) {
      p.rows.sort(([a], [b]) => cmpRows(a, b));
      if (partition) r.step(`Partition ${partition} = ${q(p.k)}: ${plural(p.rows.length, 'row')}${order ? `, sorted by ${order.col}${order.desc ? ' DESC' : ''}` : ''}. The numbering starts again here.`, 1, { rows: { [table]: Object.fromEntries(p.rows.map(([, i]) => [i, 'parent'])) } });
      p.rows.forEach(([row, i], k) => {
        const peers = p.rows.filter(([x]) => key(x) === key(row));
        const firstPeer = p.rows.findIndex(([x]) => key(x) === key(row));
        const lastPeer = firstPeer + peers.length - 1;
        let v, why;
        if (fn === 'row_number') { v = k + 1; why = `position ${v} in its window`; }
        else if (fn === 'rank') { v = firstPeer + 1; why = peers.length > 1 ? `ties with ${peers.length - 1} other row${peers.length > 2 ? 's' : ''}, so it shares rank ${v}${k > firstPeer ? ', and the next rank will skip' : ''}` : `rank ${v}`; }
        else if (fn === 'dense_rank') { v = new Set(p.rows.slice(0, k + 1).map(([x]) => key(x))).size; why = `${v} different ${order.col} value${v > 1 ? 's' : ''} so far, no gaps`; }
        else if (fn === 'lag') { v = k ? p.rows[k - 1][0][col] : null; why = k ? `the previous row's ${col}` : 'there is no previous row, so NULL'; }
        else {
          const upto = !order ? p.rows.length - 1 : frame === 'rows' ? k : lastPeer;
          v = fmt(p.rows.slice(0, upto + 1).reduce((n, [x]) => n + units(x[col]), 0));
          why = !order ? `the whole partition, the same for every row in it` : frame === 'rows' ? `rows 1 to ${k + 1} of the window` : `rows 1 to ${upto + 1}${upto > k ? `: the RANGE frame also takes the ${upto - k} later row${upto - k > 1 ? 's' : ''} with the same ${order.col}` : ''}`;
        }
        out.push({ ...Object.fromEntries(select.map(c => [c, row[c]])), [as]: v });
        om[out.length - 1] = 'new';
        state.output = { title: 'Result: every row kept', cols, rows: out.map(x => ({ ...x })) };
        r.step(`${label(row)} (${order ? `${order.col} ${row[order.col]}` : `${col} ${row[col]}`}): ${as} = ${v ?? 'NULL'}, ${why}.`, 1, { rows: { [table]: { ...Object.fromEntries(p.rows.map(([, j]) => [j, 'parent'])), [i]: 'scan' } }, out: { ...om } });
        om[out.length - 1] = 'match';
      });
    }
    r.result = out;
    r.step(`${plural(out.length, 'row')} in, ${plural(out.length, 'row')} out. GROUP BY would have collapsed them; a window keeps every row.`, 2, { out: Object.fromEntries(out.map((_, k) => [k, 'match'])) });
    r.message = `${plural(out.length, 'row')}, each with its ${as}.`;
    r.complexity = { time: `${kept.length} rows`, space: `${plural(out.length, 'row')} kept`, why: 'A window adds a column; it never removes rows.' };
    return r;
  },

  // Week 13: transactions, in one or two sessions. `script` is a list of statements, each { s: 'A'|'B', do, … }:
  //   begin · commit (chain: true for COMMIT AND CHAIN) · rollback · savepoint/rollbackTo { name } · level { level: 'rc'|'rr' }
  //   update { table, key, add | value, col } · read { table, key, col } · ddl { sql } (an implicit COMMIT)
  // Each table in the setup names its key column (`key`) and may carry `min` (a CHECK col >= min).
  // The stage shows each table as committed, and as every session sees it. InnoDB rules modelled:
  // a session sees its own uncommitted changes; others never do (no dirty reads); under REPEATABLE READ a
  // transaction keeps the snapshot of its first read, under READ COMMITTED every read is fresh; a row changed
  // by an open transaction is locked, so another session's UPDATE waits and gives up (Error 1205);
  // a failed statement changes nothing but leaves the transaction open; DDL commits first.
  txn(state, { script, sessions = ['A'] }) {
    const base = clone(state.txnBase || state.tables);
    state.txnBase = base;
    const committed = Object.fromEntries(base.map(t => [t.name, clone(t.rows)]));
    const meta = Object.fromEntries(base.map(t => [t.name, t]));
    const S = Object.fromEntries(sessions.map(s => [s, { inTx: false, changes: [], snap: null, save: {}, level: 'rr' }]));
    const locks = {};
    const sqlOf = st => {
      const t = st.table, m = meta[t] || {};
      switch (st.do) {
        case 'begin': return 'START TRANSACTION;';
        case 'commit': return st.chain ? 'COMMIT AND CHAIN;' : 'COMMIT;';
        case 'rollback': return 'ROLLBACK;';
        case 'savepoint': return `SAVEPOINT ${st.name};`;
        case 'rollbackTo': return `ROLLBACK TO SAVEPOINT ${st.name};`;
        case 'level': return `SET SESSION TRANSACTION ISOLATION LEVEL ${st.level === 'rc' ? 'READ COMMITTED' : 'REPEATABLE READ'};`;
        case 'update': return `UPDATE ${t} SET ${st.col} = ${st.add !== undefined ? `${st.col} ${st.add < 0 ? '-' : '+'} ${Math.abs(st.add).toFixed(2)}` : q(st.value)} WHERE ${m.key} = ${st.key};`;
        case 'read': return `SELECT ${st.col} FROM ${t} WHERE ${m.key} = ${st.key};`;
        case 'ddl': return st.sql;
        default: throw new Error(`unknown transaction step ${st.do}`);
      }
    };
    const sql = script.map(st => `${sessions.length > 1 ? `${st.s}> ` : ''}${sqlOf(st)}`);
    const r = recorder(state, 'txn', sessions.length > 1 ? 'Two sessions' : 'One transaction', sql);
    const apply = (rows, changes, table) => {
      const out = clone(rows);
      for (const c of changes.filter(c => c.table === table)) {
        const row = out.find(x => x[meta[table].key] === c.key);
        row[c.col] = c.add !== undefined ? (Number(row[c.col]) + c.add).toFixed(2) : c.value;
      }
      return out;
    };
    const view = (s, table) => apply(S[s].snap && S[s].level === 'rr' ? S[s].snap[table] : committed[table], S[s].changes, table);
    const render = hot => {
      state.tables = [];
      for (const t of base) {
        state.tables.push({ ...meta[t.name], name: `${t.name} · committed`, rows: clone(committed[t.name]) });
        for (const s of sessions) state.tables.push({ ...meta[t.name], name: `${t.name} · ${s} sees`, rows: view(s, t.name) });
      }
      const roles = { rows: {} };
      for (const [k, owner] of Object.entries(locks)) {
        const [table, key] = k.split(':');
        const i = committed[table].findIndex(x => String(x[meta[table].key]) === key);
        roles.rows[`${table} · ${owner} sees`] = { ...(roles.rows[`${table} · ${owner} sees`] || {}), [i]: 'conflict' };
      }
      if (hot) { const i = committed[hot.table].findIndex(x => x[meta[hot.table].key] === hot.key); roles.rows[hot.name] = { ...(roles.rows[hot.name] || {}), [i]: hot.mark }; }
      return roles;
    };
    const startTx = s => { Object.assign(S[s], { inTx: true, changes: [], snap: null, save: {} }); };
    const endTx = (s, keep) => {
      if (keep) for (const t of base) committed[t.name] = apply(committed[t.name], S[s].changes, t.name);
      for (const k of Object.keys(locks)) if (locks[k] === s) delete locks[k];
      Object.assign(S[s], { inTx: false, changes: [], snap: null, save: {} });
    };
    r.reads = [];
    r.errors = [];
    script.forEach((st, line) => {
      const me = S[st.s], who = sessions.length > 1 ? `Session ${st.s}` : 'The session';
      let text, hot, error;
      if (st.do === 'begin') { startTx(st.s); text = `${who} starts a transaction. Its changes stay private until COMMIT.`; }
      else if (st.do === 'level') { me.level = st.level; text = `${who} switches to ${st.level === 'rc' ? 'READ COMMITTED: every read sees the latest committed data' : 'REPEATABLE READ: a transaction keeps the snapshot of its first read'}.`; }
      else if (st.do === 'savepoint') { me.save[st.name] = me.changes.length; text = `SAVEPOINT ${st.name} marks this point inside the transaction.`; }
      else if (st.do === 'rollbackTo') { const n = me.changes.length - me.save[st.name]; me.changes.length = me.save[st.name]; text = `Undo back to ${st.name}: ${plural(n, 'change')} after it ${n === 1 ? 'is' : 'are'} gone, the earlier ones stay, and the transaction is still open.`; }
      else if (st.do === 'commit') {
        const n = me.changes.length;
        endTx(st.s, true);
        if (st.chain) startTx(st.s);
        text = `COMMIT makes ${plural(n, 'change')} permanent and visible to everyone, and releases the locks.${st.chain ? ' AND CHAIN starts the next transaction straight away.' : ''}`;
      } else if (st.do === 'rollback') {
        const n = me.changes.length;
        endTx(st.s, false);
        text = n ? `ROLLBACK throws away ${plural(n, 'change')}: everything since START TRANSACTION is undone.` : 'ROLLBACK has nothing left to undo.';
      } else if (st.do === 'ddl') {
        const n = me.changes.length;
        if (me.inTx) endTx(st.s, true);
        text = `${st.sql.split(' ').slice(0, 2).join(' ')} is DDL: MySQL commits the open transaction first (${plural(n, 'change')}), so a later ROLLBACK cannot undo ${n === 1 ? 'it' : 'them'}.`;
      } else if (st.do === 'read') {
        if (me.inTx && me.level === 'rr' && !me.snap) me.snap = clone(committed);
        const v = view(st.s, st.table).find(x => x[meta[st.table].key] === st.key)[st.col];
        r.reads.push(v);
        state.output = { title: `${st.s} reads`, cols: [st.col], rows: [{ [st.col]: v }] };
        const others = Object.entries(locks).some(([k, o]) => k === `${st.table}:${st.key}` && o !== st.s);
        text = `${who} reads ${st.col} = ${v}.${others ? ' The other session has changed this row but not committed, so its new value is invisible here: no dirty read.' : me.inTx && me.level === 'rr' && me.snap ? ' (from this transaction\'s snapshot)' : ''}`;
        hot = { table: st.table, key: st.key, name: `${st.table} · ${st.s} sees`, mark: 'match' };
      } else if (st.do === 'update') {
        const lk = `${st.table}:${st.key}`;
        if (locks[lk] && locks[lk] !== st.s) {
          error = 'ERROR 1205: Lock wait timeout exceeded; try restarting transaction';
          text = `${who} wants the same row, but session ${locks[lk]} holds its lock until it commits or rolls back. ${who} waits, then gives up.`;
        } else {
          const cur = view(st.s, st.table).find(x => x[meta[st.table].key] === st.key);
          const next = st.add !== undefined ? Number(cur[st.col]) + st.add : st.value;
          const m = meta[st.table];
          if (m.min !== undefined && st.add !== undefined && next < m.min) {
            error = `ERROR 3819: Check constraint '${m.check}' is violated`;
            text = `${st.col} would become ${next.toFixed(2)}, below ${m.min}. This statement changes nothing${me.inTx ? ', but the transaction is still open and its earlier changes are still there' : ''}.`;
          } else {
            const change = { table: st.table, key: st.key, col: st.col, ...(st.add !== undefined ? { add: st.add } : { value: st.value }) };
            if (me.inTx) { me.changes.push(change); locks[lk] = st.s; text = `${who} changes ${st.col} to ${st.add !== undefined ? next.toFixed(2) : q(next)} inside its transaction. Nobody else sees it yet, and the row is now locked.`; }
            else { committed[st.table] = apply(committed[st.table], [change], st.table); text = `No transaction is open, so autocommit makes this change permanent at once: ${st.col} = ${st.add !== undefined ? next.toFixed(2) : q(next)}.`; }
            hot = { table: st.table, key: st.key, name: `${st.table} · ${me.inTx ? `${st.s} sees` : 'committed'}`, mark: 'new' };
          }
        }
      }
      if (error) r.errors.push(error.slice(0, 10));
      const roles = render(hot);
      if (error) roles.error = error;
      r.step(text, line, roles);
    });
    r.committed = committed;
    state.txnBase = base.map(t => ({ ...t, rows: clone(committed[t.name]) }));   // the next run continues from what was committed
    r.message = `Committed: ${base.map(t => `${t.name} ${committed[t.name].map(x => `${x[t.key]} → ${x[t.show?.at(-1) ?? Object.keys(x).at(-1)]}`).join(', ')}`).join('; ')}.`;
    r.complexity = { time: `${script.length} statements`, space: `${sessions.length} session${sessions.length > 1 ? 's' : ''}`, why: 'All or nothing: COMMIT keeps every change, ROLLBACK none.' };
    return r;
  },
};

export const operations = Object.keys(OPS);

// Lessons pass one object of arguments. The playground passes plain numbers, which lessons map with `playground.ops`.
export function run(op, state, args = []) {
  const fn = OPS[op];
  if (!fn) throw new Error(`unknown operation ${op}`);
  const next = clone(state);
  next.output = null;
  next.index = null;
  return fn(next, args[0] && typeof args[0] === 'object' ? args[0] : {});
}
