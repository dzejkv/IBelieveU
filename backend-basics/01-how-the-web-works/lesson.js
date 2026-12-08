// Week 1 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 01).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-01'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-01', course: 'backend-basics', notes: 'notes.md',
  objective: 'Read one HTTP exchange line by line: the request line, the headers, the status code and the body, and say which part of a project (frontend or backend) produced each answer.',
  question: 'You open a page and get `404`. Was the server down, or did it answer?',
  explanation: `The **internet** is the network that connects devices; the **web** is one service that runs on it, where browsers ask servers for pages and data using **HTTP**. Email and video calls use the internet too, but they are not the web.

Every exchange is a **request** followed by a **response**. The browser (the **client**) finds the server's address through **DNS**, opens a connection to a **port** on that machine (80 for HTTP, 443 for HTTPS), and sends a request line such as \`GET /frontend/index.html HTTP/1.1\` plus headers. The server sends back a **status code**, headers and a body.

That answers the question: a \`404\` is a reply. Something was listening and said "I have nothing at that address". When nothing listens at all, there is no status code to read: the connection itself fails.

A project is split the same way the exchange is. The **frontend** runs in the browser and anyone can read it. The **backend** runs on the server, keeps the data and the rules, and never sends its code. This course builds the backend of Shelfie, a made-up neighbourhood book-swap library.`,
  terms: [
    { term: 'URL', def: 'Protocol, host, optional port and path: in `http://127.0.0.1:8250/books/2` the host is `127.0.0.1`, the port `8250`, the path `/books/2`.' },
    { term: 'DNS', def: 'Turns a name like `example.com` into the IP address the client actually connects to. `localhost` is your own machine, `127.0.0.1`.' },
    { term: 'Port', def: 'A numbered door on one machine, so many services can share it: 80 HTTP, 443 HTTPS, 3306 MySQL, 22 SSH.' },
    { term: 'HTTP method', def: '`GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes part, `DELETE` removes. `HEAD` is a GET without the body.' },
    { term: 'Status code', def: '2xx it worked, 4xx the client asked for something wrong, 5xx the server failed. 200 OK, 201 Created, 400, 404, 500.' },
    { term: 'HTTPS', def: 'HTTP inside a TLS-encrypted connection, so nobody on the way can read passwords or change the page.' },
  ],
  diagrams: [{
    title: 'One request, start to finish',
    steps: [
      { label: 'Client', sub: 'browser or `curl`' },
      { label: 'DNS', sub: 'name → IP address' },
      { label: 'Port', sub: '`127.0.0.1:8250`' },
      { label: 'Server', sub: 'file or API', kind: 'db' },
      { label: 'Response', sub: 'status, headers, body', kind: 'ok' },
    ],
    note: 'No listener on the port means no response at all: the client reports a connection error instead of a status code.',
  }],
  walkthroughIntro: 'Start the lab, then use `curl` in a terminal. `-i` prints the response headers, `-v` also prints what curl sent.',
  walkthrough: [
    { actor: 'You', screen: 'terminal', action: '`curl -i http://127.0.0.1:8250/frontend/index.html`', expected: '`HTTP/1.1 200 OK` and `Content-Type: text/html; charset=UTF-8`, then the HTML of the page. This file is **static**: everyone gets the same bytes.' },
    { actor: 'You', screen: 'terminal', action: '`curl -v -o /dev/null http://127.0.0.1:8250/frontend/index.html` and read the lines that start with `>`.', expected: '`> GET /frontend/index.html HTTP/1.1` and `> Host: 127.0.0.1:8250`: the method, the path and the host your client sent.' },
    { actor: 'You', screen: 'terminal', action: '`curl -i http://127.0.0.1:8250/frontend/missing.html`', expected: '`404 Not Found` with the body `{"error":"No route for GET \\/frontend\\/missing.html"}`. The file does not exist, so the request went on to the backend, which answered in JSON.' },
    { actor: 'You', screen: 'terminal', action: '`curl -i http://127.0.0.1:8250/`', expected: '`Content-Type: application/json` and `{"app":"Shelfie API","today":"2026-11-13"}`. Same server, but this answer was built by PHP for this request.' },
    { actor: 'You', screen: 'terminal', action: '`curl http://127.0.0.1:8251/` then `echo $?`', expected: 'No output and exit code **7** ("couldn\'t connect"). Nothing listens on 8251, so there is no status code at all.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'The HTTP exchange from the walkthrough (curl -v, shortened)', text: `> GET /frontend/index.html HTTP/1.1
> Host: 127.0.0.1:8250
> User-Agent: curl/8.7.1
> Accept: */*
>
< HTTP/1.1 200 OK
< Content-Type: text/html; charset=UTF-8
< Content-Length: 241
<
<!doctype html> …` },
      { label: 'The Shelfie project layout', text: `backend-basics/lab/app/
├── frontend/          what the browser downloads (HTML, CSS, JS)
├── backend/           what stays on the server
│   ├── index.php      the one entry point of the API
│   ├── config/        settings (passwords come from the environment)
│   ├── rest/routes/   HTTP in, JSON out        (Week 5)
│   ├── rest/services/ the rules                (Week 4)
│   ├── rest/dao/      the only SQL              (Week 3)
│   └── vendor/        Composer downloads, never committed
└── server.php         sends a URL to a file or to the API` },
    ],
    tables: [
      { caption: 'Frontend or backend?', head: ['', 'Frontend', 'Backend'], rows: [['Runs on', 'the visitor\'s browser', 'the server'], ['Who can read the code', 'anyone (it is downloaded)', 'only you'], ['Holds', 'the screens', 'the data, the rules, the passwords'], ['Can be trusted to check input', 'no, it can be skipped', 'yes, every request passes it']] },
      { caption: 'Static or dynamic?', head: ['', 'Static', 'Dynamic'], rows: [['Answer', 'the same file for everyone', 'built per request'], ['In the lab', '`/frontend/index.html`', '`/` and every API route'], ['Needs', 'only a web server', 'code and usually a database']] },
    ],
  },
  lab: {
    prerequisites: prereqs(1, 'A terminal with `curl` (built into macOS, Linux and Windows 10+).'),
    start: { head: ['What', 'Value'], rows: [['API address', '`http://127.0.0.1:8250`'], ['Static page', '`/frontend/index.html`']] },
    steps: [
      { actor: 'You', do: 'Run `curl -I http://127.0.0.1:8250/frontend/index.html` (capital I).', predict: 'Will you see the HTML?' },
      { actor: 'You', do: 'Run `curl -i` on `/frontend/index.html`, `/frontend/missing.html` and `/`. Write down the status and the `Content-Type` of each.' },
      { actor: 'You', do: 'Run `curl http://127.0.0.1:8251/; echo $?`', predict: 'Which status code will you get?' },
      { actor: 'You', do: 'Open `backend-basics/lab/app/` in your editor and find the folder each answer came from.' },
    ],
    expected: [{ head: ['Request', 'Status', 'Content-Type', 'Came from'], rows: [['`HEAD /frontend/index.html`', '200 OK, no body', 'text/html', '`frontend/`'], ['`GET /frontend/index.html`', '200', 'text/html; charset=UTF-8', '`frontend/index.html`'], ['`GET /frontend/missing.html`', '404', 'application/json', 'the backend (no such file)'], ['`GET /`', '200', 'application/json', '`backend/index.php`'], ['`GET :8251/`', 'none: curl exit 7', '–', 'nothing listens there']] }],
    explain: 'A status code always means a server answered. Learn to read the first line of a response before the body: it tells you whether to look for the problem in your request (4xx) or on the server (5xx).',
  },
  checks: [
    { predict: true, q: 'Nothing is listening on port 8251. What does `curl http://127.0.0.1:8251/` print?', options: ['404 Not Found', '500 Internal Server Error', 'No status code: the connection fails'], answer: 2, why: 'Observed: no output and exit code 7. A status code needs a server that answers.' },
    { q: 'Which part of `http://127.0.0.1:8250/books/2` is the path?', options: ['`127.0.0.1`', '`8250`', '`/books/2`'], answer: 2, why: 'Protocol `http://`, host `127.0.0.1`, port `8250`, path `/books/2`.' },
    { q: 'Why must the backend check input even if the page already does?', options: ['The frontend runs on the visitor\'s machine and can be skipped', 'Browsers do not run JavaScript', 'The backend is faster'], answer: 0, why: 'Anyone can send a request with `curl` or Postman, without your page. Only the backend sees every request.' },
  ],
  misconception: {
    myth: 'A 404 means the server is down.',
    truth: 'A 404 is an answer: the server is up and says it has nothing at that path. A server that is down gives no status code at all; the client reports that it could not connect.',
  },
};
