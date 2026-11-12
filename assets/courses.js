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
      { week: 3, title: 'Stacks and Queues', path: 'dsa/03-stacks-queues/', id: 'dsa-03-stacks-queues', minutes: 15 },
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
  { id: 'html-css', title: 'HTML & CSS', blurb: 'How web pages are structured and styled.', weeks: [] },
  { id: 'javascript', title: 'JavaScript', blurb: 'Making web pages interactive.', weeks: [] },
  { id: 'systems-analysis', title: 'Systems Analysis & Design', blurb: 'Requirements, use cases, DFDs, ERDs and BPMN.', weeks: [] },
];

export const lessons = courses.flatMap(c => c.weeks.filter(w => w.path).map(w => ({ ...w, course: c })));
export const isAvailable = course => course.weeks.some(w => w.path);
