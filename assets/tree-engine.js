// Tree logic for Weeks 9–10 (binary heap, heap sort, binary search tree), for the tree view and Jenny.
// Same idea as the other engines: no DOM, every operation returns the exact steps to show, and each
// pseudocode line matches the C++ (dsa/09-trees-heap/BinaryHeap.h, dsa/10-bst/BST.h).
//
// Heap state: { kind: 'heap', pq: [null, k1, k2, ...], n }  pq[0] is unused, as in the C++. Positions after n
//   are outside the heap (heap sort's sorted part). Node ids in roles are positions 1..n.
// BST state:  { kind: 'bst', root: key | null, nodes: { key: { key, left, right, size } } }. Node ids are keys.
// After an operation also stats: { compares, swaps } (shown under the tree).
// A step is { state, line, text, roles }. Roles hold node ids:
//   hot: id  path: [ids]  found: id  swap: [ids]  fresh: id  gone: id  sorted: [positions]
//   labels: { id: text }  nullAt: { id, side: 'left' | 'right' }  out: [keys] (a traversal's output so far)

const clone = s => JSON.parse(JSON.stringify(s));

export function create(setup = {}) {
  const { kind = 'bst', values = [], keys = [] } = setup;
  if (kind === 'heap') return { kind, pq: [null, ...values], n: values.length };
  if (kind !== 'bst') throw new Error(`Unknown kind: ${kind}`);
  const s = { kind, root: null, nodes: {} };
  for (const k of keys) s.root = insert(s, s.root, k);
  return s;
}

export const toArray = s => (s.kind === 'heap' ? s.pq.slice(1, s.n + 1) : inorderKeys(s));

// ---------- helpers ----------
export const isHeap = s => s.pq.slice(2, s.n + 1).every((v, i) => s.pq[Math.floor((i + 2) / 2)] >= v);
const size = (s, id) => (id === null ? 0 : s.nodes[id].size);
const update = (s, id) => { const x = s.nodes[id]; x.size = 1 + size(s, x.left) + size(s, x.right); };
function insert(s, x, key) {
  if (x === null) { s.nodes[key] = { key, left: null, right: null, size: 1 }; return key; }
  const nx = s.nodes[x];
  if (key < x) nx.left = insert(s, nx.left, key);
  else if (key > x) nx.right = insert(s, nx.right, key);
  update(s, x);
  return x;
}
export function inorderKeys(s, x = s.root, out = []) {
  if (x === null) return out;
  inorderKeys(s, s.nodes[x].left, out); out.push(x); inorderKeys(s, s.nodes[x].right, out);
  return out;
}
export const height = (s, x = s.root) => (x === null ? -1 : 1 + Math.max(height(s, s.nodes[x].left), height(s, s.nodes[x].right)));
const depthOf = k => Math.floor(Math.log2(k));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const sizesLabel = (s, path) => Object.fromEntries(path.map(p => [p, `size ${s.nodes[p].size}`]));

