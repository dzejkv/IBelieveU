// Linked list logic for the visualizer and JARVIS. No DOM: every operation returns the exact
// steps a student should see, so the animation can never disagree with the algorithm.
//
// A list state is { head, nodes: { id: { value, next } }, nextId }.
// A step is { state, line, text, roles } where line indexes the operation's pseudocode and
// roles names the nodes to highlight: current, prev, newNode, deleted, found.

export function createList(values = []) {
  const state = { head: null, nodes: {}, nextId: 1 };
  let last = null;
  for (const value of values) {
    const id = newNode(state, value);
    if (last) state.nodes[last].next = id; else state.head = id;
    last = id;
  }
  return state;
}

export function toArray(state) {
  const out = [];
  const seen = new Set();
  for (let id = state.head; id && !seen.has(id); id = state.nodes[id].next) {
    seen.add(id);
    out.push(state.nodes[id].value);
  }
  return out;
}

export function nodeIds(state) {
  const out = [];
  for (let id = state.head; id; id = state.nodes[id].next) out.push(id);
  return out;
}

const clone = s => ({
  head: s.head,
  nextId: s.nextId,
  nodes: Object.fromEntries(Object.entries(s.nodes).map(([id, n]) => [id, { ...n }])),
});

function newNode(state, value) {
  const id = 'n' + state.nextId++;
  state.nodes[id] = { value, next: null };
  return id;
}

function recorder(input) {
  const state = clone(input);
  const steps = [];
  const record = (line, text, roles = {}) => steps.push({ state: clone(state), line, text, roles: { ...roles } });
  return { state, steps, record };
}

function result(op, steps, state, ok = true, message = '') {
  const meta = OPS[op];
  return { op, title: meta.title, pseudocode: meta.pseudocode, complexity: meta.complexity, steps, state, ok, message };
}

export const OPS = {
  insertFront: {
    title: 'Insert at the front',
    complexity: { time: 'O(1)', space: 'O(1)', why: 'Two pointer changes, no matter how long the list is.' },
    pseudocode: [
      'node = new Node(value)',
      'node.next = head        // connect to the list first',
      'head = node',
    ],
  },
  insertEnd: {
    title: 'Insert at the end',
    complexity: { time: 'O(N)', space: 'O(1)', why: 'There is no tail pointer, so we walk all N nodes to find the last one.' },
    pseudocode: [
      'node = new Node(value)',
      'if head == null: head = node; done',
      'current = head',
      'while current.next != null: current = current.next',
      'current.next = node',
    ],
  },
  insertAt: {
    title: 'Insert in the middle',
    complexity: { time: 'O(N)', space: 'O(1)', why: 'Linking is O(1), but reaching position i means walking i nodes.' },
    pseudocode: [
      'if index < 0 or index > size: error',
      'if index == 0: insert at the front; done',
      'prev = head',
      'repeat index - 1 times: prev = prev.next',
      'node = new Node(value)',
      'node.next = prev.next   // new node first!',
      'prev.next = node        // then the old link',
    ],
  },
  deleteValue: {
    title: 'Delete a value',
    complexity: { time: 'O(N)', space: 'O(1)', why: 'In the worst case we check every node before finding (or not finding) the value.' },
    pseudocode: [
      'if head == null: nothing to delete',
      'if head.value == value: head = head.next; delete old head',
      'prev = head',
      'while prev.next != null and prev.next.value != value: prev = prev.next',
      'if prev.next == null: value not found',
      'doomed = prev.next; prev.next = doomed.next',
      'delete doomed',
    ],
  },
  search: {
    title: 'Search for a value',
    complexity: { time: 'O(N)', space: 'O(1)', why: 'No random access: we compare nodes one by one from the head.' },
    pseudocode: [
      'current = head; index = 0',
      'while current != null:',
      '    if current.value == value: return index',
      '    current = current.next; index = index + 1',
      'return -1               // not found',
    ],
  },
  traverse: {
    title: 'Traverse the list',
    complexity: { time: 'O(N)', space: 'O(1)', why: 'We visit each of the N nodes exactly once.' },
    pseudocode: [
      'current = head',
      'while current != null:',
      '    visit(current.value)',
      '    current = current.next',
      'done: current is null',
    ],
  },
};

export function insertFront(input, value) {
  const { state, steps, record } = recorder(input);
  const id = newNode(state, value);
  record(0, `Create a new node holding ${value}. It isn't connected to anything yet.`, { newNode: id });
  state.nodes[id].next = state.head;
  record(1, state.head
    ? `Point the new node at the current head (${state.nodes[state.head].value}). Connect it to the list first.`
    : 'The list is empty, so the new node points at nullptr.', { newNode: id });
  state.head = id;
  record(2, `Move head to the new node. ${value} is now the first element.`, { newNode: id });
  return result('insertFront', steps, state);
}

export function insertEnd(input, value) {
  const { state, steps, record } = recorder(input);
  const id = newNode(state, value);
  record(0, `Create a new node holding ${value}.`, { newNode: id });
  if (!state.head) {
    state.head = id;
    record(1, 'The list is empty, so the new node simply becomes the head.', { newNode: id });
    return result('insertEnd', steps, state);
  }
  let current = state.head;
  record(2, `Start at the head (${state.nodes[current].value}).`, { current, newNode: id });
  while (state.nodes[current].next) {
    current = state.nodes[current].next;
    record(3, `current.next isn't null, so step forward to ${state.nodes[current].value}.`, { current, newNode: id });
  }
  state.nodes[current].next = id;
  record(4, `current.next is null, so this is the last node. Link it to the new node.`, { current, newNode: id });
  return result('insertEnd', steps, state);
}

