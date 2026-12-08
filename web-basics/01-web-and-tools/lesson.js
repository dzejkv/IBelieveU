// Week 1 of "Web Basics". Written part rendered by assets/written-lesson.js (index.html); the animated walkthrough
// (segments, quiz, predict, playground) by assets/lesson-page.js (visual.html). Every status code and git
// line here was observed in the lab: web-basics/lab/check-labs.sh, section 01.
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-01', course: 'web-basics', notes: 'notes.md',
  title: 'The Web and Your Tools', week: 1, difficulty: 'Beginner', minutes: 12,

  // ---------- written lesson ----------
  objective: 'Explain what happens between typing an address and seeing a page, run a real web server on your own computer, and move your work from your laptop to GitHub with **add**, **commit** and **push**.',
  question: 'You type `127.0.0.1:8260/Menu.html` and get **404 Not Found**, but `menu.html` is right there in the folder. Why?',
  explanation: `Every page you open is a short conversation. Your **browser** (the client) sends a **request**: "please give me \`/menu.html\`". A **web server** looks for that path inside one folder, its **document root**, and sends back a **response**: a status code such as \`200 OK\` or \`404 Not Found\`, followed by the file. The rules of that conversation are **HTTP**; **HTTPS** is the same conversation, encrypted.

The server does not guess. It turns the path into a file name, letter by letter. On a Linux server \`Menu.html\` and \`menu.html\` are two different names, so the capital M costs you a 404. Your Mac or Windows laptop usually ignores the difference, which is why a site can work at home and break once it is published.

A **static** site sends the same files to everyone. A **dynamic** web application builds each page when it is asked for, often from a database, so two people at the same address can see different pages. Front-end developers build what runs in the browser (HTML, CSS, JavaScript); back-end developers build what runs on the server.

To work like this on your own machine you need three tools: an **editor** (VS Code) to write files, a **local web server** (Apache, the A in XAMPP) to serve them at an address, and **git** to record every change, with **GitHub** keeping a copy online.`,
  terms: [
    { term: 'Client and server', def: 'The client (your browser) asks; the server answers. One computer can be both: `127.0.0.1`, also called **localhost**, always means "this computer".' },
    { term: 'Request and response', def: 'A request names a method and a path (`GET /menu.html`). The response starts with a status code: `200 OK`, `404 Not Found`, `500 Internal Server Error`.' },
    { term: 'Document root', def: 'The one folder a web server serves. In XAMPP it is `htdocs`; a file outside it cannot be requested at all.' },
    { term: 'URL', def: 'An address: protocol (`https://`), host (`127.0.0.1:8260` or a domain) and path (`/pages/visit.html`).' },
    { term: 'Static vs dynamic', def: 'Static: the same files for everyone. Dynamic: the page is built per request, usually with server code and a database.' },
    { term: 'Repository, commit, push', def: 'A repository is a folder git tracks. A commit is a saved snapshot, on your computer. Push uploads your new commits to a remote such as GitHub.' },
    { term: 'Staging area', def: 'The list of changes `git add` has collected for the next commit. Changes you did not add are left out of it.' },
  ],
  diagrams: [
    {
      title: 'One request, one response',
      steps: [
        { label: 'Browser', sub: '`GET /menu.html`' },
        { label: 'Apache', sub: 'looks in `htdocs/` for `menu.html`' },
        { label: 'Found', sub: '`200 OK` + the file', kind: 'ok' },
        { label: 'Browser', sub: 'draws the page' },
      ],
    },
    {
      title: 'Where a change lives after each git command',
      steps: [
        { label: 'Working folder', sub: 'you edit `about.html`' },
        { label: 'Staging area', sub: '`git add .`' },
        { label: 'Your repository', sub: '`git commit`: a snapshot on **your** computer', kind: 'db' },
        { label: 'GitHub', sub: '`git push`: now online', kind: 'ok' },
      ],
    },
  ],
  walkthroughIntro: 'Start the lab, then follow each row in a terminal and a browser. Every row says what to do and what you will see.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: 'Start the server: `./web-basics/lab/lab.sh start`', expected: 'One line: Crumb is at `http://127.0.0.1:8260/`. Apache now runs in a container and serves a copy of `web-basics/lab/site/`.' },
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/`. You typed no file name.', expected: 'The Crumb home page. For a folder the server sends its `index.html`.' },
    { actor: 'You', screen: 'terminal', action: 'Ask for the menu and print only the status: `curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:8260/menu.html`', expected: '`200`' },
    { actor: 'You', screen: 'terminal', action: 'The same command with a capital M: `…/Menu.html`', expected: '`404`. The server compares names letter by letter.' },
    { actor: 'You', screen: 'browser', action: 'Open DevTools (F12) → **Network**, reload the home page, and look at the rows.', expected: 'The page itself, plus two requests the browser made on its own: `style.css` and `loaf.svg`.' },
    { actor: 'You', screen: 'terminal', action: 'In a fresh git repository with one pushed commit, create `about.html` and run `git status --short --branch`.', expected: '`## main...origin/main` and `?? about.html`: git sees the file but does not track it yet.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'Shell · the status after each git step (what check-labs.sh replays)', text: `git status --short --branch      # ?? about.html            untracked
