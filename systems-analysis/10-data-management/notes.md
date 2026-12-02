# Data Management Layer Design: one-page cheat sheet

## Definitions
- **Storage formats:** sequential or random-access files, relational, object-relational, object-oriented, NoSQL.
- **Primary key:** different in every row. **Foreign key:** another table's primary key, linking the two.
- **DAM class:** data access and manipulation class, the only place that knows how a class is stored.
- **1NF:** no repeating fields. **2NF:** nothing depends on part of the key. **3NF:** nothing depends on a non-key field.
- **Denormalization, clustering, index:** copy data back, store related rows together, add a lookup structure.
- **Volumetrics:** (record size + overhead) × rows, now and after growth.

## Key rules
- Mapping: (1) class → table, (2) attribute → column, (3) method → code, (4) 1-to-1 → FK in both, (5) multivalued → new table, (6) many-to-many → link table, (7) 1-to-many → FK on the many side, (8) inheritance → same key or flatten.
- The problem-domain class depends on nothing in the data layer; storage changes stop at the DAM class.
- Every non-key field depends on the key, the whole key, and nothing but the key.
- Normalize first; add speed only where a real need shows up.
- Indexes: on every primary key, on foreign keys, on fields used to search or sort; few in update-heavy systems.

## Common mistakes
1. Columns dog1, dog2, dog3 instead of a link table.
2. Putting SQL inside the problem-domain classes.
3. Denormalizing data that changes often (update anomalies come back).
4. Forgetting the overhead and the growth in a size estimate.

## 3 practice questions
1. Walker 1 — 0..* Walk. Where does the foreign key go?
2. A row holds 76 bytes; overhead is 25%. What is the total record size?
3. In Walk (key walkNo), ownerName depends on ownerNo. Which normal form is broken?

<details><summary>Answers</summary>

1. walkerNo in the Walk table (the many side).
2. 95 bytes.
3. 3NF.
</details>