export const OPS = {
  // ---------- heap ----------
  anatomy: {
    title: 'Parts of a tree', args: [],
    complexity: { time: '–', space: '–', why: 'Just names. A complete tree of N nodes has height ⌊log₂ N⌋, which is why heap operations are fast.' },
    pseudocode: [
      'root: pq[1], the only node with no parent',
      'children of k: 2k (left) and 2k + 1 (right)',
      'parent of k: k / 2 (integer division)',
      'leaf: a node with no children (2k > n)',
      'depth of k: edges up to the root; height: the deepest leaf',
    ],
  },
  insert: {
    title: 'Insert (swim)', args: ['value'],
    complexity: { time: 'O(log N)', space: 'O(1)', why: 'The new key climbs at most one path, from the last level to the root: ⌊log₂ N⌋ levels, one compare each.' },
    pseudocode: [
      'pq[++n] = key; k = n   // the left-most free spot',
      'while k > 1 and pq[k / 2] < pq[k]:',
      '    swap(pq[k / 2], pq[k]); k = k / 2',
      'stop: k is the root, or its parent is not smaller',
    ],
  },
  delMax: {
    title: 'Delete the maximum (sink)', args: [],
    complexity: { time: 'O(log N)', space: 'O(1)', why: 'The key moved to the root sinks down one path: at most ⌊log₂ N⌋ levels, two compares per level (which child is larger, and is it larger than the key).' },
    pseudocode: [
      'max = pq[1]',
      'swap(pq[1], pq[n]); n--   // the old max leaves',
      'while 2k <= n:',
      '    j = 2k; if j < n and pq[j] < pq[j + 1]: j++   // larger child',
      '    if not pq[k] < pq[j]: break',
      '    swap(pq[k], pq[j]); k = j',
      'return max',
    ],
  },
  findMax: {
    title: 'Find the maximum', args: [],
    complexity: { time: 'O(1)', space: 'O(1)', why: 'The largest key is always at the root, pq[1]. Nothing to search.' },
    pseudocode: ['return pq[1]   // the root is the largest'],
  },
  buildHeap: {
    title: 'Build a heap (bottom-up)', args: [],
    complexity: { time: 'O(N)', space: 'O(1)', why: 'Half the nodes are leaves and are skipped, a quarter sink at most one level, and only the root can sink all the way: fewer than 2N compares.' },
    pseudocode: [
      'for k = n / 2 down to 1:   // after n / 2: leaves',
      '    sink(k)',
      'every subtree is a heap, so the whole tree is',
    ],
  },
  heapSort: {
    title: 'Heap sort', args: [],
    complexity: { time: 'O(N log N)', space: 'O(1)', why: 'Build in O(N), then N − 1 delete-the-max steps of O(log N). N log N even in the worst case, in place, but not stable.' },
    pseudocode: [
      'build a max-heap: sink(k) for k = n / 2 down to 1',
      'while n > 1:',
      '    swap(pq[1], pq[n]); n--   // largest to its final place',
      '    sink(1)',
      'sorted',
    ],
  },
  // ---------- binary search tree ----------
  get: {
    title: 'Search (get)', args: ['value'],
    complexity: { time: 'O(height)', space: 'O(1)', why: 'One compare per level. About 1.39 log₂ N for keys inserted in random order, but up to N if the tree is a path.' },
    pseudocode: [
      'x = root',
      'while x != null:',
      '    if key < x.key: x = x.left',
      '    else if key > x.key: x = x.right',
      '    else: return x.value   // found',
      'return not found   // we fell off at a null link',
    ],
  },
  put: {
    title: 'Insert (put)', args: ['value'],
    complexity: { time: 'O(height)', space: 'O(height)', why: 'The same path as a search, plus one new node at the end. The recursion goes back up the path to fix the sizes.' },
    pseudocode: [
      'put(x, key): if x == null: return new Node(key)',
      '    if key < x.key: x.left = put(x.left, key)',
      '    else if key > x.key: x.right = put(x.right, key)',
      '    else: x.value = value   // already here',
      '    x.size = 1 + size(x.left) + size(x.right)',
    ],
  },
  min: {
    title: 'Minimum', args: [],
    complexity: { time: 'O(height)', space: 'O(1)', why: 'Every step left goes to smaller keys, so the leftmost node is the smallest.' },
    pseudocode: ['x = root', 'while x.left != null: x = x.left', 'return x.key'],
  },
  max: {
    title: 'Maximum', args: [],
    complexity: { time: 'O(height)', space: 'O(1)', why: 'Every step right goes to larger keys, so the rightmost node is the largest.' },
    pseudocode: ['x = root', 'while x.right != null: x = x.right', 'return x.key'],
  },
  rank: {
    title: 'Rank', args: ['value'],
    complexity: { time: 'O(height)', space: 'O(1)', why: 'One path down, using the stored sizes. No need to list the smaller keys.' },
    pseudocode: [
      'r = 0; x = root',
      'if key < x.key: x = x.left   // adds nothing',
      'if key > x.key: r += 1 + size(x.left); x = x.right',
      'found: return r + size(x.left)',
      'null link: return r',
    ],
  },
  deleteMin: {
    title: 'Delete the minimum', args: [],
    complexity: { time: 'O(height)', space: 'O(height)', why: 'Walk left to the minimum, link its right child in its place, and fix the sizes on the way back.' },
    pseudocode: [
      'go left until x.left == null   // x is the minimum',
      'replace x by x.right in its parent',
      'sizes on the path go down by 1',
    ],
  },
  remove: {
    title: 'Hibbard deletion', args: ['value'],
    complexity: { time: 'O(height)', space: 'O(height)', why: 'Find the node (one path), and with two children find its successor (further down the same subtree).' },
    pseudocode: [
      'find t, the node with the key (as get does)',
      'no children: the link to t becomes null',
      'one child: replace t by its child',
      'two children: x = min(t.right)   // the successor',
      '    x.right = deleteMin(t.right); x.left = t.left',
      'x takes t\'s place; sizes on the path go down by 1',
      'not found: nothing changes',
    ],
  },
  inorder: {
    title: 'Inorder traversal', args: [],
    complexity: { time: 'O(N)', space: 'O(height)', why: 'Every node is visited once. The recursion stack is as deep as the tree.' },
    pseudocode: ['visit(x): if x == null: return', '    inorder(x.left)', '    output x.key   // between the subtrees', '    inorder(x.right)'],
  },
  preorder: {
    title: 'Preorder traversal', args: [],
    complexity: { time: 'O(N)', space: 'O(height)', why: 'Every node is visited once. A node comes before its children, which is the order to copy a tree.' },
    pseudocode: ['visit(x): if x == null: return', '    output x.key   // the node first', '    preorder(x.left)', '    preorder(x.right)'],
  },
  postorder: {
    title: 'Postorder traversal', args: [],
    complexity: { time: 'O(N)', space: 'O(height)', why: 'Every node is visited once. A node comes after its children, which is the order to free a tree.' },
    pseudocode: ['visit(x): if x == null: return', '    postorder(x.left)', '    postorder(x.right)', '    output x.key   // the node last'],
  },
};

