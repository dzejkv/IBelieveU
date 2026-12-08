// Systems Analysis & Design study deck: flashcards, drills and extra practice questions for
// study/?course=systems-analysis (format in assets/study.js). Every example is Pawtrail, the made-up
// dog-walking service of the lessons. Drill answers come from assets/sad-engine.js, the same engine the
// lessons animate with, so a drill and a lesson can never disagree.
import { create, run } from '../../assets/sad-engine.js';
import { visuals } from '../visuals.js';
import { pick, int, shuffle } from '../../assets/study-engine.js';

const c = (week, slug, front, back, core) => ({ id: `sad-${String(week).padStart(2, '0')}-${slug}`, week, front, back, ...(core ? { core: true } : {}) });
const q = (week, text, options, answer, why) => ({ week, q: text, options, answer, why });
const fixed = (n, d) => (Math.round(n * 10 ** d) / 10 ** d).toFixed(d);   // the engine's own rounding
const setupOf = (week, segment) => visuals[week].segments.find(s => s.id === segment).setup;
const tables = (name, show, rows) => create({ tables: [{ name, show, rows }] });
const model = (nodes, edges) => create({ model: { w: 600, h: 300, nodes, edges } });
// A multiple-choice problem whose options keep their given order (or are shuffled), with the answer found by value.
const choose = (r, prompt, options, right, why, { keep = false, code } = {}) => {
  const opts = keep ? options : shuffle(options, r);
  return { prompt, ...(code ? { code } : {}), options: opts, answer: opts.indexOf(right), why };
};

// ---------- data the drills draw from ----------

const TERMS = [
  ['Planning', 'Phase'], ['Analysis', 'Phase'], ['Design', 'Phase'], ['Implementation', 'Phase'],
  ['Project initiation', 'Step'], ['Project management', 'Step'], ['Requirements gathering', 'Step'], ['Analysis strategy', 'Step'],
  ['Architecture design', 'Step'], ['Database and file specification', 'Step'], ['System construction', 'Step'], ['Installation', 'Step'],
  ['Interviews', 'Technique'], ['Observation', 'Technique'], ['Questionnaires', 'Technique'], ['Document analysis', 'Technique'], ['Cost-benefit analysis', 'Technique'],
  ['System request', 'Deliverable'], ['Feasibility study', 'Deliverable'], ['Project plan', 'Deliverable'], ['System proposal', 'Deliverable'],
  ['System specification', 'Deliverable'], ['Training plan', 'Deliverable'], ['Support plan', 'Deliverable'],
];
const ACTIVITIES = [
  ['Pawtrail\'s owner writes down why a walker map is needed and what it should save', 'Planning'],
  ['The approval committee reads the feasibility study and decides go or stop', 'Planning'],
  ['You interview three walkers about how they plan their day', 'Analysis'],
  ['You model how bookings work today (as-is) and how they should work (to-be)', 'Analysis'],
  ['You write the system proposal for the committee', 'Analysis'],
  ['You decide the walk list is loaded from a REST API and stored in MySQL', 'Design'],
  ['You sketch the booking screens and the database tables', 'Design'],
  ['The committee checks the cost again before any code is written', 'Design'],
  ['Programmers build and test the booking screens', 'Implementation'],
  ['The walkers get a training session and the old paper diary is retired', 'Implementation'],
  ['A support plan is set up for bugs found after launch', 'Implementation'],
];
const ROLES = [
  ['works out how the new booking app adds value to Pawtrail\'s business', 'Business analyst'],
  ['designs how the app, the database and the card service fit together into one information system', 'Systems analyst'],
  ['checks that Pawtrail\'s servers and network can carry the new app', 'Infrastructure analyst'],
  ['prepares the walkers for the change: training, and handling their resistance to it', 'Change management analyst'],
  ['keeps the project on time and on budget and manages the team', 'Project manager'],
];
const UP = [
  ['Pawtrail writes a vision document and decides whether the app is worth building', 'Inception'],
  ['The first end-to-end build that books one walk (the executable baseline)', 'Elaboration'],
  ['Most UML models are drawn and the architecture is fixed', 'Elaboration'],
  ['Most of the code is written; the team ships a beta release to a few owners', 'Construction'],
  ['The app goes live, walkers get manuals and the support plan starts', 'Transition'],
  ['Version control and configuration management are busiest', 'Construction'],
];
const METHODS = [
  ['Requirements are clear and stable, the team knows the technology, and a fixed contract asks for every document up front', 'Waterfall'],
  ['A large project splits the design into subprojects that separate teams build at the same time, then integrate', 'Parallel development'],
  ['Version 1 ships the most important features fast; later versions add the rest', 'Phased development'],
  ['Owners are unsure what they want, so a quick working version is shown, revised and grown into the real system', 'System prototyping'],
  ['An unfamiliar technology or a complex screen is tried out in a mock-up that is thrown away before the real design', 'Throwaway prototyping'],
  ['A small team in one room, users who test often, and requirements that change every week', 'Agile (XP or Scrum)'],
];
const FEAS = [
  ['Has the team ever built a live map with GPS tracking?', 'Technical'],
  ['Will the app pay back its cost within three years?', 'Economic'],
  ['Will the walkers actually use the app instead of phoning the coordinator?', 'Organizational'],
  ['How many links to Pawtrail\'s old booking spreadsheet does the app need?', 'Technical'],
  ['Does the app fit Pawtrail\'s strategy of growing into a second city?', 'Organizational'],
  ['What is the net present value of the app at a 10% discount rate?', 'Economic'],
  ['Is there a senior person outside IT who will champion the project?', 'Organizational'],
  ['How large is the project, and how familiar is the business area?', 'Technical'],
];
const APPROACH = [
  ['Ask owners and walkers to list problems with the current booking process and how to solve them', 'Problem analysis (BPA)'],
  ['For each problem, keep asking why until you reach the cause behind the symptom', 'Root cause analysis (BPA)'],
  ['Time every step of walker onboarding and compare the work time with the total elapsed time', 'Duration analysis (BPI)'],
  ['Work out what each step of a booking costs Pawtrail', 'Activity-based costing (BPI)'],
  ['Study how other booking apps, such as a hairdresser\'s, handle the same task', 'Informal benchmarking (BPI)'],
  ['Ask what owners really want in the end (a happy, tired dog), not what Pawtrail does today', 'Outcome analysis (BPR)'],
  ['List new technologies (GPS, push messages) and ask what each could let Pawtrail do differently', 'Technology analysis (BPR)'],
  ['Imagine removing each step completely and see what would happen', 'Activity elimination (BPR)'],
];
const REQS = [
  ['An owner books a walk for a chosen date and time.', 'process'], ['A walker marks a walk as finished.', 'process'],
  ['The coordinator assigns a free walker to a request.', 'process'], ['An owner cancels a walk up to two hours before it starts.', 'process'],
  ['The system sends the owner a photo report after every walk.', 'process'],
  ['The system keeps each dog\'s size and vet phone number.', 'info'], ['The system keeps the route of every finished walk.', 'info'],
  ['The system keeps each walker\'s rating.', 'info'],
  ['The walker app runs on Android and iPhone.', 'where'], ['Payments go through the existing card payment service.', 'where'],
  ['The database is backed up every night.', 'where'], ['The owner site works in the three most used browsers.', 'where'],
  ['A booking is confirmed in 3 seconds or less.', 'speed'], ['The system handles 300 bookings in the busiest hour.', 'speed'],
  ['The app is available 99.5% of the time between 06:00 and 22:00.', 'speed'], ['The walker map refreshes every 10 seconds.', 'speed'],
  ['Only the coordinator can refund a walk.', 'who'], ['Walkers see an owner\'s address only on the day of the walk.', 'who'],
  ['Owners log in with a password or their Google account.', 'who'], ['Card numbers are never shown in full to staff.', 'who'],
  ['Routes are stored according to data protection law.', 'law'], ['Every screen is available in Bosnian and English.', 'law'],
  ['Prices are shown in euros with a comma as the decimal sign.', 'law'], ['Invoices follow the national tax rules.', 'law'],
];
const REQ_TESTS = [
  { ask: 'Does it name a process the system performs?', when: { kind: 'process' }, then: 'Functional' },
  { ask: 'Is it information the system keeps?', when: { kind: 'info' }, then: 'Functional' },
  { ask: 'Is it about where or on what the system runs?', when: { kind: 'where' }, then: 'Operational' },
  { ask: 'Is it about how fast, how many or how reliable?', when: { kind: 'speed' }, then: 'Performance' },
  { ask: 'Is it about who may see or do what?', when: { kind: 'who' }, then: 'Security' },
];
const REQ_WHY = { process: 'it names a process the system performs', info: 'it is information the system keeps', where: 'it is about where or on what the system runs, or what it works with', speed: 'it is about speed, capacity or reliability, with a number', who: 'it says who may see or do what', law: 'it is about laws, languages, formats or customs' };
const WISHES = [
  ['The app is easy to use.', false, 'a new owner books a first walk without help in under 4 minutes'], ['Bookings are fast.', false, 'a booking is confirmed in 3 seconds or less'],
  ['The system is secure.', false, 'only the coordinator can refund a walk'], ['The map is always up to date.', false, 'the map refreshes every 10 seconds'],
  ['The app looks modern.', false, 'it follows the agreed style guide (a rule a tester can check)'], ['The system is reliable.', false, 'it is available 99.5% of the time from 06:00 to 22:00'],
  ['A booking is confirmed in 3 seconds or less.', true], ['A new owner books a first walk without help in under 4 minutes.', true],
  ['Only the coordinator can refund a walk.', true], ['The system handles 300 bookings in the busiest hour.', true],
];
const RELATES = [
  ['Book Walk', 'Check Walker Availability', 'always', 'Every booking checks for a free walker.'],
  ['Book Walk', 'Take Deposit', 'always', 'Every booking takes a deposit.'],
  ['Cancel Walk', 'Identify Owner', 'always', 'Every cancellation first identifies the owner.'],
  ['Finish Walk', 'Record Route', 'always', 'Every finished walk stores its route.'],
  ['Book Walk', 'Add a Second Dog', 'sometimes', 'Some owners add a second dog to the booking.'],
  ['Book Walk', 'Apply Voucher', 'sometimes', 'An owner with a voucher can apply it while booking.'],
  ['Finish Walk', 'Report Incident', 'sometimes', 'If something went wrong, the walker reports an incident.'],
  ['Pay for Walk', 'Retry Card', 'sometimes', 'When the card is declined, the owner retries with another card.'],
  ['Book Walk', 'Book Repeat Walk', 'kind', 'Booking the same walk every week is a special kind of booking.'],
  ['Book Walk', 'Book Group Walk', 'kind', 'A group walk is a special kind of booking.'],
  ['Pay for Walk', 'Pay by Voucher', 'kind', 'Paying by voucher is a special kind of payment.'],
];
const ACTORS = [
  ['Dog owner', 'Actor: a role outside the system'], ['Walker', 'Actor: a role outside the system'], ['Coordinator', 'Actor: a role outside the system'],
  ['The card payment service', 'Actor: an outside system'], ['The map service that draws routes', 'Actor: an outside system'],
  ['Mia Kurt', 'Not an actor: a person, use the role'], ['Amar, the coordinator', 'Not an actor: a person, use the role'],
  ['The bookings database', 'Not an actor: it is inside the system'], ['The booking screen', 'Not an actor: it is inside the system'],
  ['An investor in Pawtrail', 'Not an actor: a stakeholder who never uses the system'],
];
const SYMBOLS = [
  ['A filled black circle', 'Initial node'], ['A bullseye (a circle with a filled dot inside)', 'Activity final node'],
  ['A circle with a cross inside', 'Flow final node'], ['A rounded rectangle named verb + noun', 'Action'],
  ['A diamond with one arrow in and several guarded arrows out', 'Decision'], ['A diamond with several arrows in and one out', 'Merge'],
  ['A thick bar with one arrow in and several out', 'Fork'], ['A thick bar with several arrows in and one out', 'Join'],
  ['Vertical columns, one per actor or department', 'Swimlane'],
];
const WORDS = [
  ['owner', 'An owner books a walk for her dog.', 'Class (common noun)'], ['walker', 'The walker finishes the walk.', 'Class (common noun)'],
  ['Rex', 'Rex is a shy dog.', 'Object (proper noun)'], ['Mia', 'Mia books a walk.', 'Object (proper noun)'],
  ['books', 'An owner books a walk.', 'Operation (doing verb)'], ['cancels', 'The owner cancels the walk.', 'Operation (doing verb)'],
  ['shy', 'Rex is a shy dog.', 'Attribute (adjective)'], ['large', 'A large dog needs a long walk.', 'Attribute (adjective)'],
  ['is a', 'A lead walker is a walker.', 'Generalization ("is a")'], ['is a kind of', 'A puppy walk is a kind of walk.', 'Generalization ("is a")'],
  ['has', 'An owner has dogs.', 'Association or aggregation ("has")'], ['consists of', 'A route consists of waypoints.', 'Association or aggregation ("has")'],
];
const PAIRS = [
  ['LeadWalker and Walker', 'Generalization (a-kind-of)', 'a LeadWalker can stand in wherever a Walker is expected'],
  ['PuppyWalk and Walk', 'Generalization (a-kind-of)', 'a puppy walk is a kind of walk'],
  ['CardPayment and Payment', 'Generalization (a-kind-of)', 'a card payment is a kind of payment'],
  ['Route and Waypoint', 'Composition (part dies with the whole)', 'a waypoint only exists as part of one route'],
  ['Walk report and its photos', 'Composition (part dies with the whole)', 'the photos are deleted with the report'],
  ['Team and Walker', 'Aggregation (a-part-of, part lives on)', 'a walker belongs to a team but still exists if the team is dissolved'],
  ['Group walk and Dog', 'Aggregation (a-part-of, part lives on)', 'dogs are part of the group walk but live on after it'],
  ['Owner and Dog', 'Association (any other link)', 'an owner is not a kind of dog, and a dog is not a part of an owner'],
  ['Walker and Walk', 'Association (any other link)', 'a walker does walks; neither is a kind or a part of the other'],
];
const CRUDE_POOL = [
  ['bookWalk(date, dogs)', 'Owner', 'Scheduler', 'E'], ['getSize()', 'Scheduler', 'Dog', 'R'], ['findFreeWalker(date)', 'Scheduler', 'Walker', 'R'],
  ['create(date, dogs, walker)', 'Scheduler', 'Walk', 'C'], ['addRequest(date, dogs)', 'Scheduler', 'Waitlist', 'U'], ['openWaitlist(date)', 'Coordinator', 'Waitlist', 'C'],
  ['registerDog(name, size)', 'Owner', 'Dog', 'C'], ['changeTime(time)', 'Owner', 'Walk', 'U'], ['cancel()', 'Owner', 'Walk', 'D'],
  ['start()', 'Walker', 'Walk', 'U'], ['finish(minutes)', 'Walker', 'Walk', 'U'], ['hireWalker(name)', 'Coordinator', 'Walker', 'C'],
  ['getRating()', 'Coordinator', 'Walker', 'R'], ['removeDog()', 'Owner', 'Dog', 'D'], ['closeWaitlist()', 'Coordinator', 'Waitlist', 'D'],
  ['runNightlyCheck()', 'Coordinator', 'Scheduler', 'E'], ['getRoute()', 'Owner', 'Walk', 'R'], ['updateSize(size)', 'Owner', 'Dog', 'U'],
];
const CRUDE_CLASSES = [['Owner', 'actor'], ['Coordinator', 'actor'], ['Scheduler', 'control'], ['Walker', 'class'], ['Dog', 'class'], ['Walk', 'class'], ['Waitlist', 'class']].map(([name, kind]) => ({ name, kind }));
const WALK_EVENTS = ['assign', 'start', 'finish', 'cancel', 'charge [card ok]', 'charge [card declined]', 'pay', '1 year passes'];
const STATE_PAIRS = [
  ['Puppy and Adult (a dog)', 'States of one class', 'a puppy grows into an adult: the same object changes over time'],
  ['Requested and Scheduled (a walk)', 'States of one class', 'the same walk moves from Requested to Scheduled'],
  ['New and Experienced (a walker)', 'States of one class', 'a new walker becomes experienced over time'],
  ['Active and Suspended (an owner account)', 'States of one class', 'one account can be suspended and later reactivated'],
  ['Owner and Walker (a person)', 'Subclasses', 'an owner never turns into a walker: they are different kinds of person'],
  ['CardPayment and VoucherPayment', 'Subclasses', 'a payment is one kind or the other for its whole life'],
  ['SoloWalk and GroupWalk', 'Subclasses', 'a walk is booked as one kind and stays that kind'],
];
const MAPPING = [
  ['The concrete class Walk', 'A table (rule 1)'], ['Walk.minutes, a single value', 'A column (rule 2)'],
  ['Walk.price(), a method', 'Program code or a stored procedure (rule 3)'],
  ['Walker 1 — 0..* Walk', 'Foreign key walkerNo in the Walk table (rule 7)'], ['Owner 1 — 1..* Dog', 'Foreign key ownerNo in the Dog table (rule 7)'],
  ['Walk 0..* — 1..3 Dog', 'A link table WalkDog with both keys (rule 6)'], ['Walker 0..* — 0..* Skill', 'A link table WalkerSkill with both keys (rule 6)'],
  ['Dog.allergies, several values per dog', 'A new table with a one-to-many link (rule 5)'],
  ['Walker 1 — 1 Badge', 'A foreign key in both tables (rule 4)'],
  ['LeadWalker, a subclass of Walker', 'Same primary key as the Walker table, or one flattened table (rule 8)'],
];
const NORMAL = [
  ['A Walk table has columns dog1, dog2, dog3.', '1NF', 'repeating fields: one dog per row in a link table instead'],
  ['A Walk row stores "rex, luna" in one dogs cell.', '1NF', 'a cell holds more than one value'],
  ['WalkDog (key walkNo + dogNo) also stores dogName, which depends on dogNo alone.', '2NF', 'dogName depends on only part of the composite key'],
  ['WalkDog (key walkNo + dogNo) also stores walkDate, which depends on walkNo alone.', '2NF', 'walkDate depends on only part of the composite key'],
  ['Walk (key walkNo) stores ownerNo and ownerName; ownerName depends on ownerNo.', '3NF', 'ownerName depends on a non-key field'],
  ['Walk (key walkNo) stores walkerNo and walkerPhone; walkerPhone depends on walkerNo.', '3NF', 'walkerPhone depends on a non-key field'],
  ['Dog (key dogNo) stores name, size and ownerNo; each depends only on dogNo.', 'None: it is in 3NF', 'every non-key field depends on the key, the whole key and nothing but the key'],
  ['WalkDog (key walkNo + dogNo) stores only minutesWalked for that dog on that walk.', 'None: it is in 3NF', 'minutesWalked needs both parts of the key'],
];

