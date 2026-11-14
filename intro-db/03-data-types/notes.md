# Data Types: one-page cheat sheet

## Definitions
- **Integers:** TINYINT 1 B (0–255 unsigned), SMALLINT 2 B (0–65,535), MEDIUMINT 3 B, INT 4 B (0–4.29 billion), BIGINT 8 B.
- **DECIMAL(p, s):** exact; p total digits, s after the point, **p − s before it**. **FLOAT/DOUBLE:** approximate (about 7 / 15 digits).
- **CHAR(n)** fixed, **VARCHAR(n)** variable (n = characters), **TEXT** long text, **BLOB** binary files.
- **DATE** a day · **TIME** clock or duration (−838 to 838 h) · **DATETIME** calendar + clock (1000–9999) · **TIMESTAMP** one moment in UTC (1970 to **2038-01-19**) · **YEAR** 1901–2155.
- **BOOLEAN** = TINYINT(1): only 0 is false. **ENUM** one of a list, **SET** any combination, **JSON** a validated document.

## Key rules
- Ask about the values: will you calculate with it? must it be exact? fixed length? a moment or a calendar date?
- Money → `DECIMAL(10,2)`. Codes and phone numbers → `CHAR`/`VARCHAR`.
- DECIMAL rounds to the scale **first**, then checks the digits before the point.
- `TIME('1045')` = 00:10:45; `TIME('10:45')` = 10:45:00.
- Strict mode (the default) turns bad values into errors. Without it: warnings and silently changed values.
- INT(11) display width is deprecated; write INT.

## Common mistakes
1. FLOAT for money (0.1 × 3 = 0.30000000447034836, and `= 0.1` finds nothing).
2. INT for postal codes (`'07100'` → 7100).
3. Dates as VARCHAR (accepts 30 February, sorts wrongly).
4. TIMESTAMP for dates after 2038.
5. ENUM for a list that keeps growing.

## 3 practice questions
1. Does 999.999 fit `DECIMAL(5,2)`?
2. Pick a type for: absences 0–60, ticket price 1.80, a 13-digit ISBN, an arrival time.
3. Sort the VARCHAR values `'10'`, `'9'`, `'100'`, `'25'` as MySQL would.

<details><summary>Answers</summary>

1. No: it rounds to 1000.00, which needs 4 digits before the point (Error 1264).
2. TINYINT UNSIGNED, DECIMAL(5,2), CHAR(13), TIME.
3. 10, 100, 25, 9.
</details>
