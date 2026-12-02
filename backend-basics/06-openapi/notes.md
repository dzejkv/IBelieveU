# OpenAPI and External APIs: one-page cheat sheet

## Definitions
- **OpenAPI** the standard document that describes an HTTP API (JSON or YAML). **Swagger** the tools: Swagger UI, Swagger Editor, codegen.
- **Contract** every endpoint, its input and every answer. Clients build against it without reading the backend.
- **Code first** attributes next to existing routes generate the document (swagger-php). **Design first** the document comes before the code.
- **Schema** the shape of a JSON object in `components/schemas`, reused with `ref`.
- **External API** another organisation's server. Our backend is its client; the browser never calls it.

## Key rules
| Part of the document | Holds |
|---|---|
| `info` | title, version |
| `servers` | base URL that *Try it out* calls (`/` in the lab) |
| `paths` | one URL each, one operation per method: parameters, requestBody, responses |
| `components` | schemas (Book, Member, Error…), later security schemes |

- OpenAPI writes `{id}`; Flight writes `@id:[0-9]+`. Same URL.
- Document **every** response the route can give (400, 404, 409, 503), with the `Error` schema.
- Input schema ≠ output schema: the client never sends `id` or `joined_on`.
- Docs and route change in the **same commit**; `check-docs.php` compares the lists.
- External call: timeout (connect 2 s, total 3 s) → status 200? → JSON? → keep only needed fields → else **503** + log the reason.

## Common mistakes
1. `path: '/books/@id'` (needs `{id}` and an `OA\Parameter`).
2. Documenting only the happy path.
3. Docs say 200, the route sends 201.
4. *Try it out* on DELETE with a row you need: it is a real request.
5. Calling an API with no timeout, or trusting a 200 without checking the body.

## 3 practice questions
1. Which four main parts does an OpenAPI document have?
2. The catalogue answers `200` with an HTML maintenance page. What does Shelfie answer, and why?
3. Why does `GET /books` still work while the catalogue is down?

<details><summary>Answers</summary>

1. `info`, `servers`, `paths`, `components`.
2. 503 "The catalogue is not available right now…": the body is not JSON, so it is treated as a failure (log: `the answer is not JSON`).
3. Only `/books/{id}/catalogue` calls the catalogue; every other route reads our own database.

</details>
