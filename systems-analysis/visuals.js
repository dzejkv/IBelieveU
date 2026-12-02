// The animated part of every Systems Analysis & Design week: Jenny's segments, the playground and the
// predict challenge. Each lesson.js spreads its entry (`...visuals['sad-NN']`). Every run uses
// assets/sad-engine.js, whose answers tests/sad-engine.test.mjs checks against numbers worked out by hand.
// The running example is Pawtrail, a made-up dog-walking service: owners book walks, walkers do them,
// a coordinator assigns walkers, and a card payment service charges after each walk.
import { lessonEngine } from '../assets/sad-engine.js';

const say = text => ['show', { text }];
const inRange = (v, lo, hi, then, what) => (v >= lo && v <= hi ? then() : say(`Pick ${what} from ${lo} to ${hi}.`));
const table = (name, show, rows) => ({ name, show, rows });
const tables = (kind, ...list) => ({ kind, tables: list });
const model = (kind, w, h, nodes, edges) => ({ kind, model: { w, h, nodes, edges } });
const flow = (from, to, guard) => ({ from, to, type: 'flow', ...(guard ? { guard } : {}) });
const assoc = (from, to, extra) => ({ from, to, type: 'assoc', ...extra });
const classifyAll = (t, col, tests, otherwise, extra = {}) => ({ table: t, col, tests, otherwise, ...extra });

// ---------- Week 1: what analysts do, and the SDLC ----------
const sdlcNodes = [
  { id: 's0', type: 'start', x: 30, y: 70 },
  { id: 'plan', type: 'action', x: 140, y: 70, w: 116, h: 42, label: 'Planning', say: 'Planning asks why. The sponsor\'s system request and a feasibility study go to the approval committee.' },
  { id: 'ok1', type: 'decision', x: 255, y: 70, short: 'approve?', label: 'Does the committee approve the request?' },
  { id: 'stop1', type: 'flowEnd', x: 255, y: 150 },
  { id: 'ana', type: 'action', x: 370, y: 70, w: 116, h: 42, label: 'Analysis', say: 'Analysis asks who, what, where and when. It ends with the system proposal.' },
  { id: 'des', type: 'action', x: 530, y: 70, w: 116, h: 42, label: 'Design', say: 'Design decides how the system will work. Its deliverable is the system specification.' },
  { id: 'ok2', type: 'decision', x: 530, y: 200, short: 'still worth it?', label: 'At the end of design, is the project still worth doing?' },
  { id: 'stop2', type: 'flowEnd', x: 615, y: 200 },
  { id: 'imp', type: 'action', x: 370, y: 200, w: 140, h: 42, label: 'Implementation', say: 'Implementation builds, tests and installs the system, with a training plan and a support plan.' },
  { id: 'e', type: 'end', x: 235, y: 200 },
];
const sdlcEdges = [flow('s0', 'plan'), flow('plan', 'ok1'), flow('ok1', 'ana', 'yes'), flow('ok1', 'stop1', 'no'), flow('ana', 'des'), flow('des', 'ok2'),
  flow('ok2', 'imp', 'yes'), flow('ok2', 'stop2', 'no'), flow('imp', 'e')];
const w1sdlc = model('sdlc', 640, 250, sdlcNodes, sdlcEdges);
const launch = [
  ['Two walkers accepted the same walk at the same second.', 'code'],
  ['Walkers switched the app off: nobody had asked how they plan their day.', 'people'],
  ['The live map of walkers was public, with no consent form.', 'law'],
  ['The map service bills per request, and the bill doubled the budget.', 'money'],
  ['Two developers built the same payment screen; nobody split the work.', 'coordination'],
  ['The phone field rejects +387 numbers.', 'habits'],
  ['Owners could read every walker\'s complaint history.', 'fairness'],
  ['Flyers were printed for every street in town.', 'waste'],
].map(([problem, about]) => ({ problem, about }));
const w1launch = tables('launch', table('launch_week', ['problem'], launch));
const complexityTests = [
  { ask: 'Is it about code, data or hardware?', when: { about: 'code' }, then: 'Technical' },
  { ask: 'Is it about how people feel about using it?', when: { about: 'people' }, then: 'Psychological' },
  { ask: 'Is it about a law or a contract?', when: { about: 'law' }, then: 'Legal' },
  { ask: 'Is it about money: the budget or running costs?', when: { about: 'money' }, then: 'Financial' },
  { ask: 'Is it about planning and coordinating the work?', when: { about: 'coordination' }, then: 'Managerial' },
  { ask: 'Is it about fairness or confidential information?', when: { about: 'fairness' }, then: 'Ethical' },
  { ask: 'Is it about energy or waste?', when: { about: 'waste' }, then: 'Environmental' },
];
const complexities = classifyAll('launch_week', 'complexity', complexityTests, 'Cultural', { title: 'Which complexity was missed?' });
const terms = [['Analysis', 'stage'], ['Project initiation', 'work'], ['Observation', 'method'], ['System specification', 'output'],
  ['Implementation', 'stage'], ['Program design', 'work'], ['Document analysis', 'method'], ['Project plan', 'output']].map(([term, kind]) => ({ term, kind }));
const w1terms = tables('terms', table('sdlc_terms', ['term'], terms));
const termTests = [
  { ask: 'Is it a major stage of the project?', when: { kind: 'stage' }, then: 'Phase' },
  { ask: 'Is it a piece of work inside a stage?', when: { kind: 'work' }, then: 'Step' },
  { ask: 'Is it a method used to carry out a step?', when: { kind: 'method' }, then: 'Technique' },
];
const termsRun = classifyAll('sdlc_terms', 'is a', termTests, 'Deliverable', { title: 'Phase, step, technique or deliverable?' });
const week1 = {
  engine: lessonEngine({
    look: () => say('The SDLC as a flow: four phases and two places where the project can be stopped.'),
    lookLaunch: () => say('Pawtrail\'s first launch week went badly. Each row is one problem.'),
    lookTerms: () => say('Eight words from the SDLC. Each one is a phase, a step, a technique or a deliverable.'),
    run: (a, b) => ['flow', { guards: { ok1: a ? 'yes' : 'no', ok2: b ? 'yes' : 'no' }, title: 'One project through the SDLC' }],
    complexity: v => inRange(v, 1, 8, () => ['classify', { ...complexities, only: v }], 'a row'),
    allComplexities: () => ['classify', complexities],
    term: v => inRange(v, 1, 8, () => ['classify', { ...termsRun, only: v }], 'a row'),
  }),
  segments: [
    { id: 'meet', title: 'Meet Pawtrail', setup: w1sdlc,
      say: ['Hi, I\'m Jenny. Pawtrail is a small dog-walking service, and it wants an app.', 'Owners would book walks, walkers would do them, and a coordinator would match the two.', 'Before anyone writes code, an analyst asks one question: will this create value for Pawtrail?'],
      beginner: ['Value usually means more money coming in, or less money going out. A nice app that nobody needs has no value.'],
      outcome: 'An analyst builds value for the organization, not just a program.' },
    { id: 'sdlc', title: 'Four phases, one direction', setup: w1sdlc,
      say: ['Every project passes through four phases: planning, analysis, design and implementation.', 'Watch the token travel through them.'],
      run: { op: 'flow', args: [{ guards: { ok1: 'yes', ok2: 'yes' }, title: 'One project through the SDLC' }] },
      after: ['Each phase refines the one before it: from a request, to a proposal, to a specification, to a working system.'],
      beginner: ['A phase is a big stage. A deliverable is the document or file a phase hands to the next one.'],
      outcome: 'Planning, analysis, design, implementation, with gradual refinement.' },
    { id: 'stop', title: 'A project can be stopped', setup: w1sdlc,
      say: ['The diamonds are decisions. If the approval committee says no, the project stops right there.'],
      run: { op: 'flow', args: [{ guards: { ok1: 'no' }, title: 'The committee says no' }] },
      after: ['Stopping early is not a failure. It is the cheapest moment to stop a project that would not pay off.'],
      outcome: 'Feasibility is checked in planning and again after design.' },
    { id: 'terms', title: 'Phase, step, technique, deliverable', setup: w1terms,
      say: ['Four words that sound alike. A phase contains steps, a step uses techniques, and a step produces deliverables.'],
      run: { op: 'classify', args: [termsRun] },
      after: ['Two of each. If you can sort these, you can read any SDLC diagram.'],
      outcome: 'Phase contains steps; steps use techniques and produce deliverables.' },
    { id: 'launch', title: 'Code is not enough', setup: w1launch,
      say: ['Pawtrail\'s first launch week. The app worked, and still eight things went wrong.', 'Each problem comes from a complexity nobody thought about.'],
      run: { op: 'classify', args: [complexities] },
      after: ['Only one of the eight was a coding problem. That is why systems analysis exists.'],
      outcome: 'Eight complexities: technical, psychological, legal, financial, managerial, cultural, ethical, environmental.' },
  ],
  playground: {
    intro: 'Send a project through the SDLC with either decision as yes or no, or sort a launch problem or an SDLC word by its number.',
    kinds: [{ label: 'The SDLC', setup: w1sdlc, start: 'look', resetText: 'Back to the four phases.' },
      { label: 'Launch problems', setup: w1launch, start: 'lookLaunch' }, { label: 'SDLC words', setup: w1terms, start: 'lookTerms' }],
    fields: [{ name: 'value', label: 'Row', value: 3 }, { name: 'first', label: 'Approve? (1 yes, 0 no)', value: 1 }, { name: 'second', label: 'Still worth it? (1/0)', value: 1 }],
    buttons: [{ op: 'run', label: 'Run the project', args: 'first second', kinds: 'sdlc' },
      { op: 'complexity', label: 'Sort problem in row', args: 'value', kinds: 'launch' }, { op: 'allComplexities', label: 'Sort all problems', kinds: 'launch' },
      { op: 'term', label: 'Sort word in row', args: 'value', kinds: 'terms' }],
  },
  predict: {
    setup: w1sdlc, run: { op: 'flow', args: [{ guards: { ok1: 'no' }, title: 'The committee says no' }] }, pauseAtLine: 2,
    question: 'The committee has just said no. Where does the token go next?',
    options: ['On to Analysis anyway', 'To a flow final node: the project stops', 'Back to the start of Planning'], answer: 1,
    why: 'Only the arrow with the guard [no] is followed, and it ends in a flow final node. Nothing after Planning happens.',
  },
};

