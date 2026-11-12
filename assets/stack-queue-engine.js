// Stack and queue logic for the Week 3 visualizer and Jenny. Same idea as linked-list-engine.js:
// no DOM, every operation returns the exact steps to show, so the animation can't disagree with the code.
//
// Four structures, told apart by state.kind:
//   stack       linked stack:  { kind, head, nodes: { id: { value, next } }, nextId }   (head is the top)
//   queue       linked queue:  same, plus tail                                         (dequeue at head, enqueue at tail)
//   arrayStack  resizing array: { kind, slots: [value | null], size }                  (capacity = slots.length)
//   circular    circular buffer: { kind, slots, front, count }
//   twoStacks   queue made of two stacks: { kind, inbox: [values], outbox: [values] }  (each bottom → top)
// A step is { state, line, text, roles }. Linked roles hold node ids (newNode, old, deleted, found);
// array roles hold slot indexes (slot, newSlot, deleted) or copied: true while resizing.

const clone = s => JSON.parse(JSON.stringify(s));

// values are listed in arrival order: for a stack the last value is the top, for a queue the first is the front.
// A circular queue can start with its front at any slot (front), to show the wrap-around.
export function create({ kind, values = [], capacity, front = 0 } = {}) {
  if (kind === 'stack' || kind === 'queue') {
    const state = { kind, head: null, nodes: {}, nextId: 1 };
    if (kind === 'queue') state.tail = null;
    const order = kind === 'stack' ? [...values].reverse() : values;
    let last = null;
    for (const value of order) {
      const id = 'n' + state.nextId++;
      state.nodes[id] = { value, next: null };
      if (last) state.nodes[last].next = id; else state.head = id;
      last = id;
    }
    if (kind === 'queue') state.tail = last;
    return state;
  }
  if (kind === 'twoStacks') return { kind, inbox: [...values], outbox: [] };
  if (kind === 'arrayStack' || kind === 'circular') {
    const cap = capacity ?? Math.max(2, values.length);
    if (values.length > cap) throw new Error('more values than capacity');
    if (kind === 'arrayStack') return { kind, slots: Array.from({ length: cap }, (_, i) => values[i] ?? null), size: values.length };
    const slots = Array(cap).fill(null);
    values.forEach((v, i) => { slots[(front + i) % cap] = v; });
    return { kind, slots, front: front % cap, count: values.length };
  }
  throw new Error(`Unknown kind: ${kind}`);
}

const chain = s => { const out = []; for (let id = s.head; id; id = s.nodes[id].next) out.push(id); return out; };

export function size(s) {
  if (s.kind === 'arrayStack') return s.size;
  if (s.kind === 'circular') return s.count;
  if (s.kind === 'twoStacks') return s.inbox.length + s.outbox.length;
  return chain(s).length;
}

// The values in the order they would come out (pop or dequeue order).
export function toArray(s) {
  if (s.kind === 'arrayStack') return s.slots.slice(0, s.size).reverse();
  if (s.kind === 'twoStacks') return [...s.outbox].reverse().concat(s.inbox);
  if (s.kind === 'circular') return Array.from({ length: s.count }, (_, i) => s.slots[(s.front + i) % s.slots.length]);
  return chain(s).map(id => s.nodes[id].value);
}

