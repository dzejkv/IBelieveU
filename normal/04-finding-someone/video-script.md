# Video 04 · How do you find someone to pay?

**Length:** about 5 min · **Lesson page:** [index.html](index.html) · **Before recording:** [recording checklist](../recording-checklist.md).

## Starting state
- `./normal/lab/lab.sh reset`.
- Lejla registered (`lejla@normal.test`, `Lab123!`) in a private window, as in video 02.

## Browser setup
- Window A: `http://localhost:8190`, Amina. Window B: `http://127.0.0.1:8190`, Tarik. Private window C: `http://localhost:8190`, Lejla.
- Swagger tab with Amina’s token (blurred).
- Editor: `ContactService.php` (`create`), `transactions.js` (`openNew`), `TransactionService.php` (`validateNew`).

## Show on screen
- `POST /api/contacts` payload `{"email":"tarik@nummo.com"}` and the 201 response.
- The `contacts.filter(c => c.status === 'accepted')` line.
- `./normal/lab/lab.sh sql "SELECT * FROM contacts"`.

## Script
| Time | Narration | On screen | Viewers see |
|---|---|---|---|
| 0:00 | “Before you can pay someone in Normal, they have to be in your contacts. Or do they? Let’s find out what a contact really is.” | Lejla’s empty Contacts page. | “No contacts yet — add someone by their email”. |
| 0:20 | “Lejla adds Tarik by his email address.” | **Add contact** → `tarik@nummo.com` → **Add**. | “Contact added”; Tarik Begic, accepted. |
| 0:40 | “Behind it: one POST with the email. The server looks the email up, checks it isn’t Lejla herself and isn’t a duplicate, and inserts one row: Lejla, Tarik, accepted.” | Network payload/response; `ContactService::create()`. | `201` and the row. |
| 1:10 | “Twice? Four-oh-nine, this contact already exists. A stranger’s email? Four-oh-four, no Nummo user has this email.” | Add Tarik again, then `ghost@normal.test`. | The two messages. |
| 1:30 | “Now look at Tarik’s side.” | Window B: Tarik’s Contacts. | Only Amina Hodzic. |
| 1:45 | “Nothing. A contact is one-directional: a row in Lejla’s address book. Tarik isn’t asked and isn’t told.” | `SELECT * FROM contacts`. | Three rows, the new one with `user_id 4`. |
| 2:10 | “The table allows three states: pending, accepted and blocked. But new contacts are created as accepted, and the screen only switches between Block and Unblock. No screen ever creates pending.” | Contacts page buttons. | Block / remove. |
| 2:35 | “So what does blocked do? Amina blocks Tarik and opens New payment.” | Window A: **Block** → Transactions → **New payment**. | Badge blocked; Contact list: “Add a contact first”. |
| 3:00 | “He’s gone from the list. That’s this line: the payment form keeps only accepted contacts.” | `openNew()` filter line. | The filter. |
| 3:20 | “But is that a rule on the server? Let’s ask the API directly, as Amina, to pay the blocked Tarik one euro.” | Swagger `POST /api/transactions {"receiver_id":3,"amount":1}`. | `201`, completed. |
| 3:45 | “It goes through. validateNew checks that the receiver exists and isn’t you, and that’s all. The payment code never reads the contacts table.” | `validateNew()`. | No mention of contacts. |
| 4:10 | “And Tarik could still pay Amina from his own form, because in his row she’s still accepted. Contacts are an address book for the screen, not a permission on the server. Reset the lab, then try it yourself.” | Lesson page, Lab; run `./normal/lab/lab.sh reset`. | The lab steps. |

## Answer key
| Check | Expected |
|---|---|
| Lejla’s Contacts | Tarik Begic, accepted |
| Tarik’s Contacts | only Amina Hodzic |
| `contacts` table | (2→3 blocked), (3→2 accepted), (4→3 accepted) |
| €1 to blocked Tarik via the API | `201` completed; Amina €249.00, Tarik €121.00 |

Knowledge checks: 1 → **nothing new for Tarik** · 2 → **it works** · 3 → **accepted and blocked**.

## Instructor notes
- Schema default is `pending`, service default is `accepted`: a documented state that the UI never produces.
- Reset after the API payment so the €1 does not carry into video 05.