// ---------- Week 2: methodologies, the Unified Process, UML and objects ----------
const months = [
  [1, 'Analysis', 'Build booking, show it to owners', false, true],
  [2, 'Analysis', 'Build walk reports, show them', false, true],
  [3, 'Design', 'Build payments, show them', false, true],
  [4, 'Build everything', 'Build ratings, show them', false, true],
  [5, 'Build everything', 'Polish and test', false, true],
  [6, 'Test with users', 'Launch', true, true],
].map(([month, waterfall, iterative, wfDemo, itDemo]) => ({ month, waterfall, iterative, wfDemo, itDemo }));
const w2plan = tables('plan', table('plan', ['month', 'waterfall', 'iterative'], months));
const wf = { table: 'plan', approach: 'waterfall', demo: 'wfDemo' }, it = { table: 'plan', approach: 'iterative', demo: 'itDemo' };
const w2walks = tables('walks', table('walks', ['object', 'class'], [
  { object: 'walk1', class: 'SoloWalk' }, { object: 'walk2', class: 'GroupWalk' }, { object: 'walk3', class: 'PuppyWalk' }, { object: 'voucher1', class: 'GiftVoucher' }]));
const priceMsg = { table: 'walks', message: 'price', methods: { SoloWalk: '€14.00 for 60 minutes, one dog', GroupWalk: '€9.00, the walker shares the time', PuppyWalk: '€11.00 for a short 30-minute walk' } };
const classRows = [['Person', '', 'name, phone'], ['Owner', 'Person', 'address'], ['Walker', 'Person', 'rating'], ['LeadWalker', 'Walker', 'team']]
  .map(([cls, parent, attributes]) => ({ class: cls, parent, attributes }));
const w2classes = tables('classes', table('classes', ['class', 'parent', 'attributes'], classRows));
const ATTRS = ['name', 'phone', 'address', 'rating', 'team'];
const week2 = {
  engine: lessonEngine({
    look: () => say('Two six-month plans for the Pawtrail app. Owners also want to book two dogs in one walk, and nobody wrote that down.'),
    lookWalks: () => say('Four objects. Pawtrail sends each of them the same message: price().'),
    lookClasses: () => say('A small class hierarchy. Pick a class and an attribute, and look it up.'),
    waterfall: () => ['timeline', wf], iterative: () => ['timeline', it],
    price: () => ['send', priceMsg],
    findAttr: (c, a) => inRange(c, 1, 4, () => inRange(a, 1, 5, () => ['lookup', { table: 'classes', cls: classRows[c - 1].class, attr: ATTRS[a - 1] }], 'an attribute'), 'a class'),
  }),
  segments: [
    { id: 'method', title: 'The SDLC is not a method', setup: w2plan,
      say: ['The SDLC says what must happen. A methodology decides how: in which order, how often, and how much is written down.', 'Here are two plans for the same app. Owners also need two dogs in one walk, and nobody wrote that down.'],
      beginner: ['Waterfall finishes each phase before the next. Iterative goes through all the phases again and again, on a small piece each time.'],
      outcome: 'The SDLC fixes the phases; a methodology decides their order and rhythm.' },
    { id: 'waterfall', title: 'Waterfall finds it late', setup: w2plan,
      say: ['First the waterfall plan. When does anyone notice the missing requirement?'],
      run: { op: 'timeline', args: [wf] },
      after: ['Month six. Booking was designed and built for one dog, and now it has to change.'],
      outcome: 'In a waterfall, a requirements mistake shows up at testing, when it is expensive.' },
    { id: 'iterative', title: 'Iterative finds it early', setup: w2plan,
      say: ['Now the iterative plan, which shows working software every month.'],
      run: { op: 'timeline', args: [it] },
      after: ['Month one. The phases are not skipped: each month still plans, analyzes, designs and builds, just on one piece.'],
      outcome: 'Iterative and incremental: errors appear early, while they are cheap.' },
    { id: 'poly', title: 'One message, many answers', setup: w2walks,
      say: ['Object-oriented systems send messages. Pawtrail asks every walk for its price.'],
      run: { op: 'send', args: [priceMsg] },
      after: ['Each class answered in its own way. That is polymorphism, and choosing the method at run time is dynamic binding.', 'The voucher had no price method, so it failed while running. That is the risk to remember.'],
      beginner: ['A message is like calling a function on an object. The object\'s class decides what the function does.'],
      outcome: 'Polymorphism: the same message, interpreted by each class; dynamic binding chooses at run time.' },
    { id: 'inherit', title: 'Looking up the family tree', setup: w2classes,
      say: ['A lead walker has a phone number, but the LeadWalker class never mentions phone. Where does it come from?'],
      run: { op: 'lookup', args: [{ table: 'classes', cls: 'LeadWalker', attr: 'phone' }] },
      after: ['Person declares it once, and every subclass inherits it. LeadWalker is a-kind-of Walker, which is a-kind-of Person.'],
      outcome: 'Inheritance: shared attributes live once in the superclass.' },
  ],
  playground: {
    intro: 'Run either plan, send price() to every object, or look up an attribute. Classes: 1 Person, 2 Owner, 3 Walker, 4 LeadWalker. Attributes: 1 name, 2 phone, 3 address, 4 rating, 5 team.',
    kinds: [{ label: 'Two plans', setup: w2plan, start: 'look' }, { label: 'price() objects', setup: w2walks, start: 'lookWalks' }, { label: 'Class hierarchy', setup: w2classes, start: 'lookClasses' }],
    fields: [{ name: 'cls', label: 'Class (1–4)', value: 4 }, { name: 'attr', label: 'Attribute (1–5)', value: 3 }],
    buttons: [{ op: 'waterfall', label: 'Waterfall plan', kinds: 'plan' }, { op: 'iterative', label: 'Iterative plan', kinds: 'plan' },
      { op: 'price', label: 'Send price() to all', kinds: 'walks' }, { op: 'findAttr', label: 'Look up the attribute', args: 'cls attr', kinds: 'classes' }],
  },
  predict: {
    setup: w2plan, run: { op: 'timeline', args: [wf] }, pauseAtLine: 0,
    question: 'Month 1 of the waterfall plan, and nobody can try anything yet. In which month will owners first spot the missing two-dog booking?',
    options: ['Month 2', 'Month 4', 'Month 6'], answer: 2,
    why: 'A waterfall shows nothing working until testing in month 6, so the gap stays hidden until then.',
  },
};

// ---------- Week 3: from business need to requirements ----------
const years = [[1, 12, 30, 4], [2, 28, 0, 4], [3, 28, 0, 4]].map(([year, benefits, development, operations]) => ({ year, benefits, development, operations }));
const w3cash = tables('cash', table('pawtrail_app', ['year', 'benefits', 'development', 'operations'], years));
const steps = [['Application form', 20, false], ['ID check', 25, true], ['Reference call', 30, true], ['Trial walk', 60, false], ['Contract', 15, false]]
  .map(([step, minutes, independent]) => ({ step, minutes, independent }));
