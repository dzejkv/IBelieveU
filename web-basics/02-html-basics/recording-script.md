# Recording script: HTML Basics

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/02-html-basics`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (70 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### HTML becomes a tree

1. This week, HTML: the language that says what each part of a page is.
2. The browser reads your HTML piece by piece and builds a tree of elements, called the DOM. Watch it build one.
3. Start tag <h1>: a new element, now open.
4. Text "Crumb" goes into the open element.
5. End tag </h1> closes its element.
6. Start tag <p>: a new element, now open.
7. Text "Fresh " goes into the open element.
8. Start tag <strong>: a new element, now open.
9. Text "bread" goes into the open element.
10. End tag </strong> closes its element.
11. Text " daily." goes into the open element.
12. End tag </p> closes its element.
13. End of input. This is the HTML the browser keeps.
14. Every start tag opened an element, every end tag closed one, and the text went into whatever was open.

### Elements with no end tag

15. Some elements can never hold anything, like an image. They have no end tag at all.
16. An attribute is extra information in the start tag, written as a name, an equals sign and a value in quotes.
17. Start tag <ul>: a new element, now open.
18. Start tag <li>: a new element, now open.
19. Text "Rye" goes into the open element.
20. End tag </li> closes its element.
21. Start tag <li>: a new element, now open.
22. Text "Spelt" goes into the open element.
23. End tag </li> closes its element.
24. End tag </ul> closes its element.
25. <img> is a void element: it is added, and nothing goes inside it.
26. End of input. This is the HTML the browser keeps.
27. img, br, hr, input, meta and link are void elements. Their information lives in attributes, like src and alt.

### The browser repairs wrong nesting

28. Now a classic mistake: the end tags are in the wrong order.
29. Start tag <p>: a new element, now open.
30. Text "Fresh " goes into the open element.
31. Start tag <strong>: a new element, now open.
32. Text "bread" goes into the open element.
33. </p> closes its element, and closes <strong> early on the way.
34. End tag </strong>, but no <strong> is open. The browser ignores it.
35. End of input. This is the HTML the browser keeps.
36. No error, no warning. The browser decided for you.
37. Close elements in the reverse order you opened them, and there is nothing to repair.

### A paragraph can't hold a paragraph

38. What happens if you forget to close a paragraph before starting the next one?
39. Inline content means things inside a line of text, like strong, em, a link or an image.
40. Start tag <p>: a new element, now open.
41. Text "Rye" goes into the open element.
42. A <p> can't sit inside a paragraph, so the open <p> closes first.
43. Start tag <p>: a new element, now open.
44. Text "Spelt" goes into the open element.
45. End of input. This is the HTML the browser keeps.
46. You get two paragraphs side by side. The same happens before a list, a heading or a div: a paragraph can only hold inline content.

### A relative path

47. Links and images point at files with paths. Here is the Crumb site, and we are on the page pages/visit.html.
48. A relative path starts in the folder of the page that contains it. Watch ../menu.html.
49. It is relative, so it starts where the page lives: the folder pages/.
50. .. climbs one folder up, to crumb/.
51. Into menu.html.
52. The browser asks for /menu.html. It exists: 200 OK.
53. Two dots mean one folder up. That is how a page in a subfolder reaches files above it.

### The same link without ../

54. Now the mistake almost everyone makes once: the same image, written as if the page were in the root.
55. It is relative, so it starts where the page lives: the folder pages/.
56. Then images. The browser just adds it to the address: /pages/images
57. Then loaf.svg. The browser just adds it to the address: /pages/images/loaf.svg
58. The browser asks for /pages/images/loaf.svg. There is no such file on the server: 404.
59. The browser does not search for the file. It builds the address from the page's folder, and the server answers 404.

### A path from the root

60. A path that starts with a slash ignores the page's folder.
61. It starts with a slash, so it starts at the site root, not at the page's folder.
62. Into images/.
63. Into loaf.svg.
64. The browser asks for /images/loaf.svg. It exists: 200 OK.
65. That works on this server. But under XAMPP your project sits inside htdocs, so the root is htdocs itself, and the same link breaks.
66. Until you publish a real site, prefer relative paths.

### Summary

67. Let's sum up.
68. HTML marks up content with elements. The browser turns them into a tree, and repairs mistakes without telling you.
69. Void elements like img have no end tag, and a new block closes an open paragraph.
70. A relative path starts in the page's own folder, and two dots climb one folder. Well done.