export function insertAt(input, index, value) {
  const { state, steps, record } = recorder(input);
  const size = nodeIds(state).length;
  if (!Number.isInteger(index) || index < 0 || index > size) {
    record(0, `Index ${index} is outside 0…${size}, so nothing changes.`);
    return result('insertAt', steps, state, false, `Index must be between 0 and ${size}.`);
  }
  if (index === 0) {
    const front = insertFront(state, value);
    const first = { state: clone(input), line: 1, text: 'Index 0 means the front, so this is the same as inserting at the front.', roles: {} };
    return { ...front, op: 'insertAt', title: OPS.insertAt.title, pseudocode: OPS.insertAt.pseudocode,
      complexity: OPS.insertAt.complexity, steps: [first, ...front.steps.map(s => ({ ...s, line: 1 }))] };
  }
  let prev = state.head;
  record(2, `We need the node just BEFORE position ${index}. Start at the head (${state.nodes[prev].value}).`, { prev });
  for (let i = 0; i < index - 1; i++) {
    prev = state.nodes[prev].next;
    record(3, `Step forward: prev is now ${state.nodes[prev].value}.`, { prev });
  }
  const id = newNode(state, value);
  record(4, `Create a new node holding ${value}.`, { prev, newNode: id });
  const after = state.nodes[prev].next;
  state.nodes[id].next = after;
  record(5, after
    ? `Point the new node at ${state.nodes[after].value} first, so the rest of the list stays reachable.`
    : 'prev is the last node, so the new node points at nullptr.', { prev, newNode: id });
  state.nodes[prev].next = id;
  record(6, `Now point ${state.nodes[prev].value} at the new node. ${value} is at index ${index}.`, { prev, newNode: id });
  return result('insertAt', steps, state);
}

export function deleteValue(input, value) {
  const { state, steps, record } = recorder(input);
  if (!state.head) {
    record(0, 'The list is empty. There is nothing to delete.');
    return result('deleteValue', steps, state, false, 'The list is empty.');
  }
  if (state.nodes[state.head].value === value) {
    const old = state.head;
    record(1, `The head holds ${value}, so we remove the first node.`, { current: old });
    state.head = state.nodes[old].next;
    record(1, 'Move head to the next node. The old head is no longer part of the list.', { deleted: old });
    delete state.nodes[old];
    record(1, 'Delete the old node to free its memory.', {});
    return result('deleteValue', steps, state);
  }
  let prev = state.head;
  record(2, `Start at the head (${state.nodes[prev].value}). We look one node ahead, because we'll need the node BEFORE ${value}.`, { prev, current: state.nodes[prev].next });
  while (state.nodes[prev].next && state.nodes[state.nodes[prev].next].value !== value) {
    prev = state.nodes[prev].next;
    record(3, `The next node isn't ${value}. Step forward: prev is ${state.nodes[prev].value}.`, { prev, current: state.nodes[prev].next });
  }
  const doomed = state.nodes[prev].next;
  if (!doomed) {
    record(4, `We reached the end without finding ${value}. Nothing changes.`, { prev });
    return result('deleteValue', steps, state, false, `${value} isn't in the list.`);
  }
  state.nodes[prev].next = state.nodes[doomed].next;
  record(5, `Found it. Point ${state.nodes[prev].value} past the node holding ${value}, bridging over it.`, { prev, deleted: doomed });
  delete state.nodes[doomed];
  record(6, 'Delete the unlinked node to free its memory.', { prev });
  return result('deleteValue', steps, state);
}

export function search(input, value) {
  const { state, steps, record } = recorder(input);
  let current = state.head;
  let index = 0;
  record(0, current ? `Start at the head with index 0.` : 'The list is empty, so current starts as nullptr.', { current });
  while (current) {
    if (state.nodes[current].value === value) {
      record(2, `${state.nodes[current].value} matches. Found at index ${index}.`, { found: current });
      return result('search', steps, state, true, `Found ${value} at index ${index}.`);
    }
    record(2, `${state.nodes[current].value} isn't ${value}.`, { current });
    current = state.nodes[current].next;
    index++;
    record(3, current ? `Move to the next node (index ${index}).` : 'current.next was nullptr, so we ran off the end.', { current });
  }
  record(4, `${value} isn't in the list. Return -1.`);
  return result('search', steps, state, false, `${value} isn't in the list.`);
}

export function traverse(input) {
  const { state, steps, record } = recorder(input);
  let current = state.head;
  record(0, current ? `Start at the head (${state.nodes[current].value}).` : 'The list is empty: there is nothing to visit.', { current });
  const visited = [];
  while (current) {
    visited.push(state.nodes[current].value);
    record(2, `Visit ${state.nodes[current].value}. So far: ${visited.join(' → ')}.`, { current });
    current = state.nodes[current].next;
    record(3, current ? `Follow the arrow to ${state.nodes[current].value}.` : 'The arrow points to nullptr.', { current });
  }
  record(4, `Done. Visited ${visited.length} node${visited.length === 1 ? '' : 's'}.`);
  return result('traverse', steps, state);
}

export const operations = { insertFront, insertEnd, insertAt, deleteValue, search, traverse };

// Runs an operation by name with an argument array, the way lesson files describe them.
export function run(op, state, args = []) {
  if (!operations[op]) throw new Error(`Unknown operation: ${op}`);
  return operations[op](state, ...args);
}
