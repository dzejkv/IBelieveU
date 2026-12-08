// Week 5 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-05', course: 'systems-analysis', notes: 'notes.md', title: 'Use Cases and Use-Case Diagrams',
  ...visuals['sad-05'],
  objective: 'Find the actors and major use cases in a story, choose between **include**, **extend** and **generalization** and draw each arrow the right way round, and check a use-case diagram for the common mistakes.',
  question: 'Booking a walk always checks for a free walker, and sometimes adds a second dog. Why do those two arrows point in opposite directions?',
  explanation: `A **use case** is one goal a user reaches with the system, seen from outside: "Book Walk", not "Tap the green button". It is a **logical** model (what, not how), and every path through it, such as booking for one dog or for two, is a **scenario** of the same use case. Object-oriented development is use-case driven: the later diagrams, the tests and the screens all grow from the use cases.

A **use-case diagram** has four elements. **Actors** are roles (Owner, not Mia) or outside systems (the card payment service), always outside the **subject boundary**. **Use cases** are ovals inside it, named verb + noun, and each one must benefit an actor. An **association** is a plain line between one actor and one use case; two actors are never joined, and the diagram shows no order.

Use cases can relate in three ways, and the test is one word each. **Include**: always. The base use case needs the shared piece every time, and the dashed arrow goes **from the base to the included** use case. **Extend**: sometimes. Optional behavior under a condition; the dashed arrow goes **from the extension back to the base**, which is complete without it. **Generalization**: a kind of. A solid line with a hollow triangle at the general use case (or actor). Use them only where they help; a diagram with plain associations is a correct diagram.`,
  terms: [
    { term: 'Use case', def: 'One goal of an actor, named verb + noun (Book Walk). Different paths through it are scenarios, not new use cases.' },
    { term: 'Actor', def: 'A role or an outside system that interacts with the system. Always outside the boundary. A person\'s name is never an actor.' },
    { term: 'Subject boundary', def: 'The box around the use cases. It marks the scope: inside is what we build.' },
    { term: '«include»', def: 'Always needed by the base. Dashed arrow from the base to the included use case.' },
    { term: '«extend»', def: 'Optional, under a condition. Dashed arrow from the extension to the base.' },
    { term: 'Stakeholder vs actor', def: 'A stakeholder can affect the system or be affected by it; an actor actually interacts with it. An investor is a stakeholder, not an actor.' },
  ],
  diagrams: [{
    title: 'Five steps to find the major use cases, four to draw them',
    steps: [
      { label: 'Read the requirements', sub: 'or the story' },
      { label: 'Draw the boundary', sub: 'what is in scope?' },
      { label: 'Actors and goals', sub: 'create, read, update, delete, execute?' },
      { label: 'Major use cases', sub: 'one per goal, same level' },
      { label: 'Draw: use cases, actors, boundary, lines', sub: 'then check it', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to press and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · Book Walk', action: 'Press **Always: check availability**.', expected: 'A dashed «include» arrow from Book Walk to Check Walker Availability.' },
    { actor: 'You', screen: 'playground · Book Walk', action: 'Reset, then press **Sometimes: second dog**.', expected: 'A dashed «extend» arrow from Add a Second Dog back to Book Walk: the opposite direction.' },
    { actor: 'You', screen: 'playground · Book Walk', action: 'Reset, then press **A kind of: repeat walk**.', expected: 'A solid line with a hollow triangle at Book Walk, the general use case.' },
    { actor: 'You', screen: 'playground · Faulty draft', action: 'Press **Run the checklist**.', expected: '8 problems: Walker inside the boundary, "Mia", the Coordinator–Walker line, "Tap Pay Button", two use cases with no actor, the reversed include, and an extend that always happens.' },
    { actor: 'You', screen: 'playground · Actor candidates', action: 'Press **Sort the candidates**.', expected: '4 actors (2 roles, 2 outside systems); a person, the system\'s own database and an investor are not.' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Include, extend and generalization', head: ['', '«include»', '«extend»', 'Generalization'], rows: [
        ['Test', 'always', 'sometimes', 'is a kind of'], ['Line', 'dashed, open arrow', 'dashed, open arrow', 'solid, hollow triangle'],
        ['Arrow goes', 'base → included', 'extension → base', 'special → general'], ['Pawtrail', 'Book Walk → Check Walker Availability', 'Add a Second Dog → Book Walk', 'Book Repeat Walk → Book Walk']] },
      { caption: 'A checklist for any use-case diagram', head: ['#', 'Check'], rows: [
        ['1', 'The boundary has the system\'s name and surrounds the use cases only.'], ['2', 'Every actor is a role or an outside system, outside the boundary.'],
        ['3', 'Every use case is a verb + noun goal, at the same level as the others.'], ['4', 'Every use case has an actor, or is included or extended.'],
        ['5', 'Each line joins one actor and one use case; no actor-to-actor lines.'], ['6', 'Include, extend and generalization point the right way and are labelled.']] },
      { caption: 'Good and weak use-case names', head: ['Name', 'Verdict'], rows: [
        ['Book Walk', 'good: one goal'], ['Walk', 'weak: a noun; what happens to the walk?'], ['Tap Pay Button', 'weak: a physical step'], ['Save Walk to Database', 'weak: an internal action the actor never sees'],
        ['Book, Pay and Rate Walk', 'weak: three goals in one oval']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail story'], rows: [['Owners book walks and can cancel them up to two hours before. Every booking checks that a walker is free. An owner with a discount code may apply it when paying; card payments go through the card payment service. Walkers accept walks and send a walk report after each one. The coordinator assigns walkers and prints a weekly report. A premium owner can do everything an owner does and can also request a favourite walker.']] },
    steps: [
      { actor: 'You', do: 'List the actors (people and outside systems) and the major use cases, one verb + noun per goal.', predict: 'Is "cancel a walk" a use case of its own?' },
      { actor: 'You', do: 'Decide every include, extend and generalization in the story, with the arrow direction.' },
      { actor: 'You', do: 'Draw the diagram in diagrams.net (More Shapes → UML) and run it through the checklist above.' },
    ],
    expected: [
      { head: ['Actor', 'Use cases'], rows: [['Owner', 'Manage Bookings (book, cancel), Pay for Walk'], ['Premium Owner (a kind of Owner)', 'Request Favourite Walker'], ['Walker', 'Accept Walk, Send Walk Report'], ['Coordinator', 'Assign Walker, Print Weekly Report'], ['Card payment service (outside system)', 'Pay for Walk']] },
      { head: ['Relationship', 'Direction'], rows: [['«include»: Check Walker Availability', 'Manage Bookings → Check Walker Availability'], ['«extend»: Apply Discount Code', 'Apply Discount Code → Pay for Walk'], ['Generalization of actors', 'Premium Owner → Owner (triangle at Owner)']] },
    ],
    explain: 'Booking and cancelling are two scenarios of one goal, so one use case (Manage Bookings) covers both. Your diagram may differ and still be correct, as long as it passes every check.',
  },
  checks: [
    { predict: true, q: 'Adding a second dog happens only for owners with two dogs. Which relationship, and which way does the arrow go?', options: ['«include», from Book Walk to Add a Second Dog', '«extend», from Add a Second Dog to Book Walk', 'Generalization, triangle at Add a Second Dog'], answer: 1, why: 'Sometimes means extend, and an extend arrow points back to the base use case, which is complete without it.' },
    { q: 'Which can be an actor?', options: ['Mia Kurt', 'The bookings database', 'The card payment service'], answer: 2, why: 'An outside system that talks to ours is an actor. A named person is not (use the role), and the database is part of the system.' },
    { q: 'A line joins the actors Coordinator and Walker. What is wrong?', options: ['Nothing', 'An association joins one actor and one use case, never two actors', 'It needs an arrowhead'], answer: 1, why: 'Use-case diagrams show what each actor does with the system, not how actors talk to each other.' },
  ],
  misconception: {
    myth: 'Every step of a use case deserves its own oval, joined with «include».',
    truth: 'That is functional decomposition. A use case is a whole goal; its steps belong in the activity diagram and the use-case description. Use include only for a piece several use cases really share.',
  },
};