const w3onboard = tables('onboard', table('walker_onboarding', ['step', 'minutes'], steps));
const onboard = { table: 'walker_onboarding', elapsedHours: 80 };
const value = [
  ['The coordinator spends 6 hours less a week on phone bookings.', true],
  ['Owners trust the walkers more.', false],
  ['Missed walks fall from 9 to 2 a month.', true],
  ['Pawtrail looks more professional than its rivals.', false],
  ['€1,500 a year saved on printed booking forms.', true],
].map(([statement, measurable]) => ({ statement, measurable }));
const w3value = tables('value', table('business_value', ['statement'], value));
const valueRun = classifyAll('business_value', 'value', [{ ask: 'Can it be counted or measured?', when: { measurable: true }, then: 'Tangible' }], 'Intangible', { title: 'Tangible or intangible?' });
const week3 = {
  engine: lessonEngine({
    look: () => say('Three years of estimated benefits and costs for the Pawtrail app, in thousands of euros.'),
    lookOnboard: () => say('Taking on a new walker: five steps, and on average 10 working days from the form to the contract.'),
    lookValue: () => say('Five sentences from the system request. Which value can be measured?'),
    costBenefit: rate => inRange(rate, 0, 30, () => ['cashflow', { table: 'pawtrail_app', rate: rate / 100 }], 'a rate in percent'),
    onboardTime: () => ['duration', onboard], parallel: () => ['duration', { ...onboard, parallel: true }],
    value: () => ['classify', valueRun],
  }),
  segments: [
    { id: 'request', title: 'It starts with a business need', setup: w3value,
      say: ['Every project starts with a business need and a sponsor. At Pawtrail, the coordinator is drowning in phone bookings.', 'The sponsor writes a short system request: the need, the business requirements, the value, and any constraints.'],
      beginner: ['A sponsor is the person who wants the system and speaks for it. Here, the owner of Pawtrail.'],
      outcome: 'A system request has five parts: sponsor, need, requirements, value, constraints.' },
    { id: 'value', title: 'Tangible or intangible?', setup: w3value,
      say: ['Business value comes in two kinds. Sort each sentence with one question.'],
      run: { op: 'classify', args: [valueRun] },
      after: ['Give a number whenever one exists, and list the intangible benefits as well. They count, even without a number.'],
      outcome: 'Tangible value can be measured; intangible value is real but hard to measure.' },
    { id: 'cash', title: 'Should we build it?', setup: w3cash,
      say: ['Economic feasibility asks: should we build it? Here are three years of estimates.'],
      run: { op: 'cashflow', args: [{ table: 'pawtrail_app', rate: 0.1 }] },
      after: ['A positive ROI and NPV, and break-even before the end of year two. Economically, Pawtrail should build it.'],
      beginner: ['Development costs are paid once, while the app is built. Operational costs come back every year.'],
      outcome: 'ROI 61.9%, break-even after 1.92 years, NPV 17.9 at 10%.' },
    { id: 'duration', title: 'Where does the time go?', setup: w3onboard,
      say: ['Duration analysis compares the real work with the time a case actually takes.'],
      run: { op: 'duration', args: [onboard] },
      after: ['Two and a half hours of work take two working weeks. The application spends most of its life waiting.'],
      outcome: '150 minutes of work, 4800 minutes elapsed: 32 times longer.' },
    { id: 'parallel', title: 'Do the independent steps at once', setup: w3onboard,
      say: ['The ID check and the reference call do not depend on each other. What if they ran at the same time?'],
      run: { op: 'duration', args: [{ ...onboard, parallel: true }] },
      after: ['The longest chain drops from 150 to 125 minutes. The other cure is integration: one person does more of the steps.'],
      outcome: 'Parallelization shortens the chain; the total work stays the same.' },
  ],
  playground: {
    intro: 'Change the discount rate and watch the NPV move, run the onboarding analysis both ways, or sort the value statements.',
    kinds: [{ label: 'Cost-benefit', setup: w3cash, start: 'look', resetText: 'Back to the three-year estimate.' },
      { label: 'Walker onboarding', setup: w3onboard, start: 'lookOnboard' }, { label: 'Business value', setup: w3value, start: 'lookValue' }],
    fields: [{ name: 'rate', label: 'Discount rate (%)', value: 10 }],
    buttons: [{ op: 'costBenefit', label: 'Run the cost-benefit analysis', args: 'rate', kinds: 'cash' },
      { op: 'onboardTime', label: 'Duration analysis', kinds: 'onboard' }, { op: 'parallel', label: 'With parallel steps', kinds: 'onboard' },
      { op: 'value', label: 'Sort the statements', kinds: 'value' }],
  },
  predict: {
    setup: w3cash, run: { op: 'cashflow', args: [{ table: 'pawtrail_app', rate: 0.1 }] }, pauseAtLine: 2,
    question: 'ROI is done. Next comes break-even: the running total is −22 after year 1, and year 2 brings in a net 24. When does the app break even?',
    options: ['After 1.92 years', 'After exactly 2 years', 'After 3 years'], answer: 0,
    why: 'It needs 22 of year 2\'s 24, so 1 + 22 ÷ 24 = 1.92 years. The NPV comes next.',
  },
};

// ---------- Week 4: functional and nonfunctional requirements ----------
const reqs = [
  ['An owner books a walk for a chosen date and time.', 'process'],
  ['The system keeps each dog\'s vet phone number.', 'info'],
  ['The walker app runs on Android and iPhone.', 'where'],
  ['A booking is confirmed in 3 seconds or less.', 'speed'],
  ['Only the coordinator can refund a walk.', 'who'],
  ['Walk routes are stored according to data protection law.', 'law'],
  ['The system handles 300 bookings in the busiest hour.', 'speed'],
  ['A walker sends a walk report with a photo.', 'process'],
].map(([statement, kind]) => ({ statement, kind }));
const reqTests = [
  { ask: 'Does it name a process the system performs?', when: { kind: 'process' }, then: 'Functional' },
  { ask: 'Is it information the system keeps?', when: { kind: 'info' }, then: 'Functional' },
  { ask: 'Is it about where or on what the system runs?', when: { kind: 'where' }, then: 'Operational' },
  { ask: 'Is it about how fast, how many or how reliable?', when: { kind: 'speed' }, then: 'Performance' },
  { ask: 'Is it about who may see or do what?', when: { kind: 'who' }, then: 'Security' },
];
const w4reqs = tables('reqs', table('requirements', ['statement'], reqs));
const reqRun = classifyAll('requirements', 'type', reqTests, 'Cultural and political', { title: 'Functional, or which nonfunctional type?' });
const wishes = [
  ['The app is fast.', false, 'Fast for whom? A number makes it testable: a booking is confirmed in 3 seconds or less.'],
  ['The walker map refreshes every 30 seconds.', true, ''],
  ['The app is easy to use.', false, 'Make it checkable: a new owner books a first walk without help in under 4 minutes.'],
  ['Every screen is in Bosnian and English.', true, ''],
  ['The system is secure.', false, 'Say who may do what: only the coordinator can refund a walk.'],
].map(([wish, testable, why]) => ({ wish, testable, ...(why ? { why } : {}) }));
const w4wishes = tables('wishes', table('wishes', ['wish'], wishes));
const wishRun = classifyAll('wishes', 'verdict', [{ ask: 'Could a tester check it with a number or a clear yes or no?', when: { testable: true }, then: 'Requirement' }], 'Wish: rewrite it', { title: 'Requirement or wish?' });
const mixed = [{ part: 'Owners book a walk', kind: 'process' }, { part: '… using their Google account', kind: 'who' }];
const w4mixed = tables('mixed', table('one_sentence', ['part'], mixed));
const mixedRun = classifyAll('one_sentence', 'type', reqTests, 'Cultural and political', { title: 'One sentence, two requirements' });
const week4 = {
  engine: lessonEngine({
    look: () => say('Eight statements from the Pawtrail interviews. Pick one by its number, or sort them all.'),
    lookWishes: () => say('Five things people said they want. Which ones could a tester actually check?'),
    one: v => inRange(v, 1, 8, () => ['classify', { ...reqRun, only: v }], 'a statement'),
    all: () => ['classify', reqRun], wishes: () => ['classify', wishRun],
  }),
  segments: [
    { id: 'two-kinds', title: 'What it does, and what it is like', setup: w4reqs,
      say: ['A functional requirement says what the system does. A nonfunctional requirement says what it is like: where it runs, how fast, who may use it, which rules apply.', 'Users mostly talk about the first kind. The analyst has to ask about the second.'],
      beginner: ['Think of a car. "Carries five people" is a function. "Uses six litres per hundred kilometres" is a property.'],
      outcome: 'Functional: what the system does. Nonfunctional: its properties.' },
    { id: 'sort', title: 'The two-question test', setup: w4reqs,
      say: ['First question: does it name a process or information? If not, the second question picks the type.'],
      run: { op: 'classify', args: [reqRun] },
      after: ['Three functional, five nonfunctional, and every one of the four types appears at least once.'],
      outcome: 'Operational, performance, security, cultural and political: ask about all four on purpose.' },
    { id: 'only', title: 'The word "only"', setup: w4reqs,
      say: ['Statement five has a verb, refund. So is it functional?'],
      run: { op: 'classify', args: [{ ...reqRun, only: 5 }] },
      after: ['No. "Only" does not describe the refund. It limits who may do it, which makes it a security requirement.'],
      outcome: '"Only X can do Y" restricts an action: security.' },
    { id: 'split', title: 'One sentence, two requirements', setup: w4mixed,
      say: ['"Owners book a walk using their Google account." That sentence holds two requirements. Split it, then sort each half.'],
      run: { op: 'classify', args: [mixedRun] },
      after: ['One function and one security rule. Two requirements in one line means one of them gets lost in testing.'],
      outcome: 'Split mixed statements; one requirement per line.' },
    { id: 'wishes', title: 'Wishes are not requirements', setup: w4wishes,
      say: ['Fast, easy and secure sound like requirements. Can anyone test them?'],
      run: { op: 'classify', args: [wishRun] },
      after: ['Three wishes needed a number or a rule before anyone could test them. The client has to confirm those numbers.'],
      outcome: 'A requirement is clear, testable, single, and about the need.' },
  ],
  playground: {
    intro: 'Sort one statement by its number (1 to 8), sort them all, or check the wishes.',
    kinds: [{ label: 'Requirements', setup: w4reqs, start: 'look', resetText: 'Back to the eight statements.' }, { label: 'Wishes', setup: w4wishes, start: 'lookWishes' }],
    fields: [{ name: 'value', label: 'Statement', value: 5 }],
    buttons: [{ op: 'one', label: 'Sort statement', args: 'value', kinds: 'reqs' }, { op: 'all', label: 'Sort all eight', kinds: 'reqs' }, { op: 'wishes', label: 'Check every wish', kinds: 'wishes' }],
  },
  predict: {
    setup: w4reqs, run: { op: 'classify', args: [{ ...reqRun, only: 5 }] }, pauseAtLine: 0,
    question: '"Only the coordinator can refund a walk." It contains an action. What is it?',
    options: ['Functional', 'Security (nonfunctional)', 'Performance (nonfunctional)'], answer: 1,
    why: 'The word "only" limits who may act; it does not describe the refund itself. That is a security requirement.',
  },
};

// ---------- Week 5: use cases and use-case diagrams ----------
const ucNodes = [
  { id: 'b', type: 'boundary', x: 130, y: 12, w: 400, h: 300, label: 'Pawtrail' },
  { id: 'owner', type: 'actor', x: 60, y: 120, label: 'Owner' },
  { id: 'book', type: 'usecase', x: 260, y: 80, label: 'Book Walk' },
  { id: 'check', type: 'usecase', x: 435, y: 175, label: 'Check Walker\nAvailability' },
  { id: 'second', type: 'usecase', x: 245, y: 190, label: 'Add a\nSecond Dog' },
  { id: 'repeat', type: 'usecase', x: 345, y: 270, label: 'Book Repeat\nWalk' },
];
const w5uc = model('usecases', 640, 330, ucNodes, [assoc('owner', 'book')]);
const rel = (other, says) => ({ base: 'book', other, says });
const badNodes = [
  { id: 'b', type: 'boundary', x: 130, y: 12, w: 405, h: 300, label: 'Pawtrail' },
  { id: 'mia', type: 'actor', x: 60, y: 110, label: 'Mia', person: true },
  { id: 'coord', type: 'actor', x: 595, y: 110, label: 'Coordinator' },
  { id: 'walker', type: 'actor', x: 455, y: 245, label: 'Walker' },
  { id: 'book', type: 'usecase', x: 255, y: 70, label: 'Book Walk' },
  { id: 'pay', type: 'usecase', x: 255, y: 165, label: 'Take Payment' },
  { id: 'tap', type: 'usecase', x: 255, y: 260, label: 'Tap Pay Button', physical: true },
  { id: 'confirm', type: 'usecase', x: 448, y: 75, label: 'Send\nConfirmation' },
  { id: 'report', type: 'usecase', x: 440, y: 165, label: 'Write Walk\nReport' },
];
const badEdges = [assoc('mia', 'book'), assoc('mia', 'tap'), { from: 'pay', to: 'book', type: 'include', base: 'book' },
  { from: 'confirm', to: 'book', type: 'extend', always: true }, assoc('coord', 'walker')];