function recorder(input) {
  const state = clone(input);
  state.stats = { compares: 0, ...(state.kind === 'heap' && { swaps: 0 }) };
  const steps = [];
  const record = (line, text, roles = {}) => steps.push({ state: clone(state), line, text, roles: clone(roles) });
  return { state, steps, record };
}

function result(op, steps, state, ok = true, message = '') {
  const meta = OPS[op];
  return { op, kind: state.kind, title: meta.title, pseudocode: meta.pseudocode, complexity: meta.complexity, steps, state, ok, message };
}

const refuse = (op, input, line, text) => {
  const { state, steps, record } = recorder(input);
  record(line, text);
  return result(op, steps, state, false, text);
};

// ---------- heap ----------
function anatomy(input) {
  const { state, steps, record } = recorder(input);
  const { pq, n } = state;
  if (n < 2) return refuse('anatomy', input, 0, 'This tree is too small to show the parts. Add a few keys first.');
  const leaves = Array.from({ length: n - Math.floor(n / 2) }, (_, i) => Math.floor(n / 2) + 1 + i);
  record(0, `The root is ${pq[1]}, at position 1. It is the only node with no parent.`, { hot: 1, labels: { 1: 'root' } });
  const kids = [2, 3].filter(c => c <= n);
  record(1, `Its children are at positions 2 and 3: ${kids.map(c => pq[c]).join(' and ')}. Nodes with the same parent are siblings.`, { hot: 1, path: kids, labels: { 2: 'left', ...(n >= 3 && { 3: 'right' }) } });
  const k = Math.min(n, 4), p = Math.floor(k / 2);
  record(2, `Going up works too: ${pq[k]} is at position ${k}, so its parent is at ${k} / 2 = ${p}, which holds ${pq[p]}.`, { hot: k, path: [p], labels: { [k]: `k = ${k}`, [p]: 'parent' } });
  record(3, `Positions after n / 2 = ${Math.floor(n / 2)} have no children: they are the leaves (${leaves.map(i => pq[i]).join(', ')}).`, { path: leaves });
  const h = depthOf(n);
  record(4, `${pq[n]} at position ${n} is at depth ${h}: ${plural(h, 'edge')} up to the root. Nothing is deeper, so the height is ${h}, which is log₂ ${n} rounded down.`, { hot: n, labels: { [n]: `depth ${h}` } });
  return result('anatomy', steps, state, true, `${n} nodes, height ${h}.`);
}

