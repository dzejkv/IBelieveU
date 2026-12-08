// Week 4 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-04', course: 'systems-analysis', notes: 'notes.md', title: 'Functional and Nonfunctional Requirements',
  ...visuals['sad-04'],
  objective: 'Tell a **functional** requirement from a **nonfunctional** one, name the four nonfunctional types (operational, performance, security, cultural and political), split mixed statements, and rewrite vague wishes as **testable** requirements.',
  question: '"Only the coordinator can refund a walk." It has a verb in it. Why is it not a functional requirement?',
  explanation: `A **requirement** is something the system must do, or a property it must have. In analysis it is written in the words of the business (**business requirements**: what is needed); in design it becomes technical (**system requirements**: how it will be done). "Owners see their past walks" is a business requirement; "the walk list comes from a REST API" is a system requirement.

A **functional requirement** is a process the system performs or information it keeps: write it as who does what, with a doing verb, and number it. A **nonfunctional requirement** is a property, and there are four types. **Operational**: where and on what it runs, and what it must work with. **Performance**: speed, capacity and reliability, always with a number. **Security**: who may see or change what, and when. **Cultural and political**: laws, languages and local customs. Users talk about functions; the analyst has to ask about the other four on purpose, and write "none anticipated" when a type truly has nothing.

A good requirement is **clear** (one meaning), **testable** (a tester can say pass or fail), **single** (one requirement per line) and **about the need**, not the solution. Words like fast, easy and secure are wishes until they get a number or a rule. Requirements also measure software quality: functional quality is how much of the problem is solved; nonfunctional quality is how well (efficiency, reliability and usability for the user; maintainability, portability, reusability and testability for the developers).`,
  terms: [
    { term: 'Functional requirement', def: 'A process the system performs or information it keeps. "A walker sends a walk report with a photo."' },
    { term: 'Operational', def: 'The physical and technical environment: platforms, devices, other systems, backups.' },
    { term: 'Performance', def: 'Speed, capacity and reliability, each with a number: "confirmed in 3 seconds or less", "300 bookings in the busiest hour".' },
    { term: 'Security', def: 'Who has access, what kind and when. "Only X can do Y" is security, even though it contains a verb.' },
    { term: 'Cultural and political', def: 'Laws, languages, formats and customs: data protection law, Bosnian and English screens.' },
    { term: 'Business vs system requirement', def: 'Business: what is needed, in the user\'s words (analysis). System: how it will be built, in the developer\'s words (design).' },
  ],
  diagrams: [{
    title: 'The two-question test',
    steps: [
      { label: 'A process or information?', sub: 'yes → functional', kind: 'ok' },
      { label: 'Where it runs?', sub: '→ operational' },
      { label: 'How fast, how many, how reliable?', sub: '→ performance' },
      { label: 'Who may do it?', sub: '→ security' },
      { label: 'Which law, language or custom?', sub: '→ cultural and political' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to type and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Requirements', action: 'Type `1` and press **Sort statement**.', expected: 'The first question fits: it names a process. **Functional.**' },
    { actor: 'You', screen: 'playground · Requirements', action: 'Type `5` and sort it.', expected: 'Not a process, not information, not about platforms or speed. "Who may do what?" fits: **Security.**' },
    { actor: 'You', screen: 'playground · Requirements', action: 'Type `6` and sort it.', expected: 'None of the five questions fits, so it falls through to **Cultural and political** (a law).' },
    { actor: 'You', screen: 'playground · Requirements', action: 'Press **Sort all eight**.', expected: 'Totals: Functional 3, Operational 1, Performance 2, Security 1, Cultural and political 1. All four nonfunctional types appear.' },
    { actor: 'You', screen: 'playground · Wishes', action: 'Press **Check every wish**.', expected: '2 requirements (the 30-second map refresh, the two languages) and 3 wishes that each get a testable rewrite.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Weak statements and better ones', head: ['Weak', 'Problem', 'Better'], rows: [
        ['The app is fast.', 'no number', 'A booking is confirmed in 3 seconds or less.'],
        ['Owners book, change and cancel walks.', 'three requirements in one', '1.1 book · 1.2 change · 1.3 cancel'],
        ['Store walks in PostgreSQL.', 'a design decision, not a need', 'The system keeps every walk and lets the coordinator search them.'],
        ['There is a Cancel button.', 'describes the screen', 'An owner cancels a walk.']] },
      { caption: 'Software quality', head: ['Quality', 'Seen by', 'Pawtrail example'], rows: [
        ['Efficiency', 'user', 'the map refreshes every 30 seconds'], ['Reliability', 'user', 'available every day from 6:00 to 23:00'],
        ['Usability', 'user', 'a new owner books a first walk in under 4 minutes'], ['Maintainability', 'developer', 'a new walk type is added in one day'],
        ['Portability', 'developer', 'the server runs on any Linux host'], ['Reusability', 'developer', 'the payment module serves the shop too'], ['Testability', 'developer', 'every requirement has a repeatable test']] },
      { caption: 'Outside forces that add requirements', head: ['Force', 'Effect'], rows: [
        ['Laws (data protection, financial reporting)', 'security and reporting requirements nobody inside asked for'], ['Control frameworks (e.g. COBIT)', 'a client may demand that the system follows one'],
        ['Process maturity (e.g. CMM)', 'a client may demand a maturity level from the vendor'], ['Globalization', 'adapt to local languages, formats and laws: "glocalization"']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['From an interview with the coordinator'], rows: [['"Owners must be able to rate a walk from 1 to 5."'], ['"Ratings have to show up within a minute, even on Saturday mornings with 200 people online."'], ['"Only I should be able to hide a rating."'], ['"The rating screen should work on the old tablets the walkers carry."'], ['"It has to look modern."']] },
    steps: [
      { actor: 'You', do: 'Turn the interview into a numbered requirements list. Split any sentence that holds two requirements.', predict: 'How many requirements will you end up with: five, or more?' },
      { actor: 'You', do: 'Label each requirement functional, or name its nonfunctional type.' },
      { actor: 'You', do: 'Rewrite the wish "It has to look modern" so a tester could check it, or explain why it should stay out.' },
      { actor: 'You', do: 'Add one cultural and political requirement nobody mentioned.' },
    ],
    expected: [
      { head: ['#', 'Requirement', 'Kind'], rows: [['1', 'An owner rates a finished walk from 1 to 5.', 'Functional'], ['2', 'A new rating is shown within 1 minute.', 'Performance (speed)'], ['3', 'The system handles 200 users online at the same time.', 'Performance (capacity)'], ['4', 'Only the coordinator can hide a rating.', 'Security'], ['5', 'The rating screen runs on the walkers\' current tablets.', 'Operational'], ['6', 'Ratings show the walker\'s first name only, following data protection law.', 'Cultural and political']] },
    ],
    explain: 'Sentence 2 holds two performance requirements (speed and capacity), so five sentences become six requirements once you add the cultural one. "Looks modern" cannot be tested as it stands: either agree on a concrete rule with the client (for example, it follows Pawtrail\'s style guide) or leave it out.',
  },
  checks: [
    { predict: true, q: '"Only the coordinator can refund a walk." What is it?', options: ['Functional', 'Security (nonfunctional)', 'Performance (nonfunctional)'], answer: 1, why: 'The word "only" limits who may act; it does not describe the refund. Sorted in the playground: Security.' },
    { q: '"The system keeps each dog\'s vet phone number." What is it?', options: ['Functional: information the system keeps', 'Security', 'Operational'], answer: 0, why: 'Information the system must contain is functional, just like a process it performs.' },
    { q: 'Which is a system requirement rather than a business requirement?', options: ['Owners see their past walks.', 'The walk list is loaded from a REST API.', 'A walker accepts a walk.'], answer: 1, why: 'It says how the system works, in a developer\'s words. It belongs to design, not analysis.' },
  ],
  misconception: {
    myth: 'If a statement contains a verb, it is a functional requirement.',
    truth: '"Only the coordinator can refund" has a verb but restricts who may act: that is security. Ask first whether it describes a process or information; if it describes a property, pick one of the four nonfunctional types.',
  },
};