// title, pseudocode (matching the C++ headers line for line), complexity, and which inputs the op needs
export const OPS = {
  stack: {
    push: {
      title: 'Push', args: ['value'], grows: true,
      complexity: { time: 'O(1)', space: 'O(1)', why: 'Push is add_to_front: one new node and two pointer changes, however tall the stack is.' },
      pseudocode: [
        'node = new Node(value)',
        'node.next = top         // connect to the stack first',
        'top = node',
      ],
    },
    pop: {
      title: 'Pop', args: [],
      complexity: { time: 'O(1)', space: 'O(1)', why: 'Pop is remove_from_front: no walking, just the top node.' },
      pseudocode: [
        'if top == null: underflow error',
        'old = top',
        'value = old.data        // copy the data out first',
        'top = old.next',
        'delete old',
        'return value',
      ],
    },
    peek: {
      title: 'Peek', args: [],
      complexity: { time: 'O(1)', space: 'O(1)', why: 'Peek only reads the top node. Nothing moves.' },
      pseudocode: [
        'if top == null: underflow error',
        "return top.data         // look, don't remove",
      ],
    },
  },
  arrayStack: {
    push: {
      title: 'Push (resizing array)', args: ['value'], grows: true,
      complexity: { time: 'O(1) amortized', space: 'O(1) amortized', why: 'Usually one write. When full, the array doubles and copies N elements, but that is rare enough to average out to O(1) per push.' },
      pseudocode: [
        'if count == capacity: resize(2 × capacity)   // full: double',
        'data[count] = value',
        'count = count + 1',
      ],
    },
    pop: {
      title: 'Pop (resizing array)', args: [],
      complexity: { time: 'O(1) amortized', space: 'O(1)', why: 'Usually one read. Halving at a quarter full copies elements, but only after many pops.' },
      pseudocode: [
        'if count == 0: underflow error',
        'count = count - 1',
        'value = data[count]     // copy it out',
        'if count > 0 and count == capacity / 4: resize(capacity / 2)',
        'return value',
      ],
    },
  },
  queue: {
    enqueue: {
      title: 'Enqueue', args: ['value'], grows: true,
      complexity: { time: 'O(1)', space: 'O(1)', why: 'The tail pointer takes us straight to the back. Without it we would walk the whole queue: O(N).' },
      pseudocode: [
        'node = new Node(value)',
        'if queue is empty: head = node   // first node is head AND tail',
        'else: tail.next = node',
        'tail = node',
      ],
    },
    dequeue: {
      title: 'Dequeue', args: [],
      complexity: { time: 'O(1)', space: 'O(1)', why: 'We only touch the head node.' },
      pseudocode: [
        'if head == null: underflow error',
        'old = head',
        'value = old.data        // copy the data out first',
        'head = old.next',
        'if head == null: tail = null      // forget this and tail dangles',
        'delete old',
        'return value',
      ],
    },
    peek: {
      title: 'Front', args: [],
      complexity: { time: 'O(1)', space: 'O(1)', why: 'The front is always the head node.' },
      pseudocode: [
        'if head == null: underflow error',
        'return head.data',
      ],
    },
  },
  circular: {
    enqueue: {
      title: 'Enqueue (circular buffer)', args: ['value'], grows: true,
      complexity: { time: 'O(1)', space: 'O(1)', why: 'The rear position is computed with %, so nothing ever shifts.' },
      pseudocode: [
        'if count == capacity: overflow error',
        'rear = (front + count) % capacity   // wraps to 0',
        'data[rear] = value',
        'count = count + 1',
      ],
    },
    dequeue: {
      title: 'Dequeue (circular buffer)', args: [],
      complexity: { time: 'O(1)', space: 'O(1)', why: 'front just moves one slot forward (with %). Nothing shifts left.' },
      pseudocode: [
        'if count == 0: underflow error',
        'value = data[front]',
        'front = (front + 1) % capacity',
        'count = count - 1',
        'return value',
      ],
    },
  },
  twoStacks: {
    enqueue: {
      title: 'Enqueue (two stacks)', args: ['value'], grows: true,
      complexity: { time: 'O(1)', space: 'O(1)', why: 'Just one push onto the in stack.' },
      pseudocode: [
        'in.push(value)',
      ],
    },
    dequeue: {
      title: 'Dequeue (two stacks)', args: [],
      complexity: { time: 'O(1) amortized', space: 'O(1)', why: 'A transfer moves N items, but each item is moved at most once in its life, so on average dequeue is O(1).' },
      pseudocode: [
        'if in and out are both empty: underflow error',
        'if out is empty:',
        '    while in is not empty: out.push(in.pop())   // reverses the order',
        'return out.pop()',
      ],
    },
  },
};

function recorder(input) {
  const state = clone(input);
  const steps = [];
  const record = (line, text, roles = {}) => steps.push({ state: clone(state), line, text, roles: { ...roles } });
  return { state, steps, record };
}

function result(kind, op, steps, state, ok = true, message = '') {
  const meta = OPS[kind][op];
  return { op, kind, title: meta.title, pseudocode: meta.pseudocode, complexity: meta.complexity, steps, state, ok, message };
}

const newNode = (s, value) => { const id = 'n' + s.nextId++; s.nodes[id] = { value, next: null }; return id; };

// ---------- linked stack ----------
function stackPush(input, value) {
  const { state, steps, record } = recorder(input);
  const id = newNode(state, value);
  record(0, `Create a new node holding ${value}.`, { newNode: id });
  state.nodes[id].next = state.head;
  record(1, state.head
    ? `Point the new node at the current top (${state.nodes[state.head].value}). Connect it first, so nothing is lost.`
    : 'The stack is empty, so the new node points at nullptr.', { newNode: id });
  state.head = id;
  record(2, `Move top to the new node. ${value} is now on top.`, { newNode: id });
  return result('stack', 'push', steps, state);
}