function findMax(input) {
  if (!input.n) return refuse('findMax', input, 0, 'The heap is empty: there is no maximum.');
  const { state, steps, record } = recorder(input);
  record(0, `The maximum is ${state.pq[1]}, at the root. No compares needed.`, { found: 1 });
  return result('findMax', steps, state, true, `The maximum is ${state.pq[1]}.`);
}

// sinks position k within the first n positions, like sink() in the C++; each(line, text, roles) records steps when given
function sinkIn(state, k, n, each, extra = {}) {
  const { pq } = state;
  const less = (i, j) => { state.stats.compares++; return pq[i] < pq[j]; };
  while (2 * k <= n) {
    let j = 2 * k;
    if (j < n && less(j, j + 1)) j++;
    const kids = [2 * k, 2 * k + 1].filter(c => c <= n);
    if (!less(k, j)) {
      each?.(4, `${pq[k]} is not smaller than its larger child ${pq[j]}, so it stops here.`, { ...extra, hot: k, path: kids });
      return;
    }
    each?.(3, kids.length > 1 ? `${pq[k]} has children ${pq[kids[0]]} and ${pq[kids[1]]}. The larger is ${pq[j]}, and it is bigger than ${pq[k]}.` : `${pq[k]} has one child, ${pq[j]}, and it is bigger.`, { ...extra, hot: k, path: [j] });
    [pq[k], pq[j]] = [pq[j], pq[k]];
    state.stats.swaps++;
    each?.(5, `Swap them: ${pq[k]} moves up, ${pq[j]} moves down to position ${j}.`, { ...extra, swap: [k, j] });
    k = j;
  }
  each?.(2, `${pq[k]} reached a leaf (position ${k} has no children), so it stops.`, { ...extra, hot: k });
}

function insertHeap(input, value) {
  if (!isHeap(input)) return refuse('insert', input, 0, 'This array is not a heap yet. Build the heap first.');
  const { state, steps, record } = recorder(input);
  const { pq } = state;
  pq.length = state.n + 1;  // drop a sorted tail left by heap sort
  pq.push(value);
  let k = ++state.n;
  record(0, `${value} goes into the left-most free spot of the last level: position ${k}${k > 1 ? `, below ${pq[Math.floor(k / 2)]}` : ', the root'}.`, { fresh: k });
  while (k > 1) {
    const p = Math.floor(k / 2);
    state.stats.compares++;
    if (!(pq[p] < pq[k])) break;
    record(1, `${pq[k]} is bigger than its parent ${pq[p]} at position ${p}.`, { hot: k, path: [p] });
    [pq[p], pq[k]] = [pq[k], pq[p]];
    state.stats.swaps++;
    record(2, `Swap them. ${value} is now at position ${p}, and ${pq[k]} moves down to ${k}.`, { swap: [p, k] });
    k = p;
  }
  record(3, k === 1 ? `${value} reached the root: it is the new maximum.` : `Its parent ${pq[Math.floor(k / 2)]} is not smaller, so ${value} stops at position ${k}. The heap rule holds again.`, { found: k });
  return result('insert', steps, state, true, `Inserted ${value} with ${plural(state.stats.swaps, 'swap')}.`);
}

