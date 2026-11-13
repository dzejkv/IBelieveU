# Analysis of Algorithms, Search & Bubble Sort: one-page cheat sheet

## Definitions
- **N:** the input size. **Cost:** the number of basic operations (compares, array accesses) as a function of N.
- **Order of growth:** keep the biggest term, drop constants: 3N² + 5N + 7 → **N²**.
- **O(f):** upper bound (grows no faster). **Ω(f):** lower bound (at least). **Θ(f):** both: exactly this order.
- **~f(N) (tilde):** keeps the constant, e.g. bubble sort does **~N²/2** compares.
- **Best / worst / average case:** luckiest input / unluckiest / expected on random input. Worst case = a guarantee.
- **Amortized:** averaged over a sequence (resizing array push: O(1) amortized).
- **Doubling hypothesis:** T(2N) / T(N) ≈ 2ᵇ → time ~ Nᵇ (2 → N, 4 → N², 8 → N³).

## Big-O
| Order | Name | Example | N = 1000 |
|---|---|---|---|
| 1 | constant | array index | 1 |
| log N | logarithmic | **binary search** | ~10 |
| N | linear | **linear search** | 1,000 |
| N log N | linearithmic | merge sort (Week 6) | ~10,000 |
| N² | quadratic | **bubble sort** | 1,000,000 |
| 2ᴺ | exponential | all subsets | astronomical |

| Algorithm | Best | Worst | Extra space | Needs sorted? |
|---|---|---|---|---|
| Linear search | O(1) | O(N) | O(1) | no |
| Binary search | O(1) | **O(log N)** | O(1) | **yes** |
| Bubble sort (with flag) | **O(N)** | **O(N²)** | O(1) | stable |

## Key rules
- **Binary search:** `lo = 0, hi = n - 1`; `while (lo <= hi)`: `mid = lo + (hi - lo) / 2`; go left (`hi = mid - 1`), go right (`lo = mid + 1`), or found. Not found when `lo > hi`.
- At most **⌊log₂ N⌋ + 1** comparisons: about 20 for a million elements.
- **Bubble sort:** each pass swaps out-of-order neighbours; after pass k, the k largest are in place. No swaps in a pass → stop.
- Spot the order from the loops: one loop = N, halving loop = log N, two nested loops = N².

## Common mistakes
1. Binary search on **unsorted** data: it can miss a value that is there.
2. `while (lo < hi)`: a one-element range is never checked.
3. `mid = (lo + hi) / 2`: can **overflow** for huge arrays.
4. `hi = mid` or `lo = mid` instead of `mid ± 1`: the loop can run forever.
5. Bubble sort's inner loop to `n - 1` every pass: correct but wastes the sorted tail (use `j < end`).
6. Saying "O(N²)" means "always slow": O is only an upper bound; bubble sort is O(N) on sorted input.

## 3 practice questions
1. A program takes 3 s for N = 4000 and 12 s for N = 8000. Estimate its order of growth and the time for N = 16000.
2. Trace binary search for 40 in `[3, 9, 14, 21, 40, 52, 67]`: list each `lo`, `mid`, `hi`.
3. How many comparisons does bubble sort (with the flag) make on `[2, 1, 3, 4]`?

<details><summary>Answers</summary>

1. Ratio 12 / 3 = 4 = 2² → N². Doubling again: 12 × 4 = 48 s.
2. lo 0, hi 6, mid 3 (21 < 40) → lo 4; mid 5 (52 > 40) → hi 4; mid 4 (40) → found at index 4.
3. Pass 1: 3 compares (one swap). Pass 2: 2 compares, no swaps → stop. Total 5.
</details>
