# Recording script: HTML Forms

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/03-forms`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (59 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### A form is a list of controls

1. This week, forms: how a page sends data back.
2. Here is Crumb's pre-order form. Nine controls, each with a name and a value.
3. When you press the button, the browser turns them into name equals value pairs. But not all of them.

### Submitting with GET

4. Watch the browser walk the controls.
5. The part after the question mark in an address is called the query string.
6. The browser walks the form's controls in order.
7. customer=Lejla is added.
8. phone=061 222 333 is added.
9. size=medium is added.
10. extras=seeds is added.
11. "sliced": it is not checked, so it is skipped.
12. pickup=shop is added.
13. "door": it is not checked, so it is skipped.
14. "Ring twice": it has no name, so it is skipped.
15. "BAKER": it is disabled, so it is skipped.
16. Encoded: spaces become +, and the pairs are joined with &.
17. With GET the pairs go into the address, where anyone can see them.
18. Five pairs, not nine. No name, disabled, or not checked: those controls are skipped.
19. And with GET they are right there in the address, for anyone looking at the screen.

### The same form with POST

20. Same form, method post.
21. The browser walks the form's controls in order.
22. customer=Lejla is added.
23. phone=061 222 333 is added.
24. size=medium is added.
25. extras=seeds is added.
26. "sliced": it is not checked, so it is skipped.
27. pickup=shop is added.
28. "door": it is not checked, so it is skipped.
29. "Ring twice": it has no name, so it is skipped.
30. "BAKER": it is disabled, so it is skipped.
31. Encoded: spaces become +, and the pairs are joined with &.
32. With POST the address stays clean, and the pairs travel in the request body.
33. Exactly the same pairs. Only the place changed: the request body instead of the address.
34. POST is for anything that changes data, and for passwords. But POST alone is not encryption. That is what HTTPS is for.

### Radio buttons share one name

35. Look at the two radio buttons: both are called pickup.
36. Sharing a name is what makes them one group, so choosing one clears the other. Only the checked one is sent: pickup equals shop.
37. Give them different names and the visitor could select both.

### The browser checks first

38. Now the birthday cake form. Three of its starting values break a rule.
39. Before anything is sent, the browser checks every control.
40. You press the button. Before anything is sent, the browser checks every control.
41. cake_name: every rule passes.
42. email: typeMismatch.
43. candles: rangeOverflow.
44. date: valueMissing.
45. Nothing is sent. The browser jumps to the first problem, email, and shows its message.
46. Three problems, but the browser only shows the first one, in page order. Fix it, submit again, and it moves to the next.
47. This helps the visitor. It is not security: the server must check everything again.

### All fixed

48. Here the e-mail, the candles and the date are fixed. Submit again.
49. You press the button. Before anything is sent, the browser checks every control.
50. cake_name: every rule passes.
51. email: every rule passes.
52. candles: every rule passes.
53. date: every rule passes.
54. Every rule passes, so the form is sent.
55. Every rule passes, so the form is sent, with method post.

### Summary

56. Let's sum up.
57. A control is sent only if it has a name, is enabled, and, for checkboxes and radio buttons, is checked.
58. GET puts the pairs in the address; POST puts them in the body.
59. The browser validates before sending, and the server checks again. Well done.
