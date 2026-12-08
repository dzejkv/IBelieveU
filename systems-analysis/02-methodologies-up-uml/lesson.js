// Week 2 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-02', course: 'systems-analysis', notes: 'notes.md', title: 'Development Methodologies, the Unified Process, and UML',
  ...visuals['sad-02'],
  objective: 'Explain what a methodology adds to the SDLC, compare waterfall with iterative work and with agile, DevOps and custom methods, place work in the phases of the **Unified Process**, and use the basic words of objects: **class, object, message, polymorphism, inheritance**.',
  question: 'Two teams build the same Pawtrail app, and both forget that owners book two dogs at once. Why does one team find out in month 1 and the other in month 6?',
  explanation: `The SDLC says **what** has to happen on every project. A **methodology** decides **how**: in which order the phases run, how often users see something, which documents are required, and what the analyst models first. A **waterfall** finishes each phase before the next, so a wrong requirement only shows up when users finally test. An **iterative and incremental** method goes through all four phases again and again on a small piece, so mistakes show up while they are cheap. No phase is skipped; each cycle still plans, analyses, designs and builds.

Methodologies also differ in focus. A **process-centered** one models the steps first, a **data-centered** one the stored data first, and an **object-oriented** one bundles both into objects. Object-oriented analysis and design rests on three principles: it is **use-case driven**, **architecture-centric** (a functional, a structural and a behavioral view of the same system) and **iterative and incremental**. **Agile** methods put people, working software and change first, and are criticised for needing a team in one place and for thin documentation. **DevOps** adds the operations staff to the team and deploys every tested piece at once. A **custom** method is assembled from plug-compatible components.

The **Unified Process (UP)** is an object-oriented methodology in two dimensions: four **phases** over time (inception, elaboration, construction, transition) and **workflows** (business modeling, requirements, analysis, design, implementation, test, deployment, plus project management, configuration and change management, and environment). **UML** is the notation it uses: fifteen diagrams in UML 2.5, split into **structure** and **behavior** diagrams.`,
  terms: [
    { term: 'Methodology', def: 'A formalized way of carrying out the SDLC: which steps, which deliverables, in what order and how often.' },
    { term: 'Iterative and incremental', def: 'Each cycle (iteration) runs every phase on a small piece and adds an increment: a more complete version of the system.' },
    { term: 'Three views', def: 'Functional (what users do), structural (classes and relationships), behavioral (messages and state changes).' },
    { term: 'Unified Process', def: 'Inception (vision document), elaboration (UML models and an executable baseline), construction (a beta release), transition (the system in production).' },
    { term: 'Class / object / message', def: 'A class is a template; an object is one instance; a message asks an object to run one of its methods.' },
    { term: 'Polymorphism and dynamic binding', def: 'The same message means different things to different classes; the method is chosen while the program runs.' },
    { term: 'Inheritance', def: 'A subclass is a-kind-of its superclass and receives its attributes and methods. An abstract class has no instances of its own.' },
  ],
  diagrams: [{
    title: 'The four phases of the Unified Process',
    steps: [
      { label: 'Inception', sub: 'should we build it? → vision document' },
      { label: 'Elaboration', sub: 'what exactly? → UML models, executable baseline' },
      { label: 'Construction', sub: 'build the rest → beta release' },
      { label: 'Transition', sub: 'ready for users? → working system, manuals', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Two plans', action: 'Press **Waterfall plan**.', expected: 'Months 1 to 5 are greyed out: nothing to try. The missed requirement is found in **month 6**, at testing.' },
    { actor: 'You', screen: 'playground · Two plans', action: 'Press **Iterative plan**.', expected: 'Found in **month 1**: owners try the first working booking screen and ask for two dogs.' },
    { actor: 'You', screen: 'playground · price() objects', action: 'Press **Send price() to all**.', expected: 'Three walks answer with three different prices (€14.00, €9.00, €11.00). The gift voucher has no price(): a run-time error.' },
    { actor: 'You', screen: 'playground · Class hierarchy', action: 'Look up class `4` (LeadWalker), attribute `2` (phone).', expected: 'LeadWalker → Walker → Person: found in **Person**, inherited two levels down.' },
    { actor: 'You', screen: 'playground · Class hierarchy', action: 'Look up class `2` (Owner), attribute `4` (rating).', expected: 'Not in Owner, not in Person, and Person has no superclass: an Owner has **no rating**. Rating belongs to Walker only.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Four modern approaches', head: ['Approach', 'Core idea', 'Watch out for'], rows: [
        ['Object-oriented (UP)', 'objects hold data and processes; use-case driven, architecture-centric, iterative', 'keeping the three views consistent'],
        ['Agile', 'people, working software and change first; keep it simple', 'needs a co-located team; little documentation; unclear for huge critical systems'],
        ['DevOps', 'operations staff on the team; each tested piece goes live (rolling upgrade)', 'needs a highly automated pipeline'],
        ['Custom', 'a method assembled from components', 'components must be plug compatible']] },
      { caption: 'Unified Process workflows', head: ['Group', 'Workflows'], rows: [
        ['Engineering', 'business modeling, requirements, analysis, design, implementation, test, deployment'],
        ['Supporting', 'project management (runs in every phase), configuration and change management, environment']] },
      { caption: 'UML diagrams used in this course', head: ['Diagram', 'Group', 'Answers'], rows: [
        ['Use case', 'behavior', 'which goals, and who has them?'], ['Activity', 'behavior', 'which steps and decisions, in what order?'],
        ['Class / object', 'structure', 'which classes, and how are they related?'], ['Sequence / communication', 'behavior', 'which messages do objects exchange?'],
        ['State machine', 'behavior', 'which states does one object go through?'], ['Package / deployment', 'structure', 'how is it grouped, and where does it run?']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Situation', 'Facts'], rows: [['Pawtrail, version 2', 'two developers in one room, owners happy to test every two weeks'], ['City shelter system', 'the city\'s animal shelters want a records system that links to the city\'s old mainframe and will be audited']] },
    steps: [
      { actor: 'You', do: 'Choose an approach for each situation (agile, DevOps, Unified Process or custom) and give one reason from the table above.', predict: 'Will the two answers be the same?' },
      { actor: 'You', do: 'Name the Unified Process phase for each Pawtrail activity: (a) writing the vision document; (b) programming most of the features; (c) the first build that can book one walk end to end; (d) training the coordinator and switching the old booking sheet off.' },
      { actor: 'You', do: 'Write a class hierarchy for Pawtrail\'s notices (e-mail, push, SMS) with one message that all three understand, and say which concept the message shows.' },
    ],
    expected: [
      { head: ['Situation', 'Approach', 'Reason'], rows: [['Pawtrail v2', 'Agile', 'small team in one room, users who test often'], ['Shelter records', 'Unified Process', 'large, linked to a mainframe and audited: needs architecture and documents']] },
      { head: ['Activity', 'UP phase'], rows: [['(a) vision document', 'Inception'], ['(b) most programming', 'Construction'], ['(c) first end-to-end booking', 'Elaboration (the executable baseline)'], ['(d) training and switch-over', 'Transition']] },
      { head: ['Class', 'send(text)'], rows: [['Notice (abstract)', 'no instances; declares send'], ['EmailNotice', 'sends an e-mail'], ['PushNotice', 'shows a phone notification'], ['SmsNotice', 'sends a text message']] },
    ],
    explain: 'The one message `send(text)` interpreted three ways is polymorphism; the right method is picked at run time (dynamic binding). Different approaches for the two situations are expected: there is no single best methodology.',
  },
  checks: [
    { predict: true, q: 'A team uses a strict waterfall. When will a missed requirement most likely be found?', options: ['During the first interviews', 'When users test the finished system', 'Never, the analysis documents prevent it'], answer: 1, why: 'Users see nothing working until testing, so that is when they notice what is missing.' },
    { q: 'In which UP phase is the executable baseline built?', options: ['Inception', 'Elaboration', 'Transition'], answer: 1, why: 'Elaboration builds the UML models and a first running baseline that later iterations grow from.' },
    { q: 'A program chooses between `sendEmail`, `sendSms` and `sendPush` with if statements. Which idea is it missing?', options: ['Inheritance', 'Polymorphism with dynamic binding', 'Encapsulation'], answer: 1, why: 'With polymorphism the program sends one message, `send`, and each class decides at run time what it means.' },
  ],
  misconception: {
    myth: 'Iterative development skips the analysis and design phases.',
    truth: 'Every iteration still plans, analyses, designs and builds. What changes is the size of each pass and how often users see the result.',
  },
};
