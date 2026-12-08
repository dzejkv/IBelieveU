// Week 7 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-07', course: 'systems-analysis', notes: 'notes.md', title: 'Class and Object Diagrams',
  ...visuals['sad-07'],
  objective: 'Find candidate classes in a story, record them on **CRC cards**, draw a **class diagram** with attributes, operations, multiplicities and the three kinds of relationships, and test it with an **object diagram**.',
  question: 'Pawtrail\'s class diagram says a walk has one to three dogs. What does an example with four dogs on one walk tell you?',
  explanation: `The functional model (use cases, activity diagrams) shows what the system **does**. The **structural model** shows what it **knows**: the people, places and things it keeps information about, and how they are related. In analysis it is a conceptual model with no technical detail; in design it becomes the blueprint for the database and the code. A **class** has a name, **attributes** (simple values the system must remember) and **operations** (what its objects can do, only those the requirements need).

Candidate classes come from four places: **text analysis** of the use-case descriptions (common nouns suggest classes, doing verbs operations, adjectives attributes), **brainstorming**, **common object lists** (things, incidents, roles, places) and known **patterns**. Every candidate is then challenged: is it really a class, or an attribute, or an instance, or a duplicate? **CRC cards** (class, responsibilities, collaborators) are tested by role-playing a use-case scenario: the activities in one class's swimlane become its responsibilities, and those become operations.

On a **class diagram**, a line between two classes is an **association**, with a **multiplicity** at each end (1, 0..1, 0..*, 1..*, 1..3). **Generalization** (a-kind-of) has a hollow triangle at the superclass and passes the substitution test; **aggregation** (a-part-of) has a hollow diamond at the whole, and **composition**, a stronger part-of where the part cannot live without the whole, a filled diamond. An **association class** holds data that belongs to a link itself. An **object diagram** draws one concrete example; if a valid example cannot be drawn, the class diagram is wrong.`,
  terms: [
    { term: 'Structural model', def: 'Classes, attributes, operations and relationships: what the system knows. Driven by the use cases, like every model.' },
    { term: 'CRC card', def: 'Class, responsibilities (what it knows and does), collaborators (classes it works with). Tested by role-playing a scenario.' },
    { term: 'Multiplicity', def: 'How many objects at the far end of an association: 1, 0..1, 0..*, 1..*, or a range like 1..3.' },
    { term: 'Generalization', def: 'a-kind-of. A LeadWalker can stand in wherever a Walker is expected. Hollow triangle at the superclass.' },
    { term: 'Aggregation and composition', def: 'a-part-of. Hollow diamond at the whole; a filled diamond (composition) when the part dies with the whole.' },
    { term: 'Object diagram', def: 'Instances (underlined "name: Class") and links: one concrete example used to test multiplicities and attributes.' },
  ],
  diagrams: [{
    title: 'Seven steps to a structural model, in five boxes',
    steps: [
      { label: 'Find candidate classes', sub: 'text analysis, brainstorming, lists, patterns' },
      { label: 'CRC cards', sub: 'responsibilities and collaborators' },
      { label: 'Role-play', sub: 'run a scenario through the cards' },
      { label: 'Class diagram', sub: 'attributes, operations, relationships' },
      { label: 'Object diagram', sub: 'can a valid example be drawn?', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to type or press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Classes and objects', action: 'Press **Check as drawn**.', expected: 'w1 is linked to 4 Dogs but each Walk needs 1..3: **1 object breaks** the multiplicities. Every dog has exactly one owner, which fits.' },
    { actor: 'You', screen: 'playground · Classes and objects', action: 'Type `3` and press **Check with that many dogs**.', expected: 'Every object fits. Kiki has no walk, which 0..* allows.' },
    { actor: 'You', screen: 'playground · Classes and objects', action: 'Type `0` and check again.', expected: 'w1 now has 0 dogs and breaks 1..3 from the other side: a walk needs at least one dog.' },
    { actor: 'You', screen: 'playground · Story words', action: 'Press **Analyze the words**.', expected: 'Class 2 (owner, walk), Operation 1 (books), Object 1 (Rex), Attribute 1 (shy), Generalization 1 (is a), Association or aggregation 1 (has).' },
    { actor: 'You', screen: 'playground · Class pairs', action: 'Press **Sort the pairs**.', expected: 'Generalization 2, Aggregation 1 (Route and Walk), Association 2.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'CRC card: Walk', head: ['Part', 'Content'], rows: [
        ['Class', 'Walk'], ['Responsibilities', 'know its date, time, length and dogs; know its walker; confirm; finish; calculate its price'], ['Collaborators', 'Dog, Walker, Owner, Payment']] },
      { caption: 'Visibility and multiplicity', head: ['Symbol', 'Meaning'], rows: [
        ['+', 'public: any class may use it'], ['#', 'protected: the class and its subclasses'], ['-', 'private: the class itself only'],
        ['1', 'exactly one'], ['0..1', 'zero or one'], ['0..*', 'any number, including none'], ['1..*', 'at least one'], ['1..3', 'one to three']] },
      { caption: 'Three relationships compared', head: ['Relationship', 'Reads', 'Symbol', 'Pawtrail'], rows: [
        ['Generalization', 'a-kind-of', 'hollow triangle at the superclass', 'LeadWalker → Walker'],
        ['Aggregation / composition', 'a-part-of', 'hollow / filled diamond at the whole', 'Route is part of a Walk'],
        ['Association', 'any other link', 'plain line with multiplicities', 'Owner 1 — 1..* Dog']] },
      { caption: 'Class, attribute or instance?', head: ['Candidate', 'Verdict', 'Why'], rows: [
        ['Dog', 'class', 'many dogs, each with its own data'], ['size', 'attribute of Dog', 'a simple value'], ['Rex', 'instance (object)', 'one specific dog'],
        ['Walker\'s address', 'attribute, or a class if many classes share addresses', 'decide by how it is used'], ['Pawtrail', 'not a class', 'the whole system, not something it stores']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail story'], rows: [['An owner registers one or more dogs. Each dog has a name, a size and a birth date. A walker can be booked for many walks, and each walk has exactly one walker and one to three dogs. A lead walker is a walker who also trains new walkers. Every walk follows one route, made of several waypoints that only exist as part of that route. After a walk, an owner may leave one rating for it, with a score and a comment.']] },
    steps: [
      { actor: 'You', do: 'Underline the nouns and verbs, list the candidate classes, and cross out the ones that are attributes or instances.' },
      { actor: 'You', do: 'Draw the class diagram: attributes, multiplicities, one generalization and one composition.', predict: 'Is Rating its own class, or just attributes of Walk?' },
      { actor: 'You', do: 'Draw an object diagram with one owner, two dogs and one walk with both dogs, and check every multiplicity.' },
    ],
    expected: [
      { head: ['Relationship', 'Multiplicity / symbol'], rows: [['Owner — Dog', 'Owner 1, Dog 1..*'], ['Walker — Walk', 'Walker 1, Walk 0..*'], ['Walk — Dog', 'Walk 0..*, Dog 1..3'], ['LeadWalker → Walker', 'generalization (triangle at Walker)'], ['Route ◆— Waypoint', 'composition: waypoints die with their route'], ['Walk — Rating', 'Walk 1, Rating 0..1']] },
    ],
    explain: 'Rating has its own data (score, comment), so it is a class with a 0..1 link to Walk. The object diagram fits: the owner has 2 dogs (1..* allows it), the walk has 2 dogs (inside 1..3) and exactly 1 walker, and each dog has exactly 1 owner. A third dog on the same walk would still fit; a fourth would not.',
  },
  checks: [
    { predict: true, q: 'Each Walk has 1..3 dogs. An object diagram shows a walk with four dogs. What does that tell you?', options: ['Nothing; examples are just drawings', 'The example is impossible, or the multiplicity is wrong', 'The dogs need a second owner'], answer: 1, why: 'Four is outside 1..3. Either the example breaks the rules, or the real business allows four and the class diagram must change.' },
    { q: 'A LeadWalker can do everything a Walker can, plus train new walkers. Which relationship?', options: ['Aggregation', 'Generalization', 'Association'], answer: 1, why: 'It is a-kind-of Walker and passes the substitution test, so it is a generalization with the triangle at Walker.' },
    { q: 'In text analysis, what does the adjective "shy" in "Rex is a shy dog" suggest?', options: ['A class', 'An attribute', 'An operation'], answer: 1, why: 'A word that describes a quality suggests an attribute, here something like Dog.temperament.' },
  ],
  misconception: {
    myth: 'Every noun in the story becomes a class.',
    truth: 'Text analysis only produces candidates. Some nouns are attributes (size), some are instances (Rex), some are the system itself (Pawtrail). Challenge each one, and confirm the result with CRC cards and an object diagram.',
  },
};
