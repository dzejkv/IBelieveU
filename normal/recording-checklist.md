# Recording checklist · How Normal Works

Use this before and after every video. It keeps the demo data repeatable and keeps secrets off the recording.

## 1. Reset the demo data
- [ ] The lab is running: `./normal/lab/lab.sh start /path/to/nummo-webapp` (first time) — app at `http://localhost:8190`.
- [ ] Reset to the course baseline: `./normal/lab/lab.sh reset`. Expect “Amina €250.00, Tarik €120.00, admin €0.00”.
- [ ] Run the video’s **Starting state** steps (some videos start from an earlier lesson’s payment).
- [ ] Optional full check: `./normal/lab/check-labs.sh` must end with “0 failed” (it resets again at the end).
- [ ] Never record against a real or shared database. The lab uses its own containers (`normal-lab-db`, `normal-lab-app`).

## 2. Set up the browsers
- [ ] Amina in one window at `http://localhost:8190`, Tarik in another at `http://127.0.0.1:8190`. Different addresses keep separate logins, because the app stores its token per address.
- [ ] Admin or a new account (Lejla) in a **private** window.
- [ ] Zoom 125 %, bookmarks bar and extensions hidden, notifications off.
- [ ] DevTools docked at the bottom, Network filtered to `api`.

## 3. Redact credentials
- [ ] **Tokens:** blur every `Authorization: Bearer …` header, the `nummo_token` value in Local Storage, the `token` field of login/register responses, and Swagger’s **Authorize** box. A token works for 24 hours for anyone who copies it.
- [ ] **Passwords:** type them off-camera or blur the field; never show a password in a request payload.
- [ ] **Decoding a JWT:** decode locally (terminal) and show only the payload; never paste a token into a website.
- [ ] Lab passwords (`User123!`, `Admin123!`, `lab-only-password`) are test values for the local lab only. Still blur them out of habit.
- [ ] Check the terminal history and editor tabs for secrets before you hit record.
- [ ] The app’s footer shows the author’s name. Crop or blur it if you do not want it in the video.

## 4. While recording
- [ ] Say **Normal** for the app; the screens say Nummo, which is fine to show.
- [ ] Say “about” for live exchange-rate results; use the fixed example rate (1 EUR = 1.10 USD) for exact numbers.
- [ ] Pause before each prediction so viewers can think.

## 5. After recording
- [ ] `./normal/lab/lab.sh reset` so the next video starts clean.
- [ ] Log out of Swagger (**Authorize → Logout**) and close private windows.
- [ ] Re-watch the export at full size and look for any unblurred token or password before publishing.
- [ ] `./normal/lab/lab.sh stop` when you are done for the day.
