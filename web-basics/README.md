# Web Basics

How a page reaches your browser and how it is built: weeks 1–10 of an introductory web development course, as written lessons with a hands-on lab, plus an animated step-by-step walkthrough for every week.

Every lesson uses the same made-up website, **Crumb**, a small neighbourhood bakery (a menu, a pre-order form, a cake form, a tray you drag loaves onto, a style lab, a Bootstrap specials page, a Tailwind loaves page, a basket, this morning's orders and a menu loaded with fetch). The examples, exercises and wording are this site's own, not the course's lab sheets.

| Week | Lesson | You learn to | Walkthrough animates |
|---|---|---|---|
| 1 | [The Web and Your Tools](01-web-and-tools/) | follow a request into a server; add, commit and push | a path walking into `htdocs` (200, 404, case); a file moving through git |
| 2 | [HTML Basics](02-html-basics/) | write valid HTML; predict the DOM and relative paths | the browser building and repairing the tree; `../` climbing folders |
| 3 | [HTML Forms](03-forms/) | predict exactly what a form sends; read validation | the name=value pairs, GET vs POST; the first invalid control |
| 4 | [HTML5 Advanced Features](04-html5/) | semantic layout, media, drag and drop, Web Storage | dragstart → dragover → drop; `"1" + 1 = "11"` |
| 5 | [CSS and Sass](05-css-sass/) | win the cascade, size boxes, lay out with flexbox | specificity duels; content-box vs border-box; justify-content |
| 6 | [CSS Libraries I: Bootstrap](06-bootstrap/) | build a responsive grid; read utility classes | the same cards at 375, 800, 1000, 1300 px; `mt-3`, `px-4` |
| 7 | [CSS Libraries II: Tailwind CSS](07-tailwind/) | style with utility classes, mobile first, with hover and focus | `p-4` → 16px; the same cards at 375, 800, 1100 px |
| 8 | [JavaScript Fundamentals](08-javascript/) | variables, types, operators, functions, loops, events, errors | `'2' + 1`, `===`, `??`; a for loop with `continue`; if / else if / else |
| 9 | [Advanced JavaScript Data Types](09-js-data-types/) | primitives vs references; objects, arrays, Sets, Maps, Math, Date | variables pointing at objects #1, #2 as each line runs |
| 10 | [Asynchronous JavaScript](10-async/) | callbacks, promises, async/await, fetch, Promise.all and friends | the event loop's two queues; fetch with 200, 404 and no answer; three ovens racing |

Each week folder has `lesson.js` (one file: the written lesson **and** the walkthrough's segments, quiz, predict challenge and playground), `index.html` (the written lesson, rendered by `assets/written-lesson.js`), `visual.html` (the the walkthrough lesson, `mountLesson()`), `notes.md` (a one-page cheat sheet) and `recording-script.md` (`node dsa/make-recording-script.mjs web-basics/NN-topic`).

The animations come from `assets/web-basics-engine.js`, a small in-memory model of each idea that never touches the screen, drawn by `assets/web-view.js`.

## The lab
Needs Docker. Apache (`httpd:2.4-alpine`) on `127.0.0.1:8260`, container `webbasics-lab`; it never touches anything else.
```bash
./web-basics/lab/lab.sh start
```
The site is **copied** into the container, not mounted, because macOS ignores upper/lower case in file names and a Linux server doesn't (Week 1 needs the real 404). After editing `web-basics/lab/site/`, copy it again with `reset`; `stop` removes the container.

## Checking the lessons
Every result a lesson shows came from the real tools. `check-labs.sh` replays all of them: status codes with `curl`, git status in a throwaway repository, and everything else in headless Chrome through `lab/probe.html` (Weeks 6 and 7 need internet for the Bootstrap and Tailwind CDNs). It fails if anything answers differently from `lab/expected.json`:
```bash
./web-basics/lab/check-labs.sh
```
`npm test` checks the engine against that same `expected.json`, the lesson structure, and that no file names the university, the course code or the staff.

> For learning only. Quizzes and assignments in the real course are done in the lab without help, so check the course's AI-use policy before using anything here for graded work.
