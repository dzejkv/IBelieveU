# Elementary Sorts: one-page cheat sheet

## Definitions
- **Elementary sort:** sorts using only compares (`<`) and swaps. Cost = compares + swaps.
- **Inversion:** a pair (i < j) with a[i] > a[j]. Sorted: 0. Reversed: N(N−1)/2.
- **Stable:** equal keys keep their input order (sort by name, then by city: names stay sorted within a city).
- **Adaptive:** faster on nearly sorted input. **In place:** O(1) extra memory.
- **h-sorted:** every a[i] ≤ a[i + h]. Shell sort h-sorts for shrinking h, ending at h = 1.

## Big-O
| Sort | Best | Average | Worst | Swaps | Stable | Adaptive |
|---|---|---|---|---|---|---|
| Selection | ~N²/2 | ~N²/2 | ~N²/2 | **≤ N − 1** | no | no |
| Insertion | **N − 1** | ~N²/4 | ~N²/2 | = inversions | **yes** | **yes** |
| Shell (3h+1) | ~N log N | ? | **O(N^1.5)** | fewer | no | yes |
| Bubble (Week 4) | N − 1 | ~N²/2 | ~N²/2 | = inversions | yes | yes |

## Key rules
- **Selection:** for each i, find `min` of `a[i..n-1]`, `swap(a[i], a[min])`. a[0..i] is **final**.
- **Insertion:** for each i, `j = i`; `while (j > 0 && a[j] < a[j-1])` swap and `j--`. a[0..i] is sorted **so far**, not final.
- **Shell:** `h = 1; while (h < n/3) h = 3h + 1;` then insertion sort with gap h (`j >= h`, `a[j] < a[j-h]`), `h /= 3`, until h = 0.
- Gaps 3h + 1: 1, 4, 13, 40, 121, 364…
- Small or nearly sorted array → insertion sort. Expensive swaps → selection sort. Medium arrays, no extra memory → Shell sort.

## Common mistakes
1. `a[j] <= a[j-1]` in insertion sort: equal keys jump over each other, so it is **no longer stable**.
2. `j >= 0` instead of `j > 0`: reads `a[-1]`. In Shell sort the bound is `j >= h`.
3. Thinking selection sort is adaptive: sorted input still costs ~N²/2 compares.
4. Saying "insertion sort is always N²": it is N on sorted input, and fast on nearly sorted input.
5. Shell sort ending with h > 1: the last pass **must** be h = 1, or the array is only h-sorted.

## 3 practice questions
1. Trace selection sort on `[3, 1, 4, 1, 5]`. How many compares and how many swaps?
2. How many inversions does `[2, 4, 1, 3]` have? How many swaps does insertion sort make?
3. Is `[1, 3, 2, 4, 6, 5]` 2-sorted? Is it 3-sorted?

<details><summary>Answers</summary>

1. 4 + 3 + 2 + 1 = **10 compares**, **4 swaps** (always N − 1; the last one swaps 4 with itself). Result `[1, 1, 3, 4, 5]`.
2. (2,1), (4,1), (4,3): **3 inversions**, so **3 swaps**.
3. 2-sorted: check a[i] ≤ a[i+2]: 1≤2, 3≤4, 2≤6, 4≤5: **yes**. 3-sorted: 1≤4, 3≤6, 2≤5: **yes**.
</details>