function delMax(input) {
  if (!input.n) return refuse('delMax', input, 0, 'The heap is empty. Check is_empty() first.');
  if (!isHeap(input)) return refuse('delMax', input, 0, 'This array is not a heap yet. Build the heap first.');
  const { state, steps, record } = recorder(input);
  const { pq } = state;
  pq.length = state.n + 1;
  const max = pq[1], n = state.n;
  record(0, `The maximum is ${max}, at the root.`, { found: 1 });
  if (n > 1) {
    [pq[1], pq[n]] = [pq[n], pq[1]];
    state.stats.swaps++;
    record(1, `Swap it with the last key, ${pq[1]}. ${max} is now at position ${n}, the end of the heap.`, { swap: [1, n], gone: n });
  }
  pq.pop();
  state.n--;
  record(1, state.n ? `Remove the last position. ${max} has left, and ${pq[1]} sits at the root, where it does not belong.` : `${max} was the only key. The heap is now empty.`, state.n ? { hot: 1 } : {});
  if (state.n) sinkIn(state, 1, state.n, record);
  record(6, `Return ${max}. The new maximum is ${state.n ? pq[1] : 'nothing: the heap is empty'}.`, state.n ? { found: 1 } : {});
  return result('delMax', steps, state, true, `Removed ${max}${state.n ? `; the new maximum is ${pq[1]}` : ''}.`);
}

const subtree = (k, n) => (k > n ? [] : [k, ...subtree(2 * k, n), ...subtree(2 * k + 1, n)]);

function buildHeap(input) {
  const { state, steps, record } = recorder(input);
  const n = state.n;
  state.pq.length = n + 1;
  if (n < 2) { record(2, 'Zero or one key is already a heap.'); return result('buildHeap', steps, state, true, 'Already a heap.'); }
  const half = Math.floor(n / 2);
  record(0, `Positions ${half + 1} to ${n} are leaves, and a leaf is already a heap. Start at n / 2 = ${half}.`, { path: Array.from({ length: n - half }, (_, i) => half + 1 + i) });
  for (let k = half; k >= 1; k--) {
    record(1, `sink(${k}): ${state.pq[k]} sinks below anything bigger in its subtree.`, { hot: k, labels: { [k]: `k = ${k}` } });
    const swaps = state.stats.swaps;
    sinkIn(state, k, n, null);
    const moved = state.stats.swaps - swaps;
    record(1, `${moved ? `${plural(moved, 'swap')}.` : 'No swap needed.'} The subtree under position ${k} is now a heap: ${subtree(k, n).map(i => state.pq[i]).join(', ')}.`, { path: subtree(k, n) });
  }
  record(2, `Done, with ${state.stats.compares} compares (fewer than 2N = ${2 * n}). The maximum, ${state.pq[1]}, is at the root.`, { found: 1 });
  return result('buildHeap', steps, state, true, `Built a heap with ${state.stats.compares} compares.`);
}

function heapSort(input) {
  const { state, steps, record } = recorder(input);
  const N = state.n;
  state.pq.length = N + 1;
  for (let k = Math.floor(N / 2); k >= 1; k--) sinkIn(state, k, N, null);
  const sorted = () => Array.from({ length: N - state.n }, (_, i) => state.n + 1 + i);
  record(0, N < 2 ? 'Zero or one key is already sorted.' : `First build a max-heap bottom-up (${state.stats.compares} compares): ${state.pq.slice(1).join(', ')}. The largest key, ${state.pq[1]}, is at the root.`, N ? { found: 1 } : {});
  while (state.n > 1) {
    const n = state.n;
    [state.pq[1], state.pq[n]] = [state.pq[n], state.pq[1]];
    state.stats.swaps++;
    state.n--;
    record(2, `Swap the root ${state.pq[n]} with the last key of the heap. ${state.pq[n]} is in its final place, and the heap is one shorter.`, { hot: 1, sorted: sorted() });
    sinkIn(state, 1, state.n, null);
    record(3, `sink(1): the heap is ${state.pq.slice(1, state.n + 1).join(', ')}, and its maximum is ${state.pq[1]}.`, { found: 1, sorted: sorted() });
  }
  if (N > 1) {
    state.n = 0;
    record(4, `Sorted: ${state.pq.slice(1).join(', ')}, with ${state.stats.compares} compares.`, { sorted: Array.from({ length: N }, (_, i) => i + 1) });
  }
  state.n = N;  // the sorted array stays the structure for the next operation (a sorted array is a valid input)
  return result('heapSort', steps, state, true, `Sorted with ${state.stats.compares} compares and ${state.stats.swaps} swaps.`);
}

