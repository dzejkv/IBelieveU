# Merge Sort: one-page cheat sheet

## Definitions
- **Divide and conquer:** split the problem, solve the parts recursively, combine the answers.
- **Merge:** two sorted runs → one sorted run, by repeatedly taking the smaller front element.
- **aux:** an extra array of N elements; merge copies `a[lo..hi]` into it, then writes the result back into `a`.
- **Top-down:** recursive halving. **Bottom-up:** merge runs of 1, 2, 4, 8… with two loops.
- **Lower bound:** any compare-based sort needs ≥ log₂(N!) ~ N log N compares in the worst case.

## Big-O
| | Compares | Extra memory | Stable | Adaptive |
|---|---|---|---|---|
| `merge` of N elements | ≤ N − 1 | N | yes | n/a |
| Merge sort (both kinds) | **½N log N … N log N** | **N** | **yes** | no |
| Insertion sort (Week 5) | N … ~N²/2 | 1 | yes | yes |

## Key rules
- **merge(lo, mid, hi):** copy to aux; `i = lo, j = mid + 1`; for each k: left used up → take right; right used up → take left; `aux[j] < aux[i]` → take right; else (incl. equal) → take left.
- **sort(lo, hi):** `if (hi <= lo) return;` `mid = lo + (hi - lo) / 2;` sort left, sort right, merge.
- **Bottom-up:** `for (len = 1; len < n; len *= 2) for (lo = 0; lo < n - len; lo += 2*len) merge(lo, lo+len-1, min(lo+2*len-1, n-1));`
- **Cost:** log₂ N levels × N per level. N = 1,000,000: N log N ≈ 20 million vs N² = 10¹².
- **Improvements:** insertion sort for tiny subarrays (~10); skip the merge if `a[mid] <= a[mid + 1]`.

## Common mistakes
1. `if (hi < lo) return;`: a one-element range recurses forever.
2. A new aux array inside every recursive call: slow (N allocations).
3. `aux[j] <= aux[i]`: ties go right, the sort is **no longer stable**.
4. Forgetting the "used up" checks: reads past the end of a half.
5. Bottom-up with `hi = lo + 2*len - 1` and no `min`: runs off the end when N is not a power of 2.
6. Saying merge sort is in place: it needs N extra memory.

## 3 practice questions
1. Merge `[1, 4, 9]` and `[2, 3, 10]`. How many compares?
2. Top-down merge sort on `[6, 3, 8, 1]`: list the merges in the order they happen.
3. Why is log₂(N!) about N log N? (Hint: N! has N factors, half of them at least N/2.)

<details><summary>Answers</summary>

1. 1|2 → 1; 4|2 → 2; 4|3 → 3; 4|10 → 4; 9|10 → 9; left used up → 10. **5 compares**, result `[1, 2, 3, 4, 9, 10]`.
2. merge(0,0,1) → `[3, 6]`; merge(2,2,3) → `[1, 8]`; merge(0,1,3) → `[1, 3, 6, 8]`.
3. N! ≤ Nᴺ, so log₂(N!) ≤ N log₂ N. And N! ≥ (N/2)^(N/2), so log₂(N!) ≥ (N/2) log₂(N/2). Both are ~N log N.
</details>
