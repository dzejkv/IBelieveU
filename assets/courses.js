// The course catalogue: one place that the homepage, search and lesson sidebars read from.
// To add a lesson: give its week a `path` (the lesson folder, relative to the site root).
export const courses = [
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    code: 'FENMS 0121',
    blurb: 'Lists, stacks, sorting, trees and graphs, built in C++ and animated step by step.',
    weeks: [
      { week: 1, title: 'Introduction', path: 'dsa/01-introduction/', id: 'dsa-01-introduction', minutes: 10 },
      { week: 2, title: 'Linked Lists', path: 'dsa/02-linked-list/', id: 'dsa-02-linked-list', minutes: 12 },
      { week: 3, title: 'Stacks and Queues', path: 'dsa/03-stacks-queues/', id: 'dsa-03-stacks-queues', minutes: 15 },
      { week: 4, title: 'Analysis of Algorithms, Search & Bubble Sort', path: 'dsa/04-analysis-search/', id: 'dsa-04-analysis-search', minutes: 16 },
      { week: 5, title: 'Elementary Sorts', path: 'dsa/05-elementary-sorts/', id: 'dsa-05-elementary-sorts', minutes: 15 },
      { week: 6, title: 'Merge Sort', path: 'dsa/06-merge-sort/', id: 'dsa-06-merge-sort', minutes: 14 },
      { week: 7, title: 'Quick Sort', path: 'dsa/07-quick-sort/', id: 'dsa-07-quick-sort', minutes: 15 },
      { week: 8, title: 'Radix & Counting Sort', path: 'dsa/08-radix-counting/', id: 'dsa-08-radix-counting', minutes: 13 },
      { week: 9, title: 'Trees & Binary Heap', path: 'dsa/09-trees-heap/', id: 'dsa-09-trees-heap', minutes: 15 },
      { week: 10, title: 'Binary Search Trees (Part I)', path: 'dsa/10-bst/', id: 'dsa-10-bst', minutes: 16 },
      { week: 11, title: 'Binary Search Trees (Part II) & Balanced Trees' },
      { week: 12, title: 'Red-Black Trees' },
      { week: 13, title: 'Graphs (Part I)' },
      { week: 14, title: 'Graphs (Part II)' },
    ],
  },
  {
    id: 'nummo',
    title: 'How Nummo Works',
    code: 'Applied fintech',
    unit: 'Lesson',      // this course runs lesson by lesson, not by teaching week
    home: 'nummo/',     // the course home (lab setup, modules, progress); the homepage card links there
    inlineVisuals: true,
    jenny: 'Captions follow every request from the browser to MySQL, message by message, and through the checks that decide its answer.',
    blurb: 'Follow money through a real payments app, from the first click to the rows it stores in MySQL.',
    weeks: [
      ['01-opening-nummo', 'What happens when you open Nummo?', 6],
      ['02-account-balance', 'How does an account get a balance?', 6],
      ['03-who-are-you', 'How does Nummo know who you are?', 7],
      ['04-finding-someone', 'How do you find someone to pay?', 5],
      ['05-sending-money', 'What happens when Amina sends Tarik €12.50?', 7],
      ['06-failed-and-pending', 'Why can a payment fail, and what does pending mean?', 7],
      ['07-requesting-money', 'What is the difference between requesting money and receiving it?', 7],
      ['08-paying-a-merchant', 'What changes when you pay a merchant?', 5],
      ['09-transaction-history', 'How do you read a transaction history?', 6],
      ['10-dashboard-numbers', 'Where do the dashboard numbers come from?', 7],
      ['11-display-currency', 'What changes when you switch display currency?', 6],
      ['12-administrator', 'What can an administrator do?', 7],
      ['13-investigating-failures', 'How would a developer investigate a failed payment?', 7],
      ['14-where-nummo-ends', 'Where does Nummo end and real payment processing begin?', 10],
    ].map(([slug, title, minutes], i) => ({ week: i + 1, title, path: `nummo/${slug}/`, id: `nummo-${slug.slice(0, 2)}`, minutes })),
  },
  {
    id: 'backend-basics',
    title: 'Backend Basics',
    lab: 'PHP + MySQL in Docker',
    inlineVisuals: true,
    jenny: 'Captions follow every request through the layers, message by message, and through the checks that decide its answer.',
    blurb: 'How a web backend works, layer by layer: PHP, a data access layer, services, a REST API with OpenAPI docs, login and permissions, tests and an Ajax front end, run for real in Docker.',
    weeks: [
      ['01-how-the-web-works', 'How the Web Works', 10],
      ['02-php-three-tier', 'PHP and the Three-Tier Backend', 13],
      ['03-dao-pdo', 'The Data Access Layer with PDO', 13],
      ['04-services', 'Business Logic and Services', 12],
      ['05-routes', 'Routes, JSON and Status Codes', 12],
      ['06-openapi', 'OpenAPI and External APIs', 13],
      ['07-authentication', 'Middleware and Authentication', 14],
      ['08-authorization', 'Authorization and Logging', 13],
      ['09-api-testing', 'API Testing', 12],
      ['10-ajax', 'Ajax: Frontend Meets Backend', 13],
      [null, 'Frontend MVC'],
      [null, 'Validation and Security'], [null, 'Configuration, Migrations and Deployment'], [null, 'Advanced Web Protocols'],
    ].map(([slug, title, minutes], i) => slug
      ? { week: i + 1, title, path: `backend-basics/${slug}/`, id: `backend-basics-${slug.slice(0, 2)}`, minutes }
      : { week: i + 1, title }),
  },
  {
    id: 'intro-db',
    title: 'Intro to dB',
    lab: 'MySQL in Docker',
    inlineVisuals: true,   // walkthrough, playground and predict sit on the lesson page (assets/written-lesson.js)
    blurb: 'What a database is, how to design one, and the SQL to build, protect and query it, tried on a real MySQL.',
    weeks: [
      ['01-data-and-databases', 'Understanding Data and Databases', 9],
      ['02-data-modeling', 'Introduction to Data Modeling', 12],
      ['03-data-types', 'Data Types', 11],
      ['04-database-design', 'Database Design', 11],
      ['05-ddl', 'Data Definition Language', 11],
      ['06-dcl-constraints-indexes', 'Data Control Language, Constraints and Indexes', 12],
      ['07-crud', 'Introduction to SQL (CRUD)', 11],
      ['08-joins', 'JOINs', 12],
      ['09-queries-functions', 'Merging Queries and Functions', 13],
      ['10-aggregates', 'Aggregate Functions', 12],
      ['11-subqueries', 'Subqueries', 13],
      ['12-window-functions', 'Window Functions', 13],
      ['13-transactions', 'Transactions', 13],
      ['14-exam-preparation', 'Exam Preparation', 15],
    ].map(([slug, title, minutes], i) => slug
      ? { week: i + 1, title, path: `intro-db/${slug}/`, id: `intro-db-${slug.slice(0, 2)}`, minutes }
      : { week: i + 1, title }),
  },
  {
    id: 'web-basics',
    title: 'Web Basics',
    lab: 'Apache in Docker + your browser',
    blurb: 'How a page reaches your browser and how it is built: servers and git, HTML, forms, HTML5, CSS, Bootstrap and Tailwind, then JavaScript up to fetch and promises, animated step by step.',
    weeks: [
      ['01-web-and-tools', 'The Web and Your Tools', 12],
      ['02-html-basics', 'HTML Basics', 13],
      ['03-forms', 'HTML Forms', 13],
      ['04-html5', 'HTML5 Advanced Features', 13],
      ['05-css-sass', 'CSS and Sass', 14],
      ['06-bootstrap', 'CSS Libraries I: Bootstrap', 12],
      ['07-tailwind', 'CSS Libraries II: Tailwind CSS', 13],
      ['08-javascript', 'JavaScript Fundamentals', 15],
      ['09-js-data-types', 'Advanced JavaScript Data Types', 15],
      ['10-async', 'Asynchronous JavaScript', 15],
      [null, 'Client-Side Routing'], [null, 'Single-Page Web Apps'], [null, 'TypeScript'], [null, 'Modern JavaScript Frameworks'],
    ].map(([slug, title, minutes], i) => slug
      ? { week: i + 1, title, path: `web-basics/${slug}/`, id: `web-basics-${slug.slice(0, 2)}`, minutes }
      : { week: i + 1, title }),
  },
  {
    id: 'systems-analysis',
    title: 'Systems Analysis & Design',
    lab: 'Paper and diagrams.net',
    inlineVisuals: true,
    jenny: 'Captions follow every step while the diagrams and tables animate and the rule being applied lights up.',
    blurb: 'How analysts turn a business need into requirements and UML models: feasibility, use cases, activity, class, sequence and state diagrams, then the database design, animated step by step.',
    weeks: [
      ['01-what-analysts-do', 'Introduction to Systems Analysis and Design', 11],
      ['02-methodologies-up-uml', 'Development Methodologies, the Unified Process, and UML', 13],
      ['03-need-to-requirements', 'From Business Need to Requirements', 14],
      ['04-functional-nonfunctional', 'Functional and Nonfunctional Requirements', 11],
      ['05-use-case-diagrams', 'Use Cases and Use-Case Diagrams', 12],
      ['06-activity-diagrams', 'Activity Diagrams and Use-Case Descriptions', 13],
      ['07-class-object-diagrams', 'Class and Object Diagrams', 13],
      ['08-sequence-communication', 'Sequence and Communication Diagrams', 13],
      ['09-state-package-composite', 'State Machine, Package and Composite Structure Diagrams', 15],
      ['10-data-management', 'Data Management Layer Design', 14],
      [null, 'Human-Computer Interaction Layer Design'], [null, 'Physical Architecture Layer Design'], [null, 'System Implementation and Maintenance'],
      [null, 'Ethics and AI in Systems Analysis and Design'],
    ].map(([slug, title, minutes], i) => slug
      ? { week: i + 1, title, path: `systems-analysis/${slug}/`, id: `sad-${slug.slice(0, 2)}`, minutes }
      : { week: i + 1, title }),
  },
];

export const lessons = courses.flatMap(c => c.weeks.filter(w => w.path).map(w => ({ ...w, course: c })));
export const isAvailable = course => course.weeks.some(w => w.path);
