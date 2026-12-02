# Recording script: Asynchronous JavaScript

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/10-async`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (75 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Why asynchronous?

1. JavaScript in a page has one thread. While your code runs, the page cannot scroll, click or paint.
2. So the browser never waits for slow things like timers or servers. It takes the job, and your code carries on with the next line.
3. It is like ordering at a bakery counter. You get a number, step aside, and the next customer is served while your bread is wrapped.

### A timer of 0 ms

4. First, a timer with no delay at all.
5. A timer of 0 ms. The script starts running from the top.
6. console.log prints "Order placed" right away.
7. setTimeout gives the callback to the browser. Even with 0 ms it has to wait in the task queue.
8. console.log prints "Next customer" right away.
9. The script has finished, so nothing is running. Now the event loop looks at the queues.
10. No microtasks are left, so the next timer runs: timer → 'Bread ready'.
11. console.log prints "Bread ready" right away.
12. Both queues are empty. Printed order: Order placed, Next customer, Bread ready.
13. Even 0 milliseconds means: later, after the script. A timer can never interrupt code that is running.

### Promises go first

14. Now a timer and a promise in the same script.
15. A promise and a timer. The script starts running from the top.
16. console.log prints "Shop open" right away.
17. setTimeout gives the callback to the browser. Even with 0 ms it has to wait in the task queue.
18. The promise is already resolved, but .then still waits: its callback joins the microtask queue.
19. console.log prints "Next customer" right away.
20. The script has finished, so nothing is running. Now the event loop looks at the queues.
21. Microtasks come first: then → 'Promise: card paid'.
22. console.log prints "Promise: card paid" right away.
23. No microtasks are left, so the next timer runs: timer → 'Timer: rye'.
24. console.log prints "Timer: rye" right away.
25. Both queues are empty. Printed order: Shop open, Next customer, Promise: card paid, Timer: rye.
26. Promise callbacks are microtasks, and the event loop empties that queue before it takes the next timer.

### await pauses one function

27. What does await really pause?
28. await pauses only its own function. The script starts running from the top.
29. bake() is called. An async function runs normally until its first await.
30. console.log prints "Oven on" right away.
31. await pauses bake() here. The rest of it waits as a microtask, and the code after the call carries on.
32. console.log prints "Serving" right away.
33. The script has finished, so nothing is running. Now the event loop looks at the queues.
34. Microtasks come first: the rest of bake().
35. console.log prints "Loaf out" right away.
36. Both queues are empty. Printed order: Oven on, Serving, Loaf out.
37. Only bake waited. The line after the call ran straight away. Code that needs the result belongs after the await, inside the async function.

### fetch and two awaits

38. Crumb's menu page loads its loaves from a JSON file on the server with fetch.
39. fetch sends the request for data/menu.json and gives back a promise. While it is pending, the page keeps working.
40. The server answers 200 OK, so the promise is fulfilled with a Response.
41. response.ok is true for any status from 200 to 299.
42. The body arrives separately, so reading it as JSON is a second await.
43. filter keeps the available loaves and map takes their names: Rye, Sourdough, Croissant.
44. Two awaits: one for the response, one for the body.

### A 404 is still an answer

45. Now a file that does not exist.
46. A status code is the server's short answer. 200 means here you are, 404 means I have nothing at that address.
47. fetch sends the request for data/cakes.json and gives back a promise. While it is pending, the page keeps working.
48. The server answers 404 Not Found. The promise is still fulfilled: an HTTP error is an answer, not a failure.
49. response.ok is false for status 404, so the code throws an error itself.
50. catch receives the error, and loadMenu returns: Menu unavailable (HTTP 404).
51. If the code forgot to check response.ok, it would try to read the 404 page as a menu.

### Nobody answers

52. And an address where no server is listening.
53. fetch sends the request for http://127.0.0.1:9/menu.json and gives back a promise. While it is pending, the page keeps working.
54. Nobody answers at that address, so the promise is rejected. await turns that into a thrown error.
55. catch receives the error, and loadMenu returns: Menu unavailable (Failed to fetch).
56. Only now was the fetch promise itself rejected. try and catch handle both kinds of failure in one place.

### Waiting for every oven

57. Crumb starts three ovens at once. Rye takes 300 milliseconds, croissant 200, and the spelt oven fails at 100. Promise dot all first.
58. Promise.all starts all three ovens at the same time.
59. At 100 ms, spelt fails: the oven is too cold.
60. So Promise.all settles at 100 ms, rejected with "spelt: oven too cold".
61. croissant finishes at 200 ms, but Promise.all has already settled.
62. rye finishes at 300 ms, but Promise.all has already settled.
63. all needs every result, so one failure is enough to reject it.

### The first success

64. And Promise dot any.
65. Promise.any starts all three ovens at the same time.
66. At 100 ms, spelt fails: the oven is too cold.
67. any ignores failures and waits for the first success.
68. At 200 ms, croissant is ready.
69. So Promise.any settles at 200 ms, fulfilled.
70. rye finishes at 300 ms, but Promise.any has already settled.
71. allSettled would wait for all three and report each outcome. race takes whatever settles first, success or failure.

### Summary

72. Let's sum up.
73. Slow work is asynchronous. The script runs to the end, then microtasks like promises, then timers.
74. await pauses only its own async function, and try and catch handle the errors.
75. fetch fails only when nobody answers, so check response.ok, and read the body with a second await. Well done.
