// The narrated Stacks and Queues lesson. Same schema as dsa/02-linked-list/lesson.js, plus:
//   engine:     the stack/queue engine (Week 2 uses the linked list engine by default)
//   setup:      { kind, values, capacity?, front? }  (see create() in assets/stack-queue-engine.js)
//   code.file:  which header the code reference is in (defaults to sourceFile)
//   playground: the structures the playground can switch between
import * as engine from '../../assets/stack-queue-engine.js';

const stack = { kind: 'stack', values: [3, 7, 1] };   // pushed 3, then 7, then 1: 1 is on top
const queue = { kind: 'queue', values: [3, 7, 1] };   // 3 arrived first, so 3 is at the front

export default {
  id: 'dsa-03-stacks-queues',
  course: 'dsa',
  week: 3,
  title: 'Stacks and Queues',
  difficulty: 'Beginner',
  minutes: 15,
  engine,
  sourceFile: 'Stack.h',
  objectives: [
    'Explain LIFO and FIFO, and name real uses of stacks and queues.',
    'Build a stack on a linked list and trace push, pop and peek in O(1).',
    'Explain why a resizing array doubles when full and halves at a quarter full (amortized O(1)).',
    'Build a linked queue with a tail pointer, and handle the last-node case correctly.',
    'Trace a circular buffer wrapping around with the modulo operator.',
  ],
  segments: [
    {
      id: 'lifo', title: 'What a stack is', setup: stack,
      say: [
        "Hi, I'm Jenny. Today you'll learn stacks and queues: two structures you can only use at their ends.",
        'A stack is like a pile of plates. You put new plates on top, and you take plates off the top.',
        'So the last thing in is the first thing out. We call that LIFO.',
        "This stack is just last week's linked list. Its head is called top.",
      ],
      beginner: ['We pushed 3, then 7, then 1. So 1 is on top and comes out first.'],
      code: { fn: 'Node* top' },
      outcome: 'A stack is LIFO; on a linked list, top is the head.',
    },
    {
      id: 'push', title: 'Push', setup: stack,
      say: ['Push is exactly add to front from last week. Let us push 9.'],
      run: { op: 'push', args: [9] },
      after: ['Two pointer changes, however tall the stack is. Push is O of 1.'],
      code: { fn: 'void push' },
      outcome: 'push = add_to_front: link the new node first, then move top. O(1).',
    },
    {
      id: 'pop', title: 'Pop', setup: stack,
      say: ['Pop takes the top node off. Watch the order: we copy the data out before the node is deleted.'],
      run: { op: 'pop' },
      after: [
        'That is why pop returns a copy, by value. A reference would point into memory we just freed.',
        'Pop is remove from front, so it is O of 1 too.',
      ],
      code: { fn: 'Data pop' },
      outcome: 'pop = remove_from_front, copying the value out before delete. O(1).',
    },
    {
      id: 'peek', title: 'Peek, underflow and overflow', setup: stack,
      say: ['Peek looks at the top without taking it off.'],
      run: { op: 'peek' },
      after: [
        'Popping or peeking an empty stack is called underflow. Our code throws an error instead of reading garbage.',
        'A stack with a fixed size has the opposite problem when it is full: overflow.',
      ],
      code: { fn: 'const Data& peek' },
      outcome: 'peek reads the top. Empty stack: underflow. Full fixed stack: overflow.',
    },
    {
      id: 'uses', title: 'Where stacks show up', setup: stack,
      say: [
        'Stacks are everywhere.',
        'When your program calls a function, it is pushed onto the call stack. When it returns, it is popped.',
        'Undo, and the browser back button, pop your most recent action.',
        'Depth first search and backtracking push each choice, and pop to go back.',
        'Bracket matching: push every opening bracket, and pop one for each closing bracket. They must match.',
        'Even the pegs in the Towers of Hanoi are stacks. Moving n disks takes 2 to the power n, minus 1, moves.',
      ],
      beginner: ['For three disks, that is 2 times 2 times 2, minus 1: seven moves.'],
      outcome: 'Call stack, undo/back, DFS and backtracking, bracket matching, Towers of Hanoi.',
    },
    {
      id: 'array-stack', title: 'A stack in a resizing array', setup: { kind: 'arrayStack', values: [3, 7], capacity: 2 },
      say: [
        'A stack can also live in an array. The top is the last used slot.',
        'This array has room for two, and it is full. Let us push 1.',
      ],
      beginner: ['An array cannot grow in place, because the memory right after it may already be in use.'],
      run: { op: 'push', args: [1] },
      after: [
        'Copying is O of N, but doubling makes it rare. On average, each push is O of 1. We call that amortized O of 1.',
      ],
      code: { fn: 'void push', file: 'ArrayStack.h' },
      outcome: 'Double when full: the occasional O(N) copy averages out to O(1) per push.',
    },
    {
      id: 'shrink', title: 'Shrinking at a quarter', setup: { kind: 'arrayStack', values: [3, 7, 1], capacity: 8 },
      say: [
        'When a stack empties out, we shrink the array, but only when it is a quarter full.',
        'This array has 8 slots and 3 are used. Let us pop.',
      ],
      run: { op: 'pop' },
      after: [
        'Why a quarter and not a half? At half, one push would double the array and the next pop would halve it again.',
        'Every single operation would copy everything. That is called thrashing.',
      ],
      code: { fn: 'Data pop', file: 'ArrayStack.h' },
      outcome: 'Halve at 1/4 full, never at 1/2, so push/pop on the boundary does not thrash.',
    },
    {
      id: 'fifo', title: 'What a queue is', setup: queue,
      say: [
        'A queue is the opposite. Think of a line at a shop: you join at the back and leave from the front.',
        'The first one in is the first one out. We call that FIFO.',
        'As a linked list, a queue keeps two pointers: head at the front, and tail at the back.',
      ],
      code: { fn: 'Node* tail', file: 'Queue.h' },
      outcome: 'A queue is FIFO: dequeue at the head, enqueue at the tail.',
    },
    {
      id: 'enqueue', title: 'Enqueue', setup: queue,
      say: ['To enqueue, we link the new node after the tail. Let us add 4.'],
      run: { op: 'enqueue', args: [4] },
      after: ['Without a tail pointer, we would walk the whole list to find the end: O of N. With it, enqueue is O of 1.'],
      code: { fn: 'void enqueue', file: 'Queue.h' },
      outcome: 'The tail pointer makes enqueue O(1).',
    },
    {
      id: 'dequeue', title: 'Dequeue', setup: queue,
      say: ['Dequeue removes from the head, just like pop.'],
      run: { op: 'dequeue' },
      after: ['Copy the value, move head, delete the old node. O of 1.'],
      code: { fn: 'Data dequeue', file: 'Queue.h' },
      outcome: 'dequeue = remove_from_front. O(1).',
    },
    {
      id: 'last-node', title: 'The classic bug: the last node', setup: { kind: 'queue', values: [4] },
      say: [
        'Now the edge case that catches almost everyone: dequeuing the last node.',
        'With one node, head and tail point at the same node.',
      ],
      run: { op: 'dequeue' },
      after: [
        'head became null, so tail had to become null too.',
        'Forget that one line, and tail points at freed memory. The next enqueue writes into it.',
      ],
      code: { fn: 'Data dequeue', file: 'Queue.h' },
      outcome: 'When the queue empties, set tail = nullptr as well.',
    },
    {
      id: 'circular', title: 'A queue in a circular array', setup: { kind: 'circular', values: [3, 7, 1], capacity: 5, front: 2 },
      say: [
        'A queue in a plain array has a problem: removing from the front would shift everything left. That is O of N.',
        'Instead, we let front move forward, and treat the array as a circle.',
        'Here front is at slot 2, and three slots are used. Let us enqueue 4.',
      ],
      beginner: ['The percent sign is the modulo operator: the remainder after dividing. 5 modulo 5 is 0.'],
      run: { op: 'enqueue', args: [4] },
      after: ['The rear wrapped around to slot 0. Nothing ever shifts, so enqueue and dequeue are both O of 1.'],
      code: { fn: 'void enqueue', file: 'CircularQueue.h' },
      outcome: 'Circular buffer: rear = (front + count) % capacity. O(1), no shifting.',
    },
    {
      id: 'two-stacks', title: 'A queue made of two stacks', setup: { kind: 'twoStacks', values: [3, 7, 1] },
      say: [
        'One more idea: you can build a queue out of two stacks, called in and out.',
        'Enqueue always pushes onto in. Here 3, then 7, then 1 arrived, so 3 is the oldest.',
        'To dequeue we need 3, but it is at the bottom of in. Watch what happens.',
      ],
      beginner: ['Remember, a stack only lets us take from the top. We cannot reach the bottom directly.'],
      run: { op: 'dequeue' },
      after: [
        'Moving everything from in to out reversed the order, so the oldest item ended up on top of out.',
        'The next dequeues just pop from out. We only move items again once out is empty.',
        'Each item is moved at most once, so dequeue is O of 1 amortized, like the resizing array.',
        'Now try the opposite on your own: a stack built from two queues. The same reversing idea is the key.',
      ],
      outcome: 'Queue from two stacks: push to in; when out is empty, move all of in to out. O(1) amortized.',
    },
    {
      id: 'relatives', title: 'Priority queues and deques', setup: queue,
      say: [
        'Two relatives you will meet again.',
        'A priority queue lets the most important item out first, not the oldest. We will build one with a heap in week 9.',
        'A deque, a double ended queue, lets you add and remove at both ends. A doubly linked list does that in O of 1.',
        'With a deque you can check a palindrome: compare the two ends, remove them, and repeat until you meet in the middle.',
      ],
      outcome: 'Priority queue: best first (heaps, Week 9). Deque: both ends (palindrome check).',
    },
    {
      id: 'summary', title: 'Summary', setup: stack,
      say: [
        'Let us sum up.',
        'A stack is last in, first out. Push, pop and peek all work at the top.',
        'A queue is first in, first out. Enqueue at the tail, dequeue at the head.',
        'On a linked list, every one of these is O of 1. In an array, the stack resizes and the queue goes in a circle.',
        'And remember the two classic bugs: copy the data before you delete, and reset tail when the queue empties. Well done.',
      ],
      outcome: 'Stack LIFO, queue FIFO, all O(1). Copy before delete; reset tail.',
    },
  ],
  quiz: [
    {
      q: 'You push 1, then 2, then 3 onto an empty stack, and pop once. What comes out?',
      options: ['1', '2', '3', 'Nothing: you must peek first'],
      answer: 2,
      why: 'Last in, first out: 3 went in last, so it comes out first.',
    },
    {
      q: 'Why does pop return the value by copy, not by reference?',
      options: ['The node is deleted, so a reference would point into freed memory', 'Copies are always faster', 'Templates cannot return references', 'So that pop is O(1)'],
      answer: 0,
      why: 'pop deletes the node. A reference to its data would dangle the moment pop returns.',
    },
    {
      q: 'A linked queue holds one node and you dequeue it. What else must happen?',
      options: ['head = tail', 'tail = nullptr', 'Nothing: the destructor handles it', 'tail->next = nullptr'],
      answer: 1,
      why: 'Otherwise tail still points at the deleted node, and the next enqueue writes through it.',
    },
    {
      q: 'Why does the array stack halve at a quarter full instead of at half full?',
      options: ['To avoid thrashing: resizing on every push and pop at the boundary', 'A quarter is faster to compute', 'To save the most memory', 'Halving at half is not allowed in C++'],
      answer: 0,
      why: 'At half, one push doubles and the next pop halves, copying all N elements each time.',
    },
    {
      q: 'A circular queue has capacity 5, front = 3 and count = 4. Where does the next enqueue go?',
      options: ['Slot 7', 'Slot 0', 'Nowhere: it is full', 'Slot 2'],
      answer: 3,
      why: 'rear = (front + count) % capacity = (3 + 4) % 5 = 2. One slot is still free.',
    },
    {
      q: 'A queue made of two stacks has in = [5, 6] (6 on top) and out empty. You dequeue. What comes out, and what is left in out?',
      options: ['6; out is empty', '5; out holds 6', '5; out holds 5 and 6', '6; out holds 5'],
      answer: 1,
      why: 'out is empty, so pop 6 then 5 from in onto out. Now 5 is on top of out: pop it. 6 stays in out for the next dequeue.',
    },
  ],
  predict: {
    setup: { kind: 'queue', values: [4] },
    run: { op: 'dequeue' },
    pauseAtLine: 3,
    question: 'head just became nullptr. tail still points at the node we are about to delete. What must happen before the delete?',
    options: ['tail = nullptr', 'Nothing: tail is still the last node'],
    answer: 0,
    why: 'The queue is empty now, so tail must be null too. Otherwise it dangles, and the next enqueue writes into freed memory.',
  },
  playground: {
    kinds: [
      { label: 'linked stack', setup: stack },
      { label: 'array stack', setup: { kind: 'arrayStack', values: [3, 7], capacity: 2 } },
      { label: 'linked queue', setup: queue },
      { label: 'circular queue', setup: { kind: 'circular', values: [3, 7, 1], capacity: 5 } },
      { label: 'queue from two stacks', setup: { kind: 'twoStacks', values: [3, 7, 1] } },
    ],
  },
};
