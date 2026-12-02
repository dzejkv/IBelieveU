# I Believe U · CS basics, made visual

University coursework, turned into narrated, interactive lessons with real code. Live at **[ibelieveu.live](https://ibelieveu.live)**.

Each lesson has **Jenny**, a narrated instructor who explains every step while the data structure animates and the matching code lights up, plus a playground, a predict-the-next-step challenge, a quiz, cheat sheets, and the real tested source.

## Lessons
| Course | Week | Lesson | Status |
|---|---|---|---|
| Data Structures & Algorithms | 1–10 | [Weeks 1–10](dsa/01-introduction/): lists, stacks and queues, analysis, every sort, heaps and binary search trees, in tested C++ with Jenny animating each step | ✅ Available |
| How Nummo Works (applied fintech) | 1–14 | [All 14 lessons](nummo/): a working payments app, from click to database | ✅ Available |
| Backend Basics | 1–10 | [Weeks 1–10](backend-basics/01-how-the-web-works/): HTTP, PHP and the three layers, PDO, services, a REST API, OpenAPI and an external API, JWT login, roles and ownership, PHPUnit tests and an Ajax front end, on a PHP + MySQL lab in Docker | ✅ Available |
| Intro to dB | 1–14 | [All 14 lessons](intro-db/): data, modeling, types, design, DDL, DCL/constraints/indexes, CRUD, joins, set operators and functions, aggregates, subqueries, window functions, transactions, exam revision, on a real MySQL | ✅ Available |
| Web Basics | 1–10 | [All 10 weeks](web-basics/): servers and git, HTML, forms, HTML5, CSS, Bootstrap, Tailwind, JavaScript and async JavaScript, each with a Jenny animation checked against real Chrome, on an Apache lab in Docker | ✅ Available |
| Data Structures & Algorithms | 11–14 | Balanced and red-black trees, graphs | Planned |
| Systems Analysis & Design | 1–10 | [Weeks 1–10](systems-analysis/01-what-analysts-do/): the SDLC, methodologies and UP, feasibility and requirements, use-case, activity, class, sequence, communication, state machine and package diagrams, CRUDE matrices and data management layer design, each with Jenny animating the analyst's rule on a made-up dog-walking service | ✅ Available |

## Run it locally
No build step and no installs: it's plain HTML, CSS and JavaScript.
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000. A server is needed because the pages load the notes and source files. Double-clicking the HTML won't work.

Tests (Node 18+ for the JavaScript, any C++20 compiler for the C++):
```bash
npm test
```
```bash
cd dsa/02-linked-list && clang++ -std=c++20 test.cpp -o tests && ./tests
```

## How it's built
```
index.html                  homepage: hero demo, course cards, search and filters
assets/
  site.css, site.js         design system: colours, type, components, theme toggle, saved progress
  lesson.css                lesson layout: sidebar, classroom, playground, quiz
  linked-list-engine.js     the algorithms: each operation returns the exact steps to show (no drawing)
  stack-queue-engine.js     the same for stacks and queues (linked, resizing array, circular buffer)
  web-basics-engine.js      the same for the web: server requests, git, HTML parsing, forms, storage, the cascade, flexbox, the Bootstrap and Tailwind grids, JavaScript expressions, loops, references, the event loop and fetch
  web-view.js               draws web-basics-engine states (tree, table or layout); StageView picks it when state.view is set
  tree-engine.js            the same for trees: binary heap (swim, sink, build, heap sort) and binary search tree (get, put, rank, Hibbard deletion, traversals)
  tree-view.js              draws tree-engine states as SVG (a heap also shows its array); StageView picks it when state.kind is 'heap' or 'bst'
  sad-engine.js             the same for systems analysis: classification, cost-benefit, duration, token flow, diagram checks, multiplicities,
                            message playback, CRUDE matrix, state-machine events, package dependencies, size estimates
  model-view.js             draws sad-engine diagrams (use case, activity, class and object) as SVG; StageView picks it when state.kind is 'model'
  visualizer.js             draws engine steps (linked or array view); step player with speed control
  jarvis.js                 voice layer + narrator that keeps speech and animation in sync
  lesson-page.js            wires a lesson page together (call mountLesson(lessonData))
  courses.js                course catalogue (weeks, which lessons exist)
  written-lesson.js         renders a written lab lesson (How Nummo Works) from its lesson.js
  source-snippets.js        finds a function in real source code by name
dsa/02-linked-list/
  lesson.js                 the narrated lesson as data: steps, narration, code references, quiz
  index.html                the lesson page
  LinkedList.h, test.cpp, demo.cpp, CMakeLists.txt   the real C++
  notes.md (+ notes.pdf, notes.docx)                  cheat sheet
  visual.html               standalone animation used for recording, incl. the wrong-order mistake demo
dsa/03-stacks-queues/       same shape: Stack.h, ArrayStack.h, Queue.h, CircularQueue.h, lesson.js, index.html, notes
nummo/                     How Nummo Works: course home, 14 lesson folders (lesson.js, index.html, video-script.md),
                            recording-checklist.md, and lab/ (lab.sh runs the app in Docker, check-labs.sh checks every lab)
web-basics/                 Web Basics: per week lesson.js (written lesson + Jenny segments), index.html (written), visual.html (Jenny),
                            notes.md; lab/ (lab.sh runs Apache, check-labs.sh replays every result in real Chrome, git and curl)
systems-analysis/           Systems Analysis & Design: per week lesson.js + index.html (written lesson with Jenny on the page) + notes.md;
                            visuals.js holds every week's segments, playground and predict challenge
tests/                      engine, lesson and course tests (plain node:assert)
```

Key design choices:
- **The algorithms never touch the screen.** `linked-list-engine.js` returns a list of steps (state, highlighted pointers, pseudocode line, explanation). The visualizer and Jenny just play those steps, so the animation can't disagree with the algorithm, and the tests check the algorithm directly.
- **Jenny moves on events, not timers.** It advances when a sentence finishes being spoken or when you press a button, never on a guessed speech duration. With voice off or unsupported, it shows captions instead.
- **The voice is swappable.** Anything with `speak()` and `cancel()` can replace the browser voice. A premium voice would run through a server, so no API key ever sits in the page.
- **Lessons are data.** A new lesson is a `lesson.js` file plus a page that calls `mountLesson()`. Jenny itself doesn't change.

## Add a lesson
1. Create `course/NN-topic/` with the code, `notes.md`, `lesson.js` and an `index.html` (copy the nearest existing lesson). A lesson for a new kind of structure brings its own engine: `engine` in `lesson.js` (an object with `create`, `run`, `toArray`; see `dsa/03-stacks-queues/lesson.js`). The playground's buttons are plain HTML: `data-op` names the engine operation, `data-args` the inputs it reads, `data-kinds` which structures show it.
2. Give that week a `path` and `id` in `assets/courses.js`. The homepage and sidebars pick it up automatically.
3. Run `npm test`. The lesson tests check that every code reference exists and every narrated operation runs.
4. Build the PDF and Word notes: `./dsa/make-notes.sh course/NN-topic`

## Something missing? Help out
If you think something is missing or should be explained better, [open an issue](https://github.com/dzejkv/IBelieveU/issues/new) or send a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for how.

> The code here is for learning. It is not anyone's graded coursework, so don't submit it as your own.

Made by [dzejkv](https://github.com/dzejkv).
