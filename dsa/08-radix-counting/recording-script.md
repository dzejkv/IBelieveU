# Recording script: Radix & Counting Sort

One recording, read in your own calm voice. The text below is generated from `lesson.js`
(`node dsa/make-recording-script.mjs dsa/08-radix-counting`). If the lesson changes,
run it again; the changed lines need recording again. The video voiceover comes later, with the video script.

**How to record (Voice Memos on iPhone or Mac)**
- A quiet room with soft things around you (a bedroom is better than a kitchen). Phone about 20 cm from your mouth, slightly to the side.
- Read slowly, like you're explaining it to a friend. No rush, smile a little.
- **Leave about 2 seconds of silence after every line.** That's how I cut it into clips.
- Don't read the numbers or headings out loud.
- Fluffed a line? Pause, say it again, keep going. Then tell me the line number.
- Reading the symbols: "a[3]" = "a of three", "≤" = "is at most", "==" = "equals", "N²" = "N squared", "log₂" = "log base two", "-1" = "minus one", "O of N" as written.

---

## Jenny lesson narration (56 lines)
Each line becomes one clip that plays in sync with the animation. Beginner-mode lines are included.

### Sorting without comparing

1. Hi, I'm Jenny. Two weeks ago we proved that a sort that compares keys needs about N log N compares.
2. Today we cheat. If the keys are small whole numbers, we never compare them. We use them as array indexes instead.
3. These keys are 0 to 3, like grades. The letters only show the order the values arrived in.
4. The N log N limit is only for sorts that learn about the keys by comparing them. These sorts learn more from each key.

### Counting sort

5. Counting sort has four steps. First, count how many times each key appears.
6. Second, add the counts up from the left. Then count of k says where the block of key k ends.
7. Third, walk the array from the right, and drop each value at the end of its block. Fourth, copy back.
8. Watch the count row: each placement takes one off its key, so the next equal key goes one slot earlier.
9. Count each key. R = 4 possible keys (0 to 3): 2 × 0, 2 × 1, 2 × 2, 1 × 3.
10. Add them up from the left. Now count[k] says how many keys are ≤ k, so key k ends just before index count[k].
11. a[6] = 1b has key 1. count[1] goes down to 3, so 1b goes to aux[3].
12. a[5] = 0b has key 0. count[0] goes down to 1, so 0b goes to aux[1].
13. a[4] = 2b has key 2. count[2] goes down to 5, so 2b goes to aux[5].
14. a[3] = 1a has key 1. count[1] goes down to 2, so 1a goes to aux[2].
15. a[2] = 3a has key 3. count[3] goes down to 6, so 3a goes to aux[6].
16. a[1] = 0a has key 0. count[0] goes down to 0, so 0a goes to aux[0].
17. a[0] = 2a has key 2. count[2] goes down to 4, so 2a goes to aux[4].
18. Copy aux back into a. Sorted without a single compare, and equal keys kept their order.
19. Zero compares. Two passes over the N values, and one over the R possible keys. So counting sort is O of N plus R.
20. And look: 0 a is still before 0 b, and 2 a before 2 b. Counting sort is stable.

### Why place from the right?

21. Why walk from the right? After adding up, count of k points just past the end of the block for key k.
22. The last value with that key should take the last slot of the block. Walking from the right, it is the first one we meet.
23. So equal keys fill their block back to front, in their original order. That is what makes counting sort stable.

### When counting sort is a bad idea

24. The catch is R, the number of possible keys. The count array has R slots.
25. Grades from 0 to 10: perfect. But to sort phone numbers directly, R would be ten billion. That is far too much memory.
26. Counting sort only pays off when R is not much bigger than N.

### LSD radix sort

27. Radix sort fixes that. Instead of sorting by the whole key at once, it sorts by one digit at a time. Each digit has only 10 possible values.
28. LSD means least significant digit first: we start with the last digit, the ones, then the tens, then the hundreds.
29. Each pass is a counting sort with R equal to 10.
30. The extra row shows the digit we are sorting by in this pass. The count row shows how many of each digit there are.
31. The largest key is 802, so 3 passes: one per digit, starting with the last digit.
32. Pass 1: look at the ones digit of each key. The count row shows how many of each digit.
33. Counting sort by the ones digit: 170, 90, 802, 2, 24, 45, 75, 66. Equal digits kept their order from the input.
34. Pass 2: look at the tens digit of each key. The count row shows how many of each digit.
35. Counting sort by the tens digit: 802, 2, 24, 45, 66, 170, 75, 90. Equal digits kept their order from the last pass.
36. Pass 3: look at the hundreds digit of each key. The count row shows how many of each digit.
37. Counting sort by the hundreds digit: 2, 24, 45, 66, 75, 90, 170, 802. Equal digits kept their order from the last pass.
38. Every digit has had its pass, so the keys are fully sorted.
39. Three passes for three digit keys, and not a single compare.
40. After the tens pass, look at 802 and 2. Both have tens digit 0, and they stayed in the order the ones pass left them.

### Why each pass must be stable

41. This is the key idea. When the hundreds pass sees two keys with the same hundreds digit, it must keep them as the earlier passes left them.
42. Those passes already sorted them by their tens and ones. A stable sort keeps that work. An unstable one would scramble it.
43. So LSD radix sort only works because counting sort is stable.

### How fast is radix sort?

44. Each pass costs N plus R, and there are d passes, one per digit. So radix sort is O of d times N plus R.
45. For keys with a fixed number of digits, d is a constant, so that is linear in N.
46. The same idea sorts fixed-length strings, like licence plates or dates, one character at a time.
47. For strings of different lengths there is MSD radix sort, which starts with the first character instead.

### Which sort should I use?

48. To finish weeks 4 to 8, here is how to choose.
49. Small or nearly sorted array: insertion sort. You need stability or a guaranteed N log N: merge sort.
50. General purpose, in place, fastest on average: quick sort, with a shuffle, and 3-way partitioning if there are many duplicates.
51. Small integer keys: counting sort. Fixed-width integer or string keys: radix sort.

### Summary

52. Let us sum up.
53. Counting sort uses keys as indexes: count, add up, place from the right. O of N plus R, stable, no compares.
54. LSD radix sort runs a stable counting sort once per digit, from the last digit to the first. O of d times N plus R.
55. Neither one compares keys, which is how they beat N log N.
56. Next week: trees and the binary heap. Good luck with the assignment, and well done.
