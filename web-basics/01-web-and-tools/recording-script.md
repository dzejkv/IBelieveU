# Recording script: The Web and Your Tools

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/01-web-and-tools`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (50 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### A page is a conversation

1. Hi, I'm Jenny. This course is about how web pages work, and it starts with how a page reaches you at all.
2. Your browser is the client. It sends a request, and a web server sends back a response.
3. Here is the server of Crumb, a small bakery website we will build on all course. Everything in htdocs can be requested.
4. 127.0.0.1 is your own computer. So the browser and the server can sit on the same laptop, which is how you develop.

### A request that works

5. Let's ask for the menu page.
6. The browser asks the server for /menu.html.
7. The server looks for it inside its document root, htdocs.
8. Found menu.html.
9. It exists, so the reply is 200 OK, with the file.
10. 200 means OK. The browser now reads the file and draws the page.

### Asking for a folder

11. What if the address names no file at all, just the site?
12. The browser asks the server for /.
13. The server looks for it inside its document root, htdocs.
14. That is a folder, so the server sends its index.html.
15. It exists, so the reply is 200 OK, with the file.
16. That is why the home page of almost every site is called index.html.

### One capital letter

17. Now the same page, with a capital M.
18. 404 is the most common error on the web. It just means: no file with exactly that name.
19. The browser asks the server for /Menu.html.
20. The server looks for it inside its document root, htdocs.
21. No "Menu.html" here. There is "menu.html", but the server reads letters exactly.
22. So the reply is 404 Not Found.
23. On your laptop this often works, because Mac and Windows ignore upper and lower case. A Linux server does not.
24. So use lowercase file names, and type links exactly like the file is named.

### Where your work lives

25. Next, the tool that remembers every change: git.
26. A change can live in up to four places: your working folder, the staging area, your own repository, and GitHub.
27. Here index.html is everywhere already. about.html is new: only the working folder has it. git status marks it with two question marks.
28. Untracked means git can see the file, but it is not recording it yet.

### git add

29. git add collects changes for the next snapshot.
30. git add . copies about.html into the staging area.
31. Now git status says: A  about.html.
32. The A in the first column means: added to the staging area.

### git commit

33. Now we take the snapshot.
34. The staged files become a new snapshot, saved on your computer.
35. GitHub doesn't have it yet: your branch is 1 commit ahead.
36. git status: ## main...origin/main [ahead 1].
37. Ahead 1 means you have one commit that GitHub has not seen yet. A commit is saved on your computer only.

### git push

38. Last step: upload it.
39. git push uploads the new commit. GitHub now has the same snapshot.
40. git status: ## main...origin/main, nothing ahead.
41. Now GitHub has the same snapshot as your computer. The everyday loop is: edit, add, commit, push.

### Reading the two columns

42. One more detail of git status. Watch where the M lands when we edit index.html.
43. You change index.html. Only the working folder has the new version, v2.
44. git status shows it:  M index.html.
45. M in the second column: changed in the working folder, not staged.
46. After git add, the M moves to the first column: staged, ready to commit.

### Summary

47. Let's sum up.
48. The browser asks with a request, and the server answers with a status code and the file.
49. The server only looks in its document root, and it reads names exactly.
50. git add stages, git commit saves a snapshot on your computer, and git push uploads it to GitHub. Well done.