// ---------- binary search tree ----------
function get(input, key) {
  const { state, steps, record } = recorder(input);
  const path = [];
  let x = state.root;
  record(0, x === null ? 'The tree is empty.' : `Start at the root, ${x}.`, x === null ? {} : { hot: x });
  while (x !== null) {
    state.stats.compares++;
    const nx = state.nodes[x];
    if (key === x) {
      record(4, `${key} == ${x}. Found it, after ${plural(state.stats.compares, 'compare')}.`, { found: x, path });
      return result('get', steps, state, true, `Found ${key} after ${plural(state.stats.compares, 'compare')}.`);
    }
    const side = key < x ? 'left' : 'right', line = side === 'left' ? 2 : 3, sign = side === 'left' ? '<' : '>';
    path.push(x);
    if (nx[side] === null) {
      record(line, `${key} ${sign} ${x}, so go ${side}. But the ${side} link of ${x} is null.`, { hot: x, path, nullAt: { id: x, side } });
      break;
    }
    record(line, `${key} ${sign} ${x}, so it can only be in the ${side} subtree. Go ${side} to ${nx[side]}.`, { hot: nx[side], path });
    x = nx[side];
  }
  record(5, `${key} is not in the tree. The search ended at a null link after ${plural(state.stats.compares, 'compare')}.`, { path });
  return result('get', steps, state, true, `${key} is not in the tree.`);
}

function put(input, key) {
  const { state, steps, record } = recorder(input);
  const path = [];
  let x = state.root, parent = null, side = null;
  while (x !== null) {
    state.stats.compares++;
    if (key === x) {
      record(3, `${key} is already in the tree. put() only replaces its value; no new node.`, { found: x, path });
      return result('put', steps, state, true, `${key} was already there: value replaced.`);
    }
    side = key < x ? 'left' : 'right';
    path.push(x);
    record(side === 'left' ? 1 : 2, `${key} ${side === 'left' ? '<' : '>'} ${x}: go ${side}.`, { hot: x, path });
    parent = x;
    x = state.nodes[x][side];
  }
  if (parent !== null) record(0, `The ${side} link of ${parent} is null. That is exactly where ${key} belongs.`, { hot: parent, path, nullAt: { id: parent, side } });
  state.root = insert(state, state.root, key);
  record(0, parent === null ? `The tree was empty, so ${key} becomes the root.` : `New node ${key} hangs on the ${side} of ${parent}. No other node moved.`, { fresh: key, path });
  if (path.length) record(4, `On the way back up, the sizes on the path grow by one: ${path.map(p => `${p} → ${state.nodes[p].size}`).join(', ')}.`, { fresh: key, path, labels: sizesLabel(state, path) });
  return result('put', steps, state, true, `Inserted ${key} at depth ${path.length}.`);
}

function extreme(op, input) {
  const word = op === 'min' ? 'minimum' : 'maximum';
  if (input.root === null) return refuse(op, input, 0, `The tree is empty: there is no ${word}.`);
  const { state, steps, record } = recorder(input);
  const side = op === 'min' ? 'left' : 'right';
  const path = [];
  let x = state.root;
  record(0, `Start at the root, ${x}.`, { hot: x });
  while (state.nodes[x][side] !== null) {
    path.push(x);
    x = state.nodes[x][side];
    record(1, `Go ${side} to ${x}: ${op === 'min' ? 'smaller' : 'larger'} than everything above it on this path.`, { hot: x, path });
  }
  record(2, `${x} has no ${side} child, so it is the ${op === 'min' ? 'smallest' : 'largest'} key.`, { found: x, path, nullAt: { id: x, side } });
  return result(op, steps, state, true, `The ${word} is ${x}.`);
}