const w5bad = model('audit', 640, 330, badNodes, badEdges);
const ucChecks = { checks: ['actorsOutside', 'actorsAreRoles', 'noActorToActor', 'goalNames', 'useCaseHasActor', 'includeDirection', 'extendIsOptional'], title: 'Check a first-draft diagram' };
const candidates = [['Dog owner', 'role'], ['Mia Kurt', 'person'], ['The bookings database', 'inside'], ['Card payment service', 'system'],
  ['Pawtrail\'s investor', 'stakeholder'], ['Walker', 'role'], ['SMS gateway', 'system']].map(([candidate, is]) => ({ candidate, is }));
const w5cands = tables('candidates', table('candidates', ['candidate'], candidates));
const candRun = classifyAll('candidates', 'verdict', [
  { ask: 'Is it one specific person?', when: { is: 'person' }, then: 'Not an actor: use the role' },
  { ask: 'Is it part of the system itself?', when: { is: 'inside' }, then: 'Not an actor: it is inside' },
  { ask: 'Does it never use the system?', when: { is: 'stakeholder' }, then: 'Stakeholder, not an actor' },
  { ask: 'Is it another system outside ours?', when: { is: 'system' }, then: 'Actor (external system)' },
], 'Actor (role)', { title: 'Can it be an actor?' });
const week5 = {
  engine: lessonEngine({
    look: () => say('Part of Pawtrail\'s use-case diagram. Choose how each use case relates to Book Walk.'),
    lookBad: () => say('A first draft with several mistakes. Run the checklist.'),
    lookCands: () => say('Seven candidates from the interviews. Which of them can be actors?'),
    include: () => ['relate', rel('check', 'always')], extend: () => ['relate', rel('second', 'sometimes')], gen: () => ['relate', rel('repeat', 'kind')],
    runChecks: () => ['audit', ucChecks], candidates: () => ['classify', candRun],
  }),
  segments: [
    { id: 'diagram', title: 'Who, and what for', setup: w5uc,
      say: ['A use-case diagram shows two things: who uses the system, and what it does for them.', 'Actors are roles, drawn outside the box. Use cases are goals, drawn as ovals inside it.'],
      beginner: ['The box is the system boundary. Anything inside is what we build; anything outside talks to it.'],
      outcome: 'Actors outside the boundary, verb-noun goals inside.' },
    { id: 'include', title: 'Include: every time', setup: w5uc,
      say: ['Booking a walk always checks whether a walker is free.'],
      run: { op: 'relate', args: [rel('check', 'always')] },
      after: ['The arrow points to the shared piece. Read it as: Book Walk always uses Check Walker Availability.'],
      outcome: 'Include: always; arrow from the base to the included use case.' },
    { id: 'extend', title: 'Extend: only sometimes', setup: w5uc,
      say: ['Adding a second dog happens only when an owner has two dogs.'],
      run: { op: 'relate', args: [rel('second', 'sometimes')] },
      after: ['This arrow points the other way, back to the base. That direction is the most common mistake on exams.'],
      outcome: 'Extend: sometimes; arrow from the extension to the base.' },
    { id: 'gen', title: 'Generalization: a kind of', setup: w5uc,
      say: ['A repeat walk is a special kind of booking: same steps, plus a schedule.'],
      run: { op: 'relate', args: [rel('repeat', 'kind')] },
      after: ['A hollow triangle at the general use case. Always, sometimes, a kind of: that test picks the relationship.'],
      outcome: 'Generalization: a kind of; triangle at the general element.' },
    { id: 'actors', title: 'Can it be an actor?', setup: w5cands,
      say: ['Interviews produce names of all kinds. Only roles and outside systems are actors.'],
      run: { op: 'classify', args: [candRun] },
      after: ['A stakeholder can affect the system without ever using it. An actor has to interact with it.'],
      outcome: 'An actor is a role or an external system, never a person or a part of the system.' },
    { id: 'audit', title: 'Check the draft', setup: w5bad,
      say: ['Here is a first draft. Let the checklist read it, one rule at a time.'],
      run: { op: 'audit', args: [ucChecks] },
      after: ['Eight problems. Notice that the reversed include also left Take Payment with no actor at all.'],
      outcome: 'Check every diagram against the checklist before anyone else reads it.' },
  ],
  playground: {
    intro: 'Add each relationship to Book Walk, run the checklist on the faulty draft, or sort the actor candidates.',
    kinds: [{ label: 'Book Walk', setup: w5uc, start: 'look', resetText: 'Back to Book Walk with no relationships.' },
      { label: 'Faulty draft', setup: w5bad, start: 'lookBad' }, { label: 'Actor candidates', setup: w5cands, start: 'lookCands' }],
    buttons: [{ op: 'include', label: 'Always: check availability', kinds: 'usecases' }, { op: 'extend', label: 'Sometimes: second dog', kinds: 'usecases' },
      { op: 'gen', label: 'A kind of: repeat walk', kinds: 'usecases' }, { op: 'runChecks', label: 'Run the checklist', kinds: 'audit' },
      { op: 'candidates', label: 'Sort the candidates', kinds: 'candidates' }],
  },
  predict: {
    setup: w5bad, run: { op: 'audit', args: [ucChecks] }, pauseAtLine: 1,
    question: 'The checklist has just flagged Mia, a person instead of a role. Next rule: no line joins two actors. How many lines break it?',
    options: ['None', 'One: Coordinator to Walker', 'Two'], answer: 1,
    why: 'Associations connect one actor to one use case. The Coordinator to Walker line joins two actors, so it is flagged.',
  },
};

// ---------- Week 6: activity diagrams and use-case descriptions ----------
const actNodes = [
  { id: 's', type: 'start', x: 280, y: 25 },
  { id: 'recv', type: 'action', x: 280, y: 80, w: 160, h: 42, label: 'Receive Request', say: 'Receive Request: an owner asks for a walk on Saturday at ten.' },
  { id: 'dec', type: 'decision', x: 280, y: 150, short: 'walker free?', label: 'Is a walker free at that time?' },
  { id: 'wait', type: 'action', x: 105, y: 150, w: 150, h: 42, label: 'Add to Waitlist', say: 'Add to Waitlist: nobody is free, so the request waits.' },
  { id: 'fe', type: 'flowEnd', x: 105, y: 230 },
  { id: 'fork', type: 'fork', x: 280, y: 215, w: 230, h: 8 },
  { id: 'notify', type: 'action', x: 170, y: 280, w: 150, h: 42, label: 'Notify Owner', say: 'Notify Owner: the walk is confirmed.' },
  { id: 'block', type: 'action', x: 395, y: 280, w: 150, h: 42, label: 'Block Calendar', say: 'Block Calendar: the walker\'s ten o\'clock slot is taken.' },
  { id: 'join', type: 'join', x: 280, y: 345, w: 230, h: 8 },
  { id: 'deposit', type: 'action', x: 280, y: 400, w: 150, h: 42, label: 'Take Deposit', say: 'Take Deposit: only now that both parallel steps are done.' },
  { id: 'e', type: 'end', x: 280, y: 455 },
];
const actEdges = [flow('s', 'recv'), flow('recv', 'dec'), flow('dec', 'fork', 'yes'), flow('dec', 'wait', 'no'), flow('wait', 'fe'),
  flow('fork', 'notify'), flow('fork', 'block'), flow('notify', 'join'), flow('block', 'join'), flow('join', 'deposit'), flow('deposit', 'e')];
