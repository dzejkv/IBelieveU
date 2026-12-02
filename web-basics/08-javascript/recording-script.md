# Recording script: JavaScript Fundamentals

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs web-basics/08-javascript`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (49 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### JavaScript is the behaviour

1. HTML is the content, CSS is the look, and JavaScript is the behaviour. It runs in the browser and can change the page while you use it.
2. Crumb's basket page loads one script at the end of the body. First, let's try some expressions in the Console.
3. An expression is any piece of code that gives a value, like 2 plus 3.

### Strings and numbers

4. What is the string 2, plus the number 1?
5. JavaScript reads: '2' + 1
6. With + and a string on either side, JavaScript joins text: the 1 becomes "1".
7. The result is '21', of type string.
8. Times, minus and divide only work on numbers, so the string 2 times 3 is 6. Only plus joins text.

### Two kinds of equals

9. Double equals said true. Now triple equals.
10. JavaScript reads: 2 === '2'
11. === compares type and value without converting anything, and a number is not a string.
12. The result is false, of type boolean.
13. Double equals converts first, triple equals never does. Always use triple equals.

### A default value

14. Or gave 5, because 0 counts as false. What does the double question mark give?
15. Falsy values are 0, an empty string, null, undefined, NaN and false. Everything else is truthy.
16. JavaScript reads: 0 ?? 5
17. ?? only skips null and undefined. 0 is a real value, so it stays.
18. The result is 0, of type number.
19. Use the double question mark for defaults when 0 or an empty string are real answers, like a quantity of 0.

### const, and an error

20. const promises the name never points at a new value. What if we try anyway?
21. JavaScript reads: const price = 2.5; price = 3
22. const means the name can never be pointed at a new value.
23. It stops with a TypeError: Assignment to constant variable.
24. The error's name tells you the kind of problem. A TypeError is the wrong kind of action, a ReferenceError is a name that does not exist.

### A loop adds up the basket

25. Now real code from the page. basketTotal walks through the basket with a for loop.
26. total starts at 0.
27. i is 0. 0 < 3, so the loop body runs for Rye.
28. total = 0 + 3.5 × 2 = 7.
29. i is 1. 1 < 3, so the loop body runs for Spelt.
30. Spelt has qty 0, so continue jumps straight to the next i.
31. i is 2. 2 < 3, so the loop body runs for Croissant.
32. total = 7 + 1.5 × 3 = 11.5.
33. i is 3. 3 < 3 is false, so the loop ends.
34. The function returns 11.5.
35. The loop runs while i is less than the length. continue skipped Spelt; break would have stopped the loop completely.

### if, else if, else

36. Delivery costs 4 euros, 2 from 10 euros, and nothing from 20. deliveryFee is an arrow function. Let's call it with 11.5.
37. deliveryFee is called with total = 11.5.
38. Is 11.5 >= 20? No.
39. Is 11.5 >= 10? Yes.
40. So it returns 2, and the remaining checks never run.
41. Only the first true branch runs, and return leaves the function at once. So the order of the checks matters.

### Events

42. Code that runs once is not enough. addEventListener tells the browser: when this button is clicked, run this function.
43. The rye button adds one loaf and writes the total again. After one click the page says 15 euros.

### Throwing and catching

44. checkQty throws a RangeError when a quantity makes no sense. An error that nobody catches stops the script.
45. The Check button calls it inside try. The catch part receives the error and shows its name and message, and the page keeps working.

### Summary

46. Let's sum up.
47. Use const, or let when the value changes. Know your types: plus joins strings, and triple equals never converts.
48. A for loop repeats while its condition is true, and if, else if, else runs only the first true branch.
49. Events connect your code to clicks, and try and catch keep an error from stopping the page. Well done.
