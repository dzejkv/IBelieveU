// Week 10 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-10', course: 'systems-analysis', notes: 'notes.md', title: 'Data Management Layer Design',
  ...visuals['sad-10'],
  objective: 'Choose a storage format, turn a class diagram into relational tables with the **eight mapping rules**, keep all storage code in **DAM classes**, **normalize** to third normal form, speed up access where needed, and **estimate the size** of a table.',
  question: 'Pawtrail\'s walk sheet has columns dog1 and dog2. What happens on the day a walk has three dogs?',
  explanation: `The **data management layer** decides how objects are stored and found again. There are five kinds of storage: **files** (sequential files are good for reports that read every record, random-access files for finding one record fast), **relational databases** (tables with primary and foreign keys, used through SQL), **object-relational** and **object-oriented** databases (closer to classes, less common), and **NoSQL** stores (document, key-value, graph, column) for huge or changing data. Files also have jobs: master, lookup, transaction, audit and history files. The choice depends on the data (simple or complex objects), the existing systems, the staff's skills, cost and the nonfunctional requirements.

For a relational database, eight rules map the class diagram to tables: (1) every concrete class becomes a table, (2) every single-valued attribute a column, (3) every method a stored procedure or program code, (4) a one-to-one association a foreign key in both tables, (5) a multivalued attribute or repeating group a new table with a one-to-many link, (6) a many-to-many association a new link table with both keys, (7) a one-to-many association a foreign key on the "many" side, and (8) inheritance either a subclass table with the same primary key as its superclass, or one flattened table. Between each problem-domain class and its tables sits a **data access and manipulation (DAM) class** that does all the reading and writing. The problem-domain class depends on nothing in this layer, so changing the storage changes only the DAM class.

**Normalization** removes repeated data and empty cells. **1NF**: no repeating fields, one value per cell. **2NF**: no field depends on only part of a composite key. **3NF**: no field depends on another non-key field. In short: every non-key field depends on the key, the whole key, and nothing but the key. Normalized tables are safe but need joins, so speed is added only where it is needed: **denormalization** (copy a few fields back, for data read often and changed rarely), **clustering** (store records that are read together close together on disk), and **indexes** (a small sorted structure that lets the database jump to a row instead of scanning the whole table; one on every primary key, on foreign keys and on fields used to search or sort, but few in systems with many updates). Last comes **volumetrics**: record size plus overhead, times the number of rows now and after the expected growth, for every table. An **ERD** shows the same design for database specialists: an entity is a table, a relationship an association, and crow's feet show the cardinality.`,
  terms: [
    { term: 'Data management layer', def: 'The design layer that stores objects and finds them again: storage format, tables, DAM classes, speed and size.' },
    { term: 'Primary and foreign key', def: 'A primary key is different in every row. A foreign key copies another table\'s primary key to link the two.' },
    { term: 'Mapping rules', def: 'Eight rules from class diagram to tables: class → table, attribute → column, 1-to-many → foreign key, many-to-many → link table, and so on.' },
    { term: 'DAM class', def: 'Data access and manipulation class: the only class that knows how its problem-domain class is stored.' },
    { term: 'Normalization', def: '1NF no repeats, 2NF no partial dependency, 3NF no dependency on a non-key field.' },
    { term: 'Denormalization, clustering, index', def: 'Three ways to speed up access: copy data back, store related rows together, add a lookup structure.' },
    { term: 'Volumetrics', def: 'Estimating storage: (record size + overhead) × rows, now and after growth.' },
  ],
  diagrams: [{
    title: 'Designing the data management layer',
    steps: [
      { label: 'Choose a format', sub: 'files, relational, OO, NoSQL' },
      { label: 'Map classes to tables', sub: 'the eight rules' },
      { label: 'Add DAM classes', sub: 'all storage code in one place' },
      { label: 'Normalize', sub: 'key, whole key, nothing but the key' },
      { label: 'Optimize and size', sub: 'indexes where needed, volumetrics', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to type or press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Classes into tables', action: 'Press **Map them**.', expected: 'Each of the eight parts uses a different rule: Walk 0..* — 1..3 Dog becomes a **link table (6)**, Walker 1 — 0..* Walk a **FK on the many side (7)**.' },
    { actor: 'You', screen: 'playground · Walk sheet', action: 'Press **Normalize**.', expected: 'walkDate and ownerNo stay; dog1, dog2 go at 1NF, dogName at 2NF, ownerName and walkerName at 3NF: **stays where it is 2**.' },
    { actor: 'You', screen: 'playground · Size', action: 'Keep `24` months and press **Estimate the size**.', expected: '76 bytes of data + 19 overhead = **95 bytes** a row; 36,800 rows after two years: **3,496,000 bytes**.' },
    { actor: 'You', screen: 'playground · Size', action: 'Type `0`, then `36`, and estimate each time.', expected: 'Today: **760,000 bytes**. After three years: 51,200 rows, **4,864,000 bytes**.' },
    { actor: 'You', screen: 'playground · DAM class', action: 'Press **Change the table**, then **Change the Walk class**.', expected: 'A table change reaches only WalkDAM. A class change reaches both WalkDAM and the Walk table: **2 other parts**.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'The eight mapping rules', head: ['Rule', 'In the class diagram', 'In the database', 'Pawtrail'], rows: [
        ['1', 'concrete class', 'a table', 'Walk'], ['2', 'single-valued attribute', 'a column', 'minutes'], ['3', 'method', 'stored procedure or code', 'price()'],
        ['4', 'one-to-one association', 'a foreign key in both tables', 'Walk — Rating'], ['5', 'multivalued attribute or repeating group', 'a new table, one-to-many', 'OwnerPhone'],
        ['6', 'many-to-many association', 'a link table with both keys', 'WalkDog'], ['7', 'one-to-many association', 'a foreign key on the many side', 'walkerNo in Walk'],
        ['8', 'inheritance', 'same primary key as the parent, or flatten', 'LeadWalker uses walkerNo']] },
      { caption: 'The walk sheet in third normal form', head: ['Table', 'Columns (PK, FK)', 'Made at'], rows: [
        ['Walk', 'walkNo (PK), walkDate, ownerNo (FK), walkerNo (FK)', 'start'], ['WalkDog', 'walkNo + dogNo (PK, both FK)', '1NF'], ['Dog', 'dogNo (PK), dogName', '2NF'],
        ['Owner', 'ownerNo (PK), ownerName', '3NF'], ['Walker', 'walkerNo (PK), walkerName', '3NF']] },
      { caption: 'Size estimate: Walk table', head: ['Item', 'Value (bytes)'], rows: [
        ['record size', '76 (walkNo 4, walkDate 8, startTime 4, minutes 2, walkerNo 4, ownerNo 4, notes 50)'], ['overhead (25%)', '19'], ['total record size', '95'],
        ['initial volume', '8,000 rows × 95 = 760,000'], ['after 24 months', '(8,000 + 24 × 1,200) = 36,800 rows × 95 = 3,496,000']] },
      { caption: 'Storage formats', head: ['Format', 'Good at', 'Weak at'], rows: [
        ['Sequential file', 'reports that read every record', 'finding one record'], ['Random-access file', 'finding and updating one record', 'reading everything in order'],
        ['Relational database', 'structured data, many users, SQL', 'very complex objects'], ['Object database', 'complex objects, close to the classes', 'fewer tools and skilled staff'],
        ['NoSQL store', 'huge or changing data, many servers', 'complex queries, strict consistency']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail class diagram (extract)'], rows: [['Owner (ownerNo, name, phones: several numbers) 1 — 1..* Dog (dogNo, name, size). Walk (walkNo, date, minutes) 0..* — 1..3 Dog. Walker (walkerNo, name) 1 — 0..* Walk. LeadWalker is a Walker with an extra trainingDay. Walk 1 — 0..1 Rating (stars, comment).']] },
    steps: [
      { actor: 'You', do: 'Apply the eight rules: list every table with its primary key and foreign keys.', predict: 'How many tables? Count before you start.' },
      { actor: 'You', do: 'Check every table against 1NF, 2NF and 3NF.' },
      { actor: 'You', do: 'Estimate the Dog table: dogNo 4, ownerNo 4, name 20, size 1 byte, 25% overhead, 2,000 dogs now, 100 more a month, after 12 months.' },
    ],
    expected: [
      { head: ['Table', 'Columns', 'Rule'], rows: [
        ['Owner', 'ownerNo (PK), name', '1, 2'], ['OwnerPhone', 'ownerNo (FK), phone; PK both', '5'], ['Dog', 'dogNo (PK), ownerNo (FK), name, size', '1, 2, 7'],
        ['Walker', 'walkerNo (PK), name', '1, 2'], ['LeadWalker', 'walkerNo (PK, FK), trainingDay', '8a'], ['Walk', 'walkNo (PK), walkerNo (FK), date, minutes', '1, 2, 7'],
        ['WalkDog', 'walkNo + dogNo (PK, both FK)', '6'], ['Rating', 'walkNo (PK, FK), stars, comment', '4']] },
      { head: ['Item', 'Dog table (bytes)'], rows: [['record size', '29'], ['overhead (25%)', '7.25'], ['total record size', '36.25'], ['after 12 months', '3,200 rows × 36.25 = 116,000']] },
    ],
    explain: 'Eight tables: five classes, plus OwnerPhone (rule 5), WalkDog (rule 6) and LeadWalker with Walker\'s key (rule 8a; flattening with rule 8b would leave seven). Rating uses the walk\'s key, so the one-to-one link is kept by one shared key. All tables are already in 3NF, which is common when they come from a good class diagram. The Dog table stays small: about 0.1 MB after a year.',
  },
  checks: [
    { predict: true, q: 'Walk 0..* — 1..3 Dog. What does this association become?', options: ['A dogNo column in Walk', 'A new link table WalkDog with both keys', 'Three columns dog1, dog2, dog3 in Walk'], answer: 1, why: 'It is many-to-many, so rule 6 applies: a link table whose key is walkNo plus dogNo. Columns dog1 to dog3 would break 1NF.' },
    { q: 'In WalkDog (key walkNo + dogNo), dogName depends only on dogNo. Which normal form is broken?', options: ['1NF', '2NF', '3NF'], answer: 1, why: 'A field that depends on only part of a composite key breaks 2NF. dogName moves to the Dog table.' },
    { q: 'Pawtrail switches from a relational database to a document store. Which classes change?', options: ['Walk and every class that uses it', 'Only the DAM classes', 'The screens'], answer: 1, why: 'All storage code lives in the DAM classes, and the problem-domain classes depend on nothing in the data layer.' },
  ],
  misconception: {
    myth: 'A normalized database is always the fastest one.',
    truth: 'Normalization protects the data and saves space, but spreads it over more tables, so reading needs joins. Normalize first, then add indexes, clustering or a little denormalization only where a real need shows up.',
  },
};
