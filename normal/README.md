# How Normal Works

A 14-lesson course on I Believe U that follows money through a working payments app, from the first click to the rows it stores in MySQL. The app is called **Normal** in the course; its code, screens and seed data say **Nummo** (the `nummo-webapp` project). Course home: [`normal/`](index.html).

## What is where
| Path | What it is |
|---|---|
| `normal/index.html` | Course home: outcomes, lab setup, baseline, the four modules, device-local progress and “continue where you left off” |
| `normal/NN-topic/lesson.js` | The lesson as data: objective, opening question, explanation, terms, diagrams, walkthrough, behind the screen, lab, 3 checks, misconception, docs-vs-code note |
| `normal/NN-topic/index.html` | A thin page shell; `assets/written-lesson.js` renders the lesson into it |
| `normal/NN-topic/video-script.md` | Ready-to-record instructor script: starting state, browser setup, timed narration, on-screen actions, answer key |
| `normal/recording-checklist.md` | Reset the demo data and redact credentials, before and after every recording |
| `normal/lab/lab.sh` | Runs the app’s own production Docker image plus a throwaway MySQL (ports 8190 and 3318), resets the baseline, simulates outages |
| `normal/lab/check-labs.sh` | Runs every lab through the API and checks the answer-key numbers (72 checks) |
| `tests/normal-course.test.mjs` | Checks that every lesson has all its parts, and that no file names the university or the author or links to the app repository |

## Run it
```bash
./normal/lab/lab.sh start /path/to/nummo-webapp
```
```bash
./normal/lab/check-labs.sh
```
Then serve the site (`python3 -m http.server 8000`) and open http://localhost:8000/normal/. Lab links in the lessons open the app at `http://localhost:8190` (Amina) and `http://127.0.0.1:8190` (Tarik); the two addresses keep two separate logins.

## Labs that were run
All against the lab built from `nummo-webapp` at its `main` branch (commit `e73a7dd`, 12 Nov 2026):
- `check-labs.sh`: 72 of 72 checks pass. It covers every lesson’s lab outcome, including the capstone (Amina €225.50, Tarik €124.50, rows 6–8, request #3 paid).
- In the browser: lesson 1’s Network trace (4 API calls), the dashboards for both accounts at the same time (two addresses), and the rates outage and database outage for lesson 13.
- Not recorded yet: the videos themselves. The written walkthroughs and labs work without them.

## Documented vs. observed behaviour
Each of these is also explained in the matching lesson’s “Docs vs. code” box and in the instructor notes.

| # | Lesson | Docs say | Observed |
|---|---|---|---|
| 1 | 01 | API root returns a welcome message | On the deployed image `GET /api` → `404 {"error":"Endpoint not found"}`; the welcome route only matches `/` when the API runs on its own |
| 2 | 02 | (seed) | Seed hashes use bcrypt cost 12, accounts created by the app use cost 10; both work |
| 3 | 04 | Contacts: `pending`, `accepted`, `blocked` | New contacts are always `accepted` (the schema default `pending` is never used); the UI only toggles blocked/accepted |
| 4 | 04 | Contacts look like a payment gate | The API never reads `contacts` when paying; blocking only hides someone in your own forms |
| 5 | 05 | “Balances update instantly” | True in the database; other users’ screens only update when they reload (no live push) |
| 6 | 06 | Status `failed` exists | No screen creates it; only `PUT /api/transactions/{id} {"status":"failed"}` |
| 7 | 06 | (pending) | Pending payments are not balance-checked when saved and do not reserve money; the check happens at completion |
| 8 | 07 | Requester can delete a request | Works in any status, even `paid`; the transaction stays and its note then points to a deleted request |
| 9 | 07 | (link) | A paid request and its transaction are linked only by the note text “Payment request #N”, not by a column |
| 10 | 07 / 14 | (seed) | Seed request #2 is `paid` but has no matching transaction, and seed balances are not the sum of seed payments |
| 11 | 07 | Requester can change amount/note | Only through the API; the screen has no edit button |
| 12 | 10 | “This month’s income and spending” | Month = the browser’s UTC month compared to `created_at` text; the chart has no month limit at all |
| 13 | 10 | (chart) | Paid requests have no category and appear as “Uncategorized” in the payer’s chart |
| 14 | 11 | Display currency EUR/USD/GBP/CHF | `PUT /api/me` accepts any 3 letters (e.g. `XYZ`); conversion then fails with 400 and the “≈” line stays empty |
| 15 | 12 | Admin can change roles | The new role applies only after that user logs in again (the role is read from the JWT) |
| 16 | 12 | Admin can delete users | Deleting a user cascades to their transactions, contacts and requests, without correcting anyone’s balance |
| 17 | 13 | error.log holds errors | Ordinary 400/409 answers are only in `info.log` (as a status), never in `error.log` |
| 18 | lab | (deployment) | The app keeps its JWT in `localStorage`, so two logins in one browser need two addresses or a private window |

## Add or change a lesson
1. Edit `normal/NN-topic/lesson.js` (its shape is the same in every lesson; the renderer is `assets/written-lesson.js`).
2. If a lab outcome changes, update `normal/lab/check-labs.sh` and the lesson’s `video-script.md` answer key.
3. Run `npm test` and `./normal/lab/check-labs.sh`.
4. Never name the university or the author, and do not link to the app repository: `tests/normal-course.test.mjs` fails if you do.
