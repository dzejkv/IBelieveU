// The narrated Week 10 lesson: binary search trees (Part I). Symmetric order, get/put, min/max, size and rank,
// delete the minimum, Hibbard deletion, and the three depth-first traversals.
// Same schema as dsa/09-trees-heap/lesson.js. The small grey number next to each node is its subtree size.
import * as engine from '../../assets/tree-engine.js';

// a library shelf: call number -> title (the titles live in demo.cpp; the tree only compares call numbers)
const shelf = { kind: 'bst', keys: [47, 23, 71, 12, 35, 60, 88, 30, 41, 66] };
const sorted = { kind: 'bst', keys: [10, 20, 30, 40, 50] };

export default {
  id: 'dsa-10-bst',
  course: 'dsa',
  week: 10,
  title: 'Binary Search Trees (Part I)',
  difficulty: 'Intermediate',
  minutes: 16,
  engine,
  sourceFile: 'BST.h',
  objectives: [
    'State symmetric order, and check whether a binary tree is a BST.',
    'Trace get and put, and explain why a failed search ends at a null link.',
    'Find the minimum, the maximum, the size of a subtree and the rank of a key.',
    'Apply Hibbard deletion to a leaf, a node with one child and a node with two children.',
    'Write the inorder, preorder and postorder traversals of a tree, and say what each is used for.',
    'Explain why every operation costs O(height), and what sorted input does to the height.',
  ],
  segments: [
    {
      id: 'why', title: 'Why another structure?', setup: shelf,
      say: [
        "Hi, I'm Jenny. Last week the heap made the biggest key easy to reach. This week we make every key easy to reach.",
        'A sorted array finds a key fast with binary search, but inserting moves half the array. A linked list inserts fast, but searching walks the whole list.',
        'A binary search tree gets the best of both: keys in order, so each compare skips a big part, and linked nodes, so inserting moves nothing.',
      ],
      outcome: 'Sorted array: fast search, slow insert. Linked list: fast insert, slow search. BST: both fast (when the tree is not too tall).',
    },
    {
      id: 'order', title: 'Symmetric order', setup: shelf,
      say: [
        'Think of a library shelf. Each node holds a key, a call number, and a value, the book title. The tree only ever compares keys.',
        'The rule is called symmetric order: for every node, all keys in its left subtree are smaller, and all keys in its right subtree are larger.',
        'Every node, not only the root. Look at 35: on its left only 30, on its right only 41.',
        'Each key appears at most once. The small grey number next to a node is its size: how many nodes its subtree holds.',
      ],
      beginner: ['Left means smaller, right means bigger. Check it at any node you like: it always holds.'],
      outcome: 'Symmetric order: left subtree < node < right subtree, at every node. Keys are unique.',
    },
    {
      id: 'shape', title: 'The shape depends on the order', setup: shelf,
      say: [
        'The rule does not fix the shape. The keys 1, 2 and 3 alone can make five different BSTs.',
        'The shape comes from the order the keys were inserted. This tree was built from 47, 23, 71, 12, 35, 60, 88, 30, 41, 66, in that order.',
        'And as we will see at the end, the shape decides how fast the tree is.',
      ],
      outcome: 'Same keys, different insert order, different shape. The first key inserted becomes the root.',
    },
    {
      id: 'get-hit', title: 'Search: found', setup: shelf,
      say: [
        'To search, start at the root and compare. Equal: found. Smaller: it can only be on the left. Larger: only on the right.',
        'Let us look for 41.',
      ],
      run: { op: 'get', args: [41] },
      after: ['Four compares, one per level. A search makes at most height plus 1 compares.'],
      code: { fn: 'std::optional<Value> get(const Key& key) const' },
      outcome: 'get: go left if smaller, right if larger, stop when equal. At most height + 1 compares.',
    },
    {
      id: 'get-miss', title: 'Search: not found', setup: shelf,
      say: ['Now a key that is not there: 38.'],
      run: { op: 'get', args: [38] },
      after: [
        'The search fails at the null link, not at 41. A leaf can still hold the key you want, so you only know it is missing when there is no link left to follow.',
        'My get returns an optional, so a missing key cannot be confused with a stored value.',
      ],
      code: { fn: 'std::optional<Value> get(const Key& key) const' },
      outcome: 'A failed search ends at a null link. That null link is exactly where the key would go.',
    },
    {
      id: 'put', title: 'Insert', setup: shelf,
      say: [
        'Insert follows the same path as a search. If the key is already there, put only replaces its value.',
        'If not, the search ends at a null link, and that is where the new node goes. Let us insert 38.',
      ],
      run: { op: 'put', args: [38] },
      after: [
        'No other node moved. The tree is one level taller now: its height went from 3 to 4.',
        'Why no duplicate keys? Copies would scatter around the tree. If you need them, store a count or a list as the value.',
      ],
      code: { fn: 'static Node* put(Node* x, const Key& key, const Value& value)' },
      outcome: 'put: search; replace the value if found, else a new node on the null link. Sizes on the path grow by 1.',
    },
    {
      id: 'minmax', title: 'Minimum and maximum', setup: shelf,
      say: ['Every step to the left goes to smaller keys. So the smallest key is as far left as we can go.'],
      run: { op: 'min' },
      after: ['The maximum is the mirror image: go right as long as you can. Here that is 47, 71, 88.'],
      code: { fn: 'static Node* min_node(Node* x)' },
      outcome: 'min: keep going left. max: keep going right. O(height).',
    },
    {
      id: 'rank', title: 'Size and rank', setup: shelf,
      say: [
        'The rank of a key is how many keys are smaller than it: its index in sorted order. Sorted, our keys are 12, 23, 30, 35, 41, and so on, so 41 has rank 4.',
        'We can count that without listing anything, using the stored sizes. Each time we go right, the node and its whole left subtree are smaller, so we add 1 plus the size of the left subtree.',
      ],
      run: { op: 'rank', args: [41] },
      after: ['Rank also counts ranges: the number of keys between a and b is rank of b minus rank of a.'],
      code: { fn: 'int rank(const Key& key) const' },
      outcome: 'rank: going right adds 1 + size(left); at the key add size(its left). Sizes are stored, so no counting.',
    },
    {
      id: 'delmin', title: 'Delete the minimum', setup: shelf,
      say: [
        'Deleting is the hardest part, because a node in the middle holds the tree together.',
        'Start easy: the minimum. It has no left child, so we replace it with its right child, if it has one.',
      ],
      run: { op: 'deleteMin' },
      after: [
        'Here 12 had no right child. If it had one, that child would simply move up into its place.',
        'In C++ we must also free the node ourselves with delete. Java would leave it to the garbage collector.',
      ],
      code: { fn: 'static Node* delete_min(Node* x)' },
      outcome: 'deleteMin: go left to the minimum, replace it by its right child, fix the sizes on the path.',
    },
    {
      id: 'lazy', title: 'Lazy deletion', setup: shelf,
      say: [
        'One shortcut is to not remove the node at all, but mark it as deleted. That mark is called a tombstone.',
        'The node must stay, because searches below it still need its key to choose left or right. It is easy, but the memory never comes back.',
      ],
      outcome: 'Lazy deletion marks a node as deleted (a tombstone). Simple, but the node stays in memory.',
    },
    {
      id: 'hibbard-one', title: 'Hibbard deletion: zero or one child', setup: shelf,
      say: [
        'Hibbard deletion has three cases. First find the node, call it t.',
        'No children: the link to t just becomes null. Deleting 30 would do that.',
        'One child: the child moves up into t\'s place, with its whole subtree. Let us delete 60.',
      ],
      run: { op: 'remove', args: [60] },
      code: { fn: 'static Node* remove(Node* x, const Key& key)' },
      outcome: 'Leaf: the link becomes null. One child: the child takes its place.',
    },
    {
      id: 'hibbard-two', title: 'Hibbard deletion: two children', setup: shelf,
      say: [
        'Two children is the tricky case. Someone must take t\'s place, and keep the order on both sides.',
        'That is the successor: the smallest key in t\'s right subtree, the next key after t in sorted order. Let us delete the root, 47.',
      ],
      run: { op: 'remove', args: [47] },
      after: [
        '60 is bigger than everything on the left and smaller than everything else on the right, so the order holds. The predecessor, the largest key on the left, would work too.',
      ],
      code: { fn: 'static Node* remove(Node* x, const Key& key)' },
      outcome: 'Two children: the successor (min of the right subtree) takes t\'s place; its right child takes the successor\'s old spot.',
    },
    {
      id: 'inorder', title: 'Inorder traversal', setup: shelf,
      say: [
        'A traversal visits every node once. All three we learn are recursive: do the left subtree, the right subtree, and the node itself, in some order.',
        'Inorder does left, then the node, then right.',
      ],
      run: { op: 'inorder' },
      after: ['Sorted. Inorder on a BST always gives the keys in order.'],
      code: { fn: 'static void inorder(Node* x, std::vector<Key>& out)' },
      outcome: 'Inorder: left, node, right. On a BST it gives the keys in sorted order.',
    },
    {
      id: 'preorder', title: 'Preorder traversal', setup: shelf,
      say: ['Preorder does the node first, then left, then right.'],
      run: { op: 'preorder' },
      after: ['The root comes first. Inserting keys in preorder rebuilds the exact same tree, because each node exists before its children.'],
      code: { fn: 'static void preorder(Node* x, std::vector<Key>& out)' },
      outcome: 'Preorder: node, left, right. The order to copy a tree.',
    },
    {
      id: 'postorder', title: 'Postorder traversal', setup: shelf,
      say: ['Postorder does left, then right, then the node last.'],
      run: { op: 'postorder' },
      after: [
        'The root comes last. That is how my destructor frees the tree: both children go before the node that points to them.',
        'All three go as deep as they can before turning back, so all three are depth-first.',
      ],
      code: { fn: 'static void destroy(Node* x)' },
      outcome: 'Postorder: left, right, node. The order to free a tree. All three are depth-first and O(N).',
    },
    {
      id: 'cost', title: 'What it all costs', setup: sorted,
      say: [
        'Every operation we saw walks one path from the root, so it costs time proportional to the height.',
        'For keys inserted in random order, a search looks at about 1.39 log N nodes. For a million keys, that is only around 26.',
        'But insert keys in sorted order and each new key goes to the right of the last. The tree becomes a path, like a linked list.',
        'On my laptop, 20 thousand sorted keys made a tree of height 19,999 in about 1.5 seconds. The same keys shuffled gave height 34, built in 2 milliseconds.',
      ],
      outcome: 'Cost = O(height): about 1.39 log N for random keys, N for sorted keys. Fixing that is Part II.',
    },
    {
      id: 'summary', title: 'Summary', setup: shelf,
      say: [
        'Let us sum up.',
        'A binary search tree keeps symmetric order: smaller keys on the left of every node, larger on the right.',
        'get goes left or right at each node and fails at a null link, which is exactly where put hangs a new node.',
        'Stored sizes give rank: add 1 plus the left size every time you go right.',
        'Hibbard deletion: a leaf goes, one child moves up, and two children means the successor takes over.',
        'Inorder sorts, preorder copies, postorder frees. Next week: keeping the tree short, whatever the input.',
      ],
      outcome: 'BST: symmetric order; get/put/min/max/rank/delete in O(height); inorder sorts, preorder copies, postorder frees.',
    },
  ],
  quiz: [
    {
      q: 'Which statement is the BST rule (symmetric order)?',
      options: ['Every key is bigger than its children', 'For every node, its left subtree has smaller keys and its right subtree larger keys', 'Only the root is bigger than its left child', 'The tree is complete'],
      answer: 1,
      why: 'The rule holds at every node, for whole subtrees. Bigger than both children is the heap rule from Week 9.',
    },
    {
      q: 'A search for a missing key ends where?',
      options: ['At the root', 'At the last leaf it compared', 'At a null link', 'It never ends'],
      answer: 2,
      why: 'A leaf can hold the key, so the search only fails when the next link to follow is null.',
    },
    {
      q: 'In the lesson tree (sorted keys 12, 23, 30, 35, 41, 47, 60, 66, 71, 88), what is rank(60)?',
      options: ['5', '6', '7', '60'],
      answer: 1,
      why: 'Rank is the number of smaller keys: 12, 23, 30, 35, 41, 47. That is 6.',
    },
    {
      q: 'Hibbard deletion of a node with two children replaces it with which node?',
      options: ['Its left child', 'Its right child', 'The smallest key in its right subtree (its successor)', 'The root'],
      answer: 2,
      why: 'The successor is larger than everything on the left and smaller than the rest on the right, so order holds.',
    },
    {
      q: 'Which traversal gives the keys of a BST in sorted order?',
      options: ['Preorder', 'Inorder', 'Postorder', 'None of them'],
      answer: 1,
      why: 'Inorder visits the left subtree (smaller keys), then the node, then the right subtree (larger keys).',
    },
    {
      q: 'You insert the keys 1, 2, 3, …, 1000 in this order into an empty BST. How many compares can a search take?',
      options: ['About 10', 'About 14', 'Up to 1000', 'Exactly 1'],
      answer: 2,
      why: 'Sorted input makes every key the right child of the previous one: a path of height 999, as slow as a linked list.',
    },
  ],
  predict: {
    setup: shelf,
    run: { op: 'remove', args: [47] },
    pauseAtLine: 0,
    question: 'Hibbard deletion of the root, 47, which has two children. Which key takes its place?',
    options: ['60', '71', '66'],
    answer: 0,
    why: 'The successor is the smallest key in the right subtree: go right to 71, then left as far as possible, to 60.',
  },
  playground: {
    kinds: [
      { label: 'small BST', setup: { kind: 'bst', keys: [50, 30, 70, 20, 40, 60] }, resetText: 'Reset to the tree built from 50, 30, 70, 20, 40, 60.' },
      { label: 'empty tree', setup: { kind: 'bst', keys: [] }, resetText: 'Reset to an empty tree. Put keys in different orders and compare the shapes.' },
      { label: 'sorted inserts', setup: sorted, resetText: 'Reset to 10, 20, 30, 40, 50, inserted in sorted order: a path.' },
    ],
  },
};