const w6act = model('activity', 560, 480, actNodes, actEdges);
const flawNodes = [
  { id: 's', type: 'start', x: 50, y: 50 },
  { id: 'recv', type: 'action', x: 175, y: 50, w: 150, h: 42, label: 'Receive Request' },
  { id: 'dec', type: 'decision', x: 320, y: 50, short: 'walker free?', label: 'Is a walker free?' },
  { id: 'assign', type: 'action', x: 320, y: 150, w: 150, h: 42, label: 'Assign Walker' },
  { id: 'wait', type: 'action', x: 480, y: 150, w: 140, h: 42, label: 'Add to Waitlist' },
  { id: 'invoice', type: 'action', x: 175, y: 240, w: 150, h: 42, label: 'Send Invoice' },
  { id: 'e', type: 'end', x: 480, y: 240 },
];
const flawEdges = [flow('s', 'recv'), flow('recv', 'dec'), flow('dec', 'assign', 'yes'), flow('dec', 'wait'), flow('wait', 'e'), flow('invoice', 'e')];
const w6flaw = model('flawed', 580, 280, flawNodes, flawEdges);
const actChecks = { checks: ['noBlackHoles', 'noMiracles', 'guardedDecisions'], title: 'Check the activity diagram' };
const week6 = {
  engine: lessonEngine({
    look: () => say('Handling a walk request, as an activity diagram. Choose whether a walker is free.'),
    lookFlaw: () => say('A faulty draft of the same process. Follow the token, or run the checks.'),
    yes: () => ['flow', { guards: { dec: 'yes' } }], no: () => ['flow', { guards: { dec: 'no' } }],
    flawFlow: () => ['flow', { guards: { dec: 'yes' }, title: 'Follow the token through the draft' }], runChecks: () => ['audit', actChecks],
  }),
  segments: [
    { id: 'symbols', title: 'A process, step by step', setup: w6act,
      say: ['An activity diagram shows one process from start to finish. This one handles a walk request at Pawtrail.', 'Rounded boxes are actions, the diamond is a decision, and the black bars split and rejoin parallel work.'],
      beginner: ['A token is an imaginary marker. Following it shows exactly what happens, and in which order.'],
      outcome: 'Actions, a decision, a fork and a join, from the initial to the final node.' },
    { id: 'yes', title: 'Decision, then fork and join', setup: w6act,
      say: ['Saturday at ten, and a walker is free. Follow the token.'],
      run: { op: 'flow', args: [{ guards: { dec: 'yes' } }] },
      after: ['A decision picks one path. A fork runs both paths at once, and the join waits until every one of them has arrived.'],
      outcome: 'Decision: one path. Fork: all paths in parallel. Join: wait for all.' },
    { id: 'no', title: 'Flow final, not activity final', setup: w6act,
      say: ['Now nobody is free.'],
      run: { op: 'flow', args: [{ guards: { dec: 'no' } }] },
      after: ['The circle with a cross stops only this path. The bullseye at the bottom would have stopped the whole activity.'],
      outcome: 'Flow final stops one path; activity final stops everything.' },
    { id: 'blackhole', title: 'A black hole', setup: w6flaw,
      say: ['A faulty draft. Follow the token when a walker is free.'],
      run: { op: 'flow', args: [{ guards: { dec: 'yes' }, title: 'Follow the token through the draft' }] },
      after: ['Assign Walker has no way out, so the process can never finish. That is called a black hole.'],
      outcome: 'Black hole: an activity with inputs but no outputs.' },
    { id: 'checks', title: 'Check the draft', setup: w6flaw,
      say: ['Three checks catch most mistakes in activity diagrams.'],
      run: { op: 'audit', args: [actChecks] },
      after: ['Send Invoice can never start, because nothing leads to it: a miracle. And one arrow out of the decision has no guard.', 'Next, the same steps become the normal flow of events in a use-case description.'],
      outcome: 'Miracle: outputs but no inputs. Every arrow out of a decision needs a guard.' },
  ],
  playground: {
    intro: 'Run the request with a free walker or without one, or test the faulty draft.',
    kinds: [{ label: 'Walk request', setup: w6act, start: 'look', resetText: 'Back to the walk request.' }, { label: 'Faulty draft', setup: w6flaw, start: 'lookFlaw' }],
    buttons: [{ op: 'yes', label: 'Walker free: yes', kinds: 'activity' }, { op: 'no', label: 'Walker free: no', kinds: 'activity' },
      { op: 'flawFlow', label: 'Follow the token', kinds: 'flawed' }, { op: 'runChecks', label: 'Run the checks', kinds: 'flawed' }],
  },
  predict: {
    setup: w6act, run: { op: 'flow', args: [{ guards: { dec: 'yes' } }] }, pauseAtLine: 4,
    question: 'One token has reached the join; the other is still at Block Calendar. What does the join do with this token?',
    options: ['Lets it through to Take Deposit', 'Holds it until the second token arrives', 'Stops the whole activity'], answer: 1,
    why: 'A join waits for a token on every incoming arrow. Only when Block Calendar is done does one token continue.',
  },
};

// ---------- Week 7: class and object diagrams ----------
const words = [['owner', 'common'], ['books', 'doing'], ['walk', 'common'], ['Rex', 'proper'], ['shy', 'adjective'], ['is a', 'being'], ['has', 'having']]
  .map(([word, kind]) => ({ word, kind }));
const w7words = tables('words', table('story_words', ['word'], words));
const wordRun = classifyAll('story_words', 'suggests', [
  { ask: 'Is it a name for one specific thing?', when: { kind: 'proper' }, then: 'Object (an instance)' },
  { ask: 'Is it a doing verb?', when: { kind: 'doing' }, then: 'Operation' },
  { ask: 'Is it a being verb (is a)?', when: { kind: 'being' }, then: 'Generalization' },
  { ask: 'Is it a having verb (has)?', when: { kind: 'having' }, then: 'Association or aggregation' },
  { ask: 'Does it describe a quality?', when: { kind: 'adjective' }, then: 'Attribute' },
], 'Class', { title: 'Text analysis' });
const pairs = [['LeadWalker and Walker', 'kind'], ['Route and Walk', 'part'], ['Owner and Dog', 'other'], ['PuppyWalk and Walk', 'kind'], ['Walker and Walk', 'other']]
  .map(([pair, test]) => ({ pair, test }));
const w7pairs = tables('pairs', table('class_pairs', ['pair'], pairs));
const pairRun = classifyAll('class_pairs', 'relationship', [
  { ask: 'Can the first stand in for the second everywhere (a-kind-of)?', when: { test: 'kind' }, then: 'Generalization' },
  { ask: 'Is the first a part of the second (a-part-of)?', when: { test: 'part' }, then: 'Aggregation' },
], 'Association', { title: 'Which relationship?' });
const dogs = ['rex', 'luna', 'bo', 'kiki'];
const objNodes = [
  { id: 'Owner', type: 'class', x: 95, y: 60, label: 'Owner', lines: ['name', 'phone'] },
  { id: 'Dog', type: 'class', x: 320, y: 60, label: 'Dog', lines: ['name', 'size'] },
  { id: 'Walk', type: 'class', x: 545, y: 60, label: 'Walk', lines: ['date', 'minutes'] },
  { id: 'mia', type: 'object', x: 80, y: 205, w: 116, h: 30, label: 'mia', of: 'Owner' },
  { id: 'w1', type: 'object', x: 545, y: 205, w: 116, h: 30, label: 'w1', of: 'Walk' },
  ...dogs.map((d, i) => ({ id: d, type: 'object', x: 170 + i * 125, y: 305, w: 110, h: 30, label: d, of: 'Dog' })),
];
const objEdges = [assoc('Walk', 'Dog', { mult: { from: '0..*', to: '1..3' } }), assoc('Owner', 'Dog', { mult: { from: '1', to: '1..*' } }),
  ...dogs.map(d => ({ from: 'mia', to: d, type: 'link' })), ...dogs.map(d => ({ from: 'w1', to: d, type: 'link' }))];
const w7objects = model('objects', 660, 340, objNodes, objEdges);
const week7 = {
  engine: lessonEngine({
    look: () => say('A class diagram on top and one example underneath: Mia, her four dogs, and one walk.'),
    lookWords: () => say('Words from a story: "An owner books a walk. Rex is a shy dog. A lead walker is a walker. Every walk has a route."'),
    lookPairs: () => say('Five pairs of Pawtrail classes. How is each pair related?'),
    check: () => ['multiplicity', {}],
    dogs: n => inRange(n, 0, 4, () => ['multiplicity', { set: { from: 'w1', of: 'Dog', count: n } }], 'a number of dogs'),
    words: () => ['classify', wordRun], pairs: () => ['classify', pairRun],
  }),
  segments: [
    { id: 'what', title: 'What the system knows', setup: w7objects,
      say: ['The functional model shows what the system does. The structural model shows what it knows: the people, places and things, and how they are related.', 'Each class has a name, attributes and, later, operations.'],
      beginner: ['A class is a template, like Dog. An object is one real example, like Rex.'],
      outcome: 'A structural model: classes, attributes, operations and relationships.' },
    { id: 'words', title: 'Finding classes in a story', setup: w7words,
      say: ['One way to find classes is text analysis: read the story and ask what kind of word each one is.'],
      run: { op: 'classify', args: [wordRun] },
      after: ['A quick first draft, not the final answer. Brainstorming and CRC cards then challenge every candidate.'],
      outcome: 'Common noun: class. Proper noun: object. Doing verb: operation. Adjective: attribute.' },
    { id: 'pairs', title: 'Three kinds of relationships', setup: w7pairs,
      say: ['Classes relate in three ways: a-kind-of, a-part-of, and everything else.'],
      run: { op: 'classify', args: [pairRun] },
      after: ['The test for a-kind-of is substitution: wherever a Walker is expected, a LeadWalker must fit.'],
      outcome: 'Generalization (a-kind-of), aggregation (a-part-of), association (the rest).' },
    { id: 'mult', title: 'Test the diagram with an example', setup: w7objects,
      say: ['Multiplicities say how many. A walk has one to three dogs; an owner has at least one dog.', 'An object diagram is one concrete example. Does this one fit?'],
      run: { op: 'multiplicity', args: [{}] },
      after: ['Walk w1 has four dogs, and the class diagram allows three at most. One of the two must change.'],
      outcome: 'Each object\'s links must fall inside the multiplicity at the far end.' },
    { id: 'fix', title: 'Three dogs fit', setup: w7objects,
      say: ['Take one dog off the walk and check again.'],
      run: { op: 'multiplicity', args: [{ set: { from: 'w1', of: 'Dog', count: 3 } }] },
      after: ['Everything fits, and Kiki simply has no walk today, which zero-to-many allows.', 'When you cannot draw a valid example, the class diagram is wrong.'],
      outcome: 'If the example cannot be drawn, the class diagram is wrong.' },
  ],
  playground: {
    intro: 'Put 0 to 4 dogs on walk w1 and check the multiplicities, or sort the story words and the class pairs.',
    kinds: [{ label: 'Classes and objects', setup: w7objects, start: 'look', resetText: 'Back to Mia, four dogs and one walk.' },
      { label: 'Story words', setup: w7words, start: 'lookWords' }, { label: 'Class pairs', setup: w7pairs, start: 'lookPairs' }],
    fields: [{ name: 'value', label: 'Dogs on walk w1', value: 4 }],
    buttons: [{ op: 'dogs', label: 'Check with that many dogs', args: 'value', kinds: 'objects' }, { op: 'check', label: 'Check as drawn', kinds: 'objects' },
      { op: 'words', label: 'Analyze the words', kinds: 'words' }, { op: 'pairs', label: 'Sort the pairs', kinds: 'pairs' }],
  },
  predict: {
    setup: w7objects, run: { op: 'multiplicity', args: [{}] }, pauseAtLine: 0,
    question: 'The first object to check is walk w1, linked to four dogs. Each Walk needs 1..3 dogs. Does w1 fit?',
    options: ['Yes', 'No: four is more than three', 'It depends on the owner'], answer: 1,
    why: 'The multiplicity at the Dog end of Walk–Dog is 1..3, so a walk may have one, two or three dogs, never four.',
  },
};