function rank(input, key) {
  const { state, steps, record } = recorder(input);
  let r = 0, x = state.root;
  const path = [];
  record(0, `r = 0. Start at the root${x === null ? ', but the tree is empty' : `, ${x}`}.`, x === null ? {} : { hot: x });
  while (x !== null) {
    const nx = state.nodes[x];
    state.stats.compares++;
    if (key < x) {
      path.push(x);
      record(1, `${key} < ${x}: go left. ${x} and its right side are bigger, so r stays ${r}.`, { hot: x, path });
      x = nx.left;
    } else if (key > x) {
      const add = 1 + size(state, nx.left);
      r += add;
      path.push(x);
      record(2, `${key} > ${x}: ${x} and its left subtree (${plural(size(state, nx.left), 'key')}) are all smaller. r += ${add}, so r = ${r}.`, { hot: x, path, labels: { [x]: `+${add}` } });
      x = nx.right;
    } else {
      const add = size(state, nx.left);
      r += add;
      record(3, `Found ${key}. ${add ? `Its own left subtree has ${plural(add, 'key')}, all smaller` : 'It has no left subtree, so nothing to add'}. rank = ${r}.`, { found: x, path, labels: { [x]: `+${add}` } });
      return result('rank', steps, state, true, `rank(${key}) = ${r}: ${plural(r, 'key')} smaller.`);
    }
  }
  record(4, `${key} is not in the tree, but r still counts the smaller keys: rank(${key}) = ${r}.`, { path });
  return result('rank', steps, state, true, `rank(${key}) = ${r}.`);
}

// unlinks the minimum of x's subtree (the caller handles that node), fixing sizes; returns the new subtree root
function unlinkMin(s, x) {
  const nx = s.nodes[x];
  if (nx.left === null) return nx.right;
  nx.left = unlinkMin(s, nx.left);
  update(s, x);
  return x;
}
const minOf = (s, x) => { while (s.nodes[x].left !== null) x = s.nodes[x].left; return x; };
const pathTo = (s, key) => { const p = []; let x = s.root; while (x !== null && x !== key) { p.push(x); x = key < x ? s.nodes[x].left : s.nodes[x].right; } return p; };

function deleteMin(input) {
  if (input.root === null) return refuse('deleteMin', input, 0, 'The tree is empty: nothing to delete.');
  const { state, steps, record } = recorder(input);
  const m = minOf(state, state.root);
  const path = pathTo(state, m);
  const right = state.nodes[m].right;
  record(0, `Go left as far as possible: ${[...path, m].join(' → ')}. ${m} is the minimum, so it has no left child.`, { gone: m, path });
  state.root = unlinkMin(state, state.root);
  delete state.nodes[m];
  record(1, right === null ? `${m} has no right child either, so the link to it simply becomes null.` : `Its right child ${right} takes its place${path.length ? ` as the left child of ${path[path.length - 1]}` : ' as the root'}.`, right === null ? { path } : { fresh: right, path });
  if (path.length) record(2, `The sizes on the path drop by one: ${path.map(p => `${p} → ${state.nodes[p].size}`).join(', ')}.`, { path, labels: sizesLabel(state, path) });
  return result('deleteMin', steps, state, true, `Deleted the minimum, ${m}.`);
}

