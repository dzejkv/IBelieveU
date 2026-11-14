# Project Jenny — I Believe U

Shared memory for every chat on this project. Read this first. Each role updates
ONLY its own section at the end of a session, and only edits files in its own folder.

## Project summary
A university student turns coursework into three things:
GitHub projects, faceless YouTube videos, and study notes.
Brand: I Believe U (always written exactly like this: no quotes, no abbreviation next to it). Tagline idea: "CS basics, made visual."
**Never name the university** in any file in this repo. It's public, and the student wants visitors to work out the brand for themselves.

**Site idea (agreed 2026-11-12, NOT built yet; build it in a later project):** a W3Schools-style site, but only for the student's university subjects. Visitors pick a subject, then its lessons laid out **week by week, like the university's LMS** (Week 1, Week 2, …), each week explaining how that topic works. Every page has a small "Made by dzejkv" footer link to https://github.com/dzejkv. The student is buying a custom domain, which will be connected later (GitHub Pages supports custom domains). Until then, keep each lesson self-contained (`dsa/NN-topic/index.html`) so it can drop into the site.

## Folder layout
- `dsa/` — Data Structures & Algorithms (FENMS 0121)
- `web-basics/` — HTML/CSS basics
- `web-programming/` — JavaScript / web apps
- `systems-analysis/` — Systems Analysis & Design
- `brand/` — channel name, branding, video templates, upload plan
- `nummo/` — How Nummo Works: a 14-lesson applied-fintech course using the student's payments app as the lab
- `intro-db/` — Intro to dB: written weekly lessons with a MySQL-in-Docker lab (weeks 1–7 done)

## The loop (per lecture/topic)
Each topic gets its own subfolder (e.g. `dsa/02-linked-list/`) with:
1. Code: a small working project with a simple test or demo
2. `README.md`: what it is, how to run it, key definitions, what I learned
3. `notes.md`: a one-page cheat sheet (definitions, Big-O/rules, common mistakes, 3 practice questions)
4. `video-script.md`: a 5–8 min faceless video (hook → concept → code running → common mistake → recap), with voiceover text and a shot list
5. Visual (optional): an animated HTML page or diagram to screen-record

## Rules (all roles)
- Teach while building: the student must be able to explain everything to the professor.
- Smallest version that works, then improve.
- Remind the student to check each course's AI-use policy before submitting anything graded.
- Ask before pushing to GitHub or publishing anything.
- **Manager + helper:** the main model plans and writes the lessons. Routine, self-contained chores (run tests, rebuild notes, check the domain or Pages status) go to the `helper` agent (`.claude/agents/helper.md`, Haiku), which can check and build but never commit, push or delete. One-line jobs are done directly, because handing them off costs more than it saves. Start a fresh chat per lesson so the context stays small.
- No fake data presented as real, and no padding.

---