// ---------- Week 8: sequence and communication diagrams, CRUDE ----------
const life = (id, x, label, extra = {}) => ({ id, type: 'lifeline', x, y: 50, label, end: 385, ...extra });
const msg = (from, to, y, label, extra = {}) => ({ from, to, y, label, type: 'call', ...extra });
const ret = (from, to, y, label, extra = {}) => ({ from, to, y, label, type: 'return', ...extra });
const dogLoop = { id: 'loop', type: 'frame', x: 130, y: 115, w: 270, h: 82, label: 'loop [for each dog]' };
const seqStart = [
  msg('owner', 'sched', 100, 'bookWalk(date, dogs)', { seq: 1, say: 'Mia asks the scheduler for a walk on Saturday at ten.' }),
  msg('sched', 'dog', 152, 'getSize()', { seq: 2, loop: true, say: 'The scheduler asks the dog for its size: big dogs need a walker who can handle them.' }),
  ret('dog', 'sched', 182, 'size', { loop: true, say: 'The size comes back.' }),
  msg('sched', 'walker', 225, 'findFreeWalker(date, sizes)', { seq: 3, say: 'The scheduler looks for a walker who is free at ten and fits the dogs.' }),
];
const w8free = model('free', 680, 400, [life('owner', 60, 'anOwner', { actor: true }), life('sched', 200, ':Scheduler'), life('dog', 330, ':Dog'), life('walker', 460, ':Walker'),
  life('walk', 600, 'aWalk: Walk', { y: 295 }), dogLoop], [...seqStart,
  ret('walker', 'sched', 255, 'rami', { say: 'Rami is free.' }),
  { from: 'sched', to: 'walk', y: 295, label: 'create(date, dogs, rami)', type: 'create', seq: 4, say: 'The scheduler creates the walk. Its box sits lower, because it did not exist before this moment.' },
  ret('sched', 'owner', 350, 'confirmation', { say: 'The confirmation goes back to Mia.' })]);
const w8busy = model('busy', 680, 400, [life('owner', 60, 'anOwner', { actor: true }), life('sched', 200, ':Scheduler'), life('dog', 330, ':Dog'), life('walker', 460, ':Walker'),
  life('wait', 600, ':Waitlist'), dogLoop], [...seqStart,
  ret('walker', 'sched', 255, 'nobody', { say: 'Nobody is free at ten.' }),
  msg('sched', 'wait', 295, 'addRequest(date, dogs)', { seq: 4, say: 'The scheduler puts the request on the waitlist.' }),
  ret('wait', 'sched', 320, 'place 3', { say: 'Mia\'s request is third in line.' }),
  ret('sched', 'owner', 355, 'waitlisted, place 3', { say: 'Mia hears that she is on the waitlist, in third place.' })]);
const commNodes = [
  { id: 'owner', type: 'box', x: 95, y: 150, w: 110, h: 34, label: 'anOwner' },
  { id: 'sched', type: 'box', x: 330, y: 150, w: 130, h: 34, label: ':Scheduler' },
  { id: 'dog', type: 'box', x: 330, y: 40, w: 110, h: 34, label: ':Dog' },
  { id: 'walker', type: 'box', x: 570, y: 150, w: 110, h: 34, label: ':Walker' },
  { id: 'walk', type: 'box', x: 330, y: 265, w: 130, h: 34, label: 'aWalk: Walk' },
];
const w8comm = model('comm', 660, 300, commNodes, [
  { from: 'owner', to: 'sched', type: 'call', seq: 1, label: 'bookWalk(…)', say: 'Mia asks the scheduler for a walk.' },
  { from: 'sched', to: 'dog', type: 'call', seq: '*2', label: 'getSize()', loop: true, say: 'The scheduler asks each dog for its size. The asterisk says this repeats.' },
  { from: 'sched', to: 'walker', type: 'call', seq: 3, label: 'findFreeWalker(…)', say: 'The scheduler finds a free walker.' },
  { from: 'sched', to: 'walk', type: 'call', seq: 4, label: 'create(…)', say: 'The scheduler creates the walk.' },
]);
const crudeRows = [
  ['bookWalk(date, dogs)', 'Owner', 'Scheduler', 'E'], ['getSize()', 'Scheduler', 'Dog', 'R'], ['findFreeWalker(date, sizes)', 'Scheduler', 'Walker', 'R'],
  ['create(date, dogs, walker)', 'Scheduler', 'Walk', 'C'], ['addRequest(date, dogs)', 'Scheduler', 'Waitlist', 'U'], ['openWaitlist(date)', 'Coordinator', 'Waitlist', 'C'],
  ['registerDog(name, size)', 'Owner', 'Dog', 'C'], ['changeTime(time)', 'Owner', 'Walk', 'U'], ['cancel()', 'Owner', 'Walk', 'D'],
  ['start()', 'Walker', 'Walk', 'U'], ['finish(minutes)', 'Walker', 'Walk', 'U'],
].map(([message, from, to, letter]) => ({ message, from, to, letter }));
const w8crude = tables('crude', table('messages', ['message', 'from', 'to', 'letter'], crudeRows));
const crudeArgs = { table: 'messages', classes: [['Owner', 'actor'], ['Coordinator', 'actor'], ['Walker', 'class'], ['Scheduler', 'control'], ['Dog', 'class'], ['Walk', 'class'], ['Waitlist', 'class']].map(([name, kind]) => ({ name, kind })) };
const playDogs = n => inRange(n, 1, 3, () => ['play', { times: n, each: 'dog' }], 'a number of dogs');
const week8 = {
  engine: lessonEngine({
    look: () => say('Booking a walk when a walker is free: one scenario, one instance sequence diagram.'),
    lookBusy: () => say('The same use case, another scenario: nobody is free, so the request goes on the waitlist.'),
    lookComm: () => say('The free-walker scenario again, drawn as a communication diagram.'),
    lookCrude: () => say('Eleven messages from Pawtrail\'s sequence diagrams. Each one is a create, read, update, delete or execute.'),
    dogs: playDogs, fill: () => ['crude', crudeArgs],
  }),
  segments: [
    { id: 'views', title: 'How objects work together', setup: w8free,
      say: ['Use cases say what the system does, and the class diagram what it knows. Behavioral models show how the objects work together over time.', 'A sequence diagram puts the actor and the objects across the top. Time runs down the dashed lifelines.'],
      beginner: ['A message is one object asking another to do something, like calling a function.'],
      outcome: 'Actors and objects across the top, lifelines down, messages in time order.' },
    { id: 'free', title: 'One scenario, message by message', setup: w8free,
      say: ['Mia books a walk for her two dogs, and a walker is free.'],
      run: { op: 'play', args: [{ times: 2, each: 'dog' }] },
      after: ['Solid arrows are calls, dashed arrows are the answers. The loop frame repeats its messages once for each dog.'],
      outcome: 'Calls are solid, returns dashed, and a loop frame repeats its messages.' },
    { id: 'busy', title: 'Another scenario, another diagram', setup: w8busy,
      say: ['Same use case, but this time nobody is free.'],
      run: { op: 'play', args: [{ times: 2, each: 'dog' }] },
      after: ['Each path through the activity diagram is a scenario, and each scenario gets its own instance sequence diagram. That keeps every diagram simple enough to check.'],
      outcome: 'One instance sequence diagram per scenario.' },
    { id: 'comm', title: 'The same messages, around the links', setup: w8comm,
      say: ['A communication diagram shows the same messages, but there is no time line. The numbers give the order.'],
      run: { op: 'play', args: [{ times: 2, each: 'dog' }] },
      after: ['A sequence diagram is best for checking the order step by step. A communication diagram is best for seeing who works with whom.'],
      outcome: 'Same messages: numbered, drawn on the links, an asterisk for repetition.' },
    { id: 'crude', title: 'The CRUDE matrix', setup: w8crude,
      say: ['Now collect every message from every sequence diagram into one matrix. The row sends, the column receives.'],
      run: { op: 'crude', args: [crudeArgs] },
      after: ['Two findings. Nothing creates a walker, so a use case like Register Walker is missing. And a walk is created, updated and deleted from many places, so it deserves a state machine next week.'],
      outcome: 'Every class needs a C. Many C, U, D entries mean a complex object.' },
  ],
  playground: {
    intro: 'Play either scenario with 1 to 3 dogs, see the communication diagram, or fill the CRUDE matrix.',
    kinds: [{ label: 'Walker free', setup: w8free, start: 'look', resetText: 'Back to the free-walker scenario.' }, { label: 'Nobody free', setup: w8busy, start: 'lookBusy' },
      { label: 'Communication', setup: w8comm, start: 'lookComm' }, { label: 'CRUDE matrix', setup: w8crude, start: 'lookCrude' }],
    fields: [{ name: 'value', label: 'Dogs', value: 2 }],
    buttons: [{ op: 'dogs', label: 'Play the messages', args: 'value', kinds: 'free busy comm' }, { op: 'fill', label: 'Fill the matrix', kinds: 'crude' }],
  },
  predict: {
    setup: w8free, run: { op: 'play', args: [{ times: 2, each: 'dog' }] }, pauseAtLine: 4,
    question: 'Mia books a walk for two dogs. How many getSize() messages will the scheduler send?',
    options: ['One: the frame is drawn once', 'Two: one for each dog', 'Three: the maximum'], answer: 1,
    why: 'A loop frame is drawn once but runs once per round of its condition, here once for each of the two dogs.',
  },
};

