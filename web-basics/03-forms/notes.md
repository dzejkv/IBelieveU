# HTML Forms: one-page cheat sheet

## Definitions
- **Form:** `<form action="…" method="get|post">` with controls inside. `action` = where, `method` = how (default `get`).
- **Control:** `<input type="…">`, `<textarea>`, `<select>` + `<option>`, `<button>`.
- **name** = the key the server receives. **id** = identifies the element and links its `<label for>`. **value** = what is sent.
- **Query string:** the part of a URL after `?`: `customer=Lejla&phone=061+222+333`.
- **Validation:** the browser's checks before sending (`required`, `type`, `min`/`max`, `minlength`/`maxlength`, `pattern`).

## Key rules
- A control is sent only if it has a **name**, is **not disabled**, and (checkbox/radio) is **checked**.
- **GET:** pairs in the URL; visible, bookmarkable, short; for reading (search, filter). **POST:** pairs in the body; for creating/changing data and anything private.
- POST is not encryption; **HTTPS** is.
- Radio buttons with the **same name** = one group, one choice. Checkboxes: any number, unticked ones send nothing.
- `<select>`: the name goes on `<select>`, the chosen `<option>`'s value is sent, `selected` sets the default.
- File upload: `type="file"`, `method="post"`, `enctype="multipart/form-data"`; `accept=".png,.jpg"` only filters the picker.
- `<fieldset>` + `<legend>` group controls; `<button type="submit|reset|button">`; Enter in a text field submits.
- `disabled` = not sent; `readonly` = sent but not editable; `placeholder` is not a label.
- On submit, the browser stops at the **first invalid control** in page order. The server must validate again.

## Common mistakes
1. A control with no `name`.
2. Radio buttons with different names (all can be selected).
3. `label for` not equal to the control's `id`.
4. `<button type="button">` expected to submit.
5. Passwords sent with GET.

## 3 practice questions
1. Crumb's order form has 9 controls. Which four are not sent, and why?
2. cake.html has `email="lejla@"`, `candles=15` (max 12) and an empty required date. Which field does the browser point at?
3. Search a catalogue, change a password, upload a photo: GET or POST each?

<details><summary>Answers</summary>

1. The note (no name), the staff code (disabled), the "sliced" checkbox and the "door" radio (not checked).
2. `email`, the first invalid control in order.
3. GET, POST, POST (with `enctype="multipart/form-data"`).
</details>
