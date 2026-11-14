# Recording script: HTML5 Advanced Features

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/04-html5`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (29 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### What HTML5 added

1. This week, HTML5: new elements, and tools the browser gives to JavaScript, called APIs.
2. Semantic elements like header, nav, main, article and footer say what a part of the page is. They help screen readers and search engines.
3. Today we animate two APIs. First, drag and drop. Here is Crumb's tray page as a tree: a shelf with two loaves, and an empty tray.
4. A tree is how the browser keeps the page: each element inside its parent, like folders inside folders.

### Drag and drop, three events

5. Let's drag Rye onto the tray.
6. dragstart: the browser stores the loaf's id, "rye", in dataTransfer.
7. dragover: the handler calls preventDefault, which allows a drop here.
8. drop: read "rye" back from dataTransfer and find that element.
9. appendChild puts it in the tray, and it left the shelf: it moves an element, it doesn't copy it.
10. dragstart remembered what, dragover allowed the drop, and drop moved the element.

### Forgetting preventDefault

11. Now the same drag, but the dragover handler forgot to call preventDefault.
12. dragstart: the browser stores the loaf's id, "rye", in dataTransfer.
13. dragover: nobody called preventDefault, so the tray refuses the drop. Nothing moves.
14. By default, elements refuse drops. Calling preventDefault in dragover cancels that refusal.
15. If your drop handler never runs, check this line first.

### Web Storage keeps text

16. The second API: Web Storage. Each site gets a small store in the browser, for pairs of keys and values.
17. localStorage keeps them until they are deleted. sessionStorage keeps them until the tab closes.
18. Watch what happens to a number.
19. Save the number 1 under the key visits.
20. Read it back: you get the text "1", not the number 1.
21. Add 1, and JavaScript glues text together: "1" + 1 is "11".
22. Convert it first with Number, and you get 2.
23. A key that was never saved gives null.
24. Storage turns everything into text. So convert with Number before you calculate.
25. And never store passwords there: any script on the page can read it.

### Summary

26. Let's sum up.
27. Drag and drop needs three events, and dragover must call preventDefault, or the drop is refused.
28. appendChild moves an element. It does not copy it.
29. Web Storage keeps only text, per site and per device, so convert numbers with Number. Well done.
