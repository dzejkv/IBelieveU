# How the Web Works: one-page cheat sheet

## Definitions
- **Internet** the network of devices. **Web** one service on it: browsers and servers talking HTTP.
- **Client / server** the client asks, the server answers. One request, one response.
- **URL** `http://127.0.0.1:8250/books/2` = protocol, host, port, path. A query string comes after `?`.
- **DNS** name → IP address. `localhost` = `127.0.0.1` = this machine.
- **Port** a numbered door: 80 HTTP, 443 HTTPS, 3306 MySQL, 22 SSH, 8080 a common dev port.
- **HTTPS** HTTP inside TLS encryption (TLS replaced SSL). Needed for logins and payments.
- **Static** the same file for everyone. **Dynamic** built per request by code.

## Key rules
| Part of an exchange | Example | Tells you |
|---|---|---|
| Request line | `GET /frontend/index.html HTTP/1.1` | method and path |
| Request header | `Host: 127.0.0.1:8250` | which site on that server |
| Status line | `HTTP/1.1 200 OK` | how it went: read this first |
| Response header | `Content-Type: application/json` | what the body is |

| Method | Does | Status codes | Mean |
|---|---|---|---|
| GET | read | 2xx | it worked (200, 201) |
| POST | create | 4xx | the client asked wrongly (400, 404) |
| PUT / PATCH | replace / change part | 5xx | the server failed (500) |
| DELETE | remove | none | nothing listened: connection error |

- The frontend runs in the browser and can be read and skipped. The backend runs on the server and holds data, rules and secrets.

## Common mistakes
1. Reading a 404 as "the server is down".
2. Trusting checks that only exist in the page.
3. Putting a password in frontend code: every visitor downloads it.
4. Forgetting the port: `127.0.0.1` alone means port 80.

## 3 practice questions
1. In `http://127.0.0.1:8250/books?q=the`, name the host, port, path and query string.
2. `curl` prints nothing and exits with code 7. What happened?
3. Which status class (2xx, 4xx, 5xx) do you get when the database behind an API is down?

<details><summary>Answers</summary>

1. Host `127.0.0.1`, port `8250`, path `/books`, query string `q=the`.
2. It could not connect: nothing listens on that port, so there is no status code.
3. 5xx: the request was fine, the server could not do its job (the lab answers 500 in Week 5).

</details>
