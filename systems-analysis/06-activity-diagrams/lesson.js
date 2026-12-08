// Week 6 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-06', course: 'systems-analysis', notes: 'notes.md', title: 'Activity Diagrams and Use-Case Descriptions',
  ...visuals['sad-06'],
  objective: 'Model a business process as an **activity diagram** (actions, decisions, forks, joins, swimlanes and the two final nodes), find black holes and miracles, and turn the same process into a **use-case description** with a normal flow and alternate flows.',
  question: 'In Pawtrail\'s booking process, the deposit is taken only after the owner is notified and the walker\'s calendar is blocked. What on the diagram makes it wait for both?',
  explanation: `An **activity diagram** shows the steps of one process and the order they happen in. It can describe a whole business workflow, the inside of one use case, or even one method; in this course it is one diagram per use case. Read it by following a **token**: it starts on the **initial node** (a filled circle) and moves along **control flows** from one **action** (a rounded box named verb + noun) to the next. **Object flows** carry objects between actions, and **swimlanes** show who does each action.

Two pairs of nodes shape the flow. A **decision** (a diamond) sends the token down exactly one path, the one whose **guard** in square brackets is true; a **merge** brings the paths back together. A **fork** (a thick bar) sends a token down **every** outgoing path at once, so those actions run in parallel; a **join** waits until a token has arrived on **every** incoming path. The **activity final** node (a bullseye) stops everything, while a **flow final** node (a circle with a cross) stops only its own path.

A finished diagram is checked for three classic mistakes: a **black hole** (an action with a way in but no way out), a **miracle** (an action with a way out but no way in) and a decision whose arrows have no guards. The same steps then become a **use-case description**: an overview (name, ID, primary actor, stakeholders and their interests, a brief description, the trigger), the relationships, and the **flows of events**: the **normal flow** for the usual path, plus **alternate** and **exceptional** flows for the others.`,
  terms: [
    { term: 'Action / activity', def: 'A rounded box, named verb + noun. An activity can be broken down further; an action cannot.' },
    { term: 'Decision and merge', def: 'A diamond. A decision follows the one arrow whose [guard] is true; a merge joins alternative paths again.' },
    { term: 'Fork and join', def: 'A thick bar. A fork starts parallel paths; a join waits for all of them before going on.' },
    { term: 'Activity final vs flow final', def: 'The bullseye stops the whole activity; the circle with a cross stops one path only.' },
    { term: 'Black hole and miracle', def: 'Black hole: inputs but no outputs, so the process never ends. Miracle: outputs but no inputs, so it can never start.' },
    { term: 'Normal flow of events', def: 'The usual path, written as numbered steps in the form "who does what". Alternate flows branch from a numbered step.' },
  ],
  diagrams: [{
    title: 'Five steps to an activity diagram',
    steps: [
      { label: 'Set the context', sub: 'one use case, one process' },
      { label: 'Find the actions and objects', sub: 'verbs and nouns in the story' },
      { label: 'Order them', sub: 'sequence, decisions, parallel work' },
      { label: 'Add swimlanes', sub: 'who does what' },
      { label: 'Check it', sub: 'no black holes, no miracles, every guard', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Walk request', action: 'Press **Walker free: yes**.', expected: 'Receive Request, the decision follows [yes], the fork starts Notify Owner and Block Calendar, the join waits for the second token, then Take Deposit and the activity final node.' },
    { actor: 'You', screen: 'playground · Walk request', action: 'Press **Walker free: no**.', expected: 'The decision follows [no] to Add to Waitlist, which ends in a flow final node: only that path stops.' },
    { actor: 'You', screen: 'playground · Faulty draft', action: 'Press **Follow the token**.', expected: 'The token reaches Assign Walker and gets stuck: nothing leaves it. A black hole.' },
    { actor: 'You', screen: 'playground · Faulty draft', action: 'Press **Run the checks**.', expected: '3 problems: Assign Walker (black hole), Send Invoice (miracle) and the unguarded arrow from the decision to Add to Waitlist.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Decision vs fork', head: ['', 'Decision', 'Fork'], rows: [
        ['Symbol', 'diamond', 'thick bar'], ['Paths taken', 'exactly one, chosen by a guard', 'all, at the same time'],
        ['Brought back by', 'a merge (diamond)', 'a join (thick bar), which waits for all']] },
      { caption: 'Use-case description: Book Walk (overview)', head: ['Part', 'Content'], rows: [
        ['Name / ID / importance', 'Book Walk · UC-02 · high'], ['Primary actor', 'Owner'],
        ['Stakeholders and interests', 'Owner: a confirmed walk at the chosen time. Walker: no double bookings. Coordinator: a full but realistic calendar.'],
        ['Brief description', 'An owner books a walk for one or two dogs at a chosen time.'], ['Trigger', 'An owner asks for a walk (external).'],
        ['Relationships', 'association: Owner; include: Check Walker Availability; extend: Add a Second Dog']] },
      { caption: 'Book Walk: flows of events', head: ['Flow', 'Steps'], rows: [
        ['Normal', '1. The owner chooses a dog, a date and a time. 2. The system checks for a free walker. 3. The system confirms the walk and notifies the owner. 4. The system blocks the walker\'s calendar. 5. The system takes the deposit.'],
        ['Alternate 2a', 'No walker is free: the system adds the request to the waitlist and tells the owner.'],
        ['Alternate 1a', 'The owner adds a second dog (Add a Second Dog).']] },
      { caption: 'Writing the steps', head: ['Guideline', 'Weak', 'Better'], rows: [
        ['One action per step, who does what', '"The booking is checked and confirmed."', '"2. The system checks for a free walker. 3. The system confirms the walk."'],
        ['Say who acts', '"Choose a time."', '"The owner chooses a time."'], ['Stay at the user\'s level', '"INSERT a row into walks."', '"The system records the walk."']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail story: ending a walk'], rows: [['When a walk ends, the walker marks it finished. Then two things happen at the same time: the system charges the owner\'s card, and the walker writes a short report with a photo. If the dog was hurt, the walker also files an incident and the coordinator calls the owner; otherwise nothing more happens. When the charge and the report are both done, the walk is closed.']] },
    steps: [
      { actor: 'You', do: 'Draw the activity diagram with swimlanes for Walker, System and Coordinator.', predict: 'Which part needs a fork and a join, and which part needs a decision?' },
      { actor: 'You', do: 'Check your diagram for black holes, miracles and unguarded decision arrows.' },
      { actor: 'You', do: 'Write the normal flow of events for "Finish Walk", and one alternate flow.' },
    ],
    expected: [
      { head: ['Part of the story', 'Symbol'], rows: [['charge the card and write the report "at the same time"', 'fork, then a join before Close Walk'], ['"if the dog was hurt"', 'decision with [hurt] and [not hurt], then a merge'], ['"the walk is closed"', 'activity final node']] },
      { head: ['Flow', 'Steps'], rows: [['Normal', '1. The walker marks the walk finished. 2. The system charges the owner\'s card. 3. The walker writes a report with a photo. 4. The system closes the walk.'], ['Alternate 3a', 'The dog was hurt: the walker files an incident, and the coordinator calls the owner.']] },
    ],
    explain: 'Steps 2 and 3 run in parallel on the diagram (between the fork and the join), even though a description has to number them one after the other. Put the incident decision on the report path, before the join, so the walk cannot close until it is handled.',
  },
  checks: [
    { predict: true, q: 'One token waits at a join; the other is still on its way. What happens?', options: ['The first token continues alone', 'The join holds it until the other arrives', 'The activity ends'], answer: 1, why: 'A join waits for a token on every incoming path. Observed in the playground: "The join has 1 of 2 tokens."' },
    { q: 'An action has arrows going out but none coming in. What is it called?', options: ['A black hole', 'A miracle', 'A merge'], answer: 1, why: 'It produces output without ever being started: a miracle. The opposite (inputs, no outputs) is a black hole.' },
    { q: 'Which node stops one path but lets parallel paths carry on?', options: ['Activity final (bullseye)', 'Flow final (circle with a cross)', 'Join'], answer: 1, why: 'The flow final node ends its own path only; the activity final node stops everything.' },
  ],
  misconception: {
    myth: 'A fork and a decision are two ways of drawing the same thing.',
    truth: 'A decision chooses one path by its guard; a fork takes every path at once. In Pawtrail, "is a walker free?" is a decision, while notifying the owner and blocking the calendar happen in parallel after a fork.',
  },
};