function stackPop(input) {
  const { state, steps, record } = recorder(input);
  if (!state.head) {
    record(0, 'The stack is empty. Popping now is called underflow, so we throw an error.');
    return result('stack', 'pop', steps, state, false, 'Underflow: the stack is empty.');
  }
  const old = state.head;
  const value = state.nodes[old].value;
  record(1, `Keep a pointer called old on the top node (${value}).`, { old });
  record(2, `Copy ${value} out of the node now. In a moment the node will be deleted.`, { old });
  state.head = state.nodes[old].next;
  record(3, state.head ? `Move top down to ${state.nodes[state.head].value}.` : 'Move top to nullptr. The stack is now empty.', { deleted: old });
  delete state.nodes[old];
  record(4, 'Delete the old node to free its memory.');
  record(5, `Return the copy: ${value}. Last in, first out.`);
  return result('stack', 'pop', steps, state, true, `Popped ${value}.`);
}

function stackPeek(input) {
  const { state, steps, record } = recorder(input);
  if (!state.head) {
    record(0, 'The stack is empty, so there is no top to look at.');
    return result('stack', 'peek', steps, state, false, 'Underflow: the stack is empty.');
  }
  const value = state.nodes[state.head].value;
  record(1, `The top is ${value}. Peek returns it and leaves the stack unchanged.`, { found: state.head });
  return result('stack', 'peek', steps, state, true, `Top is ${value}.`);
}

// ---------- resizing array stack ----------
const resize = (state, cap) => { state.slots = Array.from({ length: cap }, (_, i) => (i < state.size ? state.slots[i] : null)); };

function arrayPush(input, value) {
  const { state, steps, record } = recorder(input);
  const cap = state.slots.length;
  if (state.size === cap) {
    record(0, `The array is full: ${state.size} of ${cap}. An array can't grow in place.`, { slot: cap - 1 });
    resize(state, 2 * cap);
    record(0, `Make a new array twice as big (${2 * cap}) and copy all ${state.size} elements across. That copy is O(N), but it is rare.`, { copied: true });
  } else {
    record(0, `There is room: ${state.size} of ${cap} slots used.`);
  }
  state.slots[state.size] = value;
  record(1, `Write ${value} into slot ${state.size}.`, { newSlot: state.size });
  state.size++;
  record(2, `count is now ${state.size}. The top is slot ${state.size - 1}.`, { newSlot: state.size - 1 });
  return result('arrayStack', 'push', steps, state);
}

function arrayPop(input) {
  const { state, steps, record } = recorder(input);
  if (state.size === 0) {
    record(0, 'The stack is empty: underflow. We throw an error.');
    return result('arrayStack', 'pop', steps, state, false, 'Underflow: the stack is empty.');
  }
  state.size--;
  record(1, `Step count down to ${state.size}. Slot ${state.size} holds the top.`, { slot: state.size });
  const value = state.slots[state.size];
  state.slots[state.size] = null;
  record(2, `Copy ${value} out. The slot is free now.`, { deleted: state.size });
  const cap = state.slots.length;
  if (state.size > 0 && state.size === cap / 4) {
    resize(state, cap / 2);
    record(3, `Only ${state.size} of ${cap} slots are used: a quarter. Halve the array to ${cap / 2} and copy the rest across.`, { copied: true });
  } else {
    record(3, `${state.size} of ${cap} used. Not down to a quarter, so no resize.`);
  }
  record(4, `Return ${value}.`);
  return result('arrayStack', 'pop', steps, state, true, `Popped ${value}.`);
}

// ---------- linked queue ----------
function enqueue(input, value) {
  const { state, steps, record } = recorder(input);
  const id = newNode(state, value);
  record(0, `Create a new node holding ${value}.`, { newNode: id });
  if (!state.head) {
    state.head = id;
    record(1, 'The queue is empty, so the new node becomes the head.', { newNode: id });
  } else {
    state.nodes[state.tail].next = id;
    record(2, `Link the old tail (${state.nodes[state.tail].value}) to the new node. No walking: tail takes us straight there.`, { newNode: id });
  }
  state.tail = id;
  record(3, state.head === id
    ? 'Point tail at it too. The first node is both head and tail.'
    : `Move tail to the new node. ${value} is now at the back.`, { newNode: id });
  return result('queue', 'enqueue', steps, state);
}

function dequeue(input) {
  const { state, steps, record } = recorder(input);
  if (!state.head) {
    record(0, 'The queue is empty: underflow. We throw an error.');
    return result('queue', 'dequeue', steps, state, false, 'Underflow: the queue is empty.');
  }
  const old = state.head;
  const value = state.nodes[old].value;
  record(1, `Keep a pointer called old on the head node (${value}).`, { old });
  record(2, `Copy ${value} out before the node is deleted.`, { old });
  state.head = state.nodes[old].next;
  record(3, state.head ? `Move head to ${state.nodes[state.head].value}.` : 'Move head to nullptr.', { deleted: old });
  if (!state.head) {
    state.tail = null;
    record(4, 'The queue is now empty, so tail must become nullptr too. Otherwise it points at a deleted node.', { deleted: old });
  } else {
    record(4, 'head is not null, so tail stays where it is.', { deleted: old });
  }
  delete state.nodes[old];
  record(5, 'Delete the old node to free its memory.');
  record(6, `Return ${value}. First in, first out.`);
  return result('queue', 'dequeue', steps, state, true, `Dequeued ${value}.`);
}

