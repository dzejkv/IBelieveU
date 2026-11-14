# Understanding Data and Databases: one-page cheat sheet

## Definitions
- **Data:** raw facts with no context (`22.50`). **Information:** data in context ("Amar paid €22.50 for a piano lesson"). **Knowledge:** information analysed into a pattern that supports a decision.
- **Quantitative:** you calculate with it (price, minutes). **Qualitative:** a label or category (city, email, postal code, id).
- **Database:** an organised collection of related data. **DBMS:** the software that stores, checks and queries it (MySQL). **Database system:** database + DBMS + applications + people.
- **Server** (`mysqld`) stores the data and runs SQL. **Client** (DataGrip, the `mysql` prompt) only sends SQL and shows results.
- **Table / row / column** = relation / tuple / attribute = sheet / row / column. **Schema** = database in MySQL.
- **Primary key:** unique, never NULL, identifies a row. **Foreign key:** holds another table's primary key.
- **Metadata:** data about data, in `information_schema`.

## Key rules
- A relational table: unique table and column names, **one value per cell**, one type per column, no duplicate rows, row order means nothing.
- Store each fact **once**; other tables keep only its id.
- Eight characteristics of good data: accuracy, completeness, consistency, timeliness, relevance, granularity, accessibility, security.
- Kinds of data: structured (fixed fields, tables), semi-structured (JSON, XML), unstructured (photos, PDFs, voice).

## Common mistakes
1. Calling a postal code or phone number quantitative because it has digits.
2. Thinking the client (DataGrip) stores the data.
3. Copying the same customer details into several files or tables (redundancy, then inconsistency).
4. Mixing unrelated things (students and stock prices) in one database.

## 3 practice questions
1. Data, information or knowledge: (a) `45` (b) "Lesson 1 lasted 45 minutes" (c) "Most lessons last 45–60 minutes".
2. Which Harmony table holds every foreign key, and why that one?
3. Name the characteristic broken by `Sarajevo`, `sarajevo` and `SA` in one column.

<details><summary>Answers</summary>

1. (a) data (b) information (c) knowledge.
2. `lessons`: a lesson connects a student, a teacher and an instrument, so it points at all three.
3. Consistency.
</details>