## DSA
**Course:** FENMS 0121 Data Structures & Algorithms, 2026/27. Lecturer: STA Aldin Kovačević. The labs are in C++ (CLion + CMake).
**Course AI policy (from the course policy doc):** assistants can question you about lab code and withhold lab attendance if AI use is suspected. Quizzes and assignments are done in the lab, and cheating means 0 for the whole course. So the code in `dsa/` is for learning and content only. Never submit it.
**Status (2026-11-11):**
- Done: `dsa/02-linked-list/`, the full loop. `LinkedList.h` (template singly list, no tail), `demo.cpp`, `test.cpp` (asserts, passes under ASan/UBSan), `CMakeLists.txt`, `README.md`, `notes.md`, `video-script.md` (~6 min plus shot list), `visual.html` (Array / Linked list / Summary tabs; buttons match the shot list; keys 1–9).
- Lost: the earlier-chat `DSA_Study_Notes_Weeks_1-5.md` and `DSA_Labs_Weeks_1-5.cpp` never reached this folder, and the originals are gone. Rebuild them per topic instead.
- Decided: one subfolder per course week (`dsa/NN-topic/`). Plain `assert` tests (no framework). Copying is disabled in the Week 2 list (`= delete`); the Rule of Five comes as an upgrade later.
- To preview `visual.html` in the browser pane, serve it with `python3 -m http.server 8732 --bind 127.0.0.1` from the topic folder (file:// doesn't open there). Locally, just double-click it.
- Lesson page (2026-11-12): `dsa/02-linked-list/index.html` has a YouTube player plus clickable chapters (IFrame API), downloads, and notes rendered from `notes.md` (marked@12.0.2 from jsdelivr). It stays inside `dsa/` on purpose; a site-wide home page belongs to WEB. `dsa/make-notes.sh <lesson>` makes notes.pdf (headless Chrome) and notes.docx (textutil) from `index.html?print`, with no installs. Tested: the PDF/Word output looks right, and a chapter click seeks the video (tested with YouTube's sample video).
- Waiting on the student: YouTube upload (then set `YOUTUBE_ID`, real chapter times, `CHAPTERS_ARE_PLANNED = false`), the Notion publish link (`NOTION_URL`), and the voice recordings (the student will send the hook audio).
- GitHub (2026-11-12): the whole project-jenny folder is the public repo https://github.com/dzejkv/IBelieveU (the student chose public: "the knowledge should be public"). Rule: one branch per lesson (e.g. `03-stacks-queues`), merged into `main` when finished. `recordings/` is gitignored. Ask before every push.
- Domain (2026-11-12): ibelieveu.live (bought at Hostinger, domain only, no hosting plan) is served by GitHub Pages from `main`. The Hostinger DNS has four A records for `@` → 185.199.108–111.153 and a `www` CNAME → dzejkv.github.io. **Never delete the `CNAME` file** in the repo root, or the site loses its domain. To-do: turn on HTTPS (`gh api -X PUT repos/dzejkv/IBelieveU/pages -F https_enforced=true`) once the domain resolves.
- Redesign + narrated instructor (2026-11-12, merged into `main`, live at ibelieveu.live): homepage `index.html`, design system `assets/` (dark-first navy, blue/violet, Inter, light toggle), pure engine `assets/linked-list-engine.js` (steps per operation) with `tests/`, visualizer, the narrator (`assets/jarvis.js`: Web Speech voice + caption fallback, event-driven narration, guided/self-paced, beginner mode, `getContext()` ready for a future tutor), lesson-as-data `dsa/02-linked-list/lesson.js`, reusable `assets/lesson-page.js`. C++ gained `insert_at`, `remove_value`, `find` (+ tests) so the code matches every animation. The narrator is called **Jenny** on every page (renamed from JARVIS on 2026-11-12, because the student is filming it; this also removes the trademark risk). Code names stay `jarvis*`. Browser voice prefers friendly male voices at 0.85× speed; the student will record their own voice from `dsa/02-linked-list/recording-script.md` (57 lesson lines + video voiceover), to be cut into one clip per line with browser speech as the fallback. Never use the cloned MCU JARVIS voice (an actor's voice). Logo badge: IBU. `npm test` runs the JS tests (18). Notes print mode still works.
- Week 3 (2026-11-12, branch `claude/pensive-galileo-6afb97`, not pushed): `dsa/03-stacks-queues/`, the full loop. `Stack.h` (linked, top = head), `ArrayStack.h` (double when full, halve at 1/4), `Queue.h` (head + tail, tail reset when empty), `CircularQueue.h` (fixed size, `%`), `test.cpp` passes under ASan/UBSan, `demo.cpp`, notes/README/video-script/recording-script (88 lesson lines incl. beginner), notes.pdf/docx. Engine `assets/stack-queue-engine.js` (kinds stack/queue/arrayStack/circular) + tests. Generalized only as needed: `lesson.engine` (jarvis `engineOf`), `code.file`, `lesson.playground.kinds` + `data-args`/`data-kinds` buttons, `StageView` picks `ListView` or new `ArrayView`. Also fixed `[hidden]` losing to `.btn` (Week 2's "Try again" button was always visible). `npm test` = 41 tests. Lab 03 (stack from two queues) is NOT on the site (graded lab). Instead, with the student's OK, the lesson teaches the mirror problem, a queue from two stacks (engine kind `twoStacks`, Jenny segment, playground mode, quiz question), with no C++ on purpose.
- Weeks 4–8 (2026-11-13, stacked branches `04-analysis-search` → `05-elementary-sorts` → `06-merge-sort` → `07-quick-sort` → `08-radix-counting`, each cut from the one before (04 from Week 3 + main); merge them in that order; not pushed): `dsa/04-analysis-search/` (growth, O/Ω/Θ, doubling test, linear/binary search, bubble sort), `dsa/05-elementary-sorts/` (selection, insertion, Shell 3h+1; stability via tagged keys like `'3a'`), `dsa/06-merge-sort/` (merge with aux, top-down, bottom-up, N log N lower bound), `dsa/07-quick-sort/` (own partition: scans stop on equal keys; shuffle in C++, skipped in the animation; 3-way), `dsa/08-radix-counting/` (counting sort from the right, LSD radix). Each has C++ headers + `test.cpp` (ASan/UBSan) + timing `demo.cpp`, `lesson.js`, `index.html`, README, notes (+pdf/docx), `recording-script.md`. No `video-script.md` yet (videos come later, one by one). One engine `assets/sort-engine.js` for all five (state `{kind:'array', a}`, ops add `stats`, merge adds `aux`, counting/radix add `count`) + `tests/sort-engine.test.mjs`; `BarsView` in `visualizer.js` (StageView picks it when `state.a` exists). `node dsa/make-recording-script.mjs dsa/NN-topic` regenerates a recording script from `lesson.js`. Playground caps only ops that grow the structure. Notes tables scroll in their card on phones. Graded labs kept off the site: no IP-range/lower-bound binary search, no binary insertion sort on a linked list, no TimSort, no dual-pivot quick sort. `npm test` = 11 + 13 + 20 + 57 + 6 tests.
**Next:** student reviews Weeks 4–8, then push and merge 04→08 in order (ask first). Cut the student's recordings into per-line clips and play them in the narrator; turn on HTTPS once GitHub issues the certificate. Later: video scripts for Weeks 3–8, AI tutor (Cloudflare Worker + API key, fed by `jarvis.getContext()`), bigger nodes/bars on phones, real YouTube ID/timestamps, Week 9 (trees and binary heap: a heap could reuse `BarsView` for the array form).
**Key dates:** Assignment 2 (Weeks 3–5) on 11/12.11.2026. Assignment 3 (Weeks 6–8) on 2/3.12.2026.

## WEB
_Not started._

## SYSTEMS-ANALYSIS
_Not started._

## BRAND
_Not started._

## NORMAL
**Course:** How Nummo Works (2026-11-12, branch of this worktree, not pushed yet). 14 written lab lessons in `nummo/NN-topic/` (`lesson.js` data + thin `index.html` rendered by `assets/written-lesson.js`, plus `video-script.md` per lesson), course home `nummo/index.html`, `nummo/recording-checklist.md`, `nummo/README.md` (incl. the 18 documented-vs-observed differences). Catalogue entry in `assets/courses.js` uses `unit: 'Lesson'` and `home: 'nummo/'`.
- The app is the student's own `nummo-webapp` (FlightPHP + MySQL SPA). The student's rule: name the repo and file paths, but **no direct GitHub link** to it. Its README names the university and the author, so never copy text from it; `tests/nummo-course.test.mjs` fails on the university/author name or a repo link anywhere in `nummo/`.
- Lab: `./nummo/lab/lab.sh start <nummo checkout>` runs the app's own Docker image + MySQL 8.4 on ports 8190/3318 (containers `nummo-lab-*`, never the student's own `nummo-db` on 3307 or PHP on 8000/8080). `reset` = baseline (Amina €250, Tarik €120). `rates down|up`, `db down|up` for lesson 13. `./nummo/lab/check-labs.sh` = 72 checks of every lab answer; all pass against nummo `e73a7dd`.
- Two logins side by side: Amina at `localhost:8190`, Tarik at `127.0.0.1:8190` (token is in localStorage per address).
**Next:** student reviews, then push/merge (ask first). Record the 14 videos from the scripts (then add a YouTube link per lesson). If nummo changes, re-run `check-labs.sh` and fix the lesson numbers it flags.

## BACKEND-BASICS
**Course:** Backend Basics (the site's own name for the student's web programming course; never the real course code, the university or staff names, `tests/backend-basics-course.test.mjs` fails on them and on the course's own example app names). Weeks 1–5 (2026-11-14, branch `course/web-programming` from `origin/main`, not pushed): `backend-basics/NN-topic/` with `lesson.js` + `index.html` (rendered by `assets/written-lesson.js`) + `notes.md` cheat sheet. Catalogue entry in `assets/courses.js` (all 14 syllabus weeks, paths for 1–5, `lab: 'PHP + MySQL in Docker'`).
- Renderer: this branch takes `assets/written-lesson.js` byte for byte from `intro-db` and adds Nummo's `recording` line to `courses.js` exactly as `intro-db` does, so the two branches merge cleanly there; `courses.js`, `package.json` and `README.md` will still need their list entries combined. Checked: Nummo pages keep their crumbs, chips and video/recording links.
- Content is the site's own: one made-up app, **Shelfie** (a neighbourhood book-swap library: members, books, loans; max 2 active loans, 14-day loans, 2 grace days then €0.25/day capped at €5.00), instead of the course's examples and lab sheets. Graded lab assignments are not reproduced.
- Lab: `./backend-basics/lab/lab.sh start|reset|php FILE|sql|logs|stop`. Containers `backend-lab-app` (PHP built-in server, `127.0.0.1:8250`, code mounted from `backend-basics/lab/app/`) and `backend-lab-db` (MySQL 8.4, `127.0.0.1:3322`) on their own network `backend-lab`; never the student's own PHP/MySQL or the Nummo (8190/3318) and Intro to dB (3320) labs. The app connects as `shelfie_app` (no DDL rights). The lab's "today" is pinned to 2026-11-13 (`SHELFIE_TODAY`) so dates and fees repeat. FlightPHP 3.19.5 via Composer (`composer.lock` committed, `vendor/` gitignored). `./backend-basics/lab/check-labs.sh` = 52 checks of every result the lessons show; all pass.
- Image (2026-11-14): the lab builds its own `Dockerfile` on `php:8.4-cli`; all 52 checks pass on PHP 8.4.27. (Docker Hub pulls had hung earlier through Docker Desktop's proxy; if that happens again, retry later rather than patching `lab.sh`.)
- Decided: 409 Conflict for valid input the current state refuses (book out, loan limit), 400 for malformed input, 404 for missing; one JSON error shape incl. `notFound` and `methodNotFound` (405). `server.php` pins `SCRIPT_NAME`, otherwise Flight takes the URL as its base path under PHP's built-in server.
**Course AI policy (from the course policy doc):** AI tools are allowed in the project only if documented (the course asks for an AGENTS.md and an AI log per milestone) and the student can explain every line; milestones are defended without AI. Quizzes, weekly lab assignments and the final coding exam are done without AI, phones or notes, and a lab solution the student cannot explain scores 0. So the Shelfie code is for learning and the site only. Never submit it.
**Key dates:** a quiz at the start and a lab assignment at the end of every lab session, Weeks 2–13 (Wednesdays for one group, Thursdays for the other). Next: Week 7 (authentication) on 18/19.11.2026, Week 8 (authorization and logging) on 25/26.11.2026. No retakes.
**Next:** student reviews, then push and merge (ask first; merge `intro-db` first or combine the list entries). Weeks 6–14 (OpenAPI onward) as the course reaches them; video scripts later.

## INTRO-DB
**Course:** Intro to dB (the student's name for it; never the real course code or staff names, `tests/intro-db-course.test.mjs` fails on them). Weeks 1–7 (2026-11-13, branch `intro-db`; merged into `main` and live on 2026-11-14): `intro-db/NN-topic/` with `lesson.js` + `index.html` (rendered by `assets/written-lesson.js`, the same renderer as Nummo) + `notes.md` cheat sheet. Catalogue entry in `assets/courses.js` (`lab: 'MySQL in Docker'`, no course home).
- `written-lesson.js` was generalized only as needed: course title/unit from `courses.js`, and `appLink`, `behind.requests/code/db`, `module` and the recording checklist (`course.recording`) are optional. Nummo renders exactly as before.
- Content is the site's own: one made-up database, Harmony (a music school), instead of the course's examples and lab sheets. Graded work is not reproduced.
- Lab: `./intro-db/lab/lab.sh start|reset|sql|shell|reception|stop` runs MySQL 8.4 as container `introdb-lab` on 127.0.0.1:3320 (never the student's own MySQL on 3306 or the Nummo lab on 3318). `reset` reloads `lab/harmony.sql`, empties `sandbox` and drops the `reception` user. `./intro-db/lab/check-labs.sh` = 105 checks of every number the lessons show; all pass on MySQL 8.4.13.
- Weeks 6–7 checked against the course slides' agendas (2026-11-13): added FULLTEXT indexes (Week 6) and functions/aliases, INSERT … SELECT and ON DUPLICATE KEY UPDATE (Week 7).
- Visuals (2026-11-14, branch `intro-db-visuals`, not pushed): every week now has Jenny, a playground and a predict challenge like DSA. Pure engine `assets/table-engine.js` (ops: show, context, follow, where, indexLookup, insert, delete, update, empty, sort, explode, split, grant, sum; a fixed set described as data, not a SQL parser) + `TableView` in `visualizer.js` (StageView picks it for `state.kind === 'db'`). `intro-db/lab/harmony.js` mirrors `harmony.sql`; `intro-db/lab/visuals.js` holds each week's segments/playground/predict and `lesson.js` spreads `...visuals['intro-db-NN']`. `written-lesson.js` adds the three sections when a lesson has `segments` and counts Jenny as a fourth part; `lesson-page.js` exports `mountClassroom/mountPlayground/mountPredict` (code panel optional, caller-defined progress). `tests/table-engine.test.mjs` checks the engine against the lab's results; the course test runs every segment, button and predict.
**Next:** student reviews the visuals, then merge `intro-db-visuals` into main (ask first). Weeks 8–14 (JOINs onward) as the course reaches them; video scripts later.