function queuePeek(input) {
  const { state, steps, record } = recorder(input);
  if (!state.head) {
    record(0, 'The queue is empty, so there is no front.');
    return result('queue', 'peek', steps, state, false, 'Underflow: the queue is empty.');
  }
  const value = state.nodes[state.head].value;
  record(1, `The front is ${value}, at the head. Nothing changes.`, { found: state.head });
  return result('queue', 'peek', steps, state, true, `Front is ${value}.`);
}

// ---------- circular buffer ----------
function circEnqueue(input, value) {
  const { state, steps, record } = recorder(input);
  const cap = state.slots.length;
  if (state.count === cap) {
    record(0, `All ${cap} slots are used: overflow. This buffer has a fixed size, so we throw an error.`);
    return result('circular', 'enqueue', steps, state, false, 'Overflow: the queue is full.');
  }
  const rear = (state.front + state.count) % cap;
  const wrapped = state.front + state.count >= cap ? ' We ran past the end, so it wrapped around to the start.' : '';
  record(1, `rear = (${state.front} + ${state.count}) % ${cap} = ${rear}.${wrapped}`, { slot: rear });
  state.slots[rear] = value;
  record(2, `Write ${value} into slot ${rear}.`, { newSlot: rear });
  state.count++;
  record(3, `count is now ${state.count}.`, { newSlot: rear });
  return result('circular', 'enqueue', steps, state);
}

function circDequeue(input) {
  const { state, steps, record } = recorder(input);
  const cap = state.slots.length;
  if (state.count === 0) {
    record(0, 'The queue is empty: underflow. We throw an error.');
    return result('circular', 'dequeue', steps, state, false, 'Underflow: the queue is empty.');
  }
  const at = state.front;
  const value = state.slots[at];
  record(1, `Copy ${value} out of the front slot (${at}).`, { slot: at });
  state.slots[at] = null;
  state.front = (at + 1) % cap;
  record(2, `front = (${at} + 1) % ${cap} = ${state.front}. Nothing shifts: front just moves on.`, { deleted: at });
  state.count--;
  record(3, `count is now ${state.count}.`);
  record(4, `Return ${value}.`);
  return result('circular', 'dequeue', steps, state, true, `Dequeued ${value}.`);
}

// ---------- queue from two stacks ----------
function twoEnqueue(input, value) {
  const { state, steps, record } = recorder(input);
  state.inbox.push(value);
  record(0, `Push ${value} onto the in stack. Enqueue never touches out.`, { stack: 'inbox', index: state.inbox.length - 1 });
  return result('twoStacks', 'enqueue', steps, state);
}

function twoDequeue(input) {
  const { state, steps, record } = recorder(input);
  if (!state.inbox.length && !state.outbox.length) {
    record(0, 'Both stacks are empty: underflow. We throw an error.');
    return result('twoStacks', 'dequeue', steps, state, false, 'Underflow: the queue is empty.');
  }
  if (state.outbox.length) {
    record(1, `out is not empty, so its top (${state.outbox[state.outbox.length - 1]}) is already the oldest item. No transfer needed.`, { stack: 'outbox', index: state.outbox.length - 1 });
  } else {
    record(1, `out is empty. The oldest item (${state.inbox[0]}) is at the bottom of in, where we can't reach it.`, { stack: 'inbox', index: 0 });
    while (state.inbox.length) {
      const v = state.inbox.pop();
      state.outbox.push(v);
      record(2, `Pop ${v} from in and push it onto out.${state.inbox.length ? '' : ' in is empty now, and the order is reversed: the oldest item is on top of out.'}`, { stack: 'outbox', index: state.outbox.length - 1 });
    }
  }
  const value = state.outbox.pop();
  record(3, `Pop ${value} from out and return it. First in, first out.`);
  return result('twoStacks', 'dequeue', steps, state, true, `Dequeued ${value}.`);
}

export const operations = {
  stack: { push: stackPush, pop: stackPop, peek: stackPeek },
  arrayStack: { push: arrayPush, pop: arrayPop },
  queue: { enqueue, dequeue, peek: queuePeek },
  circular: { enqueue: circEnqueue, dequeue: circDequeue },
  twoStacks: { enqueue: twoEnqueue, dequeue: twoDequeue },
};

// Runs an operation by name on whatever structure the state is, the way lesson files describe them.
export function run(op, state, args = []) {
  const fn = operations[state.kind]?.[op];
  if (!fn) throw new Error(`Unknown operation: ${op} on ${state.kind}`);
  return fn(state, ...args);
}
