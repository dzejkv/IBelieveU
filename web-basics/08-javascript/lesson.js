// Week 8 of "Web Basics". Every value here was checked in headless Chrome in the lab
// (web-basics/lab/check-labs.sh, section 08: the expressions, and basket.html running js/basket.js).
import * as engine from '../../assets/web-basics-engine.js';
import { PREREQS } from '../lab/prereqs.js';

export default {
  id: 'web-basics-08', course: 'web-basics', notes: 'notes.md',
  title: 'JavaScript Fundamentals', week: 8, difficulty: 'Beginner', minutes: 15,

  // ---------- written lesson ----------
  objective: 'Add JavaScript to a page, store values in **variables**, predict what **operators** do with mixed types, write **functions**, **conditions** and **loops**, react to **events**, and handle **errors** with `try … catch`.',
  question: "What does `'2' + 1` give in JavaScript, and what does `'2' * 3` give?",
  explanation: `HTML is the content, CSS the look, and **JavaScript** the behaviour: it runs in the browser and can read and change the page while you use it. Put it in an **external file** and load it with \`<script src="js/basket.js"></script>\` at the **end of \`<body>\`** (or in \`<head>\` with \`defer\`), so the elements it looks for already exist. Inline \`onclick="…"\` attributes work too, but they mix behaviour into the HTML. To see what your code does, use \`console.log(value)\` and the **Console** in DevTools, or put text on the page with \`element.textContent\`.

A **variable** is a name for a value. Use \`const\` when the name will always point at the same value and \`let\` when it changes; the old \`var\` has confusing scope rules, so leave it in old tutorials. Names are case-sensitive (\`total\` and \`Total\` are different) and are usually written in camelCase.

Every value has a **type**: string, number, boolean, \`undefined\` (no value yet), \`null\` (empty on purpose), bigint and symbol are the **primitives**; everything else is an **object**. Operators look at the types. \`+\` with a string on either side **joins text**, so \`'2' + 1\` is \`'21'\`, while \`*\`, \`-\` and \`/\` turn strings into numbers, so \`'2' * 3\` is \`6\`. \`==\` converts types before comparing and \`===\` does not: use \`===\`. \`||\` takes the first **truthy** value, \`??\` only replaces \`null\` and \`undefined\`.

A **function** is named, reusable code that takes **parameters** and **returns** a value; an **arrow function** (\`total => total * 2\`) is a shorter way to write one. **if / else if / else** runs the first branch whose condition is true. A **for** loop repeats while its condition holds; \`continue\` skips to the next round and \`break\` leaves the loop. **Events** connect code to the user: \`button.addEventListener('click', fn)\` runs \`fn\` on every click. When something goes wrong, JavaScript **throws an error** that stops the script, unless a \`try … catch\` catches it.`,
  terms: [
    { term: 'Variable', def: 'A name for a value. `const` cannot be pointed at a new value; `let` can. Avoid `var`.' },
    { term: 'Type', def: 'The kind of value: string, number, boolean, undefined, null, bigint, symbol (the primitives), or object. `typeof x` tells you which.' },
    { term: 'Type coercion', def: 'JavaScript converting a value to another type on its own: `\'2\' * 3` → 6, `\'2\' + 1` → `\'21\'`, `2 == \'2\'` → true.' },
    { term: 'Truthy / falsy', def: 'In a condition, `0`, `\'\'`, `null`, `undefined`, `NaN` and `false` count as false (falsy); every other value counts as true.' },
    { term: 'Function', def: 'Reusable code with parameters and a `return` value. Arrow form: `const fee = total => total >= 20 ? 0 : 4;`.' },
    { term: 'Event listener', def: 'A function the browser calls when something happens: `el.addEventListener(\'click\', fn)`. Common events: click, input, change, submit, keydown, DOMContentLoaded.' },
    { term: 'Error', def: 'An object thrown when something fails. Its `name` says what kind: ReferenceError (unknown name), TypeError (wrong kind of value), SyntaxError (code that cannot be read), RangeError (a number out of range).' },
  ],
  diagrams: [{
    title: 'basketTotal(BASKET): the loop, round by round (observed in the lab)',
    steps: [
      { label: 'i = 0', sub: 'Rye: total = 0 + 3.5 × 2 = 7' },
      { label: 'i = 1', sub: 'Spelt: qty 0 → `continue`', kind: 'bad' },
      { label: 'i = 2', sub: 'Croissant: total = 7 + 1.5 × 3 = 11.5' },
      { label: 'i = 3', sub: '3 < 3 is false → return 11.5', kind: 'ok' },
    ],
  }],
  walkthroughIntro: 'Start the lab and open the basket page. Each row says what to do and what JavaScript does.',
  walkthrough: [
    { actor: 'You', screen: 'browser', action: 'Open `http://127.0.0.1:8260/basket.html`.', expected: '"Total: €11.50" and "Delivery: €2.00". JavaScript wrote both lines; they are empty in the HTML file.' },
    { actor: 'You', screen: 'DevTools · Console', action: "Press F12, open the Console and type `'2' + 1`, then `'2' * 3`, then `2 === '2'`.", expected: "`'21'` (joined as text), `6` (turned into numbers), `false` (a number is not a string)." },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `basketTotal(BASKET)`, then `deliveryFee(8)`, `deliveryFee(11.5)` and `deliveryFee(25)`.', expected: '`11.5`, then `4`, `2` and `0`. The page\'s own functions can be called from the Console.' },
    { actor: 'You', screen: 'browser', action: 'Click "Add a rye loaf" once.', expected: '"Total: €15.00", delivery still €2.00. The click listener added one rye (3.5) and wrote the lines again.' },
    { actor: 'You', screen: 'browser', action: 'Leave the quantity at 15 and click "Check". Then type 3 and click again.', expected: '"RangeError: Choose a whole number from 1 to 12", then "OK". The error was thrown and caught; the page kept working.' },
    { actor: 'You', screen: 'DevTools · Console', action: 'Type `totl + 1`.', expected: '`Uncaught ReferenceError: totl is not defined`: a typo in a name.' },
  ],
  behind: {
    title: 'Under the hood',
    excerpts: [
      { label: 'JavaScript · lab/site/js/basket.js (the loop)', text: `function basketTotal(items) {
    let total = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].qty === 0) continue;
        total += items[i].price * items[i].qty;
    }
    return total;
}` },
      { label: 'JavaScript · an arrow function with if / else if / else', text: `const deliveryFee = total => {
    if (total >= 20) return 0;
    else if (total >= 10) return 2;
    else return 4;
};` },
      { label: 'JavaScript · an event, and an error that is caught', text: `document.getElementById('check').addEventListener('click', () => {
    try {
        checkQty(Number(document.getElementById('qty').value));
        msg.textContent = 'OK';
    } catch (err) {
        msg.textContent = \`\${err.name}: \${err.message}\`;
    }
});` },
    ],
    tables: [
      { caption: 'What the Console answered (observed in the lab)', head: ['Expression', 'Result', 'typeof'], rows: [["`'2' + 1`", "`'21'`", 'string'], ["`'2' * 3`", '`6`', 'number'], ['`0.1 + 0.2`', '`0.30000000000000004`', 'number'], ["`2 == '2'`", '`true`', 'boolean'], ["`2 === '2'`", '`false`', 'boolean'], ['`0 || 5`', '`5`', 'number'], ['`0 ?? 5`', '`0`', 'number'], ['`typeof null`', "`'object'`", 'string'], ['`const price = 2.5; price = 3`', 'TypeError: Assignment to constant variable.', '—'], ['`let total = 0; totl + 1`', 'ReferenceError: totl is not defined', '—']] },
      { caption: 'Loops', head: ['Loop', 'Use it for'], rows: [['`for (let i = 0; i < n; i++)`', 'counting, or when you need the index'], ['`for (const x of array)`', 'every value of an array (or string, Set, Map)'], ['`for (const key in object)`', 'every property name of an object'], ['`while (condition)`', 'repeat while something is true; may run 0 times'], ['`do { … } while (condition)`', 'like while, but always runs at least once']] },
      { caption: 'Operators', head: ['Kind', 'Operators'], rows: [['Arithmetic', '`+ - * / % **`, `++ --`'], ['Assignment', '`= += -= *= /=`, `??=` (assign only if null or undefined)'], ['Comparison', '`=== !== > < >= <=` (avoid `==` and `!=`)'], ['Logical', '`&&` (and), `||` (or), `!` (not), `??` (null or undefined → default)'], ['Type', '`typeof x`, `x instanceof Date`']] },
    ],
  },
  lab: {
    prerequisites: [...PREREQS],
    start: { head: ['In js/basket.js', 'What it holds'], rows: [['`BASKET`', 'Rye 3.5 × 2, Spelt 4 × 0, Croissant 1.5 × 3'], ['`basketTotal(items)`', 'a for loop with `continue`'], ['`deliveryFee(total)`', 'an arrow function: free from 20, 2 from 10, otherwise 4'], ['`checkQty(qty)`', 'throws a RangeError outside 1–12']] },
    steps: [
      { actor: 'You', do: 'Before opening the page, work out `basketTotal(BASKET)` on paper, round by round, and the delivery fee for it.', predict: 'Does Spelt add anything to the total?' },
      { actor: 'You', do: 'Open `basket.html` and compare with the two lines on the page. Then call `deliveryFee` in the Console with 8, 11.5 and 25.' },
      { actor: 'You', do: 'Predict each Console result in the table under "Under the hood", then type them one by one.', predict: "What type is `'2' + 1`?" },
      { actor: 'You', do: 'Click "Add a rye loaf" once and work out the new total before you look.' },
      { actor: 'You', do: 'Click "Check" with 15, then with 3.' },
    ],
    expected: [
      { head: ['Call or action', 'Result'], rows: [['`basketTotal(BASKET)`', '`11.5` (Rye 7 + Croissant 4.5; Spelt skipped)'], ['`deliveryFee(8)`, `(11.5)`, `(25)`', '`4`, `2`, `0`'], ['Page after loading', 'Total: €11.50 · Delivery: €2.00'], ['After one click on "Add a rye loaf"', 'Total: €15.00 · Delivery: €2.00'], ['"Check" with 15', 'RangeError: Choose a whole number from 1 to 12'], ['"Check" with 3', 'OK']] },
    ],
    explain: 'Spelt has `qty` 0, so `continue` skips it and the loop adds only 3.5 × 2 and 1.5 × 3. 11.5 is at least 10 but below 20, so the second branch returns 2. A third rye makes 10.5 + 4.5 = 15, still in the €2 band. `toFixed(2)` turns 11.5 into the text "11.50" for display.',
  },
  checks: [
    { predict: true, q: "What does `'2' + 1` give?", options: ['`3`', "`'21'`", '`NaN`'], answer: 1, why: '`+` with a string on either side joins text. The lab\'s Console answered `\'21\'`, of type string.' },
    { q: 'Which keyword should you use for a variable whose value changes?', options: ['`const`', '`let`', '`var`'], answer: 1, why: '`const` cannot be reassigned; `var` is the old keyword with confusing scope.' },
    { q: 'What does `0 ?? 5` give?', options: ['`0`', '`5`', '`true`'], answer: 0, why: '`??` only replaces null and undefined. 0 is a real value. (`0 || 5` gives 5.)' },
  ],
  misconception: {
    myth: '`==` and `===` are the same; one is just shorter.',
    truth: '`==` converts both sides to the same type first, which gives surprises: `2 == \'2\'` and `0 == \'\'` are both true. `===` checks type and value without converting: `2 === \'2\'` is false. Use `===` and `!==`, and convert on purpose with `Number(…)` when a value comes from a form.',
  },

  // ---------- animated walkthrough ----------
  engine,
  sourceFile: '../lab/site/js/basket.js',
  objectives: [
    'Predict what +, *, ==, ===, || and ?? do with mixed types.',
    'Choose const or let, and read the error when it goes wrong.',
    'Trace a for loop with continue, round by round.',
    'Follow if / else if / else and connect code to a click.',
  ],
  segments: [
    {
      id: 'behaviour', title: 'JavaScript is the behaviour', setup: { kind: 'expr', set: 'basics' },
      say: [
        'HTML is the content, CSS is the look, and JavaScript is the behaviour. It runs in the browser and can change the page while you use it.',
        'Crumb\'s basket page loads one script at the end of the body. First, let\'s try some expressions in the Console.',
      ],
      beginner: ['An expression is any piece of code that gives a value, like 2 plus 3.'],
      outcome: 'JavaScript runs in the browser; the Console shows each value.',
    },
    {
      id: 'join', title: 'Strings and numbers', setup: { kind: 'expr', set: 'basics' },
      say: ['What is the string 2, plus the number 1?'],
      run: { op: 'evaluate', args: [0] },
      after: ['Times, minus and divide only work on numbers, so the string 2 times 3 is 6. Only plus joins text.'],
      outcome: "'2' + 1 is '21'; '2' * 3 is 6.",
    },
    {
      id: 'equal', title: 'Two kinds of equals', setup: { kind: 'expr', set: 'basics', after: [['evaluate', 3]] },
      say: ['Double equals said true. Now triple equals.'],
      run: { op: 'evaluate', args: [4] },
      after: ['Double equals converts first, triple equals never does. Always use triple equals.'],
      outcome: "2 == '2' is true; 2 === '2' is false.",
    },
    {
      id: 'default', title: 'A default value', setup: { kind: 'expr', set: 'basics', after: [['evaluate', 5]] },
      say: ['Or gave 5, because 0 counts as false. What does the double question mark give?'],
      run: { op: 'evaluate', args: [6] },
      after: ['Use the double question mark for defaults when 0 or an empty string are real answers, like a quantity of 0.'],
      beginner: ['Falsy values are 0, an empty string, null, undefined, NaN and false. Everything else is truthy.'],
      outcome: '0 || 5 is 5; 0 ?? 5 is 0.',
    },
    {
      id: 'const', title: 'const, and an error', setup: { kind: 'expr', set: 'basics' },
      say: ['const promises the name never points at a new value. What if we try anyway?'],
      run: { op: 'evaluate', args: [8] },
      after: ['The error\'s name tells you the kind of problem. A TypeError is the wrong kind of action, a ReferenceError is a name that does not exist.'],
      outcome: 'Reassigning a const throws a TypeError.',
    },
    {
      id: 'loop', title: 'A loop adds up the basket', setup: { kind: 'basket' },
      say: ['Now real code from the page. basketTotal walks through the basket with a for loop.'],
      run: { op: 'total', args: [] },
      after: ['The loop runs while i is less than the length. continue skipped Spelt; break would have stopped the loop completely.'],
      code: { fn: 'function basketTotal(items) {' },
      outcome: 'basketTotal(BASKET) = 7 + 4.5 = 11.5; Spelt is skipped.',
    },
    {
      id: 'branches', title: 'if, else if, else', setup: { kind: 'fee' },
      say: ['Delivery costs 4 euros, 2 from 10 euros, and nothing from 20. deliveryFee is an arrow function. Let\'s call it with 11.5.'],
      run: { op: 'fee', args: [1] },
      after: ['Only the first true branch runs, and return leaves the function at once. So the order of the checks matters.'],
      code: { fn: 'const deliveryFee = total => {' },
      outcome: 'deliveryFee(11.5) = 2.',
    },
    {
      id: 'events', title: 'Events', setup: { kind: 'basket' },
      say: [
        'Code that runs once is not enough. addEventListener tells the browser: when this button is clicked, run this function.',
        'The rye button adds one loaf and writes the total again. After one click the page says 15 euros.',
      ],
      code: { fn: "document.getElementById('add-rye').addEventListener('click', () => {" },
      outcome: 'el.addEventListener(\'click\', fn) runs fn on every click.',
    },
    {
      id: 'errors', title: 'Throwing and catching', setup: { kind: 'basket' },
      say: [
        'checkQty throws a RangeError when a quantity makes no sense. An error that nobody catches stops the script.',
        'The Check button calls it inside try. The catch part receives the error and shows its name and message, and the page keeps working.',
      ],
      code: { fn: 'function checkQty(qty) {' },
      outcome: 'throw stops normal flow; try … catch handles it.',
    },
    {
      id: 'summary', title: 'Summary', setup: { kind: 'basket' },
      say: [
        "Let's sum up.",
        'Use const, or let when the value changes. Know your types: plus joins strings, and triple equals never converts.',
        'A for loop repeats while its condition is true, and if, else if, else runs only the first true branch.',
        'Events connect your code to clicks, and try and catch keep an error from stopping the page. Well done.',
      ],
      outcome: 'const/let; types; loops; branches; events; try … catch.',
    },
  ],
  quiz: [
    { q: "What is '2' * 3?", options: ["'23'", '6', "'222'", 'NaN'], answer: 1, why: '* turns the string into a number. Only + joins text.' },
    { q: 'Which comparison is false?', options: ["2 == '2'", "2 === '2'", '2 === 2', "'2' === '2'"], answer: 1, why: '=== compares type too, and a number is not a string.' },
    { q: 'In basketTotal, what does continue do when qty is 0?', options: ['Ends the loop', 'Skips the rest of this round and goes to the next i', 'Returns 0', 'Throws an error'], answer: 1, why: 'continue skips one round; break would end the loop.' },
    { q: 'deliveryFee(25) checks total >= 20 first. What does it return?', options: ['0', '2', '4', 'All three'], answer: 0, why: 'The first true branch returns 0 and the function ends. The lab returned 0.' },
    { q: 'What happens when an error is thrown inside try?', options: ['The page reloads', 'The catch block runs and the script continues', 'Nothing', 'The browser fixes it'], answer: 1, why: 'catch receives the error object, with its name and message.' },
  ],
  predict: {
    setup: { kind: 'fee' },
    run: { op: 'fee', args: [0] },
    pauseAtLine: 0,
    question: 'deliveryFee(8): which value comes back?',
    options: ['4: neither check is true, so else runs', '2: 8 is close to 10', '0: the first branch'],
    answer: 0,
    why: '8 >= 20 is false and 8 >= 10 is false, so the else branch returns 4. The lab returned 4.',
  },
  playground: {
    kinds: [
      { label: 'expressions', setup: { kind: 'expr', set: 'basics' } },
      { label: 'basket loop', setup: { kind: 'basket' } },
      { label: 'delivery fee', setup: { kind: 'fee' } },
    ],
  },
};
