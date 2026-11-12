// The course catalogue: one place that the homepage, search and lesson sidebars read from.
// To add a lesson: give its week a `path` (the lesson folder, relative to the site root).
export const courses = [
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    code: 'FENMS 0121',
    blurb: 'Lists, stacks, sorting, trees and graphs, built in C++ and animated step by step.',
    weeks: [
      { week: 1, title: 'Introduction' },
      { week: 2, title: 'Linked Lists', path: 'dsa/02-linked-list/', id: 'dsa-02-linked-list', minutes: 12 },
      { week: 3, title: 'Stacks and Queues' },
      { week: 4, title: 'Analysis of Algorithms, Search & Bubble Sort' },
      { week: 5, title: 'Elementary Sorts' },
      { week: 6, title: 'Merge Sort' },
      { week: 7, title: 'Quick Sort' },
      { week: 8, title: 'Radix & Counting Sort' },
      { week: 9, title: 'Trees & Binary Heap' },
      { week: 10, title: 'Binary Search Trees (Part I)' },
      { week: 11, title: 'Binary Search Trees (Part II) & Balanced Trees' },
      { week: 12, title: 'Red-Black Trees' },
      { week: 13, title: 'Graphs (Part I)' },
      { week: 14, title: 'Graphs (Part II)' },
    ],
  },
  {
    id: 'normal',
    title: 'How Normal Works',
    code: 'Applied fintech',
    unit: 'Lesson',      // this course runs lesson by lesson, not by teaching week
    home: 'normal/',     // the course home (lab setup, modules, progress); the homepage card links there
    blurb: 'Follow money through a real payments app, from the first click to the rows it stores in MySQL.',
    weeks: [
      ['01-opening-normal', 'What happens when you open Normal?', 6],
      ['02-account-balance', 'How does an account get a balance?', 6],
      ['03-who-are-you', 'How does Normal know who you are?', 7],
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
      ['14-where-normal-ends', 'Where does Normal end and real payment processing begin?', 10],
    ].map(([slug, title, minutes], i) => ({ week: i + 1, title, path: `normal/${slug}/`, id: `normal-${slug.slice(0, 2)}`, minutes })),
  },
  { id: 'html-css', title: 'HTML & CSS', blurb: 'How web pages are structured and styled.', weeks: [] },
  { id: 'javascript', title: 'JavaScript', blurb: 'Making web pages interactive.', weeks: [] },
  { id: 'systems-analysis', title: 'Systems Analysis & Design', blurb: 'Requirements, use cases, DFDs, ERDs and BPMN.', weeks: [] },
];

export const lessons = courses.flatMap(c => c.weeks.filter(w => w.path).map(w => ({ ...w, course: c })));
export const isAvailable = course => course.weeks.some(w => w.path);
