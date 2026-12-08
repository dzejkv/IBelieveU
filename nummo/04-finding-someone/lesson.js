// Lesson 04 of "How Nummo Works". Observed in the lab (check-labs.sh, section 04).
import { visuals } from '../visuals.js';

export default {
  ...visuals['nummo-04'],   // the step-by-step walkthrough, the playground and the predict challenge
  id: 'nummo-04', course: 'nummo', notes: 'notes.md', module: 2,
  objective: 'Add a contact by email, show the single row it creates, and prove that contacts only control what the screen offers: the API does not check them when you pay.',
  question: 'If Amina blocks Tarik, can he still pay her? Can she still pay him?',
  explanation: `A contact is one row in \`contacts\`: “user A keeps user B in their list, with a status”. It is **one-directional**. When Lejla adds Tarik, Lejla gets a row; Tarik gets nothing and is not told.

The statuses the database supports are \`pending\`, \`accepted\` and \`blocked\`. In practice the app creates contacts as **accepted** straight away, and the screen only switches between **Block** and **Unblock**. No screen ever creates a pending contact.

Here is the surprise: the payment API never looks at \`contacts\`. The **New payment** and **Request money** forms only *list* your accepted contacts, but a request sent through Swagger can pay anyone, blocked or not.`,
  terms: [],
  diagrams: [{
    title: 'Where contact status is used',
    steps: [
      { label: 'Contacts page', sub: 'add by email · Block · Unblock · remove' },
      { label: 'New payment / Request money', sub: 'lists `accepted` contacts only', kind: 'ok' },
      { label: '`POST /api/transactions`', sub: 'does **not** read `contacts`', kind: 'stop' },
    ],
    note: 'The status is a screen filter, not a server rule.',
  }],
  walkthrough: [
    { actor: 'Lejla', screen: 'Register', action: 'Register Lejla Lab (`lejla@nummo.test`, `Lab123!`) as in lesson 2.', expected: 'An empty dashboard, €0.00.' },
    { actor: 'Lejla', screen: 'Contacts', action: 'Click **Add contact**, type `tarik@nummo.com` in **Their Nummo email**, click **Add**.', expected: '“Contact added”, and a row: Tarik Begic, tarik@nummo.com, **accepted**, today’s date, with **Block** and a remove button.' },
    { actor: 'Lejla', screen: 'Contacts', action: 'Add `tarik@nummo.com` again, then try `ghost@nummo.test`.', expected: '“This contact already exists”, then “No Nummo user has this email”.' },
    { actor: 'Tarik', screen: 'Contacts', action: 'In the second address, open Tarik’s **Contacts**.', expected: 'Still only Amina Hodzic. Lejla is not in his list.' },
    { actor: 'Amina', screen: 'Contacts', action: 'Click **Block** next to Tarik, then open **Transactions → New payment**.', expected: 'Tarik’s badge turns **blocked**, and the **Contact** list now says “Add a contact first”: the form hides him.' },
    { actor: 'Amina', screen: 'Contacts', action: 'Click **Unblock** to undo it.', expected: 'Back to **accepted**.' },
  ],
  appLink: { label: 'Open Contacts as Amina', hash: '/#contacts' },
  behind: {
    requests: [
      { method: 'POST', route: '/api/contacts', note: 'Body `{"email":"tarik@nummo.com"}`. Answer `201` with the row, `409` if it exists, `404` for an unknown email.' },
      { method: 'PUT', route: '/api/contacts/1', note: 'Body `{"status":"blocked"}` (Block) or `{"status":"accepted"}` (Unblock).' },
      { method: 'GET', route: '/api/contacts', note: 'Only **your** rows (`user_id` = you), joined with the friend’s name and email.' },
    ],
    code: [
      { file: 'frontend/js/pages/contacts.js', what: '`add()` sends only the email; the Block/Unblock buttons send a status.' },
      { file: 'backend/services/ContactService.php', what: '`create()`: finds the user by email (404), refuses yourself, refuses a duplicate (409), inserts with status `accepted` unless one is given.' },
      { file: 'frontend/js/pages/transactions.js', what: '`openNew()` keeps `contacts.filter(c => c.status === \'accepted\')` for the **Contact** list. This is the only place blocked matters.' },
      { file: 'backend/services/TransactionService.php', what: '`validateNew()` checks that the receiver exists and is not you. It never reads `contacts`.' },
    ],
    db: [
      { op: 'SELECT', table: 'users', what: 'find the friend by email.' },
      { op: 'SELECT', table: 'contacts', what: 'is there already a row for (Lejla, Tarik)? The table also has a UNIQUE (user_id, friend_user_id) rule.' },
      { op: 'INSERT', table: 'contacts', what: '`user_id 4, friend_user_id 3, status accepted`, one row only.' },
    ],
    excerpts: [
      { label: 'Response · 201 Created', text: '{"id":3,"user_id":4,"friend_user_id":3,"status":"accepted","created_at":"2026-11-12 19:36:22",\n "friend_name":"Tarik Begic","friend_email":"tarik@nummo.com"}' },
      { label: 'Amina pays a contact she blocked (Swagger, token redacted)', text: 'POST /api/transactions   {"receiver_id":3,"amount":1}\n→ 201 {"id":6,"sender_id":2,"receiver_id":3,"amount":"1.00","status":"completed", ...}' },
    ],
    tables: [{ caption: '`contacts` after the walkthrough (before Unblock)', head: ['id', 'user_id', 'friend_user_id', 'status', 'meaning'], rows: [['1', '2 (Amina)', '3 (Tarik)', 'blocked', 'Amina’s list'], ['2', '3 (Tarik)', '2 (Amina)', 'accepted', 'Tarik’s list (untouched)'], ['3', '4 (Lejla)', '3 (Tarik)', 'accepted', 'Lejla’s list']] }],
  },
  lab: {
    prerequisites: ['Lab reset.', 'Amina at `http://localhost:8190`, Tarik at `http://127.0.0.1:8190`.'],
    start: { head: ['contacts row', 'status'], rows: [['Amina → Tarik (id 1)', 'accepted'], ['Tarik → Amina (id 2)', 'accepted']] },
    steps: [
      { actor: 'Lejla', do: 'Register Lejla Lab, then add `tarik@nummo.com` as a contact.' },
      { actor: 'Tarik', do: 'Open Tarik’s Contacts.', predict: 'Does Lejla appear in Tarik’s list?' },
      { actor: 'Amina', do: 'Block Tarik. In Swagger, as Amina, send `POST /api/transactions` with `{"receiver_id": 3, "amount": 1}`.', predict: 'Does the API accept a payment to a blocked contact?' },
      { actor: 'You', do: 'Reset the lab afterwards (`./nummo/lab/lab.sh reset`) so the €1 does not leak into the next lesson.' },
    ],
    expected: [{ head: ['Check', 'Expected'], rows: [['Lejla’s list', 'Tarik Begic, accepted'], ['Tarik’s list', 'only Amina Hodzic'], ['Payment to blocked Tarik via API', '`201`, completed. Amina €249.00, Tarik €121.00'], ['New payment form after blocking', 'Tarik no longer offered']] },
      {"caption":"Answer key","head":["Check","Expected"],"rows":[["Lejla’s Contacts","Tarik Begic, accepted"],["Tarik’s Contacts","only Amina Hodzic"],["`contacts` table","(2→3 blocked), (3→2 accepted), (4→3 accepted)"],["€1 to blocked Tarik via the API","`201` completed; Amina €249.00, Tarik €121.00"]]},
      {"caption":"Good to know","head":["Note"],"rows":[["Schema default is `pending`, service default is `accepted`: a documented state that the UI never produces."],["Reset after the API payment so the €1 does not carry into lesson 05."]]},
    ],
    explain: 'Contacts are a personal address book. They decide what the form suggests, not who the server lets you pay.',
    links: [{ label: 'Amina: Contacts', hash: '/#contacts' }, { label: 'Tarik: Contacts', hash: '/#contacts', as: 'tarik' }, { label: 'Swagger', hash: '/docs/' }],
  },
  checks: [
    { predict: true, q: 'Lejla adds Tarik by email. What does Tarik’s **Contacts** page show afterwards?', options: ['Lejla, with status pending', 'Lejla, accepted', 'Nothing new: the row belongs to Lejla only', 'A notification'], answer: 2, why: 'One row with `user_id = 4` is created. `GET /api/contacts` only returns rows where `user_id` is the caller, so Tarik sees no change.' },
    { q: 'Amina blocks Tarik. Tarik then pays Amina €1 from his own **New payment** form. What happens?', options: ['Refused, she blocked him', 'It works: blocking only changes Amina’s own list', '403'], answer: 1, why: 'Tarik’s own list still has Amina as accepted, and the server does not check contacts. The block is only in Amina’s row.' },
    { q: 'Which contact status can a user create from the screens?', options: ['pending', 'accepted (new contacts) and blocked (via Block)', 'all three'], answer: 1, why: 'Adding creates `accepted`; Block/Unblock switch between `blocked` and `accepted`. `pending` exists in the schema but no screen produces it.' },
  ],
  misconception: {
    myth: 'If someone is blocked in my contacts, they cannot send me money (and I cannot pay them).',
    truth: 'Blocking only hides that person from **your** payment and request forms. The API does not read `contacts` at all, as the €1 payment to a blocked Tarik in Swagger shows.',
  },
  docsNote: 'The schema default for `contacts.status` is `pending`, but `ContactService::create()` uses `accepted` unless a status is sent, so in practice new contacts are accepted. The README lists the three states; only two are reachable from the UI.',
};
