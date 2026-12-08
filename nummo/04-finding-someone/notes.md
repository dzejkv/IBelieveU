# How do you find someone to pay? (one-page cheat sheet)

## Definitions

## Key rules
- **Where contact status is used:** Contacts page (add by email · Block · Unblock · remove) → New payment / Request money (lists `accepted` contacts only) → `POST /api/transactions` (does **not** read `contacts`)

| Check | Expected |
|---|---|
| Lejla’s list | Tarik Begic, accepted |
| Tarik’s list | only Amina Hodzic |
| Payment to blocked Tarik via API | `201`, completed. Amina €249.00, Tarik €121.00 |
| New payment form after blocking | Tarik no longer offered |

## Common mistakes
1. “If someone is blocked in my contacts, they cannot send me money (and I cannot pay them).” Blocking only hides that person from **your** payment and request forms. The API does not read `contacts` at all, as the €1 payment to a blocked Tarik in Swagger shows.
2. Trusting the README over the code: The schema default for `contacts.status` is `pending`, but `ContactService::create()` uses `accepted` unless a status is sent, so in practice new contacts are accepted. The README lists the three states; only two are reachable from the UI.

## 3 practice questions
1. Lejla adds Tarik by email. What does Tarik’s **Contacts** page show afterwards?
2. Amina blocks Tarik. Tarik then pays Amina €1 from his own **New payment** form. What happens?
3. Which contact status can a user create from the screens?

<details><summary>Answers</summary>

1. **Nothing new: the row belongs to Lejla only** One row with `user_id = 4` is created. `GET /api/contacts` only returns rows where `user_id` is the caller, so Tarik sees no change.
2. **It works: blocking only changes Amina’s own list** Tarik’s own list still has Amina as accepted, and the server does not check contacts. The block is only in Amina’s row.
3. **accepted (new contacts) and blocked (via Block)** Adding creates `accepted`; Block/Unblock switch between `blocked` and `accepted`. `pending` exists in the schema but no screen produces it.

</details>