// ---------- Week 9: state machines, packages, composite structure ----------
const st = (id, x, y, label) => ({ id, type: 'state', x, y, w: 132, h: 40, label });
const tr = (from, to, event, extra = {}) => ({ from, to, type: 'flow', ...(event ? { event } : {}), ...extra });
const walkStates = [
  { id: 's', type: 'start', x: 40, y: 60 }, st('req', 160, 60, 'Requested'), st('sch', 370, 60, 'Scheduled'), st('prog', 600, 60, 'In Progress'),
  st('comp', 600, 175, 'Completed'), st('paid', 330, 175, 'Paid'), st('due', 600, 290, 'Payment Due'), st('canc', 160, 175, 'Cancelled'),
  { id: 'e1', type: 'end', x: 330, y: 290 }, { id: 'e2', type: 'end', x: 160, y: 290 },
];
const walkTr = [tr('s', 'req'), tr('req', 'sch', 'assign', { op: 'assignWalker' }), tr('req', 'canc', 'cancel', { op: 'cancel' }), tr('sch', 'canc', 'cancel', { op: 'cancel' }),
  tr('sch', 'prog', 'start', { op: 'start' }), tr('prog', 'comp', 'finish', { op: 'finish' }), tr('comp', 'paid', 'charge', { guard: 'card ok', op: 'charge' }),
  tr('comp', 'due', 'charge', { guard: 'card declined', op: 'charge' }), tr('due', 'paid', 'pay', { op: 'pay' }), tr('paid', 'e1', '1 year passes'), tr('canc', 'e2', '1 year passes')];
const w9walk = model('walk', 680, 320, walkStates, walkTr);
const happy = ['assign', 'start', 'finish', 'charge [card ok]', '1 year passes'];
const early = ['assign', 'finish', 'start', 'finish'];
const declined = ['assign', 'start', 'finish', 'charge [card declined]', 'pay'];
const draftStates = [
  { id: 's', type: 'start', x: 40, y: 60 }, st('req', 160, 60, 'Requested'), st('sch', 360, 60, 'Scheduled'), st('del', 570, 60, 'Delayed'),
  st('re', 360, 175, 'Reassigning'), st('prog', 570, 175, 'In Progress'), st('ref', 160, 175, 'Refunded'), { id: 'e', type: 'end', x: 360, y: 275 },
];
const w9draft = model('draft', 680, 300, draftStates, [tr('s', 'req'), tr('req', 'sch', 'assign'),
  tr('sch', 'del', 'walker late', { guard: '≤ 15 min', range: [0, 15] }), tr('sch', 're', 'walker late', { guard: '≥ 15 min', range: [15, 999] }),
  tr('del', 'prog', 'start'), tr('prog', 'e', 'finish'), tr('ref', 'e', 'close')]);
const smChecks = { checks: ['noBlackHoles', 'noMiracles', 'noOverlap'], title: 'Check the state machine' };
const pairs9 = [['Puppy and Adult (a dog)', 'changes'], ['Requested and Scheduled (a walk)', 'changes'], ['Owner and Walker (a person)', 'kind'],
  ['New and Experienced (a walker)', 'changes'], ['CardPayment and VoucherPayment', 'kind']].map(([pair, over]) => ({ pair, over }));
const w9pairs = tables('pairs', table('candidates', ['pair'], pairs9));
const pairRun9 = classifyAll('candidates', 'model as', [
  { ask: 'Does one object move from one to the other over time?', when: { over: 'changes' }, then: 'States of one class' },
], 'Subclasses', { title: 'States or subclasses?' });
const layer = (id, y, label) => ({ id, type: 'frame', x: 10, y, w: 640, h: 90, label });
const pkg = (id, x, y, label) => ({ id, type: 'package', x, y, w: 140, h: 44, label });
const dep = (from, to) => ({ from, to, type: 'dep' });
const pkgNodes = [layer('hci', 8, 'HCI layer'), layer('pd', 108, 'Problem domain layer'), layer('dm', 208, 'Data management layer'), layer('fd', 308, 'Foundation layer'),
  pkg('screens', 330, 60, 'Booking Screens'), pkg('people', 120, 160, 'People'), pkg('walks', 330, 160, 'Walks'), pkg('dogs', 540, 160, 'Dogs'),
  pkg('dam', 330, 260, 'Walk DAM'), pkg('base', 540, 360, 'Date & Money')];
const pkgEdges = [dep('screens', 'walks'), dep('walks', 'people'), dep('walks', 'dogs'), dep('dam', 'walks'), dep('walks', 'base')];
const w9pkgs = model('packages', 660, 405, pkgNodes, pkgEdges);
const w9bad = model('badPackages', 660, 405, pkgNodes, [...pkgEdges.filter(e => e.from !== 'dam'), { ...dep('walks', 'dam') }]);
const w9comp = model('composite', 560, 250, [{ id: 'gw', type: 'frame', x: 15, y: 15, w: 530, h: 220, label: 'GroupWalk' },
  { id: 'lead', type: 'box', x: 125, y: 90, w: 170, h: 40, label: 'leader : Walker [1]' },
  { id: 'dogs', type: 'box', x: 435, y: 90, w: 170, h: 40, label: 'dogs : Dog [2..3]' },
  { id: 'route', type: 'box', x: 280, y: 185, w: 170, h: 40, label: 'route : Route [1]' }],
[{ from: 'lead', to: 'dogs', type: 'link' }, { from: 'lead', to: 'route', type: 'link' }]);
const week9 = {
  engine: lessonEngine({
    look: () => say('The life of one Pawtrail walk, as a behavioral state machine.'),
    lookDraft: () => say('A faulty draft of the walk\'s state machine. Run the checks.'),
    lookPairs: () => say('Five pairs. Is each pair two states of one class, or two subclasses?'),
    lookPkgs: () => say('Pawtrail\'s classes grouped into packages on four layers. A dashed arrow means "depends on".'),
    lookBad: () => say('A faulty draft: here the Walks package depends on the data management layer.'),
    happy: () => ['events', { events: happy }], declined: () => ['events', { events: declined }], cancel: () => ['events', { events: ['assign', 'cancel', '1 year passes'] }],
    early: () => ['events', { events: early }], runChecks: () => ['audit', smChecks], sortPairs: () => ['classify', pairRun9],
    changeWalks: () => ['ripple', { changed: 'walks' }], changeDam: () => ['ripple', { changed: 'dam' }], changeBase: () => ['ripple', { changed: 'base' }],
  }),
  segments: [
    { id: 'life', title: 'One object, its whole life', setup: w9walk,
      say: ['A sequence diagram follows one scenario across many objects. A behavioral state machine follows one object across all the use cases that touch it.', 'Last week, the walk had the most creates, updates and deletes. So here is the life of one walk.'],
      beginner: ['A state is what the object is like at one moment, for example Scheduled. An event is what makes it change, for example the walker pressing Start.'],
      outcome: 'States, events, transitions, guards: one object over its lifetime.' },
    { id: 'happy', title: 'Events move the object', setup: w9walk,
      say: ['A walk is booked, assigned, walked and paid. Send the events one by one.'],
      run: { op: 'events', args: [{ events: happy }] },
      after: ['A guard in brackets decides between two transitions for the same event: the card is accepted or declined, never both. And "one year passes" is an event too: time passing can change an object.'],
      outcome: 'An event moves the object along a transition whose guard holds.' },
    { id: 'early', title: 'An event that does not fit', setup: w9walk,
      say: ['Now the walker presses Finish before pressing Start.'],
      run: { op: 'events', args: [{ events: early }] },
      after: ['No transition leaves Scheduled with "finish", so nothing happens. If the business says that should be possible, the diagram is missing a transition.'],
      outcome: 'Only events with a transition from the current state change it.' },
    { id: 'checks', title: 'Check a draft', setup: w9draft,
      say: ['A faulty draft. Three checks catch the usual mistakes.'],
      run: { op: 'audit', args: [smChecks] },
      after: ['Reassigning is a black hole: a walk gets in and never out. Refunded is a miracle: nothing ever leads to it. And a walker exactly fifteen minutes late fits both guards.'],
      outcome: 'No black holes, no miracles, no overlapping guards.' },
    { id: 'states', title: 'States or subclasses?', setup: w9pairs,
      say: ['Sometimes a class diagram shows subclasses that are really states.'],
      run: { op: 'classify', args: [pairRun9] },
      after: ['A puppy grows into an adult dog, so Puppy is a state, not a kind of dog. An owner never turns into a walker object, so those stay subclasses.'],
      outcome: 'If an object moves from one to the other over time, they are states.' },
    { id: 'packages', title: 'Layers and packages', setup: w9pkgs,
      say: ['Moving on to design, classes are grouped into packages, and packages sit on layers. A dashed arrow means: depends on.', 'Change the Walks package and see what else may have to change.'],
      run: { op: 'ripple', args: [{ changed: 'walks' }] },
      after: ['The screens and the data access class depend on Walks, so they may change. Walks depends on neither of them, so switching the database never touches the problem domain.'],
      outcome: 'A change travels against the dashed arrows. The problem domain depends on no UI or data layer.' },
    { id: 'composite', title: 'Composite structure', setup: w9comp,
      say: ['A composite structure diagram looks inside one class. A group walk is made of parts: one leader, two or three dogs and one route, and the lines show which parts work together.'],
      outcome: 'A structured class, its parts (name : Type [multiplicity]) and connectors.' },
  ],
  playground: {
    intro: 'Send events to a walk, check the faulty draft, sort states from subclasses, or change a package and watch the change spread.',
    kinds: [{ label: 'Walk states', setup: w9walk, start: 'look', resetText: 'Back to the walk\'s state machine.' }, { label: 'Faulty draft', setup: w9draft, start: 'lookDraft' },
      { label: 'States or subclasses', setup: w9pairs, start: 'lookPairs' }, { label: 'Packages', setup: w9pkgs, start: 'lookPkgs' }, { label: 'Faulty packages', setup: w9bad, start: 'lookBad' }],
    buttons: [{ op: 'happy', label: 'Paid by card', kinds: 'walk' }, { op: 'declined', label: 'Card declined', kinds: 'walk' }, { op: 'cancel', label: 'Cancelled', kinds: 'walk' },
      { op: 'early', label: 'Finish too early', kinds: 'walk' }, { op: 'runChecks', label: 'Run the checks', kinds: 'draft' }, { op: 'sortPairs', label: 'Sort the pairs', kinds: 'pairs' },
      { op: 'changeWalks', label: 'Change Walks', kinds: 'packages badPackages' }, { op: 'changeDam', label: 'Change Walk DAM', kinds: 'packages badPackages' },
      { op: 'changeBase', label: 'Change Date & Money', kinds: 'packages' }],
  },
  predict: {
    setup: w9walk, run: { op: 'events', args: [{ events: early }] }, pauseAtLine: 1,
    question: 'The walk is Scheduled. The walker presses Finish before Start. What happens?',
    options: ['The walk becomes Completed', 'Nothing: no "finish" transition leaves Scheduled', 'The walk is deleted'], answer: 1,
    why: 'An event only changes an object when a transition with that event leaves its current state. From Scheduled, only start and cancel do.',
  },
};

