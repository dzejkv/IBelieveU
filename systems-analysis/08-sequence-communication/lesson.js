// Week 8 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-08', course: 'systems-analysis', notes: 'notes.md', title: 'Sequence and Communication Diagrams',
  ...visuals['sad-08'],
  objective: 'Draw an **instance sequence diagram** for one scenario of a use case, redraw it as a **communication diagram**, and collect every message into a **CRUDE matrix** that finds missing use cases and complex objects.',
  question: 'Booking a walk can end with a walker or on the waitlist. Is that one sequence diagram or two?',
  explanation: `The functional model says what the system does and the structural model what it knows. The **behavioral model** shows how the objects work together over time to deliver each use case. There are two kinds: **interaction diagrams** (sequence and communication diagrams) follow one use case across many objects, and **behavioral state machines** (next week) follow one object across many use cases. Interaction diagrams work with **objects**, specific instances like Mia or walk w1, not with classes. A **message** asks an object to run one of its operations, like a function call.

A **sequence diagram** puts the actors and objects across the top, in the order they take part, with the one who starts the scenario on the left. A dashed **lifeline** runs down from each one, and time runs from top to bottom. A **call** is a solid arrow labeled with the operation and its arguments; a **return** is a dashed arrow with the answer, drawn only when it is not obvious. An object created during the scenario gets its box lower down, where the create message reaches it, and an **X** on a lifeline shows where a temporary object is destroyed. **Frames** group messages: \`loop [condition]\` repeats them, \`ref\` calls another use case's diagram. A thin box on a lifeline, the **execution occurrence**, shows when the object is busy.

A **generic** sequence diagram tries to show every scenario at once and quickly becomes unreadable. Analysts draw **instance** sequence diagrams instead: one per scenario, where a scenario is one path through the use case's activity diagram. A **communication diagram** shows the same messages around the links between objects, with no time line, so the messages are numbered (1, 2, 2.1) and an asterisk marks repetition. Finally, a **CRUDE matrix** collects every message of every diagram: the row sends, the column receives, and the cell gets C, R, U, D or E (create, read, update, delete, execute). A class with no C means a missing use case; a class with many C, U and D entries is complex enough for a state machine.`,
  terms: [
    { term: 'Behavioral model', def: 'How objects work together over time: interaction diagrams for one use case, state machines for one object.' },
    { term: 'Lifeline', def: 'The dashed line under an actor or object on a sequence diagram: its life during the scenario. Time runs down it.' },
    { term: 'Message', def: 'A request to run an operation. Call: solid arrow with name(arguments). Return: dashed arrow with the answer.' },
    { term: 'Instance sequence diagram', def: 'One diagram for one scenario (one path through the activity diagram). The kind analysts usually draw.' },
    { term: 'Frame', def: 'A box around messages: loop [condition] repeats them, ref points to another diagram, sd names the whole diagram.' },
    { term: 'Communication diagram', def: 'The same messages drawn on the links between objects, numbered because there is no time line.' },
    { term: 'CRUDE matrix', def: 'Sender (row) by receiver (column). Each message adds C, R, U, D or E to its cell.' },
  ],
  diagrams: [{
    title: 'Six steps to a sequence diagram, in five boxes',
    steps: [
      { label: 'Set the context', sub: 'one scenario of one use case' },
      { label: 'Find actors and objects', sub: 'swimlanes, CRC role-play' },
      { label: 'Draw lifelines', sub: 'initiator on the left' },
      { label: 'Add messages', sub: 'top to bottom, then execution occurrences' },
      { label: 'Validate', sub: 'every step of the scenario is there', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to type or press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Walker free', action: 'Keep `2` dogs and press **Play the messages**.', expected: 'getSize() runs twice inside the loop frame: **9 messages** in all, ending with create and the confirmation.' },
    { actor: 'You', screen: 'playground · Walker free', action: 'Type `3` and play again.', expected: 'One more getSize() and its answer: **11 messages**. With `1` dog it is 7.' },
    { actor: 'You', screen: 'playground · Nobody free', action: 'Play with `2` dogs.', expected: 'Same start, then nobody, addRequest and place 3: **10 messages**, and no Walk is created.' },
    { actor: 'You', screen: 'playground · Communication', action: 'Play with `2` dogs.', expected: 'Only calls, numbered 1, *2, 3, 4: **5 messages**, because returns are usually left off a communication diagram.' },
    { actor: 'You', screen: 'playground · CRUDE matrix', action: 'Press **Fill the matrix**.', expected: 'Owner:Walk gets **U, D**. Nothing creates Walker, and Walk has the most C, U and D entries (**4**).' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Sequence diagram symbols', head: ['Element', 'Drawn as', 'Pawtrail'], rows: [
        ['Actor', 'stick figure at the top', 'anOwner'], ['Object', 'box "name: Class" at the top', 'aWalk: Walk, :Scheduler'], ['Lifeline', 'dashed line down', 'under every box'],
        ['Call', 'solid arrow, name(arguments)', 'bookWalk(date, dogs)'], ['Return', 'dashed arrow, the answer', 'rami'], ['Create', 'arrow to the box itself, drawn lower', 'create(date, dogs, rami)'],
        ['Destruction', 'X at the end of the lifeline', 'a temporary price quote'], ['Frame', 'box with loop / ref / sd in its corner', 'loop [for each dog]']] },
      { caption: 'Sequence or communication diagram?', head: ['', 'Sequence', 'Communication'], rows: [
        ['Emphasis', 'the time order', 'the links between objects'], ['Order shown by', 'position, top to bottom', 'numbers 1, 2, 2.1'],
        ['Repetition', 'loop frame', 'asterisk *'], ['Best for', 'checking a scenario step by step', 'seeing who works with whom']] },
      { caption: 'CRUDE matrix for booking and walking (row sends to column)', head: ['Sender', 'Scheduler', 'Walker', 'Dog', 'Walk', 'Waitlist'], rows: [
        ['Owner', 'E', '', 'C', 'U, D', ''], ['Coordinator', '', '', '', '', 'C'], ['Walker', '', '', '', 'U', ''], ['Scheduler', '', 'R', 'R', 'C', 'U']] },
      { caption: 'What the CRUDE matrix tells you', head: ['Check', 'Pawtrail'], rows: [
        ['Every class has a C in its column?', 'Walker has none: Register Walker is missing'], ['Temporary objects have a D?', 'a price quote would need one'],
        ['Which classes talk most?', 'Scheduler with Dog, Walker, Walk, Waitlist: one collaboration'], ['Which object is complex?', 'Walk: C, U, D from three senders']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail scenario: Rate a Walk'], rows: [['After a finished walk, Mia opens the app and chooses the walk. The app asks the walk for its walker and shows Rami\'s name. Mia gives 5 stars and writes a comment. The app creates a rating for the walk and asks Rami\'s profile to update his average score. Mia sees "Thanks for rating".']] },
    steps: [
      { actor: 'You', do: 'List the actor and the objects in the order they take part, initiator on the left.' },
      { actor: 'You', do: 'Draw the instance sequence diagram: lifelines, numbered calls, and only the returns that are not obvious.', predict: 'Where does the Rating box go: at the top with the others, or lower down?' },
      { actor: 'You', do: 'Redraw it as a communication diagram, then add its messages to a CRUDE matrix.' },
    ],
    expected: [
      { head: ['#', 'From', 'To', 'Message', 'CRUDE'], rows: [
        ['1', 'anOwner', ':RatingScreen', 'rate(walk)', 'E'], ['2', ':RatingScreen', 'aWalk: Walk', 'getWalker()', 'R'],
        ['3', ':RatingScreen', 'aRating: Rating', 'create(stars, comment)', 'C'], ['4', ':RatingScreen', 'rami: Walker', 'updateAverage(stars)', 'U']] },
    ],
    explain: 'aRating is created by message 3, so its box sits lower, level with that message. The return "Rami" from getWalker() is worth drawing because the screen shows it; the return of updateAverage() is obvious and can be left out. The communication diagram has the same four calls numbered 1 to 4 around :RatingScreen. In the CRUDE matrix, Walker now gets a U but still no C: Register Walker is still missing.',
  },
  checks: [
    { predict: true, q: 'Booking a walk can end with a walker or on the waitlist. How many instance sequence diagrams?', options: ['One, with a [condition] on each message', 'Two: one per scenario', 'None: that is an activity diagram\'s job'], answer: 1, why: 'Each path through the activity diagram is a scenario, and each scenario gets its own instance diagram. Conditions belong on a generic diagram.' },
    { q: 'On a communication diagram, how do you know which message comes first?', options: ['It is higher up', 'By its sequence number', 'By the arrow\'s thickness'], answer: 1, why: 'There is no time line, so the order is given by the numbers 1, 2, 2.1, and so on.' },
    { q: 'In the CRUDE matrix, no column for Walker contains a C. What does that suggest?', options: ['Walker is abstract', 'A use case that creates walkers is missing', 'Walker should be deleted'], answer: 1, why: 'Every class must be created somewhere. If no message creates a Walker, a use case such as Register Walker has been forgotten.' },
  ],
  misconception: {
    myth: 'One big sequence diagram with conditions on the messages is better than many small ones.',
    truth: 'A generic diagram with every scenario soon becomes impossible to read or check. Draw one instance diagram per scenario: each stays simple, and together they cover the use case.',
  },
};
