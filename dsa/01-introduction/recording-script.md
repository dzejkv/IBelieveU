# Recording script: Introduction

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/01-introduction`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (54 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Welcome

1. Hi, I'm Jenny. Welcome to Data Structures and Algorithms.
2. A data structure is a way of arranging data so we can find it and change it efficiently.
3. An algorithm is the method that works on that data. Put the two together, and you have a program.

### Data type, ADT, data structure

4. Three words sound alike, but they are not the same thing.
5. A data type, like int or double, tells the computer how to read the bits and how much memory they need.
6. An abstract data type says what you may do: for a list, add an element, remove one, read position i. It does not say how.
7. A data structure is the how: a real implementation of that ADT, like an array or a chain of nodes.
8. Keeping them apart lets you swap the how without breaking the code that only uses the what.
9. Think of an ADT as a menu, and the data structure as the kitchen that cooks it.

### Kinds of data structures

10. Data structures come in pairs of opposites.
11. Linear ones keep elements in a line, like arrays, lists, stacks and queues. Nonlinear ones branch, like trees and graphs.
12. Homogeneous ones hold one type only. C++ likes those: equal-sized slots let it find slot i with one multiplication.
13. Static ones have a fixed size. Dynamic ones grow and shrink while the program runs, like a linked list or a vector.

### What counts as an algorithm

14. An algorithm is a finite set of clear instructions that solves a problem.
15. It takes zero or more inputs, gives at least one output, every step is unambiguous and simple, and it always ends.
16. "Make dinner" is not an algorithm. It is a goal. Two people would do completely different things.
17. A recipe is an algorithm: exact ingredients, exact steps, and it finishes with a meal.
18. The word comes from al-Khwarizmi, a ninth century mathematician from Baghdad.

### A first real algorithm

19. Here is a real one. To sort this array, find the smallest element and swap it to the front. Then repeat on the rest.
20. Watch the comparisons. Every step is a compare or a swap, so a computer can do it.
21. Find the smallest of a[0..4]. Start with min = 0 (14).
22. a[1] = 6 is smaller. min = 1.
23. Scanned to the end. Swap the minimum 6 into index 0 (14 goes to index 1).
24. Find the smallest of a[1..4]. Start with min = 1 (14).
25. a[4] = 9 is smaller. min = 4.
26. Scanned to the end. Swap the minimum 9 into index 1 (14 goes to index 4).
27. Find the smallest of a[2..4]. Start with min = 2 (41).
28. a[3] = 27 is smaller. min = 3.
29. a[4] = 14 is smaller. min = 4.
30. Scanned to the end. Swap the minimum 14 into index 2 (41 goes to index 4).
31. Find the smallest of a[3..4]. Start with min = 3 (27).
32. 27 was already the smallest. It stays at index 3 and is final.
33. Only one element is left, so it must be the largest. Sorted.
34. Clear input, clear output, simple steps, and it ends after one pass per element. That is selection sort.
35. You will study it properly in week 5.

### What makes an algorithm good

36. Being an algorithm is not enough. A good one is clear, precise, deterministic and correct for every valid input.
37. Passing one test only proves it works for that one input.
38. So always test the edges: an empty array, one element, an array that is already sorted, and all elements equal.

### Time and space complexity

39. How do we compare two correct algorithms? Not in seconds, because seconds depend on the computer.
40. Time complexity says how the running time grows as the input size N grows. Space complexity does the same for memory.
41. These bars show common growth rates for N equal to 16. The difference gets huge quickly.
42. Big O is an upper bound, Big Omega a lower bound, and Big Theta both at once. Week 4 covers them in full.

### Why the choice matters

43. Fibonacci numbers start 0, 1, and each next one is the sum of the two before it.
44. The recursive version follows that definition directly. Each bar here is n, and its height is how many calls it makes.
45. Each step up multiplies the work by about 1.6, because it computes the same values again and again.
46. The iterative version walks the sequence once and keeps only the last two numbers. That is O of N.
47. On my laptop, for n equal to 40, the recursive one took about 650 milliseconds. The iterative one took under a microsecond.

### The fast version

48. Here is the fast version. One loop, two variables, nothing computed twice.
49. Run the demo to measure both on your own computer. Your times will differ, but the shape will not.

### Summary and what comes next

50. Let us sum up.
51. A data type reads bits, an ADT lists operations, and a data structure implements them.
52. An algorithm has inputs, an output, clear simple steps, and an end.
53. And the choice of structure and algorithm can matter more than the computer itself.
54. This semester: lists, stacks and queues, then searching and sorting, then trees and graphs. Next week, linked lists. See you there.