// ---------- Week 10: data management layer design ----------
const elements = [['Walk (a concrete class)', 'class'], ['Walk.minutes (one value)', 'single'], ['Walk.price() (a method)', 'method'],
  ['Walk 1 — 0..1 Rating', 'oneOne'], ['Owner.phones (several numbers)', 'multi'], ['Walk 0..* — 1..3 Dog', 'manyMany'],
  ['Walker 1 — 0..* Walk', 'oneMany'], ['LeadWalker → Walker', 'inherit']].map(([element, kind]) => ({ element, kind }));
const w10map = tables('mapping', table('class_diagram', ['element'], elements));
const mapRun = classifyAll('class_diagram', 'becomes', [
  { ask: 'Is it inheritance?', when: { kind: 'inherit' }, then: 'same key or flatten (8)' },
  { ask: 'Is it many-to-many?', when: { kind: 'manyMany' }, then: 'link table (6)' },
  { ask: 'Is it one-to-many?', when: { kind: 'oneMany' }, then: 'FK on the many side (7)' },
  { ask: 'Is it one-to-one?', when: { kind: 'oneOne' }, then: 'FK in both tables (4)' },
  { ask: 'Can it hold several values?', when: { kind: 'multi' }, then: 'new table (5)' },
  { ask: 'Is it a method?', when: { kind: 'method' }, then: 'stored procedure or code (3)' },
  { ask: 'Is it a single-valued attribute?', when: { kind: 'single' }, then: 'column (2)' },
], 'table (1)', { title: 'Classes into tables' });
const fields = [
  ['walkDate', 'whole', 'It describes the walk itself, so it depends on the whole key.'],
  ['ownerNo', 'whole', 'Which owner booked this walk is a fact about the walk. It stays, as a foreign key.'],
  ['ownerName', 'nonKey', 'It depends on ownerNo, not on the walk.'],
  ['walkerName', 'nonKey', 'It depends on walkerNo, not on the walk.'],
  ['dog1, dog2', 'repeat', 'The same field twice, and no room for a third dog.'],
  ['dogName (in WalkDog)', 'part', 'WalkDog\'s key is walkNo plus dogNo, and the name depends on dogNo alone.'],
].map(([field, dep, why]) => ({ field, dep, why }));
const w10norm = tables('normal', table('walk_sheet', ['field'], fields));
const normRun = classifyAll('walk_sheet', 'step', [
  { ask: 'Does it repeat, or hold more than one value?', when: { dep: 'repeat' }, then: '1NF: new table WalkDog' },
  { ask: 'Does it depend on only part of the key?', when: { dep: 'part' }, then: '2NF: new table Dog' },
  { ask: 'Does it depend on another non-key field?', when: { dep: 'nonKey' }, then: '3NF: its own table' },
], 'stays where it is', { title: 'Normalize the walk sheet' });
const cols = [['walkNo', 4], ['walkDate', 8], ['startTime', 4], ['minutes', 2], ['walkerNo', 4], ['ownerNo', 4], ['notes', 50]].map(([column, bytes]) => ({ column, bytes }));
const w10size = tables('size', table('walk_columns', ['column', 'bytes'], cols));
const sizeArgs = months => ({ table: 'walk_columns', overhead: 0.25, rows: 8000, growth: 1200, months });
const w10dam = model('dam', 620, 250, [
  { id: 'walk', type: 'class', x: 120, y: 70, label: 'Walk', lines: ['date', 'minutes'] },
  { id: 'dam', type: 'class', x: 310, y: 185, label: 'WalkDAM', lines: ['read(walkNo)', 'write(walk)'] },
  { id: 'tbl', type: 'box', x: 500, y: 70, w: 150, h: 40, label: 'Walk table' }],
[dep('dam', 'walk'), dep('dam', 'tbl'), dep('tbl', 'walk')]);
const week10 = {
  engine: lessonEngine({
    lookMap: () => say('Eight parts of Pawtrail\'s class diagram. What does each become in a relational database?'),
    lookNorm: () => say('The old paper walk sheet, one row per walk: walkNo, walkDate, ownerNo, ownerName, walkerNo, walkerName, dog1, dog2.'),
    lookSize: () => say('The columns of the Walk table and their average size in bytes.'),
    lookDam: () => say('The Walk class, its table, and the data access class between them.'),
    map: () => ['classify', mapRun], normalize: () => ['classify', normRun],
    estimate: m => inRange(m, 0, 60, () => ['volume', sizeArgs(m)], 'a number of months'),
    changeTable: () => ['ripple', { changed: 'tbl', what: 'part' }], changeClass: () => ['ripple', { changed: 'walk', what: 'part' }],
  }),
  segments: [
    { id: 'where', title: 'Where the objects live', setup: w10dam,
      say: ['The data management layer decides how objects are stored and found again: in files, a relational database, an object database or a NoSQL store.', 'Between each problem-domain class and its storage sits a data access and manipulation class, the DAM class. All the SQL lives there.'],
      beginner: ['A relational database keeps data in tables. Each row has a primary key, and a foreign key points to a row in another table.'],
      outcome: 'Problem-domain classes, their DAM classes, and the storage.' },
    { id: 'dam', title: 'Change the storage', setup: w10dam,
      say: ['Pawtrail moves the walks to a different table design. What has to change?'],
      run: { op: 'ripple', args: [{ changed: 'tbl', what: 'part' }] },
      after: ['Only the DAM class. The Walk class depends on nothing in the data management layer, so it does not change at all.'],
      outcome: 'A storage change stops at the DAM class.' },
    { id: 'map', title: 'Classes into tables', setup: w10map,
      say: ['Eight rules turn a class diagram into relational tables. Ask about each part in turn.'],
      run: { op: 'classify', args: [mapRun] },
      after: ['The many-to-many link between walks and dogs becomes its own table, WalkDog, with both keys. The one-to-many link to the walker is just a walkerNo column in Walk.'],
      outcome: 'One-to-many: a foreign key. Many-to-many: a link table. Inheritance: same key or flatten.' },
    { id: 'normal', title: 'Normalization', setup: w10norm,
      say: ['Pawtrail\'s old walk sheet repeats the owner\'s name on every walk and has room for only two dogs. Normalize it.'],
      run: { op: 'classify', args: [normRun] },
      after: ['Every non-key field depends on the key, the whole key, and nothing but the key. The sheet becomes five tables: Walk, WalkDog, Dog, Owner and Walker.'],
      outcome: '1NF: no repeats. 2NF: no partial dependency. 3NF: no dependency on a non-key field.' },
    { id: 'size', title: 'How big will it get?', setup: w10size,
      say: ['Last, estimate the size: 8,000 walks today, 1,200 more every month, for two years.'],
      run: { op: 'volume', args: [sizeArgs(24)] },
      after: ['About three and a half megabytes for this table. Do the same for every table, add them up, and the server can be sized.'],
      outcome: 'Record size plus overhead, times the rows now and later.' },
  ],
  playground: {
    intro: 'Map the class diagram, normalize the walk sheet, estimate the Walk table after 0 to 60 months, or change the storage.',
    kinds: [{ label: 'Classes into tables', setup: w10map, start: 'lookMap', resetText: 'Back to the class diagram parts.' }, { label: 'Walk sheet', setup: w10norm, start: 'lookNorm' },
      { label: 'Size', setup: w10size, start: 'lookSize' }, { label: 'DAM class', setup: w10dam, start: 'lookDam' }],
    fields: [{ name: 'value', label: 'Months from now', value: 24 }],
    buttons: [{ op: 'map', label: 'Map them', kinds: 'mapping' }, { op: 'normalize', label: 'Normalize', kinds: 'normal' },
      { op: 'estimate', label: 'Estimate the size', args: 'value', kinds: 'size' },
      { op: 'changeTable', label: 'Change the table', kinds: 'dam' }, { op: 'changeClass', label: 'Change the Walk class', kinds: 'dam' }],
  },
  predict: {
    setup: w10norm, run: { op: 'classify', args: [normRun] }, pauseAtLine: 0,
    question: 'The first field is walkDate. The sheet\'s key is walkNo. Where does walkDate end up?',
    options: ['It stays in Walk', 'It moves to its own table', 'It moves to WalkDog'], answer: 0,
    why: 'The date describes the walk itself: it depends on the key, the whole key, and nothing but the key. It stays.',
  },
};

export const visuals = { 'sad-01': week1, 'sad-02': week2, 'sad-03': week3, 'sad-04': week4, 'sad-05': week5, 'sad-06': week6, 'sad-07': week7, 'sad-08': week8, 'sad-09': week9, 'sad-10': week10 };