// ---------- the deck ----------

export default {
  cards: [
    // Week 1: what analysts do, the SDLC
    c(1, 'info-system', 'What are the parts of an **information system**?', 'People, processes, data and technology working together. Code is only one part.'),
    c(1, 'analyst', 'What does a **systems analyst** do?', 'Studies how the business works, finds improvements and designs the information system that delivers them. A **change agent**: the job ends only when people actually use the new way of working.', true),
    c(1, 'goal', 'What is the goal of every information systems project?', '**Value for the organization**: more money in, less money out, or (for a public body) better service. Not a clever system.'),
    c(1, 'complexities', 'Name the **eight complexities** hidden in every project.', 'Technical, psychological, managerial, legal, financial, ethical, environmental, cultural. They overlap; most failed projects ignored one.', true),
    c(1, 'skills', 'Name the **six skills** an analyst needs.', 'Technical, business, analytical, interpersonal, management, ethical.'),
    c(1, 'role-business', 'Role: **business analyst**?', 'Analyses the business side: why the system is needed and what value it brings. Represents the users\' interests.'),
    c(1, 'role-systems', 'Role: **systems analyst**?', 'Designs the information system so that it fits the business and the technology together.'),
    c(1, 'role-infra', 'Role: **infrastructure analyst**?', 'Makes sure the system fits the existing hardware, network and software, and says what new infrastructure is needed.'),
    c(1, 'role-change', 'Role: **change management analyst**?', 'Prepares people for the new system: training, handling resistance. Busiest in implementation.'),
    c(1, 'role-pm', 'Role: **project manager**?', 'Keeps the project on time, on budget and within scope; manages the team and the risks.'),
    c(1, 'sponsor', 'Who is the **project sponsor**?', 'The person or department that wants the system and speaks for it, usually from the business side, not IT.'),
    c(1, 'committee', 'What does the **approval committee** do, and when?', 'Decides whether the project goes ahead: after planning and again after design. Also called the steering committee.'),
    c(1, 'sdlc', 'The four **SDLC** phases and their questions?', '**Planning** (why build it?), **analysis** (who, what, where, when?), **design** (how will it work?), **implementation** (build, install, support).', true),
    c(1, 'planning', 'What happens in **planning**?', 'Project initiation (system request, feasibility analysis, approval) and project management (work plan, staffing, control).'),
    c(1, 'analysis', 'What happens in **analysis**?', 'Analysis strategy (as-is → to-be), requirements gathering, and the system proposal for the committee.'),
    c(1, 'design', 'What happens in **design**?', 'Design strategy, architecture, interface, database and file, and program design. Produces the **system specification**.'),
    c(1, 'implementation', 'What happens in **implementation**?', 'System construction and testing, installation (conversion from the old system) and the support plan.'),
    c(1, 'pstd', '**Phase, step, technique, deliverable**: what is each?', 'A **phase** is a big stage; it is made of **steps**; a step uses **techniques** (such as interviews) and produces **deliverables** (documents or files).', true),
    c(1, 'deliverables', 'Which deliverable does each SDLC phase produce?', 'Planning → system request, feasibility study, project plan. Analysis → system proposal. Design → system specification. Implementation → working system, training plan, support plan.', true),
    c(1, 'refinement', 'What is **gradual refinement**?', 'Each phase takes the deliverable of the one before and makes it more detailed.'),
    c(1, 'stop', 'When can a project be stopped, and why does that matter?', 'At the approval points: after planning and after design (feasibility is checked again). Stopping early is the cheapest moment to stop.'),
    c(1, 'mistake-code', 'Common mistake: "the code works, so the project succeeded".', 'Code is one of eight complexities. A system that users refuse, that breaks the law or costs more than it saves has failed.'),
    c(1, 'mistake-analyst', 'Does the systems analyst work only in the analysis phase?', 'No. The analyst works in every phase, from the system request to the support plan.'),

    // Week 2: methodologies, UP, UML, object concepts
    c(2, 'methodology', 'What is a **methodology**?', 'A formalized way of carrying out the SDLC: which steps and deliverables, in what order and how often.'),
    c(2, 'waterfall', '**Waterfall**: how does it work, and its weakness?', 'Each phase once, in order, with a deliverable approved before the next. A wrong requirement only shows up when users finally test, so changes are expensive.', true),
    c(2, 'parallel', '**Parallel development**?', 'A structured method: after a general design, the system is split into subprojects designed and built at the same time, then integrated. Shorter than waterfall, but integration is hard.'),
    c(2, 'rad', 'What is **RAD** (rapid application development)?', 'A family of methods that get some working parts to users early: phased development, system prototyping and throwaway prototyping.'),
    c(2, 'phased', '**Phased development**?', 'The system is split into versions. Version 1 ships the most important requirements fast; later versions add the rest.'),
    c(2, 'prototyping', '**System prototyping** vs **throwaway prototyping**?', 'System prototyping: a quick working version is revised again and again and grows into the real system. Throwaway: a mock-up explores unclear requirements or new technology and is discarded before the real design.'),
    c(2, 'agile', 'What does **agile** put first, and what are its criticisms?', 'People, working software, customer collaboration and responding to change. Criticised for needing a small team in one place and for thin documentation. Examples: XP, Scrum.'),
    c(2, 'devops', '**DevOps** and a **custom** methodology?', 'DevOps adds operations staff to the team and deploys every tested piece continuously. A custom methodology is assembled from plug-compatible components.'),
    c(2, 'choose', 'Criteria for choosing a methodology?', 'Clarity of requirements, familiarity with the technology, system complexity, reliability needed, how short the schedule is, and schedule visibility.'),
    c(2, 'iterative', 'What does **iterative and incremental** mean?', 'Each iteration runs all four phases on a small piece and adds an increment. No phase is skipped; mistakes show up while they are cheap.', true),
    c(2, 'focus', 'Process-centered vs data-centered vs object-oriented?', 'What is modeled first: the steps (process), the stored data (data), or objects that hold both (object-oriented).'),
    c(2, 'oosad', 'The three principles of object-oriented analysis and design?', '**Use-case driven**, **architecture-centric** (functional, structural and behavioral views), **iterative and incremental**.', true),
    c(2, 'views', 'The three architectural **views**?', 'Functional (what users do), structural (classes and relationships), behavioral (messages and state changes).'),
    c(2, 'up-phases', 'The four **UP phases** and their main deliverable?', '**Inception** → vision document. **Elaboration** → UML models + executable baseline. **Construction** → beta release. **Transition** → working system in production, manuals, support plan.', true),
    c(2, 'inception-elab', 'Inception vs elaboration?', 'Inception: should we build it? (vision, business case). Elaboration: what exactly, and with which architecture? (most requirements, models, the first end-to-end build).'),
    c(2, 'up-workflows', 'The UP **engineering workflows**?', 'Business modeling, requirements, analysis, design, implementation, test, deployment.'),
    c(2, 'up-support', 'The UP **supporting workflows**?', 'Project management, configuration and change management, environment. Project management is the only workflow active in every phase.'),
    c(2, 'eup', 'What does the **enhanced UP** add?', 'A production phase, and the operations-and-support and infrastructure-management workflows.'),
    c(2, 'uml', 'How many diagrams does **UML 2.5** have, and in which groups?', '15: **structure** diagrams (7, e.g. class, object, package) and **behavior** diagrams (8, e.g. use-case, activity, sequence, state machine).'),
    c(2, 'uc-behavior', 'Is the use-case diagram a structure or a behavior diagram?', 'Behavior.'),
    c(2, 'class-object', 'Class, object, message?', 'A class is a template; an object is one instance of it; a message asks an object to run one of its methods.'),
    c(2, 'encapsulation', '**Encapsulation** and **information hiding**?', 'An object bundles its data and methods; other objects use it only through its messages and never see how it works inside.'),
    c(2, 'poly', '**Polymorphism** and **dynamic binding**?', 'The same message means different things to different classes (price() on SoloWalk vs GroupWalk). The method is chosen while the program runs; the risk is a run-time error when no method matches.', true),
    c(2, 'inherit', '**Inheritance** and an **abstract class**?', 'A subclass is a-kind-of its superclass and receives its attributes and methods. An abstract class has no instances of its own.'),
    c(2, 'mistake-skip', 'Does an iterative method skip analysis?', 'No. Every iteration still plans, analyses, designs and builds, just on a smaller piece.'),

    // Week 3: business need, feasibility, requirements gathering
    c(3, 'need', 'Where does a project start?', 'From a **business need** (a pain, a new initiative, new technology, an idea from other apps), never from technology for its own sake.'),
    c(3, 'request', 'The five parts of a **system request**?', 'Project sponsor, business need, business requirements, business value, special issues or constraints. It says why and what, never how.', true),
    c(3, 'tangible', 'Tangible vs intangible value?', 'Tangible can be measured (6 hours a week saved). Intangible is real but hard to measure (owners trust the walkers more). Give a number whenever one exists.'),
    c(3, 'feasibility', 'The three kinds of **feasibility**?', '**Technical**: can we build it? **Economic**: should we build it? **Organizational**: if we build it, will they use it?', true),
    c(3, 'tech-risk', 'What raises **technical risk**?', 'An unfamiliar business area, unfamiliar technology, a large project, and many links to existing systems.'),
    c(3, 'org-feas', 'What does **organizational feasibility** look at?', 'Strategic alignment and stakeholders: the champion, the organizational management, the system users.'),
    c(3, 'champion', 'Who is the **project champion**?', 'A senior person outside IT who promotes the project and gives it time and resources.'),
    c(3, 'costs', 'Development vs operational costs?', 'Development costs are one-time (building, buying, training). Operational costs come back every year (licences, hosting, support).'),
    c(3, 'roi', 'Formula for **ROI**?', 'ROI = (total benefits − total costs) ÷ total costs. Positive: it earns more than it costs.', true),
    c(3, 'break-even', 'How do you find the **break-even point**?', 'The moment the cumulative cash flow turns positive: full years before it, plus (last negative cumulative ÷ next year\'s net cash flow).', true),
    c(3, 'npv', 'Formula for **NPV**?', 'NPV = sum over the years of net cash flow ÷ (1 + rate)^year. Money later is worth less than money now, so NPV is below the plain total.', true),
    c(3, 'feas-revised', 'When is the feasibility study revised?', 'After analysis and again after design, before the big spending starts.'),
    c(3, 'asis', 'As-is vs to-be?', 'The system the organization has today, and the one it wants. Analysis moves from one to the other.'),
    c(3, 'bpa-bpi-bpr', 'BPA, BPI and BPR?', 'Business process **automation** (small change, same process), **improvement** (moderate change), **reengineering** (radical change: rethink the process).'),
    c(3, 'approaches', 'The eight analysis **approaches**?', 'BPA: problem analysis, root cause analysis. BPI: duration analysis, activity-based costing, informal benchmarking. BPR: outcome analysis, technology analysis, activity elimination.'),
    c(3, 'duration', 'What does **duration analysis** compare?', 'The total work time of all steps with the total elapsed time. A big gap means a fragmented process: integrate or parallelize the steps.'),
    c(3, 'techniques', 'The four gathering **techniques** in this course?', 'Interviews, questionnaires, observation, document analysis. (JAD sessions bring users and analysts together under a facilitator.)', true),
    c(3, 'questions', 'Closed, open and probing questions?', 'Closed: a specific answer (how many walks a day?). Open: room to explain (what annoys you about booking?). Probing: follow up (why? give an example).'),
    c(3, 'interview-steps', 'The five interview steps?', 'Select interviewees, design questions, prepare, conduct the interview, write the report (within 48 hours).'),
    c(3, 'topdown', 'Top-down vs bottom-up interviews?', 'Top-down: from broad questions to specific ones (the usual order). Bottom-up: from specific facts to the broad picture.'),
    c(3, 'questionnaire', 'Questionnaire return rates?', '30–50% on paper or e-mail, 5–30% on the web. To get N answers, send N ÷ rate.'),
    c(3, 'observation', 'Strength and weakness of **observation**?', 'You see what people really do, not what they say they do. But people change their behavior when watched.'),
    c(3, 'req-def', 'What is a **requirements definition**?', 'A numbered, prioritized list of functional and nonfunctional requirements that fixes the scope.'),
    c(3, 'creep', 'What is **scope creep**?', 'Requirements keep being added until the system is never finished. Real but out-of-scope needs go on a list for a later release.'),
    c(3, 'mistake-y1', 'Common mistake: "Year 1 loses money, so the project is not feasible".', 'Look at the whole period: the break-even point, the ROI and the NPV over all the years.'),

    // Week 4: functional and nonfunctional requirements
    c(4, 'requirement', 'What is a **requirement**?', 'Something the system must do, or a property it must have.'),
    c(4, 'bus-sys', 'Business requirement vs system requirement?', 'Business: what is needed, in the user\'s words (analysis). System: how it will be built, in the developer\'s words (design).'),
    c(4, 'functional', 'What is a **functional requirement**?', 'A process the system performs or information it keeps. "A walker sends a walk report with a photo."', true),
    c(4, 'nfr-types', 'The four **nonfunctional** types?', '**Operational**, **performance**, **security**, **cultural and political**.', true),
    c(4, 'operational', '**Operational** requirements cover…', 'The physical and technical environment: platforms, devices, other systems it must work with, backups. "Runs on Android and iPhone."'),
    c(4, 'performance', '**Performance** requirements cover…', 'Speed, capacity and reliability, always with a number: "confirmed in 3 seconds", "300 bookings in the busiest hour".'),
    c(4, 'security', '**Security** requirements cover…', 'Who may see or do what, and when. "Only X can do Y" is security even though it has a verb.'),
    c(4, 'cultural', '**Cultural and political** requirements cover…', 'Laws, languages, formats and customs: data protection law, Bosnian and English screens, prices in euros.'),
    c(4, 'test', 'The test to classify a requirement?', 'A process or information the system keeps? Functional. Otherwise pick the nonfunctional type.', true),
    c(4, 'good', 'Four marks of a good requirement?', '**Clear** (one meaning), **testable** (pass or fail), **single** (one per line), **about the need** (not the solution).', true),
    c(4, 'wish', 'When is "the app is fast" a requirement?', 'Only once it gets a number a tester can check: "a booking is confirmed in 3 seconds or less". Until then it is a wish.'),
    c(4, 'none', 'Why write "none anticipated"?', 'So readers know you asked about that nonfunctional type and found nothing, rather than forgot it.'),
    c(4, 'ask', 'Why must the analyst ask about nonfunctional requirements on purpose?', 'Users talk about functions and rarely mention the environment, speed, security or laws.'),
    c(4, 'split', 'How do you handle "book a walk using a Google account"?', 'Split it: "an owner books a walk" (functional) + "owners log in with a Google account" (security).'),
    c(4, 'quality', 'Functional vs nonfunctional **quality**?', 'Functional: how much of the problem is solved. Nonfunctional: how well, external (efficiency, reliability, usability) and internal (maintainability, portability, reusability, testability).'),
    c(4, 'external-internal', 'External vs internal nonfunctional quality?', 'External: what users notice (efficiency, reliability, usability). Internal: what developers notice (maintainability, portability, reusability, testability).'),
    c(4, 'solution', 'Why is "add a Cancel button" a poor requirement?', 'It names the solution. Write the need: "an owner cancels a walk up to two hours before it starts."'),
    c(4, 'priority', 'Why number and prioritize requirements?', 'Numbers let tests, designs and later documents point back to each one; priorities decide what is built first and what moves to a later release.'),
    c(4, 'mistake-verb', 'Is "Only the coordinator can refund a walk" functional because it has a verb?', 'No. It says who may do what: security.'),
    c(4, 'perf-num', 'What does every performance requirement need?', 'A number (time, count or percentage), so a tester can say pass or fail.'),

    // Week 5: use cases and use-case diagrams
    c(5, 'use-case', 'What is a **use case**?', 'One goal of an actor, named verb + noun (Book Walk). A logical model: what, not how.', true),
    c(5, 'scenario', 'Use case vs scenario?', 'A scenario is one path through a use case (booking for one dog, or for two). Different paths are scenarios, not new use cases.'),
    c(5, 'actor', 'What is an **actor**?', 'A role (Owner, not Mia) or an outside system (the card payment service) that interacts with the system. Always outside the boundary.', true),
    c(5, 'stakeholder', 'Stakeholder vs actor?', 'A stakeholder affects or is affected by the system; an actor actually interacts with it. An investor is a stakeholder, not an actor.'),
    c(5, 'boundary', 'What does the **subject boundary** show?', 'The scope: the box around the use cases. Inside is what we build; actors stand outside.'),
    c(5, 'association', 'What is an **association** on a use-case diagram?', 'A plain line between one actor and one use case. No arrows, no order.'),
    c(5, 'include', '**«include»**: when, and which way does the arrow point?', 'Always: the base needs it every time. Dashed arrow **from the base to the included** use case.', true),
    c(5, 'extend', '**«extend»**: when, and which way does the arrow point?', 'Sometimes, under a condition. Dashed arrow **from the extension to the base**, which is complete without it.', true),
    c(5, 'gen', '**Generalization** between use cases or actors?', 'A kind of: a solid line with a hollow triangle at the general one (Book Repeat Walk → Book Walk).', true),
    c(5, 'benefit', 'Rule: every use case…', 'benefits an actor (has an association), or is included by or extends another use case.'),
    c(5, 'no-actor-line', 'Can a line join two actors?', 'No. And a use-case diagram shows no order of use cases.'),
    c(5, 'level', 'How many use cases per diagram, and at what level?', 'All at the same level of detail, roughly 5 to 15.'),
    c(5, 'find', 'Five steps to find use cases?', 'Review the requirements, identify the boundary, list actors and their goals (ask the CRUDE questions), find the major use cases, review them.'),
    c(5, 'draw', 'Four steps to draw a use-case diagram?', 'Place the use cases, the actors, the subject boundary, then the associations. Then check it.'),
    c(5, 'crude-q', 'Which questions help find each actor\'s goals?', 'The CRUDE questions: what does the actor Create, Read, Update, Delete or Execute in the system?'),
    c(5, 'driven', 'What does "use-case driven" mean?', 'The later diagrams, the tests and the screens all grow from the use cases.'),
    c(5, 'mistake-extend', 'Common mistake with «extend»?', 'Pointing the arrow from the base to the extension. It goes from the extension back to the base.'),
    c(5, 'mistake-names', 'Why is "Tap Pay Button" a bad use-case name?', 'It names a button, not a goal. Use verb + noun at goal level: "Pay for Walk".'),
    c(5, 'mistake-db', 'Is "the bookings database" an actor?', 'No. It is part of the system, inside the boundary.'),
    c(5, 'mistake-split', 'Common mistake: one oval per step joined with «include».', 'Steps belong in the use-case description and activity diagram, not as separate use cases.'),

    // Week 6: activity diagrams and use-case descriptions
    c(6, 'what', 'What does an **activity diagram** show?', 'The steps of one process and their order: a business workflow, the inside of one use case, or a method. In this course: one per use case.'),
    c(6, 'action', 'Action vs activity?', 'Both are rounded boxes named verb + noun. An activity can be broken down further; an action cannot.'),
    c(6, 'initial-final', 'Initial node, activity final, flow final?', 'Initial: filled circle. **Activity final** (bullseye): stops the whole activity. **Flow final** (circle with a cross): stops one path only.', true),
    c(6, 'decision', '**Decision** and **merge**?', 'A diamond. A decision follows the one arrow whose [guard] is true; a merge brings the alternative paths back together.', true),
    c(6, 'fork', '**Fork** and **join**?', 'A thick bar. A fork starts parallel paths (a token on every arrow); a join waits until every incoming path has delivered a token.', true),
    c(6, 'token', 'How do you read an activity diagram?', 'Follow a token: start on the initial node, move along the control flows through actions, decisions, forks and joins to a final node.'),
    c(6, 'guard', 'What is a **guard**?', 'A condition in [brackets] on an arrow leaving a decision. Exactly one guard should be true; every arrow out of a decision needs one.'),
    c(6, 'swimlane', 'What is a **swimlane**?', 'A column or row that shows who (actor or department) does each action.'),
    c(6, 'object-flow', 'Control flow vs object flow?', 'A control flow passes the token from action to action. An object flow carries an object (a booking) between actions.'),
    c(6, 'black-hole', '**Black hole** vs **miracle**?', 'Black hole: a way in but no way out, so the process never ends. Miracle: a way out but no way in, so it can never start.', true),
    c(6, 'checks', 'The three checks for an activity diagram?', 'No black holes, no miracles, a guard on every arrow out of a decision.'),
    c(6, 'desc', 'Parts of a **use-case description**?', 'Overview (name, ID, primary actor, stakeholders and interests, brief description, trigger), relationships, flows of events.'),
    c(6, 'trigger', 'What is the **trigger** of a use case?', 'The event that starts it: external (an owner asks for a walk) or temporal (every evening at 18:00).'),
    c(6, 'flows', 'Normal, alternate and exceptional flows?', 'Normal: the usual path, as numbered steps. Alternate and exceptional: other paths that branch from a numbered step (2a, 3a).'),
    c(6, 'steps', 'How should each step in a flow of events be written?', '"Who does what": one action per step, at the user\'s level, no technical detail. "3. The system confirms the walk."'),
    c(6, 'agree', 'Which three functional models must agree?', 'The use-case diagram, the activity diagram and the use-case description.'),
    c(6, 'mistake-fork', 'Fork or decision: "check the card OR add to the waitlist"?', 'A decision (one path). A fork means both paths run, in parallel.'),
    c(6, 'mistake-final', 'Common mistake with final nodes?', 'Ending a side path with the activity final node, which stops the whole process. Use a flow final there.'),
    c(6, 'mistake-step', 'What is wrong with the step "The booking is checked and confirmed"?', 'No actor and two actions. Write "2. The system checks for a free walker. 3. The system confirms the walk."'),
    c(6, 'merge-join', 'Merge vs join?', 'A merge passes on the first token that arrives from alternative paths. A join waits for a token on every parallel path.'),

    // Week 7: class and object diagrams
    c(7, 'structural', 'What does the **structural model** show?', 'What the system knows: classes, attributes, operations and relationships. Conceptual in analysis, a blueprint in design.'),
    c(7, 'class-parts', 'The three parts of a class box?', 'Name, attributes (simple values to remember), operations (only what the requirements need).'),
    c(7, 'object-diagram', 'What is an **object diagram** for?', 'One concrete example: instances (underlined "rex: Dog") and links, used to test the multiplicities. If no valid example can be drawn, the class diagram is wrong.', true),
    c(7, 'find', 'Four ways to find candidate classes?', 'Text analysis, brainstorming, common object lists (things, incidents, roles, places), patterns. Then challenge each candidate.'),
    c(7, 'text', 'Text analysis rules?', 'Common noun → class. Proper noun → object. Doing verb → operation. Adjective → attribute. "Is a" → generalization. "Has" → association or aggregation.', true),
    c(7, 'crc', 'What is a **CRC card**?', 'Class, responsibilities (what it knows and does), collaborators (classes it works with). Tested by role-playing a scenario.'),
    c(7, 'multiplicity', 'What is **multiplicity**? Give the common ones.', 'How many objects can be at the far end of an association: 1, 0..1, 0..*, 1..*, or a range like 1..3.', true),
    c(7, 'mult-read', 'How do you read "Walk —— 1..3 Dog"?', 'The 1..3 sits at the Dog end: each Walk has between 1 and 3 dogs.'),
    c(7, 'generalization', '**Generalization** on a class diagram?', 'a-kind-of. Hollow triangle at the superclass. Must pass the substitution test: a LeadWalker can stand in wherever a Walker is expected.', true),
    c(7, 'aggregation', 'Aggregation vs composition?', 'Both a-part-of. Aggregation: hollow diamond at the whole, the part can live on. Composition: filled diamond, the part dies with the whole (Route ◆— Waypoint).', true),
    c(7, 'assoc-class', 'When do you use an **association class**?', 'Only when the link itself has data, e.g. the minutes one dog walked on one walk.'),
    c(7, 'complex-attr', 'What happens to a complex attribute (like an address with many parts or a list)?', 'It becomes a relationship to another class; attributes hold simple values only.'),
    c(7, 'visibility', 'Visibility symbols?', '+ public, # protected, − private.'),
    c(7, 'derived', 'How is a **derived** attribute shown?', 'With a slash: /age is computed from dateOfBirth and not stored.'),
    c(7, 'challenge', 'Questions to challenge a candidate class?', 'Is it really an attribute? An instance? A duplicate or synonym of another class? Outside the scope?'),
    c(7, 'mistake-nouns', 'Common mistake: every noun becomes a class.', 'Some nouns are attributes (size), some instances (Rex), some outside the scope.'),
    c(7, 'mistake-end', 'Common mistake with multiplicities?', 'Writing the number at the wrong end. The multiplicity next to Dog says how many dogs each walk has.'),
    c(7, 'mistake-has', 'Is "an owner has dogs" a generalization?', 'No. "Has" is an association or aggregation. Generalization is only for "is a kind of".'),
    c(7, 'ops', 'Which operations belong in an analysis class diagram?', 'Only those the requirements need. Leave out obvious getters, setters and constructors.'),
    c(7, 'abstract', 'How is an abstract class shown?', 'Its name in italics (or marked {abstract}). It has no instances of its own.'),

    // Week 8: sequence and communication diagrams, CRUDE
    c(8, 'behavioral', 'What does the **behavioral model** show, and its two kinds?', 'How objects work together over time. Interaction diagrams (sequence, communication) follow one use case; behavioral state machines follow one object.', true),
    c(8, 'sequence', 'What does a **sequence diagram** show?', 'Actors and objects across the top, dashed lifelines down, messages in time order from top to bottom.'),
    c(8, 'lifeline', 'What is a **lifeline**?', 'The dashed line under an actor or object: its life during the scenario. Time runs down it.'),
    c(8, 'call-return', 'Call vs return messages?', 'Call: solid arrow labeled name(arguments). Return: dashed arrow with the answer, drawn only when it is not obvious.'),
    c(8, 'execution', 'What is an **execution occurrence**?', 'A thin box on a lifeline showing when the object is busy working on a message.'),
    c(8, 'create-destroy', 'How are creation and destruction shown?', 'A created object\'s box sits lower down, level with the create message. An X at the bottom of a lifeline ends a temporary object.'),
    c(8, 'frames', 'Which **frames** are used on sequence diagrams?', '`loop [condition]` repeats messages, `ref` points to another diagram, `sd` names the whole diagram (also alt and opt for alternatives).'),
    c(8, 'instance', 'Instance vs generic sequence diagram?', 'Instance: one scenario (one path through the activity diagram), the kind analysts draw. Generic: all scenarios at once, quickly unreadable.', true),
    c(8, 'how-many', 'How many instance sequence diagrams for a use case?', 'One per scenario. Booking with a free walker, and booking that ends on the waitlist: two diagrams.'),
    c(8, 'order', 'In which order are objects placed across the top?', 'The initiator of the scenario on the left, then the others in the order they take part.'),
    c(8, 'steps', 'Six steps to build a sequence diagram?', 'Set the context, identify actors and objects, set the lifelines, add messages, place execution occurrences, validate.'),
    c(8, 'communication', 'What is a **communication diagram**?', 'The same messages drawn on the links between objects, with no time line, so messages are numbered (1, 2, 2.1). An asterisk * marks repetition.'),
    c(8, 'seq-vs-comm', 'When pick a sequence vs a communication diagram?', 'Sequence: when time order matters most. Communication: when you want to see which objects are linked and who talks to whom.'),
    c(8, 'crude', 'What is a **CRUDE matrix**?', 'A table of sender (row) by receiver (column). Every message on every interaction diagram adds C, R, U, D or E (create, read, update, delete, execute) to its cell.', true),
    c(8, 'crude-checks', 'Two things a CRUDE matrix reveals?', 'A class with no C in its column means a missing use case. A class with many C, U and D entries is complex: draw a state machine for it.', true),
    c(8, 'iterate', 'Does behavioral modeling change the other models?', 'Yes: new messages often add operations to classes and reveal missing use cases. Iterate and keep the models balanced.'),
    c(8, 'mistake-cell', 'Common CRUDE mistake?', 'Writing the letter in receiver:sender. It goes in sender (row) : receiver (column).'),
    c(8, 'mistake-return', 'Should every call get a return arrow?', 'No. Draw a return only when the answer is not obvious.'),
    c(8, 'mistake-created', 'Common mistake with created objects?', 'Drawing them at the top, as if they existed before the scenario. Place them level with the create message.'),
    c(8, 'no-conditions', 'Do instance sequence diagrams show [conditions]?', 'No. Each one shows exactly one scenario, so there is nothing to choose between.'),

    // Week 9: state machines, layers, packages, composite structure
    c(9, 'state-machine', 'What is a **behavioral state machine**?', 'The states of one object over its whole life, and the events that change them, across every use case that touches it.', true),
    c(9, 'state', 'What is a **state**?', 'What an object is like at one moment, set by its attribute values and links: Requested, Scheduled, Paid.'),
    c(9, 'event', 'Three kinds of **event**?', 'A message arrives, a condition becomes true, or time passes ("1 year passes").', true),
    c(9, 'transition', 'How is a **transition** labeled?', '`event [guard]`. The guard is optional and must be true for the transition to fire.'),
    c(9, 'initial-final', 'Initial and final states?', 'Filled circle: the object is created. Bull\'s-eye: the object is deleted.'),
    c(9, 'ignored', 'An event arrives that no transition from the current state accepts. What happens?', 'Nothing: the object stays in its state (or the diagram is missing a transition).'),
    c(9, 'when', 'When should you draw a state machine?', 'Only for complex objects whose behavior depends on their state: many C, U and D entries in the CRUDE matrix.'),
    c(9, 'steps', 'Five steps to build a state machine?', 'Set the context (one class), identify the states, lay them out (initial top left, final bottom right), add transitions with events and guards, validate.'),
    c(9, 'checks', 'The validation checks for a state machine?', 'No black holes (a non-final state with no way out), no miracles (a non-initial state with no way in), no overlapping guards.', true),
    c(9, 'overlap', 'What is wrong with [late ≤ 15 min] and [late ≥ 15 min]?', 'They overlap: both are true at exactly 15. Use [< 15] and [≥ 15].'),
    c(9, 'states-subclasses', 'States or subclasses?', 'If one object moves from one to the other over time (Puppy → Adult), they are states. If an object is one kind for its whole life (Owner, Walker), subclasses.', true),
    c(9, 'balancing', 'What does **balancing** the models check?', 'Every transition has a message on a sequence diagram, a C, U or D in the CRUDE matrix and an operation in the class; every state shows up as attribute values.'),
    c(9, 'walkthrough', 'What does a **walkthrough** do?', 'A peer review of the models that finds mismatches. It does not fix them.'),
    c(9, 'layers', 'The five design **layers**?', 'Foundation (dates, money), problem domain, data management, human–computer interaction, physical architecture.', true),
    c(9, 'package', 'What is a **package**?', 'A folder that groups related classes (or other packages).'),
    c(9, 'dependency', 'What does a dashed arrow A → B between packages mean?', 'A depends on B: a change in B may force a change in A. Changes travel against the arrows.'),
    c(9, 'direction', 'Which way do the layers depend?', 'The HCI and data management layers depend on the problem domain, never the other way round, so screens or storage can change without touching business classes.'),
    c(9, 'grouping', 'Which classes belong in one package?', 'Classes that send many messages to each other (the CRUDE matrix shows them).'),
    c(9, 'composite', 'What is a **composite structure diagram**?', 'The inside of one structured class: its parts (`name : Type [multiplicity]`), the connectors between them and the ports where the outside connects.'),
    c(9, 'mistake-dam', 'Common mistake with packages?', 'A problem-domain package that depends on a data-management package. The arrow must go from the DAM to the problem domain.'),

    // Week 10: data management layer design
    c(10, 'dml', 'What does the **data management layer** decide?', 'How objects are stored and found again: the storage format, the tables, the DAM classes, speed and size.'),
    c(10, 'formats', 'The kinds of storage format?', 'Files (sequential, random-access), relational databases, object-relational, object-oriented databases, NoSQL stores.', true),
    c(10, 'files', 'Sequential vs random-access files?', 'Sequential: good for reading every record (reports). Random-access: good for finding one record fast.'),
    c(10, 'file-types', 'The application file types?', 'Master, lookup, transaction, audit and history files.'),
    c(10, 'nosql', 'Kinds of **NoSQL** store, and when to use them?', 'Document, key-value, graph and column stores, for huge or fast-changing data that does not fit fixed tables.'),
    c(10, 'choose', 'What decides the storage format?', 'The data (simple or complex objects), existing systems, staff skills, cost and the nonfunctional requirements.'),
    c(10, 'keys', 'Primary key vs foreign key?', 'A primary key is different in every row. A foreign key copies another table\'s primary key to link the two.'),
    c(10, 'rules-1-4', 'Mapping rules 1–4?', '(1) Concrete class → table. (2) Single-valued attribute → column. (3) Method → stored procedure or program code. (4) One-to-one → foreign key in both tables.', true),
    c(10, 'rules-5-8', 'Mapping rules 5–8?', '(5) Multivalued attribute / repeating group → new table, one-to-many. (6) Many-to-many → link table with both keys. (7) One-to-many → foreign key on the many side. (8) Inheritance → subclass table with the superclass key, or one flattened table.', true),
    c(10, 'dam', 'What is a **DAM class**?', 'A data access and manipulation class: the only class that knows how its problem-domain class is stored. Storage changes stop there.', true),
    c(10, 'nf', '1NF, 2NF, 3NF in one line each?', '1NF: no repeating fields, one value per cell. 2NF: no field depends on only part of a composite key. 3NF: no field depends on another non-key field.', true),
    c(10, 'key-whole', 'The normalization slogan?', 'Every non-key field depends on the key, the whole key, and nothing but the key.'),
    c(10, 'why-normalize', 'Why normalize, and what does it cost?', 'It removes repeated data and the update anomalies it causes. The cost is more joins, so reads can be slower.'),
    c(10, 'denormalize', 'When do you **denormalize**?', 'Only for data read often and changed rarely: copy a few fields back to save a join. Data that changes often brings update anomalies back.'),
    c(10, 'clustering', 'What is **clustering**?', 'Storing records that are read together physically close together on disk.'),
    c(10, 'index', 'Where do you put **indexes**?', 'On every primary key, on foreign keys and on fields used to search or sort. Few in systems with many updates, because every index slows writes.'),
    c(10, 'volumetrics', 'Formula for **volumetrics**?', 'Total record size = record size + overhead. Volume = total record size × rows, now and after growth (rows now + months × growth per month).', true),
    c(10, 'erd', 'What is an **ERD** for here?', 'An entity relationship diagram of the tables, keys and foreign keys that the mapping rules produce.'),
    c(10, 'mistake-dogs', 'Common mistake: columns dog1, dog2, dog3.', 'A repeating group breaks 1NF. Use a link table WalkDog with walkNo and dogNo.'),
    c(10, 'mistake-sql', 'Common mistake: SQL inside the problem-domain classes.', 'Storage code belongs in the DAM class, so the business classes depend on nothing in the data layer.'),
  ],

  drills: [
    {
      id: 'sad-d-term-kind', week: 1, title: 'Phase, step, technique or deliverable?',
      make(r) {
        const [term, kind] = pick(r, TERMS);
        return choose(r, `**${term}** is a…`, ['Phase', 'Step', 'Technique', 'Deliverable'], kind,
          `${term} is a ${kind.toLowerCase()}. A phase is made of steps; a step uses techniques and produces deliverables.`, { keep: true });
      },
    },
    {
      id: 'sad-d-sdlc-phase', week: 1, title: 'Which SDLC phase?',
      make(r) {
        const [what, phase] = pick(r, ACTIVITIES);
        const why = { Planning: 'planning asks why build it, and ends with the go or stop decision', Analysis: 'analysis asks who, what, where and when, and ends with the system proposal', Design: 'design decides how the system will work, and ends with the system specification and a second feasibility check', Implementation: 'implementation builds, installs and supports the system' }[phase];
        return choose(r, `${what}. Which phase?`, ['Planning', 'Analysis', 'Design', 'Implementation'], phase, `${phase}: ${why}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-role', week: 1, title: 'Which project role?',
      make(r) {
        const [does, role] = pick(r, ROLES);
        return choose(r, `On the Pawtrail project, who ${does}?`, ROLES.map(x => x[1]), role, `The ${role.toLowerCase()} ${does}.`);
      },
    },
    {
      id: 'sad-d-up-phase', week: 2, title: 'Which Unified Process phase?',
      make(r) {
        const [what, phase] = pick(r, UP);
        return choose(r, `${what}. Which UP phase?`, ['Inception', 'Elaboration', 'Construction', 'Transition'], phase,
          `${phase}. Inception: vision. Elaboration: models and the executable baseline. Construction: the code and a beta. Transition: into production.`, { keep: true });
      },
    },
    {
      id: 'sad-d-methodology', week: 2, title: 'Which methodology fits?',
      make(r) {
        const [situation, method] = pick(r, METHODS);
        return choose(r, `${situation}. Which methodology fits best?`, METHODS.map(x => x[1]), method, `${method} fits this situation.`);
      },
    },
    {
      id: 'sad-d-inherit', week: 2, title: 'Inheritance: where does the attribute come from?',
      make(r) {
        const names = shuffle(['name', 'phone', 'email', 'address', 'rating', 'team', 'badge', 'licence', 'iban'], r);
        const rows = [['Person', '', names.slice(0, 2)], ['Owner', 'Person', [names[2]]], ['Walker', 'Person', [names[3]]], ['LeadWalker', 'Walker', [names[4]]]]
          .map(([cls, parent, attrs]) => ({ class: cls, parent, attributes: attrs.join(', ') }));
        const cls = pick(r, rows.map(x => x.class)), attr = pick(r, names.slice(0, 5));
        const found = run('lookup', tables('classes', ['class', 'parent', 'attributes'], rows), [{ table: 'classes', cls, attr }]).result;
        const none = `${cls} has no ${attr}`;
        const code = rows.map(x => `${x.class}${x.parent ? ` is a-kind-of ${x.parent}` : ''}: ${x.attributes}`).join('\n');
        return choose(r, `Where does **${cls}** get its attribute **${attr}** from?`, [...rows.map(x => x.class), none], found || none,
          found ? `Look in ${cls}, then up the superclasses: ${found} declares ${attr}${found === cls ? '' : `, and ${cls} inherits it`}.` : `${attr} is declared in a class that is not ${cls} or one of its superclasses. Inheritance only goes down.`,
          { keep: true, code });
      },
    },
    {
      id: 'sad-d-cashflow', week: 3, title: 'Cost-benefit: ROI, break-even, NPV',
      make(r) {
        const rows = [1, 2, 3].map(year => ({ year, benefits: year === 1 ? int(r, 4, 16) : int(r, 15, 36), development: year === 1 ? int(r, 20, 40) : 0, operations: int(r, 2, 6) }));
        const n = run('cashflow', tables('app', ['year', 'benefits', 'development', 'operations'], rows), [{ table: 'app', rate: 0.1 }]).result;
        const code = `year  benefits  development  operations\n${rows.map(x => `${x.year}     ${String(x.benefits).padEnd(10)}${String(x.development).padEnd(13)}${x.operations}`).join('\n')}`;
        const ask = pick(r, ['roi', 'breakEven', 'npv', 'cumulative']);
        if (ask === 'roi') {
          const v = fixed(n.roi * 100, 1);
          return { prompt: 'Pawtrail\'s app, in thousand €. What is the **ROI** over the three years, in % to 1 decimal?', code, answer: [`${v}%`, v], placeholder: 'e.g. 61.9%', why: `ROI = (${n.benefits} − ${n.costs}) ÷ ${n.costs} = ${v}%.` };
        }
        if (ask === 'breakEven') {
          const v = n.breakEven === null ? 'not reached' : fixed(n.breakEven, 2);
          const k = n.breakEven === null ? -1 : Math.ceil(n.breakEven) - 1;
          return { prompt: 'Pawtrail\'s app, in thousand €. When is the **break-even point**, in years to 2 decimals? Type "not reached" if the cumulative cash flow never turns positive.', code, answer: n.breakEven === null ? ['not reached', 'never', 'none'] : [v, `${v} years`], placeholder: 'e.g. 1.92',
            why: n.breakEven === null ? `The cumulative cash flow ends at ${n.years[2].cumulative}: still negative, so no break-even in three years.` : `Cumulative: ${n.years.map(y => y.cumulative).join(', ')}. ${k} full year${k === 1 ? '' : 's'} plus ${-n.years[k - 1].cumulative} ÷ ${n.years[k].net} = ${v}.` };
        }
        if (ask === 'npv') {
          const v = fixed(n.npv, 1);
          return { prompt: 'Pawtrail\'s app, in thousand €. What is the **NPV** at a 10% rate, to 1 decimal?', code, answer: v, placeholder: 'e.g. 18.4',
            why: `Net per year: ${n.years.map(y => y.net).join(', ')}. NPV = ${n.years.map(y => `${y.net} ÷ 1.1^${y.year}`).join(' + ')} = ${n.years.map(y => fixed(y.present, 1)).join(' + ')} = ${v}.` };
        }
        const y = int(r, 1, 3);
        return { prompt: `Pawtrail's app, in thousand €. What is the **cumulative cash flow** after year ${y}?`, code, answer: String(n.years[y - 1].cumulative), placeholder: 'A number, maybe negative',
          why: `Net = benefits − (development + operations): ${n.years.map(x => x.net).join(', ')}. Running total after year ${y}: ${n.years[y - 1].cumulative}.` };
      },
    },
    {
      id: 'sad-d-duration', week: 3, title: 'Duration analysis',
      make(r) {
        const names = shuffle(['Application form', 'ID check', 'Reference call', 'Trial walk', 'Contract', 'Uniform fitting'], r).slice(0, 4);
        const rows = names.map((step, i) => ({ step, minutes: int(r, 2, 12) * 5, independent: i === 1 || i === 2 }));
        const days = int(r, 3, 12);
        const parallel = r() < 0.5;
        const res = run('duration', tables('steps', ['step', 'minutes'], rows), [{ table: 'steps', elapsedHours: days * 8, parallel }]).result;
        const code = rows.map(x => `${x.step}: ${x.minutes} min${parallel && x.independent ? '  (independent)' : ''}`).join('\n');
        if (parallel) return { prompt: 'Walker onboarding. The two steps marked independent need nothing from each other and can run at the same time. How many minutes is the **longest chain** now?', code, answer: String(res.chain), placeholder: 'Minutes',
          why: `Work = ${res.work} minutes. Run ${rows.filter(x => x.independent).map(x => x.step).join(' and ')} at once: only the longer one counts, so the chain is ${res.chain}.` };
        return { prompt: `Walker onboarding takes ${days} working days from start to end (8-hour days). How many times longer than the real work is that? Round to a whole number.`, code, answer: fixed(res.ratio, 0), placeholder: 'A whole number',
          why: `Work = ${res.work} min. Elapsed = ${days} × 8 × 60 = ${res.elapsed} min. ${res.elapsed} ÷ ${res.work} ≈ ${fixed(res.ratio, 0)}: the case mostly waits.` };
      },
    },
    {
      id: 'sad-d-feasibility', week: 3, title: 'Which kind of feasibility?',
      make(r) {
        const [question, kind] = pick(r, FEAS);
        return choose(r, `"${question}" belongs to which feasibility question?`, ['Technical', 'Economic', 'Organizational'], kind,
          `${kind}: ${{ Technical: 'can we build it?', Economic: 'should we build it?', Organizational: 'if we build it, will they use it?' }[kind]}`, { keep: true });
      },
    },
    {
      id: 'sad-d-approach', week: 3, title: 'Which analysis approach?',
      make(r) {
        const [what, approach] = pick(r, APPROACH);
        const others = shuffle(APPROACH.filter(x => x[1] !== approach), r).slice(0, 3).map(x => x[1]);
        return choose(r, `${what}. Which approach is that?`, [approach, ...others], approach, `${approach}. BPA automates, BPI improves, BPR rethinks the process.`);
      },
    },
    {
      id: 'sad-d-questionnaire', week: 3, title: 'How many questionnaires to send?',
      make(r) {
        const need = pick(r, [30, 40, 50, 60, 75, 90, 120, 150]);
        const web = r() < 0.5;
        const [lo, hi] = web ? [0.05, 0.3] : [0.3, 0.5];
        const range = (a, b) => `${Math.ceil(need / b)} to ${Math.ceil(need / a)}`;
        const right = range(lo, hi);
        const opts = [...new Set([right, `${need} to ${need * 2}`, range(web ? 0.3 : 0.05, web ? 0.5 : 0.3), `${Math.round(need * lo)} to ${Math.round(need * hi)}`])];
        return choose(r, `Pawtrail needs **${need}** answers from a ${web ? 'web' : 'paper or e-mail'} questionnaire. How many should it send?`, opts, right,
          `${web ? 'Web' : 'Paper or e-mail'} returns ${lo * 100}–${hi * 100}%. Send answers ÷ rate: ${need} ÷ ${hi} to ${need} ÷ ${lo} = ${right}.`);
      },
    },
    {
      id: 'sad-d-req-type', week: 4, title: 'Functional, or which nonfunctional type?',
      make(r) {
        const [statement, kind] = pick(r, REQS);
        const s = run('classify', tables('reqs', ['statement'], [{ statement, kind }]), [{ table: 'reqs', col: 'type', tests: REQ_TESTS, otherwise: 'Cultural and political' }]).state;
        const type = s.tables[0].rows[0].type;
        return choose(r, `Classify: "${statement}"`, ['Functional', 'Operational', 'Performance', 'Security', 'Cultural and political'], type, `${type}: ${REQ_WHY[kind]}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-wish', week: 4, title: 'Requirement or wish?',
      make(r) {
        const [text, ok, fix] = pick(r, WISHES);
        return choose(r, `"${text}"`, ['A testable requirement', 'A wish: rewrite it'], ok ? 'A testable requirement' : 'A wish: rewrite it',
          ok ? 'A tester can check it with a number or a clear yes or no.' : `No tester can say pass or fail. Give it a number or a rule, e.g. "${fix}".`, { keep: true });
      },
    },
    {
      id: 'sad-d-relate', week: 5, title: '«include», «extend» or generalization?',
      make(r) {
        const [base, other, says, fact] = pick(r, RELATES);
        const s = model([{ id: 'a', type: 'usecase', x: 150, y: 100, label: base }, { id: 'b', type: 'usecase', x: 400, y: 100, label: other }], []);
        const res = run('relate', s, [{ base: 'a', other: 'b', says }]);
        const e = res.state.edges.at(-1), nm = id => (id === 'a' ? base : other);
        const right = e.type === 'gen' ? `Generalization, triangle at ${base}` : `«${e.type}», arrow from ${nm(e.from)} to ${nm(e.to)}`;
        const options = [`«include», arrow from ${base} to ${other}`, `«include», arrow from ${other} to ${base}`, `«extend», arrow from ${other} to ${base}`, `«extend», arrow from ${base} to ${other}`, `Generalization, triangle at ${base}`];
        return choose(r, `${fact} How do you draw **${base}** and **${other}**?`, options, right,
          { include: 'Always → «include», from the base to the included use case.', extend: 'Sometimes, under a condition → «extend», from the extension back to the base.', gen: 'A special kind of → generalization, hollow triangle at the general use case.' }[res.result], { keep: true });
      },
    },
    {
      id: 'sad-d-actor', week: 5, title: 'Actor or not?',
      make(r) {
        const [cand, verdict] = pick(r, ACTORS);
        return choose(r, `Is **${cand}** an actor on Pawtrail's use-case diagram?`, [...new Set(ACTORS.map(x => x[1]))], verdict, `${verdict}. Actors are roles or outside systems that interact with the system, always outside the boundary.`, { keep: true });
      },
    },
    {
      id: 'sad-d-symbol', week: 6, title: 'Name the activity diagram symbol',
      make(r) {
        const [shape, name] = pick(r, SYMBOLS);
        const others = shuffle(SYMBOLS.filter(x => x[1] !== name), r).slice(0, 3).map(x => x[1]);
        return choose(r, `${shape}: what is it?`, [name, ...others], name, `${shape} is the ${name.toLowerCase()}.`);
      },
    },
    {
      id: 'sad-d-audit', week: 6, title: 'Find the flaw in an activity diagram',
      make(r) {
        const acts = shuffle(['Receive Request', 'Check Dog Size', 'Assign Walker', 'Notify Owner', 'Add to Waitlist', 'Take Deposit', 'Send Invoice'], r).slice(0, 4);
        const nodes = [{ id: 's', type: 'start' }, ...acts.map((label, i) => ({ id: `a${i}`, type: 'action', label })), { id: 'd', type: 'decision', label: 'Is a walker free?' }, { id: 'e', type: 'end' }];
        let edges = [['s', 'a0'], ['a0', 'd'], ['d', 'a1', 'yes'], ['d', 'a2', 'no'], ['a1', 'a3'], ['a3', 'e'], ['a2', 'e']].map(([from, to, guard]) => ({ from, to, type: 'flow', ...(guard ? { guard } : {}) }));
        const flaw = pick(r, ['Black hole', 'Miracle', 'Decision arrow without a guard', 'No problem']);
        if (flaw === 'Black hole') { const k = pick(r, ['a2', 'a3']); edges = edges.filter(e => e.from !== k); }
        if (flaw === 'Miracle') { edges = edges.filter(e => e.to !== 'a3'); edges.push({ from: 'a1', to: 'e', type: 'flow' }); }
        if (flaw === 'Decision arrow without a guard') { const k = pick(r, [2, 3]); edges[k] = { from: edges[k].from, to: edges[k].to, type: 'flow' }; }
        const s = model(nodes, edges);
        const checks = { noBlackHoles: 'Black hole', noMiracles: 'Miracle', guardedDecisions: 'Decision arrow without a guard' };
        const found = Object.entries(checks).filter(([rule]) => run('audit', s, [{ checks: [rule] }]).result > 0).map(([, name]) => name);
        const right = found[0] || 'No problem';
        const label = id => nodes.find(n => n.id === id).label || { s: '● start', e: '◉ end' }[id];
        const code = edges.map(e => `${label(e.from)} → ${label(e.to)}${e.guard ? `  [${e.guard}]` : ''}`).join('\n');
        return choose(r, 'These are all the arrows of an activity diagram. What is wrong with it?', ['Black hole', 'Miracle', 'Decision arrow without a guard', 'No problem'], right,
          { 'Black hole': 'One action has an arrow in but none out: the process can never finish there.', Miracle: 'One action has an arrow out but none in: it can never start.', 'Decision arrow without a guard': 'Every arrow out of a decision needs a [guard].', 'No problem': 'Every action has a way in and out, and both decision arrows have guards.' }[right], { keep: true, code });
      },
    },
    {
      id: 'sad-d-text', week: 7, title: 'Text analysis: what does the word suggest?',
      make(r) {
        const [word, sentence, kind] = pick(r, WORDS);
        return choose(r, `"${sentence}" What does **${word}** suggest?`, [...new Set(WORDS.map(x => x[2]))], kind, `${kind}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-relationship', week: 7, title: 'Which class relationship?',
      make(r) {
        const [pair, rel, why] = pick(r, PAIRS);
        return choose(r, `**${pair}**: which relationship?`, [...new Set(PAIRS.map(x => x[1]))], rel, `${rel}: ${why}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-multiplicity', week: 7, title: 'Does the object diagram fit the multiplicities?',
      make(r) {
        const walkers = ['ann', 'ben'], walks = ['w1', 'w2'], dogs = ['rex', 'luna', 'bo', 'kiki'];
        const nodes = [{ id: 'Walker', type: 'class', label: 'Walker' }, { id: 'Walk', type: 'class', label: 'Walk' }, { id: 'Dog', type: 'class', label: 'Dog' },
          ...walkers.map(id => ({ id, type: 'object', label: id, of: 'Walker' })), ...walks.map(id => ({ id, type: 'object', label: id, of: 'Walk' })), ...dogs.map(id => ({ id, type: 'object', label: id, of: 'Dog' }))];
        const links = [];
        for (const w of walks) {
          shuffle(walkers, r).slice(0, pick(r, [1, 1, 1, 1, 0, 2])).forEach(p => links.push({ from: p, to: w, type: 'link' }));
          shuffle(dogs, r).slice(0, pick(r, [1, 2, 2, 3, 3, 0, 4])).forEach(d => links.push({ from: w, to: d, type: 'link' }));
        }
        const res = run('multiplicity', model(nodes, [{ from: 'Walker', to: 'Walk', type: 'assoc', mult: { from: '1', to: '0..*' } }, { from: 'Walk', to: 'Dog', type: 'assoc', mult: { from: '0..*', to: '1..3' } }, ...links]));
        const bad = res.steps.filter(x => x.text.endsWith('It does not fit.')).map(x => x.text.replace(' It does not fit.', ''));
        const code = `Class diagram:  Walker 1 ——— 0..* Walk 0..* ——— 1..3 Dog\n\nObject diagram:\n${walks.map(w => `${w}: walker ${links.filter(l => l.to === w).map(l => l.from).join(', ') || '(none)'}; dogs ${links.filter(l => l.from === w).map(l => l.to).join(', ') || '(none)'}`).join('\n')}`;
        return choose(r, 'Does this object diagram fit the class diagram?', ['Yes, every object fits', 'No, at least one object breaks a multiplicity'], res.result ? 'No, at least one object breaks a multiplicity' : 'Yes, every object fits',
          res.result ? bad.join(' ') : 'Each walk has exactly 1 walker and 1 to 3 dogs; walkers and dogs may have any number of walks (0..*).', { keep: true, code });
      },
    },
    {
      id: 'sad-d-crude-letter', week: 8, title: 'CRUDE matrix: which cell, which letter?',
      make(r) {
        const [message, from, to, letter] = pick(r, CRUDE_POOL);
        const other = pick(r, [...'CRUDE'].filter(l => l !== letter));
        const options = [`${from}:${to}, ${letter}`, `${to}:${from}, ${letter}`, `${from}:${to}, ${other}`, `${to}:${from}, ${other}`];
        const word = { C: 'creates', R: 'reads', U: 'updates', D: 'deletes', E: 'executes' }[letter];
        return choose(r, `On a sequence diagram, **${from}** sends \`${message}\` to **${to}**. Where does it go in the CRUDE matrix?`, options, options[0],
          `Row = sender, column = receiver: ${from}:${to}. The message ${word} something in ${to}, so ${letter}.`);
      },
    },
    {
      id: 'sad-d-crude-gap', week: 8, title: 'CRUDE matrix: which class is never created?',
      make(r) {
        const missing = pick(r, ['Walker', 'Dog', 'Walk', 'Waitlist', null]);
        const pool = CRUDE_POOL.filter(m => !(m[3] === 'C' && m[2] === missing));
        const creates = pool.filter(m => m[3] === 'C'), rest = pool.filter(m => m[3] !== 'C');
        const chosen = shuffle([...creates, ...shuffle(rest, r).slice(0, 5)], r).map(([message, from, to, letter]) => ({ message, from, to, letter }));
        const res = run('crude', tables('messages', ['message', 'from', 'to', 'letter'], chosen), [{ table: 'messages', classes: CRUDE_CLASSES }]).result;
        const right = res.noCreate[0] || 'Every class is created somewhere';
        const code = chosen.map(m => `${m.from} → ${m.to}: ${m.message}  (${m.letter})`).join('\n');
        return choose(r, 'These are all the messages on Pawtrail\'s sequence diagrams. Which class has no C in its column?', ['Walker', 'Dog', 'Walk', 'Waitlist', 'Every class is created somewhere'], right,
          res.noCreate.length ? `Nothing creates ${right}: a use case (and its sequence diagram) is missing.` : 'Every class has a C in its column.', { keep: true, code });
      },
    },
    {
      id: 'sad-d-loop', week: 8, title: 'How many messages does the scenario send?',
      make(r) {
        const before = int(r, 1, 3), inside = int(r, 1, 3), after = int(r, 0, 2), times = int(r, 2, 4);
        const life = ['anOwner', ':Scheduler', ':Dog', ':Walker'].map((label, i) => ({ id: `l${i}`, type: 'lifeline', label }));
        const NAMES = ['bookWalk(date, dogs)', 'checkDate(date)', 'getOwner()', 'getSize()', 'getBreed()', 'checkVaccine()', 'findFreeWalker(date)', 'confirm()'];
        const msgs = [
          ...NAMES.slice(0, before).map(label => ({ from: before > 1 && label !== NAMES[0] ? 'l1' : 'l0', to: 'l1', label, type: 'call' })),
          ...NAMES.slice(3, 3 + inside).map(label => ({ from: 'l1', to: 'l2', label, type: 'call', loop: true })),
          ...NAMES.slice(6, 6 + after).map(label => ({ from: 'l1', to: 'l3', label, type: 'call' })),
        ];
        const order = run('play', model([...life, { id: 'f', type: 'frame', label: 'loop [for each dog]' }], msgs), [{ times }]).result;
        const name = id => life.find(l => l.id === id).label;
        const code = msgs.map((m, i) => `${m.loop && !msgs[i - 1]?.loop ? '┌ loop [for each dog]\n' : ''}${m.loop ? '│ ' : ''}${name(m.from)} → ${name(m.to)}: ${m.label}`).join('\n');
        return { prompt: `An instance sequence diagram for booking a walk with **${times} dogs**. The messages marked │ sit inside the loop frame. How many messages are sent in total?`, code, answer: String(order.length), placeholder: 'A number',
          why: `${before} before the loop + ${inside} × ${times} dogs + ${after} after = ${order.length}.` };
      },
    },
    {
      id: 'sad-d-next-state', week: 9, title: 'State machine: where is the walk now?',
      make(r) {
        const s = setupOf('sad-09', 'happy');
        const events = Array.from({ length: int(r, 2, 4) }, () => pick(r, WALK_EVENTS));
        if (r() < 0.6) events[0] = 'assign';
        const res = run('events', create(s), [{ events }]).result;
        const states = s.model.nodes.filter(n => n.type === 'state').map(n => n.label);
        const right = res.ended ? 'Deleted (final state)' : res.path.at(-1);
        const lab = id => s.model.nodes.find(n => n.id === id).label || '◉ final';
        const code = s.model.edges.filter(e => e.event).map(e => `${lab(e.from)} --${e.event}${e.guard ? ` [${e.guard}]` : ''}--> ${lab(e.to)}`).join('\n');
        return choose(r, `A new walk starts in **Requested**. These events arrive in order: **${events.join(' → ')}**. Which state is it in now?`, [...states, 'Deleted (final state)'], right,
          `${res.path.join(' → ')}${res.ended ? ' → deleted' : ''}.${res.rejected ? ` ${res.rejected} event${res.rejected === 1 ? '' : 's'} had no transition from the current state, so nothing happened.` : ''}`, { keep: true, code });
      },
    },
    {
      id: 'sad-d-ripple', week: 9, title: 'Package dependencies: what may have to change?',
      make(r) {
        const s = setupOf('sad-09', 'packages');
        const pk = s.model.nodes.filter(n => n.type === 'package');
        const name = id => pk.find(p => p.id === id).label;
        const changed = pick(r, pk.map(p => p.id));
        const affected = run('ripple', create(s), [{ changed }]).result.map(name).sort();
        const deps = s.model.edges.filter(e => e.type === 'dep');
        const forward = deps.filter(e => e.from === changed).map(e => name(e.to)).sort();
        const list = a => (a.length ? a.join(', ') : 'Nothing else');
        const opts = [...new Set([list(affected), list(forward), list(pk.filter(p => p.id !== changed).map(p => p.label).sort()), 'Nothing else'])];
        const code = deps.map(e => `${name(e.from)} ┄┄> ${name(e.to)}`).join('\n');
        return choose(r, `A dashed arrow A ┄┄> B means A depends on B. **${name(changed)}** changes. Which other packages may have to change?`, opts, list(affected),
          affected.length ? `A change travels against the arrows: ${affected.join(', ')} depend${affected.length === 1 ? 's' : ''} on ${name(changed)}, directly or through another package.` : `No package depends on ${name(changed)}, so the change stays inside it.`, { code });
      },
    },
    {
      id: 'sad-d-states-or-sub', week: 9, title: 'States or subclasses?',
      make(r) {
        const [pair, answer, why] = pick(r, STATE_PAIRS);
        return choose(r, `**${pair}**: model them as…`, ['States of one class', 'Subclasses'], answer, `${answer}: ${why}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-mapping', week: 10, title: 'Mapping rules: class diagram to tables',
      make(r) {
        const [element, becomes] = pick(r, MAPPING);
        const others = shuffle(MAPPING.filter(x => x[1] !== becomes), r).slice(0, 3).map(x => x[1]);
        return choose(r, `In a relational database, **${element}** becomes…`, [becomes, ...others], becomes, `${becomes}.`);
      },
    },
    {
      id: 'sad-d-normal-form', week: 10, title: 'Which normal form is broken?',
      make(r) {
        const [table, nf, why] = pick(r, NORMAL);
        return choose(r, `${table} Which normal form does it break?`, ['1NF', '2NF', '3NF', 'None: it is in 3NF'], nf, `${nf.startsWith('None') ? 'None' : nf}: ${why}.`, { keep: true });
      },
    },
    {
      id: 'sad-d-volume', week: 10, title: 'Volumetrics: how big will the table get?',
      make(r) {
        const cols = [['walkNo', 4], ['walkDate', 8], ['startTime', 4], ['minutes', 2], ['walkerNo', 4], ['ownerNo', 4]].map(([column, bytes]) => ({ column, bytes }));
        const sum = cols.reduce((a, x) => a + x.bytes, 0);
        cols.push({ column: 'notes', bytes: pick(r, [40, 60, 80, 100, 120]) - sum });   // a record of a multiple of 20 bytes, so every overhead gives whole bytes
        const overhead = pick(r, [0.1, 0.2, 0.25, 0.3, 0.5]);
        const rows = pick(r, [2000, 5000, 8000, 10000, 12000]), growth = pick(r, [500, 800, 1000, 1200, 1500]), months = pick(r, [6, 12, 24]);
        const res = run('volume', tables('walk_columns', ['column', 'bytes'], cols), [{ table: 'walk_columns', overhead, rows, growth, months }]).result;
        const code = `${cols.map(x => `${x.column}: ${x.bytes} bytes`).join('\n')}\n\noverhead ${overhead * 100}%, ${rows} rows now, +${growth} rows a month`;
        const forms = n => [String(n), n.toLocaleString('en-US')];
        const ask = pick(r, ['total', 'initial', 'later']);
        if (ask === 'total') return { prompt: 'Pawtrail\'s Walk table. What is the **total record size** in bytes (record + overhead)?', code, answer: forms(res.total), placeholder: 'Bytes', why: `Record = ${res.record} bytes. Overhead = ${res.record} × ${overhead} = ${res.total - res.record}. Total = ${res.total}.` };
        if (ask === 'initial') return { prompt: 'Pawtrail\'s Walk table. What is the **initial volume** in bytes?', code, answer: forms(res.initial), placeholder: 'Bytes', why: `Total record = ${res.record} + ${overhead * 100}% = ${res.total}. ${rows} rows × ${res.total} = ${res.initial}.` };
        return { prompt: `Pawtrail's Walk table. What is the volume **after ${months} months**, in bytes?`, code, answer: forms(res.later), placeholder: 'Bytes', why: `Rows later = ${rows} + ${months} × ${growth} = ${res.rowsLater}. Total record = ${res.total}. ${res.rowsLater} × ${res.total} = ${res.later}.` };
      },
    },
  ],

  questions: [
    // Week 1
    q(1, 'Which SDLC phase answers "how will the system work"?', ['Planning', 'Analysis', 'Design', 'Implementation'], 2, 'Design decides how; analysis decides who, what, where and when.'),
    q(1, 'Which deliverable does the analysis phase hand to the approval committee?', ['System request', 'System proposal', 'System specification', 'Support plan'], 1, 'The system proposal ends analysis. The system request starts planning; the specification ends design.'),
    q(1, 'Pawtrail\'s walker map shows live locations with no consent. Which complexity was missed?', ['Technical', 'Legal', 'Environmental', 'Managerial'], 1, 'Showing personal data without consent is a legal (and ethical) problem.'),
    q(1, 'What is the main goal of an information systems project?', ['Using the newest technology', 'Value for the organization', 'Writing as little code as possible', 'Finishing the analysis phase'], 1, 'Value: more money in, less out, or better service.'),
    q(1, 'Who usually writes or speaks for the system request?', ['The infrastructure analyst', 'The project sponsor', 'The programmers', 'The change management analyst'], 1, 'The sponsor wants the system and comes from the business side.'),
    q(1, '"Observation" is a…', ['phase', 'step', 'technique', 'deliverable'], 2, 'A technique used in the step requirements gathering.'),
    q(1, 'What is gradual refinement?', ['Rewriting the code until it is fast', 'Each phase making the previous deliverable more detailed', 'Stopping a project in small steps', 'Removing requirements one by one'], 1, 'Planning\'s request becomes analysis\'s proposal, then design\'s specification.'),
    q(1, 'When can the approval committee stop a project?', ['Only after implementation', 'After planning and after design', 'Never once analysis starts', 'Only when the code fails'], 1, 'Feasibility is checked at those two decision points.'),
    // Week 2
    q(2, 'Which UP phase produces the executable baseline?', ['Inception', 'Elaboration', 'Construction', 'Transition'], 1, 'Elaboration fixes the architecture and builds the first end-to-end version.'),
    q(2, 'Which workflow is active in every UP phase?', ['Deployment', 'Business modeling', 'Project management', 'Test'], 2, 'Project management runs from inception to transition.'),
    q(2, 'Owners cannot say what they want until they see something. Which method fits best?', ['Waterfall', 'Parallel development', 'System prototyping', 'Phased development with no user feedback'], 2, 'A quick working version gets feedback early and grows into the system.'),
    q(2, 'Which is NOT one of the three principles of object-oriented analysis and design?', ['Use-case driven', 'Architecture-centric', 'Iterative and incremental', 'Data-centered'], 3, 'Data-centered is a different methodology focus.'),
    q(2, 'How many diagrams does UML 2.5 define?', ['7', '9', '15', '21'], 2, '15: seven structure and eight behavior diagrams.'),
    q(2, 'price() gives different answers for SoloWalk and GroupWalk objects. This is…', ['encapsulation', 'polymorphism', 'aggregation', 'normalization'], 1, 'One message, interpreted by each class in its own way.'),
    q(2, 'What is the main weakness of the waterfall?', ['Too much user feedback', 'A wrong requirement shows up late, when it is expensive to change', 'It has no design phase', 'It needs a team in one room'], 1, 'Users only see the system at the end.'),
    q(2, 'Which UP phase delivers a beta release?', ['Inception', 'Elaboration', 'Construction', 'Transition'], 2, 'Construction writes most of the code and ends with a beta.'),
    // Week 3
    q(3, 'Benefits 12, 28, 28 and costs 34, 4, 4 (thousand €). What is the ROI?', ['26.0%', '38.2%', '61.9%', '161.9%'], 2, '(68 − 42) ÷ 42 = 61.9%.'),
    q(3, 'Which question is economic feasibility?', ['Can we build it?', 'Should we build it?', 'Will they use it?', 'Who is the champion?'], 1, 'Economic feasibility is the cost-benefit question.'),
    q(3, 'Why is NPV lower than the plain sum of net cash flows?', ['Taxes are taken off', 'Future money is discounted', 'Development costs count twice', 'Intangible benefits are removed'], 1, 'Each year is divided by (1 + rate)^year.'),
    q(3, 'Which is NOT part of a system request?', ['Business need', 'Business value', 'The database product to use', 'Special issues or constraints'], 2, 'A system request says why and what, never how.'),
    q(3, 'You need 60 answers from a web questionnaire (5–30% return). How many do you send?', ['60 to 120', '120 to 200', '200 to 1200', '1200 to 3000'], 2, '60 ÷ 0.3 = 200 up to 60 ÷ 0.05 = 1200.'),
    q(3, 'Which approach compares the total work time with the total elapsed time?', ['Activity-based costing', 'Duration analysis', 'Outcome analysis', 'Root cause analysis'], 1, 'Duration analysis (business process improvement).'),
    q(3, 'In an interview, "Why do you phone the coordinator instead of using the form?" is a…', ['closed question', 'open question', 'probing question', 'leading question'], 2, 'It follows up an earlier answer to dig deeper.'),
    q(3, 'Which approach belongs to business process reengineering (BPR)?', ['Problem analysis', 'Informal benchmarking', 'Activity elimination', 'Duration analysis'], 2, 'BPR: outcome analysis, technology analysis, activity elimination.'),
    // Week 4
    q(4, '"The walker app runs on Android and iPhone." This is…', ['functional', 'operational', 'performance', 'security'], 1, 'Where and on what the system runs: operational.'),
    q(4, '"Only the coordinator can refund a walk." This is…', ['functional', 'operational', 'security', 'cultural and political'], 2, 'Who may do what: security, despite the verb.'),
    q(4, '"Every screen is available in Bosnian and English." This is…', ['functional', 'performance', 'security', 'cultural and political'], 3, 'Languages: cultural and political.'),
    q(4, '"The system keeps each dog\'s vet phone number." This is…', ['functional', 'operational', 'performance', 'security'], 0, 'Information the system keeps: functional.'),
    q(4, 'Which requirement is testable?', ['The app is easy to use', 'The app is fast', 'A booking is confirmed in 3 seconds or less', 'The app is secure'], 2, 'It has a number a tester can check.'),
    q(4, 'A business requirement is written…', ['in the developer\'s words, in design', 'in the user\'s words, in analysis', 'as program code', 'only for nonfunctional needs'], 1, 'System requirements are the developer\'s version, in design.'),
    q(4, 'Maintainability and portability are which kind of quality?', ['Functional', 'External nonfunctional', 'Internal nonfunctional', 'Cultural'], 2, 'Internal: what developers notice.'),
    q(4, 'What do you write when a nonfunctional type has nothing to say?', ['Leave it out', '"None anticipated"', '"To be decided"', 'Copy a functional requirement there'], 1, 'So readers know you asked.'),
    // Week 5
    q(5, 'Book Walk always checks for a free walker. Which relationship?', ['«include» from Book Walk', '«extend» from Book Walk', '«extend» to Book Walk', 'Generalization'], 0, 'Always → include, arrow from the base to the included use case.'),
    q(5, 'Some owners add a second dog while booking. Which relationship?', ['«include» from Book Walk to Add a Second Dog', '«extend» from Add a Second Dog to Book Walk', 'Generalization', 'An association to the owner only'], 1, 'Sometimes → extend, from the extension back to the base.'),
    q(5, 'Which is a correct actor?', ['Mia Kurt', 'The bookings database', 'The card payment service', 'The Pay button'], 2, 'An outside system is an actor; a person\'s name, the database and a button are not.'),
    q(5, 'Where do actors stand?', ['Inside the subject boundary', 'Outside the subject boundary', 'On the boundary line', 'Anywhere'], 1, 'Inside is what we build; actors interact from outside.'),
    q(5, 'What does a use-case diagram NOT show?', ['Actors', 'Goals', 'The order in which use cases happen', 'The system\'s scope'], 2, 'Order belongs in activity diagrams and descriptions.'),
    q(5, 'Which is the best use-case name?', ['Tap Pay Button', 'Save Walk Row', 'Pay for Walk', 'Payment'], 2, 'Verb + noun at goal level.'),
    q(5, 'Booking for one dog vs booking for two dogs are…', ['two use cases', 'two scenarios of one use case', 'two actors', 'two subject boundaries'], 1, 'Different paths through one goal.'),
    q(5, 'How is a generalization between use cases drawn?', ['Dashed arrow labeled «include»', 'Solid line with a hollow triangle at the general use case', 'Filled diamond', 'Dashed arrow labeled «extend»'], 1, 'Same notation as class generalization.'),
    // Week 6
    q(6, 'Which node stops only one path while the others carry on?', ['Activity final', 'Flow final', 'Join', 'Merge'], 1, 'The circle with a cross.'),
    q(6, 'Which node waits for a token on every incoming path?', ['Decision', 'Merge', 'Join', 'Fork'], 2, 'A join synchronizes parallel paths.'),
    q(6, 'An action has a way out but no way in. It is a…', ['black hole', 'miracle', 'join', 'guard'], 1, 'It can never start.'),
    q(6, 'Notify Owner and Block Calendar must both happen, in any order. Which node starts them?', ['Decision', 'Fork', 'Merge', 'Flow final'], 1, 'A fork starts parallel paths.'),
    q(6, 'Which is NOT part of a use-case description?', ['Trigger', 'Stakeholders and interests', 'Normal flow of events', 'Database table names'], 3, 'Descriptions stay at the user\'s level.'),
    q(6, 'Where do alternate flows branch from?', ['The trigger', 'A numbered step of the normal flow', 'The activity final node', 'The relationships section'], 1, 'Written as 2a, 3a and so on.'),
    q(6, 'What shows who does each action?', ['Swimlanes', 'Guards', 'Object flows', 'Joins'], 0, 'One lane per actor or department.'),
    q(6, 'How many activity diagrams per use case in this course?', ['None', 'One', 'One per actor', 'One per step'], 1, 'One activity diagram per use case.'),
    // Week 7
    q(7, 'Each Walk has 1..3 dogs. Which walk breaks the multiplicity?', ['A walk with 1 dog', 'A walk with 3 dogs', 'A walk with 0 dogs', 'A walk with 2 dogs'], 2, 'The lower bound is 1.'),
    q(7, 'Waypoints exist only as part of one route. Which relationship?', ['Association', 'Aggregation', 'Composition', 'Generalization'], 2, 'The part dies with the whole: filled diamond.'),
    q(7, 'In text analysis, an adjective suggests…', ['a class', 'an operation', 'an attribute', 'an object'], 2, 'Common noun → class, verb → operation, proper noun → object.'),
    q(7, 'What does CRC stand for?', ['Class, relationship, cardinality', 'Class, responsibilities, collaborators', 'Create, read, change', 'Class, role, constraint'], 1, 'Tested by role-playing a scenario.'),
    q(7, 'Which visibility symbol means private?', ['+', '#', '−', '~'], 2, '+ public, # protected, − private.'),
    q(7, 'When is an association class needed?', ['For every association', 'When the link itself has data', 'For generalization', 'When a class has no attributes'], 1, 'E.g. the minutes one dog walked on one walk.'),
    q(7, 'If no valid object diagram can be drawn for a class diagram…', ['the object diagram is optional', 'the class diagram is wrong', 'add more objects', 'remove the multiplicities'], 1, 'Object diagrams test class diagrams.'),
    q(7, 'Where is the hollow triangle of a generalization drawn?', ['At the subclass', 'At the superclass', 'In the middle of the line', 'At both ends'], 1, 'It points to the general class.'),
    // Week 8
    q(8, 'Which way does time run on a sequence diagram?', ['Left to right', 'Right to left', 'Top to bottom', 'Bottom to top'], 2, 'Down the lifelines.'),
    q(8, 'How is a return message drawn?', ['Solid arrow', 'Dashed arrow with the answer', 'Thick bar', 'Filled diamond'], 1, 'And only when the answer is not obvious.'),
    q(8, 'A communication diagram numbers its messages because…', ['UML requires numbers everywhere', 'it has no time line', 'it shows classes, not objects', 'it replaces the CRUDE matrix'], 1, 'Numbers (1, 2, 2.1) give the order.'),
    q(8, 'The Owner sends cancel() to a Walk. Which CRUDE cell and letter?', ['Owner:Walk, D', 'Walk:Owner, D', 'Owner:Walk, U', 'Walk:Owner, E'], 0, 'Sender (row) : receiver (column); cancel deletes.'),
    q(8, 'A class has no C anywhere in its CRUDE column. This means…', ['it is a control class', 'a use case is missing', 'it needs a state machine', 'it is fine'], 1, 'Something must create every class.'),
    q(8, 'Which frame repeats messages?', ['ref', 'sd', 'loop', 'opt'], 2, 'loop [condition].'),
    q(8, 'Where is an object created during the scenario placed?', ['At the top with the others', 'Level with its create message', 'At the bottom', 'Outside the diagram'], 1, 'It did not exist before.'),
    q(8, 'What marks repetition on a communication diagram?', ['An X', 'An asterisk *', 'A dashed line', 'A guard'], 1, 'E.g. *2: getSize().'),
    // Week 9
    q(9, 'Which is NOT a kind of event?', ['A message arrives', 'A condition becomes true', 'Time passes', 'An attribute is declared'], 3, 'Events: message, condition, time.'),
    q(9, 'Guards [late ≤ 15 min] and [late ≥ 15 min] on the same event are wrong because…', ['guards are not allowed', 'they overlap at 15', 'they need an event name', 'they are miracles'], 1, 'Both hold at exactly 15.'),
    q(9, 'A dog grows from Puppy to Adult. Model them as…', ['subclasses of Dog', 'states of Dog', 'packages', 'separate actors'], 1, 'The same object changes over time.'),
    q(9, 'Booking Screens depends on Walks. Walks changes. What may have to change?', ['Nothing', 'Booking Screens', 'Only Walks\' superclass', 'The foundation layer'], 1, 'Changes travel against the dependency arrows.'),
    q(9, 'Which way should the dependencies between layers point?', ['Problem domain → data management', 'Data management and HCI → problem domain', 'Foundation → HCI', 'Every layer to every other'], 1, 'The business classes depend on neither screens nor storage.'),
    q(9, 'Which objects deserve a state machine?', ['Every class', 'Complex objects with many C, U and D entries', 'Only actors', 'Only control classes'], 1, 'The CRUDE matrix points to them.'),
    q(9, 'What does a composite structure diagram show?', ['The life of one object', 'The parts, connectors and ports inside one class', 'All packages of a system', 'The order of messages'], 1, 'Parts are written name : Type [multiplicity].'),
    q(9, 'Balancing checks that every transition has…', ['a guard', 'a message, a CRUDE entry and an operation', 'a swimlane', 'a package'], 1, 'The functional, structural and behavioral models must agree.'),
    // Week 10
    q(10, 'Walker 1 — 0..* Walk. Where does the foreign key go?', ['walkNo in Walker', 'walkerNo in Walk', 'In a link table', 'In both tables'], 1, 'One-to-many: on the many side (rule 7).'),
    q(10, 'A many-to-many association becomes…', ['a column', 'a link table with both keys', 'a foreign key in one table', 'a stored procedure'], 1, 'Rule 6.'),
    q(10, 'A row holds 76 bytes and overhead is 25%. Total record size?', ['76', '95', '101', '190'], 1, '76 + 19 = 95.'),
    q(10, 'In Walk (key walkNo), ownerName depends on ownerNo. Which normal form is broken?', ['1NF', '2NF', '3NF', 'None'], 2, 'A non-key field depends on another non-key field.'),
    q(10, 'Which class is the only one that knows how a problem-domain class is stored?', ['The DAM class', 'The UI class', 'The superclass', 'The foundation class'], 0, 'Storage changes stop at the DAM class.'),
    q(10, 'When is denormalization a good idea?', ['For data that changes often', 'For data read often and changed rarely', 'Always, before normalizing', 'Never'], 1, 'Otherwise update anomalies come back.'),
    q(10, 'Where should indexes go?', ['On every column', 'On primary keys, foreign keys and search or sort fields', 'Only on text columns', 'Nowhere in a relational database'], 1, 'Few in update-heavy systems.'),
    q(10, 'Which storage format suits huge, fast-changing data that does not fit fixed tables?', ['Sequential file', 'Relational database', 'NoSQL store', 'Lookup file'], 2, 'Document, key-value, graph or column stores.'),
  ],
};
