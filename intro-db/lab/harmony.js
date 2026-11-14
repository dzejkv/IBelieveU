// The Harmony baseline as JavaScript, for the animated lessons: the same columns, rules and rows as
// harmony.sql (tests/table-engine.test.mjs fails if the two drift apart).
import * as engine from '../../assets/table-engine.js';

const fk = (table, name, onDelete = 'restrict') => ({ table, col: 'id', name, onDelete });

export const COLUMNS = {
  teachers: [
    { name: 'id', type: 'smallint unsigned', pk: true, ai: true },
    { name: 'full_name', type: 'varchar(80)', notNull: true },
    { name: 'email', type: 'varchar(100)', notNull: true, unique: true },
    { name: 'hired_on', type: 'date', notNull: true },
    { name: 'hourly_rate', type: 'decimal(6,2)', notNull: true },
  ],
  instruments: [
    { name: 'id', type: 'tinyint unsigned', pk: true, ai: true },
    { name: 'name', type: 'varchar(40)', notNull: true, unique: true },
    { name: 'family', type: "enum('strings','keys','winds','percussion')", notNull: true },
  ],
  students: [
    { name: 'id', type: 'int unsigned', pk: true, ai: true },
    { name: 'first_name', type: 'varchar(50)', notNull: true },
    { name: 'last_name', type: 'varchar(50)', notNull: true },
    { name: 'email', type: 'varchar(100)', notNull: true, unique: true },
    { name: 'birth_date', type: 'date', notNull: true },
    { name: 'city', type: 'varchar(50)', notNull: true },
  ],
  lessons: [
    { name: 'id', type: 'int unsigned', pk: true, ai: true },
    { name: 'student_id', type: 'int unsigned', notNull: true, fk: fk('students', 'lessons_students_fk') },
    { name: 'teacher_id', type: 'smallint unsigned', notNull: true, fk: fk('teachers', 'lessons_teachers_fk') },
    { name: 'instrument_id', type: 'tinyint unsigned', notNull: true, fk: fk('instruments', 'lessons_instruments_fk') },
    { name: 'starts_at', type: 'datetime', notNull: true },
    { name: 'minutes', type: 'smallint unsigned', notNull: true },
    { name: 'price', type: 'decimal(6,2)', notNull: true },
    { name: 'status', type: "enum('booked','done','cancelled')", notNull: true, default: 'booked' },
  ],
};

const rows = (cols, data) => data.map(values => Object.fromEntries(cols.map((c, i) => [c, values[i]])));
export const ROWS = {
  teachers: rows(['id', 'full_name', 'email', 'hired_on', 'hourly_rate'], [
    [1, 'Lejla Hodžić', 'lejla@harmony.test', '2019-09-01', '30.00'],
    [2, 'Damir Kovač', 'damir@harmony.test', '2021-02-15', '25.00'],
    [3, 'Sara Čolić', 'sara@harmony.test', '2023-10-01', '28.50'],
  ]),
  instruments: rows(['id', 'name', 'family'], [[1, 'Piano', 'keys'], [2, 'Guitar', 'strings'], [3, 'Violin', 'strings'], [4, 'Drums', 'percussion']]),
  students: rows(['id', 'first_name', 'last_name', 'email', 'birth_date', 'city'], [
    [1, 'Amar', 'Begić', 'amar@mail.test', '2009-04-12', 'Sarajevo'],
    [2, 'Ena', 'Šarić', 'ena@mail.test', '2011-11-30', 'Mostar'],
    [3, 'Kenan', 'Ćosić', 'kenan@mail.test', '2008-01-05', 'Sarajevo'],
    [4, 'Lana', 'Džeko', 'lana@mail.test', '2012-07-19', 'Tuzla'],
    [5, 'Mirza', 'Cvijetić', 'mirza@mail.test', '2010-03-02', 'Sarajevo'],
    [6, 'Nina', 'Đurić', 'nina@mail.test', '2007-09-23', 'Zenica'],
  ]),
  lessons: rows(['id', 'student_id', 'teacher_id', 'instrument_id', 'starts_at', 'minutes', 'price', 'status'], [
    [1, 1, 1, 1, '2026-10-05 16:00:00', 45, '22.50', 'done'],
    [2, 2, 2, 2, '2026-10-05 17:00:00', 60, '25.00', 'done'],
    [3, 3, 1, 1, '2026-10-06 15:30:00', 30, '15.00', 'done'],
    [4, 1, 3, 3, '2026-10-07 18:00:00', 45, '21.38', 'cancelled'],
    [5, 4, 2, 4, '2026-10-08 16:00:00', 60, '25.00', 'done'],
    [6, 5, 2, 2, '2026-10-12 17:00:00', 45, '18.75', 'done'],
    [7, 6, 3, 3, '2026-10-13 16:30:00', 60, '28.50', 'done'],
    [8, 2, 1, 1, '2026-10-14 15:00:00', 30, '15.00', 'done'],
    [9, 1, 1, 1, '2026-11-16 16:00:00', 45, '22.50', 'booked'],
    [10, 3, 2, 2, '2026-11-17 17:00:00', 60, '25.00', 'booked'],
  ]),
};

// One Harmony table for a setup. `show` picks the columns drawn on the stage (all of them stay in the data).
export const harmony = (name, show) => ({ name, cols: COLUMNS[name], rows: structuredClone(ROWS[name]), ...(show ? { show } : {}) });

// A table that is not part of Harmony (the sandbox tables of the labs).
export const sandbox = (name, cols, data, show) => ({ name, cols, rows: data, ...(show ? { show } : {}) });

// The engine as a lesson uses it. The playground's buttons send numbers; `ops` turns
// { name: (...numbers) => [engineOp, args] } into real engine calls, so lessons stay plain data.
export function lessonEngine(ops = {}) {
  return {
    create: engine.create,
    toArray: engine.toArray,
    run(op, state, args = []) {
      if (ops[op]) { const [real, a] = ops[op](...args); return engine.run(real, state, [a]); }
      return engine.run(op, state, args);
    },
  };
}
