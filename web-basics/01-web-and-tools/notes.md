# The Web and Your Tools: one-page cheat sheet

## Definitions
- **Client:** the program that asks (your browser). **Server:** the program that answers (Apache, Nginx). `127.0.0.1` = **localhost** = this computer.
- **Request:** a method and a path, `GET /menu.html`. **Response:** a status code, headers and the file.
- **HTTP** is the protocol of the web; **HTTPS** is HTTP encrypted with TLS (the padlock).
- **URL:** protocol + host (+ port) + path: `http://127.0.0.1:8260/pages/visit.html`.
- **Document root:** the one folder a server serves (`htdocs` in XAMPP). Files outside it can't be requested.
- **Static site:** the same files for everyone. **Dynamic web app:** pages built per request, usually from a database.
- **Front-end:** what runs in the browser (HTML, CSS, JavaScript). **Back-end:** what runs on the server. **Full-stack:** both.
- **git:** version control on your computer. **GitHub:** a website that keeps a copy of your repository online.
- **Repository / commit / branch / remote:** tracked folder / saved snapshot / line of work / copy elsewhere (GitHub).

## Key rules
- The server maps the path onto its folder **exactly**: `Menu.html` is not `menu.html` on Linux (404).
- A path that names a folder (`/`) gets that folder's `index.html`.
- Status codes: **200** OK, **301/302** moved, **404** not found, **500** server error.
- The everyday git loop: edit → `git add .` → `git commit -m "message"` → `git push`. `git pull` downloads other people's commits.
- `git status --short`: first column = staging area, second = working folder. `??` = untracked, `A` = added, `M` = modified. `[ahead 1]` = a commit GitHub doesn't have yet.
- Configure git once per computer: `git config --global user.name "…"` and `user.email "…"`.

## Common mistakes
1. Capital letters or spaces in file names, then a 404 on the real server.
2. Thinking `git commit` uploads. It doesn't; `git push` does.
3. Opening a single file in VS Code instead of the project folder.
4. Forgetting to save: the browser keeps showing the old version (turn on Auto Save).

## 3 practice questions
1. Which status code do you get for `/cakes.html` when there is no such file, and which for `/`?
2. `git status --short` shows ` M style.css` (space, then M). Is the change staged?
3. You committed and pushed from the lab computer. What do you run on your laptop before you continue?

<details><summary>Answers</summary>

1. 404 for `/cakes.html`; 200 for `/`, because the server sends the root folder's `index.html`.
2. No. The M is in the second column (working folder). `git add .` moves it to the first column.
3. `git pull`, so your laptop has the new commit.
</details>
