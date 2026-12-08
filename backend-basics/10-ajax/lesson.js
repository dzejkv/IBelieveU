// Week 10 of "Backend Basics". Every result here was observed in the lab (backend-basics/lab/check-labs.sh, section 10).
import { prereqs } from '../lab/prereqs.js';
import { visuals } from '../visuals.js';

export default {
  ...visuals['backend-basics-10'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'backend-basics-10', course: 'backend-basics', notes: 'notes.md',
  objective: 'Connect a page to the API with Ajax: send JSON and the token with `$.ajax`, predict the order of asynchronous code, keep all of it in one RestClient, turn every status code into something the user sees, and prove each bug in the Network tab.',
  question: 'The code says `A`, then a `RestClient.get` whose callback prints `B`, then `C`. In which order do the three letters appear, and why does the page not freeze while it waits?',
  explanation: `In a classic site every click loads a whole new page: the server builds HTML again, the browser reloads, scroll position and half-typed input are lost. With **Ajax** (Asynchronous JavaScript and XML, named in 2005; today the data is JSON) the page stays. A JavaScript handler sends an HTTP request in the background, gets JSON back and redraws only the part that changed. Shelfie's backend has spoken JSON since Week 5, so \`frontend/app.html\` simply starts using it.

The answer to the question: **A C B**. JavaScript does not wait for the network. \`RestClient.get\` sends the request, stores the callback and returns at once; \`C\` prints; the callback runs later, when the answer arrives. So anything that needs the data (drawing the book list) goes **inside** the callback, and the page stays responsive meanwhile.

The browser has had several ways to send a request: \`XMLHttpRequest\` (v1), \`fetch()\` with Promises (v2; note that a 404 or 401 does **not** reject its Promise), and jQuery's \`$.ajax\` (v3). Shelfie wraps v3 **once** in \`js/rest-client.js\` (v4): the base URL, \`contentType: 'application/json'\` + \`JSON.stringify\` to send JSON, \`dataType: 'json'\` to parse the answer, the \`Authorization: Bearer\` header from \`localStorage\`, and one \`handleError\`. jQuery calls \`error()\` for every status of 400 or more and for status **0**, which means no answer at all.

After login the token goes to **localStorage** (it survives a reload). \`Auth.member()\` “reads” the role from the payload to decide what to show, for example Delete buttons only for librarians. Reading is not verifying: hiding a button is convenience, and the backend's 403 from Week 8 is the security. Every page script follows one pattern: **init → load → render → listen → after a change, load again**. Buttons created later are handled with **delegated** events on their container (\`$('#book-list').on('click', '.borrow', …)\`), and the title filter works on the data already loaded, without a request. The page and the API come from the same server (\`127.0.0.1:8250\`), so the browser needs no **CORS** permission; a frontend on another origin would.

When something looks wrong, **DevTools → Network** holds the proof: the method, URL, status, request headers, payload and response of every request.`,
  terms: [
    { term: 'Ajax', def: 'A request sent by JavaScript in the background; the page stays and only the changed part is redrawn.' },
    { term: 'Asynchronous', def: 'The call returns before the answer arrives; a callback (or `.then`, or `await`) runs later. Hence the order A C B.' },
    { term: '$.ajax', def: 'jQuery\'s request function: `url`, `type`, `contentType`, `dataType`, `data`, `beforeSend`, `success`, `error`.' },
    { term: 'RestClient', def: 'Shelfie\'s one wrapper around `$.ajax` (`js/rest-client.js`): JSON both ways, the token, and the error handling, written once.' },
    { term: 'localStorage', def: 'Per-site browser storage that survives a reload. Shelfie keeps its token under `shelfie_token` (DevTools → Application).' },
    { term: 'Delegated event', def: '`$(container).on(\'click\', \'.child\', fn)`: works for elements created after the listener was added.' },
  ],
  diagrams: [{
    title: 'One click, no reload',
    steps: [
      { label: 'Click Borrow', sub: 'a handler runs' },
      { label: 'POST /loans', sub: 'JSON + Bearer token', kind: 'ext' },
      { label: '201 + the loan', sub: 'toast', kind: 'ok' },
      { label: 'GET /books, GET /loans', sub: 'load again', kind: 'ext' },
      { label: 'Redraw', sub: 'only the two lists', kind: 'ok' },
    ],
    note: 'A borrow is three requests: the POST, then fresh data for both lists. The page itself is never requested again.',
  }],
  walkthroughIntro: 'Set the lab to the finished app and reset it: `./backend-basics/lab/lab.sh week 10`, then `./backend-basics/lab/lab.sh reset`. Open `http://127.0.0.1:8250/frontend/app.html` with DevTools open on the **Network** tab (filter: Fetch/XHR). jQuery loads from its CDN, so the page needs internet.',
  walkthrough: [
    { actor: 'Lejla', screen: 'app.html', action: 'Log in with a wrong password, then with `shelfie-lab-pass`.', expected: 'Wrong: `POST /auth/login` → 401, the toast says “Invalid email or password”, nothing is saved. Right: 200, “Welcome, Lejla Hadžić”, then `GET /books` and `GET /loans`: 6 books and her 2 loans (Dune, Matilda). DevTools → Application → Local Storage holds `shelfie_token`.' },
    { actor: 'Lejla', screen: 'app.html', action: 'Type `the` in the filter box. Then click **Borrow** on The Little Prince.', expected: 'The list shrinks to The Hobbit and The Little Prince with **no** request in the Network tab. Borrow: `POST /loans` → 409, toast “Lejla Hadžić already has 2 books; return one first”.' },
    { actor: 'Lejla', screen: 'app.html + DevTools', action: 'Lejla sees no Delete buttons. In the Console run `RestClient.delete(\'books/6\')`.', expected: '`DELETE /books/6` → 403, toast “You do not have permission to do this”. The missing button was convenience; the backend refused.' },
    { actor: 'Omar', screen: 'app.html', action: 'Log out, log in as Omar, click **Borrow** on The Hobbit.', expected: 'Three requests: `POST /loans` 201 (toast “Borrowed The Hobbit, due 2026-11-27”), then `GET /books` and `GET /loans`. His list shows The Hobbit twice: the loan returned in October and the new one.' },
    { actor: 'Omar', screen: 'DevTools', action: 'In Application → Local Storage, change one letter in the middle part of `shelfie_token`, then reload the page.', expected: '`GET /books` → 401 “Invalid authentication token”: RestClient removes the token, shows the message and the login form returns.' },
    { actor: 'Vedran', screen: 'app.html', action: 'Log in as Vedran (librarian).', expected: 'Every book has a Delete button and the second list is called “All loans”, all read from the role in the token. The backend checks the same role again on every request.' },
    { actor: 'You', screen: 'ajax-examples.html', action: 'While logged in, open `http://127.0.0.1:8250/frontend/ajax-examples.html` and click v1 to v4.', expected: 'Four identical `GET /books` requests in the Network tab, each showing `200, 6 books`: XMLHttpRequest, fetch, $.ajax and RestClient.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'JavaScript · frontend/js/rest-client.js (the only $.ajax in the app)', text: `request(method, url, data, onSuccess, onError) {
  $.ajax({
    url: this.BASE + url,
    type: method,
    contentType: 'application/json',               // we SEND JSON
    dataType: 'json',                              // we EXPECT JSON
    data: data ? JSON.stringify(data) : undefined,
    beforeSend(xhr) {
      const token = Auth.getToken();
      if (token) xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    },
    success(response) { if (onSuccess) onSuccess(response); },
    error(xhr) { RestClient.handleError(xhr, onError); },
  });
},` },
      { label: 'JavaScript · frontend/js/app.js (load, render inside the callback, delegated events)', text: `load() {
  RestClient.get('books', books => { App.books = books; App.renderBooks(); });   // render INSIDE the callback
  RestClient.get('loans', loans => App.renderLoans(loans));
},

// The cards are created later, so listen on their container.
$('#book-list').on('click', '.borrow', function () { App.borrow($(this).data('id')); });

borrow(id) { RestClient.post('loans', { book_id: id }, loan => { App.toast(\`Borrowed \${loan.book}, due \${loan.due_on}\`); App.load(); }, App.toast); },` },
      { label: 'JavaScript · frontend/js/auth.js (read, not verify)', text: `member() {
  const base64 = this.getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)).member;   // UTF-8 safe: "Hadžić" stays "Hadžić"
}` },
    ],
    tables: [
      { caption: 'From status code to screen', head: ['Status', 'Handled in', 'The user sees'], rows: [['200 / 201', 'the page\'s success callback', 'a toast, and the lists load again'], ['400 / 404 / 409', 'the page\'s onError', 'the backend\'s message, e.g. “already has 2 books”'], ['401 on login', 'the login form', '“Invalid email or password”, no redirect'], ['401 later', 'RestClient.handleError', 'token removed, the message, back to the login form'], ['403', 'the page\'s onError', '“You do not have permission to do this”'], ['0', 'RestClient.handleError', '“Cannot reach the server. Is the lab running?”']] },
    ],
  },
  lab: {
    prerequisites: prereqs(10, 'Chrome, Firefox or Edge with DevTools; internet for the jQuery CDN.'),
    start: { head: ['Member', 'Role', 'Active loans'], rows: [['Lejla', 'member', 'Dune, Matilda'], ['Omar', 'member', 'none'], ['Sara', 'member', 'Coraline (10 days late)'], ['Vedran', 'librarian', 'none']] },
    steps: [
      { actor: 'Sara', do: 'Log in as Sara and click **Return** on Coraline.', predict: 'How many requests go to the API, and what does the toast say?' },
      { actor: 'You', do: 'In the Console of `app.html` run `console.log(\'A\'); RestClient.get(\'books\', () => console.log(\'B\')); console.log(\'C\');`', predict: 'Write the order before you press Enter.' },
      { actor: 'You', do: 'In `js/rest-client.js` change `\'Authorization\'` to `\'Authentication\'`, reload the page and log in. Undo the change afterwards.', predict: 'Login works. What happens next, and which request header proves why?' },
      { actor: 'You', do: '`./backend-basics/lab/lab.sh stop`, then click Borrow on any book. Start the lab again afterwards (`start` reloads the baseline).' },
    ],
    expected: [{ head: ['Step', 'Result'], rows: [['Sara returns Coraline', '3 requests: `PUT /loans/4/return` 200, then `GET /books` and `GET /loans`. Toast: “Returned. Late fee: €2.00”'], ['Console order', '`A`, `C`, then `B` when the answer arrives'], ['Header renamed', 'Login (public) still works, but `GET /books` → 401 “Missing authentication token”; the request headers show `Authentication: Bearer eyJ…`. RestClient then logs out, so the login form comes back.'], ['Lab stopped', 'No answer, status 0: toast “Cannot reach the server. Is the lab running?”']] }],
    explain: 'The login worked with the wrong header name because `/auth/login` needs no token. Only the next request showed the bug, and only the Network tab showed the cause: the header\'s name. Reading the request is faster than guessing.',
  },
  checks: [
    { predict: true, q: '`console.log("A"); RestClient.get("books", () => console.log("B")); console.log("C");` prints…', options: ['A B C', 'A C B', 'B A C'], answer: 1, why: 'The request is sent and the callback stored; `C` runs immediately, `B` when the answer arrives. Observed in the lab probe: `order: A C B`.' },
    { q: 'Lejla un-hides a Delete button in DevTools and clicks it. What happens?', options: ['The book is deleted', 'The request is sent and the backend answers 403', 'Nothing is sent'], answer: 1, why: 'The page cannot stop a request someone builds by hand. Observed: `DELETE /books/6` → 403 “You do not have permission to do this”.' },
    { q: 'Typing in the title filter sends how many requests?', options: ['One per letter', 'One per search', 'None: it filters the books already loaded'], answer: 2, why: '`renderBooks()` filters `App.books` in the browser. Only a change (borrow, return, delete) loads fresh data.' },
  ],
  misconception: {
    myth: 'The browser can read the role in the token, so the frontend can decide what each member may do.',
    truth: 'The frontend may “read” the role to choose which buttons to show. Only the backend can “verify” the token, and anyone can change the page or send requests with curl. Decisions that matter are made, and enforced, on the server.',
  },
};
