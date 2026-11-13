# Quick Sort: one-page cheat sheet

## Definitions
- **Pivot:** the element partition places; here `a[lo]` (after shuffling the whole array once).
- **Partition(lo, hi):** returns p with `a[lo..p-1] ≤ a[p] ≤ a[p+1..hi]`. a[p] is **final**.
- **Quick sort:** shuffle; then `sort(lo, hi)`: partition, `sort(lo, p-1)`, `sort(p+1, hi)`.
- **3-way partition (Dijkstra):** `< pivot | = pivot | > pivot`, pointers `lt`, `i`, `gt`.
- **Quick select:** k-th smallest: partition, keep only the side containing k. ~linear on average.

## Big-O
| | Best | Average | Worst | Extra memory | Stable |
|---|---|---|---|---|---|
| Partition | N | N | N | 1 | no |
| Quick sort | N log N | **~1.39 N log N** | ~N²/2 (unshuffled sorted input) | log N stack | **no** |
| 3-way quick sort | **N** (few distinct keys) | ≤ 1.39 N log N | ~N²/2 | log N | no |
| Merge sort (Week 6) | ½N log N | N log N | N log N | N | yes |

## Key rules
- **Partition:** `pivot = a[lo]; i = lo+1; j = hi;` loop: `while (i <= hi && a[i] < pivot) i++;` `while (pivot < a[j]) j--;` `if (i >= j) break;` `swap(a[i], a[j]); i++; j--;` Then `swap(a[lo], a[j]); return j;`
- Both scans **stop on keys equal to the pivot** (keeps duplicates balanced).
- **3-way:** `a[i] < pivot` → `swap(a[lt++], a[i++])`; `a[i] > pivot` → `swap(a[i], a[gt--])` (i stays); equal → `i++`.
- **Shuffle first.** Without it, sorted or reversed input is quadratic with an N-deep recursion.
- Merge sort: work **after** the recursion (merge). Quick sort: work **before** it (partition).

## Common mistakes
1. `a[i] <= pivot` in the left scan: all-equal arrays become quadratic.
2. No `i <= hi` bound: the left scan runs off the end when the pivot is the largest value.
3. Recursing on `sort(lo, p)` instead of `sort(lo, p - 1)`: the pivot is included again, possibly forever.
4. Forgetting the shuffle (or "shuffling" every call): sorted input → ~N²/2.
5. In 3-way, moving `i` after swapping with `gt`: the value that came back from `gt` is never checked.
6. Calling quick sort stable: long swaps carry values past equal ones.

## 3 practice questions
1. Partition `[4, 7, 1, 9, 3, 6]` around 4. Give the array and p.
2. How many compares does unshuffled quick sort (pivot = `a[lo]`) make on `[1, 2, 3, 4]`?
3. 3-way partition `[2, 3, 2, 1, 2]` around 2. What are lt and gt at the end?

<details><summary>Answers</summary>

1. i stops at 7, j at 3 → swap → `[4, 3, 1, 9, 7, 6]`; i stops at 9, j stops at 1; crossed → swap pivot with a[2] → `[1, 3, 4, 9, 7, 6]`, **p = 2**.
2. Partition `[1, 2, 3, 4]`: i stops at once (1 compare), j walks back to the pivot (4 compares) = 5. Then `[2, 3, 4]`: 4, then `[3, 4]`: 3. **Total 12.** Each partition removes only the pivot, so the total grows like N²/2.
3. `[1, 2, 2, 2, 3]`: **lt = 1, gt = 3**.
</details>