function remove(input, key) {
  const { state, steps, record } = recorder(input);
  const path = pathTo(state, key);
  if (!(key in state.nodes)) {
    record(6, `Searching for ${key}: ${path.join(' → ') || 'the tree is empty'}${path.length ? ', then a null link' : ''}. It is not in the tree, so nothing changes.`, { path });
    return result('remove', steps, state, true, `${key} is not in the tree.`);
  }
  const t = state.nodes[key];
  const kids = (t.left !== null) + (t.right !== null);
  record(0, `Find ${key}: ${path.length ? [...path, key].join(' → ') : 'it is the root'}. It has ${['no children', 'one child', 'two children'][kids]}.`, { hot: key, path });
  const relink = (s, x) => {  // removes key from x's subtree, like BST::remove in the C++
    const nx = s.nodes[x];
    if (x !== key) {
      if (key < x) nx.left = relink(s, nx.left); else nx.right = relink(s, nx.right);
      update(s, x);
      return x;
    }
    if (nx.left === null) return nx.right;
    if (nx.right === null) return nx.left;
    const succ = minOf(s, nx.right);
    const right = unlinkMin(s, nx.right), ns = s.nodes[succ];
    ns.right = right; ns.left = nx.left;
    update(s, succ);
    return succ;
  };
  let line, text, roles;
  if (kids === 0) {
    line = 1; text = `${key} is a leaf. The link that pointed to it becomes null.`; roles = { path };
  } else if (kids === 1) {
    const child = t.left ?? t.right;
    line = 2; text = `${key} has one child, ${child}. ${child} moves up into its place, with everything below it.`; roles = { fresh: child, path };
  } else {
    const succ = minOf(state, t.right);
    const succRight = state.nodes[succ].right;
    const down = pathTo(state, succ).slice(path.length + 1);
    record(3, `Two children. Its successor is the smallest key on its right: go right to ${t.right}, then left as far as possible: ${succ}.`, { hot: key, path: [...down, succ], labels: { [succ]: 'successor' } });
    record(4, `${succ} is bigger than everything on ${key}'s left and smaller than the rest of its right. ${succRight === null ? `${succ} has no right child to hand over.` : `First, its right child ${succRight} takes ${succ}'s old spot.`}`, { gone: key, hot: succ, ...(succRight !== null && { fresh: succRight }) });
    line = 5; text = `${succ} takes ${key}'s place${path.length ? '' : ' as the new root'}. Symmetric order still holds everywhere.`; roles = { fresh: succ, path };
  }
  state.root = relink(state, state.root);
  delete state.nodes[key];
  record(line, text, roles);
  if (path.length) record(5, `The sizes on the path drop by one: ${path.map(p => `${p} → ${state.nodes[p].size}`).join(', ')}.`, { path, labels: sizesLabel(state, path) });
  return result('remove', steps, state, true, `Removed ${key}.`);
}

function traversal(op, input) {
  const { state, steps, record } = recorder(input);
  const out = [], visitLine = { inorder: 2, preorder: 1, postorder: 3 }[op];
  const visit = x => {
    out.push(x);
    const { left, right } = state.nodes[x];
    const why = op === 'inorder' ? (left === null ? 'nothing on its left' : 'its left subtree is done')
      : op === 'preorder' ? (left === null && right === null ? 'a leaf' : 'before its children') : (left === null && right === null ? 'a leaf' : 'both subtrees are done');
    record(visitLine, `Output ${x} (${why}).`, { hot: x, path: out.slice(0, -1), out: [...out] });
  };
  const walk = x => {
    if (x === null) return;
    const { left, right } = state.nodes[x];
    if (op === 'preorder') visit(x);
    walk(left);
    if (op === 'inorder') visit(x);
    walk(right);
    if (op === 'postorder') visit(x);
  };
  if (state.root === null) record(0, 'The tree is empty: nothing to output.');
  walk(state.root);
  if (out.length) record(0, `${OPS[op].title} done: ${out.join(', ')}.${op === 'inorder' ? ' Sorted, as always in a BST.' : ''}`, { out });
  return result(op, steps, state, true, `${OPS[op].title}: ${out.join(', ') || '(empty)'}.`);
}

const HEAP_OPS = { anatomy, insert: insertHeap, delMax, findMax, buildHeap, heapSort };
const BST_OPS = {
  get, put, rank, deleteMin, remove,
  min: s => extreme('min', s), max: s => extreme('max', s),
  inorder: s => traversal('inorder', s), preorder: s => traversal('preorder', s), postorder: s => traversal('postorder', s),
};
export const operations = { ...HEAP_OPS, ...BST_OPS };

export function run(op, state, args = []) {
  const fn = (state.kind === 'heap' ? HEAP_OPS : BST_OPS)[op];
  if (fn) return fn(state, ...args);
  if (!operations[op]) throw new Error(`Unknown operation: ${op}`);
  const s = clone(state);
  const msg = `${OPS[op].title} works on a ${state.kind === 'heap' ? 'binary search tree' : 'heap'}, not on this structure.`;
  return result(op, [{ state: s, line: 0, text: msg, roles: {} }], s, false, msg);
}