git add .                        # A  about.html            staged
git commit -m "Add about page"   # ## main...origin/main [ahead 1]
git push                         # ## main...origin/main    GitHub has it` },
      { label: 'HTTP · what the browser sends and gets back', text: `GET /menu.html HTTP/1.1
Host: 127.0.0.1:8260

HTTP/1.1 200 OK
Content-Type: text/html` },
    ],
    tables: [
      { caption: 'Status codes you will meet', head: ['Code', 'Meaning', 'Typical cause'], rows: [['200', 'OK', 'The file exists and was sent'], ['301 / 302', 'Moved', 'The page lives at another address now'], ['404', 'Not Found', 'A typo in the path, often upper vs lower case'], ['500', 'Internal Server Error', 'Code on the server crashed']] },
      { caption: 'The three tools of this course', head: ['Tool', 'Job', 'In this lab'], rows: [['Editor', 'Write the files', 'VS Code, with Auto Save and Live Server'], ['Web server', 'Serve them at an address', 'Apache in Docker on port 8260'], ['Version control', 'Remember every change', 'git, with GitHub as the online copy']] },
    ],
  },
  lab: {
    prerequisites: PREREQS,
    start: { head: ['What', 'Value'], rows: [['Pages in the site root', '`index.html`, `menu.html`, `order.html`, …'], ['A page one folder down', '`pages/visit.html`'], ['Server address', '`http://127.0.0.1:8260/`']] },
    steps: [
      { actor: 'You', do: 'Write down a status code for each path before you request it: `/`, `/menu.html`, `/Menu.html`, `/pages/visit.html`, `/cakes.html`.', predict: 'Which ones are 200 and which 404? What does the server send for `/`, which names no file?' },
      { actor: 'You', do: 'Request all five with the `curl` command from the walkthrough.' },
      { actor: 'You', do: 'In a scratch repository with one pushed commit, create a file and run `git status --short --branch` after each of: create, `git add .`, `git commit -m "…"`, `git push`.', predict: 'After the commit, does GitHub have the file?' },
      { actor: 'You', do: 'Edit a tracked file, run `git status --short`, then `git add .` and run it again. Compare where the M is.' },
    ],
    expected: [
      { head: ['Path', 'Status'], rows: [['`/`', '200 (the folder\'s `index.html`)'], ['`/menu.html`', '200'], ['`/Menu.html`', '404'], ['`/pages/visit.html`', '200'], ['`/cakes.html`', '404']] },
      { head: ['After', '`git status --short --branch`'], rows: [['creating `about.html`', '`?? about.html`'], ['`git add .`', '`A  about.html`'], ['`git commit`', '`## main...origin/main [ahead 1]`'], ['`git push`', '`## main...origin/main`'], ['editing `index.html`', '`␣M index.html` (M in the second column: not staged)'], ['`git add .`', '`M␣␣index.html` (M in the first column: staged)']] },
    ],
    explain: 'The first column of `git status --short` is the staging area, the second is your working folder (␣ marks a space). After a commit nothing is staged, but the branch is **ahead**: the snapshot exists only on your computer until you push.',
  },
  checks: [
    { predict: true, q: 'You run `git commit` and close your laptop. Is the commit on GitHub?', options: ['Yes, commit uploads it', 'No, it is only on your computer until `git push`', 'Only if Auto Save is on'], answer: 1, why: 'commit saves the snapshot locally; `git status` shows `[ahead 1]`. push is the upload.' },
    { q: 'The server is asked for `/` (no file name). What does Apache send?', options: ['404, because no file was named', 'The folder\'s `index.html`', 'A list of every file'], answer: 1, why: 'For a folder the server looks for its `index.html`. In the lab it answered 200 with the home page.' },
    { q: 'Why can `Menu.html` work on your laptop but fail once the site is on a Linux server?', options: ['Linux servers block capital letters', 'macOS and Windows usually ignore upper/lower case in file names; Linux does not', 'HTTPS changes the file name'], answer: 1, why: 'Use lowercase file names everywhere and type links exactly as the file is named.' },
  ],
  misconception: {
    myth: 'git and GitHub are the same thing.',
    truth: 'git is a program on your computer that records snapshots. GitHub is a website that keeps a copy of your repository online. You can use git with no internet at all; push and pull are the only commands here that talk to GitHub.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/lab.sh',
  objectives: [
    'Describe one request and one response, and read the status code.',
    'Explain how a web server maps a path onto its document root, and why case matters.',
    'Say where a change lives after git add, git commit and git push.',
    'Read git status --short --branch.',
  ],
  segments: [
    {
      id: 'conversation', title: 'A page is a conversation', setup: { kind: 'server' },
      say: [
        "This course is about how web pages work, and it starts with how a page reaches you at all.",
        'Your browser is the client. It sends a request, and a web server sends back a response.',
        'Here is the server of Crumb, a small bakery website we will build on all course. Everything in htdocs can be requested.',
      ],
      beginner: ['127.0.0.1 is your own computer. So the browser and the server can sit on the same laptop, which is how you develop.'],
      code: { fn: 'copy_site() {' },
      outcome: 'Browser = client, web server = server. The server only serves its document root.',
    },
    {
      id: 'found', title: 'A request that works', setup: { kind: 'server' },
      say: ["Let's ask for the menu page."],
      run: { op: 'request', args: [1] },
      after: ['200 means OK. The browser now reads the file and draws the page.'],
      outcome: 'GET /menu.html: the server finds htdocs/menu.html and answers 200 OK.',
    },
    {
      id: 'folder', title: 'Asking for a folder', setup: { kind: 'server' },
      say: ['What if the address names no file at all, just the site?'],
      run: { op: 'request', args: [0] },
      after: ['That is why the home page of almost every site is called index.html.'],
      outcome: 'A folder path gets that folder\'s index.html.',
    },
    {
      id: 'case', title: 'One capital letter', setup: { kind: 'server' },
      say: ['Now the same page, with a capital M.'],
      run: { op: 'request', args: [2] },
      after: [
        'On your laptop this often works, because Mac and Windows ignore upper and lower case. A Linux server does not.',
        'So use lowercase file names, and type links exactly like the file is named.',
      ],
      beginner: ['404 is the most common error on the web. It just means: no file with exactly that name.'],
      outcome: 'Menu.html is not menu.html on a real server: 404.',
    },
    {
      id: 'three-places', title: 'Where your work lives', setup: { kind: 'git' },
      say: [
        'Next, the tool that remembers every change: git.',
        'A change can live in up to four places: your working folder, the staging area, your own repository, and GitHub.',
        'Here index.html is everywhere already. about.html is new: only the working folder has it. git status marks it with two question marks.',
      ],
      beginner: ['Untracked means git can see the file, but it is not recording it yet.'],
      outcome: '?? = untracked: git sees the file but does not record it.',
    },
    {
      id: 'add', title: 'git add', setup: { kind: 'git' },
      say: ['git add collects changes for the next snapshot.'],
      run: { op: 'add' },
      after: ['The A in the first column means: added to the staging area.'],
      outcome: 'git add . stages the change. The first column of git status is the staging area.',
    },
    {
      id: 'commit', title: 'git commit', setup: { kind: 'git', after: [['add']] },
      say: ['Now we take the snapshot.'],
      run: { op: 'commit' },
      after: ['Ahead 1 means you have one commit that GitHub has not seen yet. A commit is saved on your computer only.'],
      outcome: 'git commit saves a snapshot on your computer; the branch is now ahead of GitHub.',
    },
    {
      id: 'push', title: 'git push', setup: { kind: 'git', after: [['add'], ['commit']] },
      say: ['Last step: upload it.'],
      run: { op: 'push' },
      after: ['Now GitHub has the same snapshot as your computer. The everyday loop is: edit, add, commit, push.'],
      outcome: 'git push makes GitHub match your computer.',
    },
    {
      id: 'columns', title: 'Reading the two columns', setup: { kind: 'git', after: [['add'], ['commit'], ['push']] },
      say: ['One more detail of git status. Watch where the M lands when we edit index.html.'],
      run: { op: 'edit', args: [0] },
      after: [
        'M in the second column: changed in the working folder, not staged.',
        'After git add, the M moves to the first column: staged, ready to commit.',
      ],
      outcome: 'Second column = working folder, first column = staging area.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'server' },
      say: [
        "Let's sum up.",
        'The browser asks with a request, and the server answers with a status code and the file.',
        'The server only looks in its document root, and it reads names exactly.',
        'git add stages, git commit saves a snapshot on your computer, and git push uploads it to GitHub. Well done.',
      ],
      outcome: 'Request, then response. Case matters. add, commit, push.',
    },
  ],
  quiz: [
    { q: 'What does 404 mean?', options: ['The server crashed', 'No file with exactly that path exists on the server', 'You are offline', 'The page moved'], answer: 1, why: 'Not Found. A crash is 500; a moved page is 301 or 302.' },
    { q: 'git status shows "?? about.html". What is true?', options: ['about.html is staged', 'about.html is in the last commit', 'git sees about.html but does not track it yet', 'about.html is on GitHub'], answer: 2, why: '?? means untracked. git add . stages it, shown as A.' },
    { q: 'After git commit, git status says "[ahead 1]". What do you run so that GitHub has the commit?', options: ['git add .', 'git push', 'git pull', 'Nothing: commit already uploaded it'], answer: 1, why: 'push uploads your commits. pull downloads other people\'s.' },
    { q: 'Which line means "changed, but not staged yet"?', options: ['"M  index.html"', '" M index.html"', '"A  index.html"', '"?? index.html"'], answer: 1, why: 'The second column is the working folder. M there, with an empty first column, means not staged.' },
    { q: 'Why does the server send index.html for the address "/"?', options: ['index.html is the only file allowed on a server', 'For a folder, the server sends that folder\'s index file', 'The browser adds index.html itself', 'It is a 404 in disguise'], answer: 1, why: 'Web servers send a folder\'s index.html (Apache calls this DirectoryIndex). The lab answered 200.' },
  ],
  predict: {
    setup: { kind: 'git', after: [['add']] },
    run: { op: 'commit' },
    pauseAtLine: 1,
    question: 'The staged about.html just became a snapshot. Does GitHub have about.html now?',
    options: ['No: commit saved it on this computer only', 'Yes: commit uploads it'],
    answer: 0,
    why: 'git status now says [ahead 1]: one commit GitHub has not seen. Only git push uploads it.',
  },
  playground: {
    kinds: [
      { label: 'web server', setup: { kind: 'server' } },
      { label: 'git repository', setup: { kind: 'git' } },
    ],
  },
};
