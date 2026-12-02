# Ajax: Frontend Meets Backend: one-page cheat sheet

## Definitions
- **Ajax** a background request from JavaScript; the page stays, only JSON travels, only the changed part is redrawn.
- **Asynchronous** the call returns at once; the callback runs when the answer arrives.
- **$.ajax** `url`, `type`, `contentType: 'application/json'`, `dataType: 'json'`, `data: JSON.stringify(...)`, `beforeSend`, `success`, `error`.
- **RestClient** one wrapper for every request: base URL, JSON, token, error handling.
- **localStorage** survives a reload; holds `shelfie_token`.
- **Delegated event** `$('#list').on('click', '.btn', fn)` for elements created later.
- **CORS** a browser permission needed only when the page and the API are on different origins.

## Key rules
| Status | The user sees |
|---|---|
| 200 / 201 | toast + load the lists again |
| 400 / 404 / 409 / 403 | the backend's message |
| 401 on login | "Invalid email or password", stay on the form |
| 401 later | token removed → login form |
| 0 | "Cannot reach the server" |

- Draw the data **inside** the callback.
- Pattern: init → load → render → listen → after a change, load again.
- `Authorization: Bearer <token>` (not *Authentication*).
- `fetch()` does not reject on 404/401; check `response.ok` / `status`.
- Hiding buttons is UX; the backend's 403 is the security.

## Common mistakes
1. Using the data after the call instead of in the callback (empty list).
2. Forgetting `contentType` / `JSON.stringify` when the API expects JSON.
3. Wrong header name or a missing `Bearer `.
4. A form submit that reloads the page (`preventDefault()` missing).
5. `.on('click')` bound to buttons that did not exist yet.

## 3 practice questions
1. Why does `console.log` print A C B?
2. How many requests does one Borrow click send, and which?
3. A renamed header breaks every page except login. Why login?

<details><summary>Answers</summary>

1. The request is asynchronous: the callback (B) runs only when the answer arrives, after C.
2. Three: `POST /loans`, then `GET /books` and `GET /loans`.
3. `/auth/login` is public; only routes behind AuthMiddleware need the header.

</details>
