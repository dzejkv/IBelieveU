// Week 9 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-09', course: 'systems-analysis', notes: 'notes.md', title: 'State Machine, Package and Composite Structure Diagrams',
  ...visuals['sad-09'],
  objective: 'Draw a **behavioral state machine** for a complex object and check it, **balance** it against the other models, group classes into **packages** on **layers** with the right dependencies, and read a simple **composite structure diagram**.',
  question: 'A walker presses Finish on a walk that was never started. Should the walk become Completed?',
  explanation: `A **behavioral state machine** follows one object through its whole life, across every use case that touches it. A **state** is what the object is like at a moment, set by its attribute values and links (Requested, Scheduled, Paid). An **event** is what changes it: a message arrives, a condition becomes true, or time passes ("one year passes"). A **transition** is the arrow from one state to the next, labeled with its event and, if needed, a **guard condition** in brackets that must be true. A filled circle is the **initial state** (the object is created), a bull's-eye the **final state** (it is deleted). Draw one only for complex objects: the CRUDE matrix points to them, because many C, U and D entries mean the object changes a lot.

Build it in five steps: set the context (one class), list the states from the object's point of view, lay them out from left to right, add the transitions with events and guards, and validate. Validation catches **black holes** (a state that is never left but is not final), **miracles** (a state nothing leads to that is not initial), and **overlapping guards** ([late ≤ 15 min] and [late ≥ 15 min] both hold at exactly 15). A related trap: subclasses that are really states. A puppy grows into an adult dog, so Puppy is a state, not a kind of dog. Before moving on, **balance** the models: every transition needs a message on a sequence diagram, a C, U or D in the CRUDE matrix and an operation in the class, and every state should show up as attribute values. A **walkthrough**, a peer review, finds the mismatches; it does not fix them.

Design starts by adding the system environment to the problem domain, organized in **layers**: foundation (dates, money), problem domain (what analysis modeled), data management, human–computer interaction and physical architecture. A **package** groups related classes, like a folder; a dashed arrow from one package to another is a **dependency**: a change in the second may force a change in the first. The interface and data layers depend on the problem domain, never the other way, so changing the screens or the database never touches the business classes. Classes that send many messages to each other (the CRUDE matrix again) belong in one package. A **composite structure diagram** looks inside one structured class: its **parts** (name : Type [multiplicity]), the **connectors** between them and the **ports** where the outside connects.`,
  terms: [
    { term: 'State', def: 'What an object is like at one moment, set by its attribute values and links: Requested, Scheduled, Paid.' },
    { term: 'Event and transition', def: 'An event (a message, a condition, time passing) moves the object along a transition arrow to its next state.' },
    { term: 'Guard condition', def: 'A test in brackets on a transition, like [card ok]. Guards on the same event must never overlap.' },
    { term: 'Black hole and miracle', def: 'A non-final state with no way out; a non-initial state with no way in. Both are mistakes.' },
    { term: 'Balancing', def: 'Checking the models against each other: every transition has a message, a CRUDE entry and an operation.' },
    { term: 'Layer', def: 'Foundation, problem domain, data management, human–computer interaction, physical architecture.' },
    { term: 'Package and dependency', def: 'A folder of related classes. Dashed arrow A → B: a change in B may force a change in A.' },
    { term: 'Composite structure diagram', def: 'Inside one class: parts (name : Type [multiplicity]), connectors and ports.' },
  ],
  diagrams: [{
    title: 'Five steps to a behavioral state machine',
    steps: [
      { label: 'Set the context', sub: 'one complex class' },
      { label: 'Identify the states', sub: 'the object\'s story, start to finish' },
      { label: 'Lay out', sub: 'initial top left, final bottom right' },
      { label: 'Add transitions', sub: 'events and [guards]' },
      { label: 'Validate', sub: 'no black holes, miracles or overlaps', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Walk states', action: 'Press **Paid by card**.', expected: 'Requested → Scheduled → In Progress → Completed → Paid, then "1 year passes" ends its life at the final state.' },
    { actor: 'You', screen: 'playground · Walk states', action: 'Press **Card declined**.', expected: 'From Completed the other guard holds: **Payment Due**, then pay takes it to Paid.' },
    { actor: 'You', screen: 'playground · Walk states', action: 'Press **Finish too early**.', expected: 'finish while Scheduled changes nothing (**1 event changed nothing**); after start, finish works and the walk is Completed.' },
    { actor: 'You', screen: 'playground · Faulty draft', action: 'Press **Run the checks**.', expected: 'Reassigning is a black hole, Refunded a miracle, and both "walker late" guards include 15: **4 problems**.' },
    { actor: 'You', screen: 'playground · Packages', action: 'Press **Change Walk DAM**, then **Change Date & Money**.', expected: 'Nothing depends on Walk DAM, so the change stays inside. Date & Money reaches Walks, then Booking Screens and Walk DAM: **3 other packages**.' },
    { actor: 'You', screen: 'playground · Faulty packages', action: 'Press **Change Walk DAM**.', expected: 'Walks now depends on it, so the change spreads to Walks and on to Booking Screens: **2 other packages**.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'State machine symbols', head: ['Element', 'Drawn as', 'Pawtrail'], rows: [
        ['State', 'rounded rectangle', 'Scheduled'], ['Initial state', 'filled circle', 'the walk is booked'], ['Final state', 'bull\'s-eye', 'deleted after a year'],
        ['Transition', 'solid arrow with its event', 'start'], ['Guard condition', '[test] after the event', 'charge [card ok]'], ['Frame', 'box with the class name', 'Walk']] },
      { caption: 'Balancing the walk\'s state machine', head: ['Transition', 'Message (sequence diagram)', 'CRUDE entry', 'Operation on Walk'], rows: [
        ['booked → Requested', 'create(date, dogs, rami)', 'Scheduler:Walk C', 'constructor'], ['Scheduled → In Progress', 'start()', 'Walker:Walk U', 'start()'],
        ['In Progress → Completed', 'finish(minutes)', 'Walker:Walk U', 'finish()'], ['→ Cancelled', 'cancel()', 'Owner:Walk D', 'cancel()']] },
      { caption: 'Pawtrail\'s layers', head: ['Layer', 'Holds', 'Pawtrail package'], rows: [
        ['Foundation', 'basic types and utilities', 'Date & Money'], ['Problem domain', 'what analysis modeled', 'People, Walks, Dogs'], ['Data management', 'storing and finding objects', 'Walk DAM'],
        ['Human–computer interaction', 'screens and controls', 'Booking Screens'], ['Physical architecture', 'computers, network, cloud', 'the server the app runs on']] },
      { caption: 'Which way does the dependency arrow point?', head: ['Pair', 'Arrow from', 'Arrow to'], rows: [
        ['subclass and superclass', 'LeadWalker', 'Walker'], ['whole and part', 'Route', 'Waypoint'], ['client and server', 'Booking Screens', 'Walks'], ['DAM class and its class', 'Walk DAM', 'Walks']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail story: a walker\'s account'], rows: [['A person applies to walk dogs. The coordinator checks their documents: if they are fine, the account becomes active; if not, it is rejected and deleted after 30 days. An active walker who gets three complaints in a month is suspended. A suspended walker who completes a training session becomes active again. A walker can leave at any time while active or suspended; their account is deleted after 30 days.']] },
    steps: [
      { actor: 'You', do: 'Write the account\'s story as numbered steps and mark every step where the account waits or is something: those are the states.' },
      { actor: 'You', do: 'Draw the state machine with events and guards, then run the three checks.', predict: 'Is "Suspended" a state of a walker\'s account, or a subclass of Walker?' },
      { actor: 'You', do: 'Balance it: for each transition, name the message, the CRUDE entry and the operation the WalkerAccount class needs.' },
    ],
    expected: [
      { head: ['From', 'Event [guard]', 'To'], rows: [
        ['(initial)', 'apply', 'Applied'], ['Applied', 'check documents [fine]', 'Active'], ['Applied', 'check documents [not fine]', 'Rejected'],
        ['Active', 'complaint [third this month]', 'Suspended'], ['Suspended', 'complete training', 'Active'], ['Active or Suspended', 'leave', 'Left'],
        ['Rejected or Left', '30 days pass', '(final)']] },
    ],
    explain: 'Suspended is a state: the same account moves into it and out again over time, so it is not a kind of walker. Every state has a way in and a way out, and the two guards on "check documents" cannot both hold. Each transition needs an operation (apply, approve, reject, suspend, reactivate, leave) and a U in the Coordinator:WalkerAccount or Walker:WalkerAccount cell; "apply" is the C that last week\'s matrix was missing.',
  },
  checks: [
    { predict: true, q: 'A walk is Scheduled. The walker presses Finish before Start. What should happen?', options: ['The walk becomes Completed', 'Nothing: no "finish" transition leaves Scheduled', 'The walk is deleted'], answer: 1, why: 'An event changes an object only along a transition that leaves its current state. If the business wants it, the diagram is missing a transition.' },
    { q: 'Guards [late ≤ 15 min] and [late ≥ 15 min] leave the same state on the same event. What is wrong?', options: ['Nothing', 'They overlap at exactly 15 minutes', 'Guards cannot use numbers'], answer: 1, why: 'At 15 minutes both are true, so the diagram does not say which transition to follow. Make one of them strict, like [late > 15 min].' },
    { q: 'Should the Walks package depend on the Walk DAM package?', options: ['Yes, it stores walks', 'No: the DAM class depends on Walks, never the other way', 'Only for big systems'], answer: 1, why: 'The problem domain depends on nothing in the data management layer, so a change of database never ripples into the business classes.' },
  ],
  misconception: {
    myth: 'Every class needs a state machine.',
    truth: 'Only complex objects whose behavior depends on their state need one: the CRUDE matrix shows them by their many C, U and D entries. A Dog\'s size never makes it act differently, so it needs none.',
  },
};
