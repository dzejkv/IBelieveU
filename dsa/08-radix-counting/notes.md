# Radix & Counting Sort: one-page cheat sheet

## Definitions
- **Compare-based lower bound:** ~N log N compares. It does **not** apply to sorts that use keys as indexes.
- **R:** number of possible key values. **d:** number of digits (or characters) per key.
- **Counting sort (key-indexed counting):** sort by small integer keys 0..R−1 with a `count` array.
- **LSD radix sort:** stable counting sort per digit, **last digit first**. **MSD:** first digit first (variable-length strings).

## Big-O
| Sort | Time | Extra memory | Stable | Compares keys |
|---|---|---|---|---|
| Counting sort | **N + R** | N + R | **yes** | no |
| LSD radix sort | **d · (N + R)** | N + R | **yes** | no |
| Quick sort (Week 7) | ~1.39 N log N | log N | no | yes |
| Merge sort (Week 6) | N log N | N | yes | yes |

## Key rules
- **Counting sort:** 1. `count[key(x)]++` for each x. 2. `count[k] += count[k-1]` (now count[k] = how many keys ≤ k). 3. `for i = n-1 down to 0: aux[--count[key(a[i])]] = a[i]`. 4. copy aux to a.
- After step 2, key k's block is `count[k-1] .. count[k] - 1`.
- **LSD radix:** `for (exp = 1; max / exp > 0; exp *= 10) counting_sort by (x / exp) % 10` (R = 10).
- Each pass must be **stable**, or it undoes the earlier passes.
- Use counting sort when R ≲ N (grades, ages, digits). Use radix for fixed-width keys (ints, dates, plates, phone numbers).

## Common mistakes
1. Walking **left to right** with `--count[k]`: equal keys come out reversed (unstable), and radix sort fails.
2. Radix sort starting at the **first** digit with LSD logic: only sorted by the last pass's digit.
3. A key outside 0..R−1: writes outside the count array.
4. `int exp` for keys near INT_MAX: `exp * 10` overflows.
5. Using counting sort with a huge R (e.g. all 32-bit ints): a count array of 4 billion slots.
6. Forgetting that negative numbers need special handling in radix sort.

## 3 practice questions
1. Counting sort `[3, 1, 3, 0, 1]` with R = 4: give `count` after steps 1 and 2.
2. LSD radix sort `[329, 457, 657, 839, 436, 720, 355]`: give the array after the ones pass and after the tens pass.
3. Why is LSD radix sort O(N) for 32-bit ints with R = 256?

<details><summary>Answers</summary>

1. Step 1: `[1, 2, 0, 2]`. Step 2: `[1, 3, 3, 5]`.
2. Ones: `[720, 355, 436, 457, 657, 329, 839]`. Tens: `[720, 329, 436, 839, 355, 457, 657]`.
3. A 32-bit int has 4 bytes, so d = 4 passes of N + 256 each: 4(N + 256), which is linear in N.
</details>
