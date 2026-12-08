// Week 1 of "Systems Analysis & Design". Written part rendered by assets/written-lesson.js; the animated part
// (segments, playground, predict) comes from ../visuals.js and runs on assets/sad-engine.js.
import { PREREQS } from '../prereqs.js';
import { visuals } from '../visuals.js';

export default {
  id: 'sad-01', course: 'systems-analysis', notes: 'notes.md', title: 'Introduction to Systems Analysis and Design',
  ...visuals['sad-01'],
  objective: 'Explain why a program that works can still be a failed system, name the four phases of the SDLC with what each one hands on, and tell a **phase** from a **step**, a **technique** and a **deliverable**.',
  question: 'Pawtrail\'s new app worked on launch day. Why did its first week still go wrong in eight different ways?',
  explanation: `Building an information system is more than writing code. The code has to work, but the system also has to suit the people who use it, the budget that pays for it, the law it runs under and the culture of the place it serves. Eight kinds of complexity hide in every project: **technical, psychological, managerial, legal, financial, ethical, environmental and cultural**. Most failed projects ignored one of them.

The goal is not a clever system; it is **value for the organization**: more money coming in, less going out, or (for a public body) better service. That is the job of the **systems analyst**: study how the business works, find what could be better, and design an information system that makes it better. Analysts need six kinds of skill (technical, business, analytical, interpersonal, management and ethical), and on a real team the work is split into roles such as business analyst, systems analyst, infrastructure analyst, change management analyst and project manager.

Every project follows the **systems development life cycle (SDLC)**: **planning** (why build it?), **analysis** (who, what, where, when?), **design** (how will it work?) and **implementation** (build, install, support). Each phase takes the deliverable of the one before and makes it more detailed. That idea is called **gradual refinement**.`,
  terms: [
    { term: 'Systems analyst', def: 'Studies the business, finds improvements and designs the information system that delivers them. A change agent: the job ends only when people actually use the new way of working.' },
    { term: 'Project sponsor', def: 'The person or department that wants the system and speaks for it. Usually from the business side, not from IT.' },
    { term: 'System request', def: 'A short document that starts a project: why the business needs it and what value it should bring.' },
    { term: 'Approval committee', def: 'The group that decides whether a project goes ahead, after planning and again after design. Also called the steering committee.' },
    { term: 'SDLC', def: 'Systems development life cycle: planning, analysis, design, implementation. Every project has all four, whatever order it uses.' },
    { term: 'Phase, step, technique, deliverable', def: 'A phase is a big stage; it is made of steps; a step uses techniques (such as interviews) and produces deliverables (documents or files).' },
  ],
  diagrams: [{
    title: 'The SDLC: each phase hands a more detailed deliverable to the next',
    steps: [
      { label: 'Planning', sub: 'system request, feasibility, project plan' },
      { label: 'Analysis', sub: 'system proposal' },
      { label: 'Design', sub: 'system specification' },
      { label: 'Implementation', sub: 'working system, training and support plans', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Use the playground above. Each row says what to choose and what the animation shows.',
  walkthrough: [
    { actor: 'You', screen: 'playground · The SDLC', action: 'Set both decisions to `1` and press **Run the project**.', expected: 'The token passes Planning, Analysis, Design and Implementation and ends on the activity final node: 7 moves.' },
    { actor: 'You', screen: 'playground · The SDLC', action: 'Set the first decision to `0` and run again.', expected: 'The token stops on a flow final node right after Planning. Nothing is analysed, designed or built.' },
    { actor: 'You', screen: 'playground · The SDLC', action: 'Set the first decision to `1` and the second to `0`.', expected: 'Analysis and Design happen, then the project stops before Implementation: feasibility is checked again after design.' },
    { actor: 'You', screen: 'playground · Launch problems', action: 'Sort the problem in row `6` (the phone field rejects +387 numbers).', expected: 'None of the first seven questions fits, so it is **Cultural**: the habits and formats of the people who use the system.' },
    { actor: 'You', screen: 'playground · SDLC words', action: 'Sort the word in row `3`, Observation.', expected: '**Technique**: a method used to carry out a step (here, requirements gathering).' },
  ],
  behind: {
    title: 'Reference tables',
    tables: [
      { caption: 'Six skills of a systems analyst', head: ['Skill', 'In one line', 'Pawtrail example'], rows: [
        ['Technical', 'how the technology fits together', 'will the map service work with the booking app?'],
        ['Business', 'how IT creates value', 'is online booking worth more than it costs?'],
        ['Analytical', 'solving problems at every level', 'why do owners cancel so many walks?'],
        ['Interpersonal', 'talking with users, managers and developers', 'explaining the booking rules to a walker'],
        ['Management', 'people, pressure and risk', 'keeping the team going when payments run late'],
        ['Ethical', 'fairness and confidentiality', 'not repeating a walker\'s complaint record in a meeting']] },
      { caption: 'Roles on a project team', head: ['Role', 'Cares most about', 'Busiest in'], rows: [
        ['Business analyst', 'business value and better processes', 'analysis'],
        ['Systems analyst', 'the design of the information system, IS standards', 'every phase, least in implementation'],
        ['Infrastructure analyst', 'fit with networks, hardware and databases', 'design and implementation'],
        ['Change management analyst', 'training, documentation, resistance to change', 'implementation'],
        ['Project manager', 'time, budget and the promised benefits', 'every phase']] },
      { caption: 'The four phases', head: ['Phase', 'Question', 'Main steps', 'Hands on'], rows: [
        ['Planning', 'why build it, and how will we?', 'project initiation, project management', 'system request, feasibility study, project plan'],
        ['Analysis', 'who, what, where, when?', 'analysis strategy, requirements gathering, system proposal', 'system proposal'],
        ['Design', 'how will it work?', 'design strategy, architecture and interface, database and files, programs', 'system specification'],
        ['Implementation', 'build, install, support', 'construction and testing, installation, support plan', 'working system, training plan, support plan']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['Pawtrail wants', 'Detail'], rows: [['A new feature', '"Lost dog alert": an owner reports a missing dog, and every walker nearby gets a message with a photo'], ['Budget', 'small; one developer for three months']] },
    steps: [
      { actor: 'You', do: 'Write each activity below on its own line and name its SDLC phase: (a) the owner of Pawtrail writes why the alert is needed; (b) you interview three walkers about how they would react to an alert; (c) you decide that the alert is a push message, not an SMS; (d) you test the alert with five walkers; (e) the committee checks the cost again after design.', predict: 'Which two activities happen in the same phase?' },
      { actor: 'You', do: 'For each activity, name one deliverable it produces.' },
      { actor: 'You', do: 'Name two of the eight complexities this feature could trip over, with one sentence each.' },
    ],
    expected: [
      { head: ['Activity', 'Phase', 'Deliverable'], rows: [['(a) why it is needed', 'Planning', 'system request'], ['(b) interview walkers', 'Analysis', 'interview notes, then the system proposal'], ['(c) push, not SMS', 'Design', 'system specification'], ['(d) test with walkers', 'Implementation', 'test results, then the working system'], ['(e) cost checked again', 'Design (end of)', 'revised feasibility study']] },
      { head: ['Complexity', 'Why'], rows: [['Legal / ethical', 'a dog photo plus the owner\'s location is personal data'], ['Psychological', 'walkers may mute the app if alerts come too often']] },
    ],
    explain: 'Activities (c) and (e) both belong to design: the decision about push messages is a design choice, and the cost check is the feasibility review at the end of design. Other complexities (financial: message costs; cultural: language of the alert) are fine answers too.',
  },
  checks: [
    { predict: true, q: 'The committee rejects Pawtrail\'s system request. What happens next in the SDLC?', options: ['Analysis starts anyway, to collect more facts', 'The project stops here', 'Design starts, because analysis is optional'], answer: 1, why: 'Approval is a decision point. Stopping after planning is the cheapest moment to stop a project that will not pay off.' },
    { q: 'Interviews are a…', options: ['phase', 'step', 'technique', 'deliverable'], answer: 2, why: 'Interviews are a method used to carry out the step "requirements gathering" in the analysis phase.' },
    { q: 'Which role cares most about training and resistance to change?', options: ['Infrastructure analyst', 'Change management analyst', 'Business analyst'], answer: 1, why: 'The change management analyst prepares people for the new system and is busiest in implementation.' },
  ],
  misconception: {
    myth: 'If the code works, the project succeeded.',
    truth: 'Code is one of eight complexities. A system that works but that walkers refuse to use, or that breaks a privacy law, or that costs more than it saves, has failed. The analyst\'s job is value, not code.',
  },
};
