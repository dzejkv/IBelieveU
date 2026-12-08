// The engine for "Systems Analysis & Design": a small model of the analyst's tools. Each operation returns
// the exact steps to show ({ state, roles, text, line }) and never touches the screen, like the DSA engines.
// It is not a UML tool: it knows a fixed set of operations, described as data, and tests/sad-engine.test.mjs
// checks every result against numbers worked out by hand.
//
// Two kinds of state:
//   tables { kind: 'db', scenario, tables: [{ name, cols: [{ name }], rows, show }], output }   → TableView
//   model  { kind: 'model', scenario, w, h, nodes: [{ id, type, x, y, label, ... }], edges: [{ from, to, type, ... }] } → ModelView
// Roles: tables { rows: { table: { i: 'scan'|'match'|'skip'|'reject'|'new' } }, out: {} }
//        model  { nodes: { id: 'scan'|'match'|'reject'|'done' }, edges: { i: 'scan'|'match'|'reject'|'new' }, tokens: [id] }

const clone = x => structuredClone(x);

export function create(setup = {}) {
  if (setup.model) return { kind: 'model', scenario: setup.kind || 'model', ...clone(setup.model) };
  return {
    kind: 'db', scenario: setup.kind || 'tables', output: null, index: null,
    tables: clone(setup.tables || []).map(t => ({ cols: t.show.map(name => ({ name })), ...t })),
  };
}

// Nothing in this course grows without limit, so the playground's element cap never applies.
export const toArray = () => [];

function recorder(state, op, title, pseudocode) {
  const r = {
    op, title, heading: title, pseudocode, state, steps: [], ok: true, message: '',
    complexity: { time: '–', space: '–', why: '' },
    step(text, line, roles = {}) { r.steps.push({ state: clone(state), roles: clone(roles), text, line }); },
  };
  return r;
}

const tableOf = (s, name) => { const t = s.tables.find(x => x.name === name); if (!t) throw new Error(`no table ${name}`); return t; };
const showCol = (t, col) => { if (!t.show.includes(col)) { t.show = [...t.show, col]; t.cols = [...t.cols, { name: col }]; } };
const marks = (table, i, mark) => ({ rows: { [table]: { [i]: mark } } });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const nameOf = n => n.label.replace(/\n/g, ' ');   // diagram labels may wrap; narration reads them on one line
const fixed = (n, d) => (Math.round(n * 10 ** d) / 10 ** d).toFixed(d);

// ---------- money: the cost-benefit arithmetic, exported so the tests can check it on its own ----------
export function cashflowNumbers(rows, rate) {
  let cum = 0, breakEven = null;
  const years = rows.map((r, i) => {
    const costs = r.development + r.operations, net = r.benefits - costs, before = cum;
    cum += net;
    if (breakEven === null && before < 0 && cum >= 0) breakEven = i + (-before) / net;
    return { ...r, costs, net, cumulative: cum, present: net / (1 + rate) ** (i + 1) };
  });
  const benefits = years.reduce((s, y) => s + y.benefits, 0), costs = years.reduce((s, y) => s + y.costs, 0);
  return { years, benefits, costs, roi: (benefits - costs) / costs, breakEven, npv: years.reduce((s, y) => s + y.present, 0) };
}

const OPS = {
  show(s, { text = '' }) {
    const r = recorder(s, 'show', 'Look', []);
    r.step(text, null);
    return r;
  },

  // Walks the rows one by one and answers each with the first question that fits (a decision list).
  // tests: [{ ask, when: { field: value }, then }], otherwise: the answer when no question fits.
  classify(s, { table, col, tests, otherwise, only, title }) {
    const t = tableOf(s, table);
    const r = recorder(s, 'classify', title || `Classify: ${col}`, ['read the next row', ...tests.map(x => `${x.ask} → ${x.then}`), `none of these → ${otherwise}`]);
    showCol(t, col);
    const idx = only ? [only - 1] : t.rows.map((_, i) => i);
    const counts = {};
    for (const i of idx) {
      const row = t.rows[i];
      r.step(`Row ${i + 1}: "${row[t.show[0]]}".`, 0, marks(table, i, 'scan'));
      const k = tests.findIndex(x => Object.entries(x.when).every(([f, v]) => row[f] === v));
      row[col] = k >= 0 ? tests[k].then : otherwise;
      counts[row[col]] = (counts[row[col]] || 0) + 1;
      const said = k >= 0 ? `${tests[k].ask} Yes, so: ${row[col]}.` : `None of the questions fits, so: ${row[col]}.`;
      r.step(row.why ? `${said} ${row.why}` : said, k >= 0 ? k + 1 : tests.length + 1, marks(table, i, 'match'));
    }
    s.output = { title: 'Totals', cols: [col, 'rows'], rows: Object.entries(counts).map(([k, n]) => ({ [col]: k, rows: n })) };
    r.step(`Totals: ${Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(', ')}.`, null);
    r.complexity = { time: `${plural(idx.length, 'row')} read`, space: plural(Object.keys(counts).length, 'answer'), why: 'The questions are asked in order; the first one that fits decides.' };
    r.result = counts;
    return r;
  },

  // A cost-benefit analysis: net and cumulative cash flow per year, then ROI, break-even and NPV.
  cashflow(s, { table, rate = 0.1 }) {
    const t = tableOf(s, table);
    const pct = Math.round(rate * 100);
    const r = recorder(s, 'cashflow', 'Cost-benefit analysis', ['net = benefits − costs', 'cumulative = running total of net', 'ROI = (total benefits − total costs) ÷ total costs', 'break-even = when the cumulative turns positive', `NPV = sum of net ÷ (1 + ${pct}%)^year`]);
    const n = cashflowNumbers(t.rows, rate);
    for (const c of ['costs', 'net', 'cumulative']) showCol(t, c);
    n.years.forEach((y, i) => {
      Object.assign(t.rows[i], { costs: y.costs, net: y.net });
      r.step(`Year ${y.year}: ${y.benefits} in benefits, ${y.costs} in costs, so the net cash flow is ${y.net}.`, 0, marks(table, i, 'scan'));
      t.rows[i].cumulative = y.cumulative;
      const turned = y.cumulative >= 0 && (i === 0 || n.years[i - 1].cumulative < 0);
      r.step(`Running total after year ${y.year}: ${y.cumulative}.${turned ? ' It just turned positive.' : ''}`, 1, marks(table, i, y.cumulative >= 0 ? 'match' : 'reject'));
    });
    const out = [];
    const add = (result, value) => { out.push({ result, value }); s.output = { title: 'Results', cols: ['result', 'value'], rows: [...out] }; };
    add('ROI', `${fixed(n.roi * 100, 1)}%`);
    r.step(`ROI: (${n.benefits} − ${n.costs}) ÷ ${n.costs} = ${fixed(n.roi * 100, 1)}%.${n.roi > 0 ? ' Positive: it earns more than it costs.' : ' Negative: it costs more than it earns.'}`, 2, { out: { 0: 'new' } });
    add('Break-even', n.breakEven === null ? 'not reached' : `${fixed(n.breakEven, 2)} years`);
    const k = n.breakEven === null ? -1 : Math.ceil(n.breakEven) - 1;
    r.step(n.breakEven === null ? 'The running total never turns positive: no break-even in this period.'
      : `Break-even: ${k} full year${k === 1 ? '' : 's'}, plus ${-n.years[k - 1].cumulative} ÷ ${n.years[k].net} of year ${k + 1}: ${fixed(n.breakEven, 2)} years.`, 3, { out: { 1: 'new' } });
    add('NPV', fixed(n.npv, 1));
    r.step(`NPV at ${pct}%: ${n.years.map(y => fixed(y.present, 1)).join(' + ')} = ${fixed(n.npv, 1)}. Future money counts for less, so NPV is below the plain total of ${n.benefits - n.costs}.`, 4, { out: { 2: 'new' } });
    r.complexity = { time: plural(n.years.length, 'year'), space: '3 results', why: 'Positive ROI and NPV and an early break-even are good signs; intangible benefits are listed apart.' };
    r.result = n;
    return r;
  },

  // Duration analysis: work time vs elapsed time, then the same steps with the independent ones in parallel.
  duration(s, { table, elapsedHours, parallel = false }) {
    const t = tableOf(s, table);
    const r = recorder(s, 'duration', parallel ? 'Duration analysis, in parallel' : 'Duration analysis', ['work = add up every step', 'elapsed = days × 8 hours × 60 minutes', 'ratio = elapsed ÷ work', 'in parallel: the longest of the independent steps counts once']);
    let work = 0;
    t.rows.forEach((row, i) => { work += row.minutes; r.step(`${row.step}: ${row.minutes} minutes of real work. Total so far: ${work}.`, 0, marks(table, i, 'scan')); });
    const elapsed = elapsedHours * 60, ratio = elapsed / work;
    s.output = { title: 'Times', cols: ['measure', 'minutes'], rows: [{ measure: 'work', minutes: work }, { measure: 'elapsed', minutes: elapsed }] };
    r.step(`Elapsed: ${elapsedHours} working hours = ${elapsed} minutes, for ${work} minutes of work. That is ${fixed(ratio, 0)} times longer: the case mostly waits.`, 2, { out: { 1: 'reject' } });
    let chain = work;
    if (parallel) {
      const group = t.rows.map((row, i) => [row, i]).filter(([row]) => row.independent);
      const longest = Math.max(...group.map(([row]) => row.minutes));
      chain = work - group.reduce((sum, [row]) => sum + row.minutes, 0) + longest;
      s.output.rows.push({ measure: 'longest chain', minutes: chain });
      r.step(`${group.map(([row]) => row.step).join(' and ')} need nothing from each other, so they run at once. The longest takes ${longest} minutes, and the chain drops to ${chain}. The work itself is still ${work}.`, 3,
        { rows: { [table]: Object.fromEntries(group.map(([, i]) => [i, 'match'])) }, out: { 2: 'new' } });
    }
    r.complexity = { time: `${work} min of work`, space: `${fixed(ratio, 0)}× longer elapsed`, why: 'A big gap means a fragmented process: integrate or parallelize.' };
    r.result = { work, elapsed, ratio, chain };
    return r;
  },

  // When does a missed requirement surface? At the first month in which users see working software.
  timeline(s, { table, approach, demo }) {
    const t = tableOf(s, table);
    const r = recorder(s, 'timeline', `When is the mistake found? (${approach})`, ['each month: do users see working software?', 'yes: they spot the missed requirement now']);
    let found = null;
    for (const [i, row] of t.rows.entries()) {
      if (row[demo]) { found = row.month; r.step(`Month ${row.month}: ${row[approach]}. Users try working software and say what is missing.`, 1, marks(table, i, 'match')); break; }
      r.step(`Month ${row.month}: ${row[approach]}. Nothing to try yet, so the missed requirement stays hidden.`, 0, marks(table, i, 'skip'));
    }
    s.output = { title: 'Result', cols: ['approach', 'found in month'], rows: [{ approach, 'found in month': found ?? 'never' }] };
    r.step(found === 1 ? 'Found after one month, while it is still cheap to change.' : `Found in month ${found}. Everything built before it was built on the wrong idea.`, null, { out: { 0: found === 1 ? 'match' : 'reject' } });
    r.result = found;
    return r;
  },

  // Polymorphism: one message to several objects; each class answers in its own way (dynamic binding).
  send(s, { table, message, methods }) {
    const t = tableOf(s, table);
    const r = recorder(s, 'send', `Send ${message}() to every object`, [`for each object: look up ${message}() in its class at run time`, 'found: that class decides what happens', 'not found: run-time error']);
    showCol(t, 'answer');
    t.rows.forEach((row, i) => {
      const how = methods[row.class];
      r.step(`${row.object} is a ${row.class}. Which ${message}() runs? The system looks it up now, at run time.`, 0, marks(table, i, 'scan'));
      row.answer = how || 'error: no such method';
      r.step(how ? `${row.class}.${message}(): ${how}.` : `${row.class} has no ${message}() at all: a run-time error. That is the risk of dynamic binding.`, how ? 1 : 2, marks(table, i, how ? 'match' : 'reject'));
    });
    r.complexity = { time: plural(t.rows.length, 'message'), space: '1 name', why: 'The sender only knows the message name; each class decides what it means.' };
    return r;
  },

  // Inheritance: look for an attribute in a class, then in its superclass, and so on up.
  lookup(s, { table, cls, attr }) {
    const t = tableOf(s, table);
    const r = recorder(s, 'lookup', `Where does ${cls} get ${attr}?`, ['look in the class itself', 'not there: go up to its superclass', 'no superclass left: it has no such attribute']);
    let name = cls, hops = 0, found = null;
    while (name) {
      const i = t.rows.findIndex(x => x.class === name), row = t.rows[i];
      if (row.attributes.split(', ').includes(attr)) { found = name; r.step(`${name} declares ${attr}. ${cls} has it${hops ? `, inherited from ${name}` : ''}.`, 0, marks(table, i, 'match')); break; }
      r.step(`${name} does not declare ${attr}.${row.parent ? ` ${name} is a-kind-of ${row.parent}, so look there.` : ' And it has no superclass.'}`, row.parent ? 1 : 2, marks(table, i, row.parent ? 'skip' : 'reject'));
      name = row.parent; hops++;
    }
    r.complexity = { time: plural(hops + 1, 'class'), space: '–', why: 'Shared attributes live once, in the superclass.' };
    r.result = found;
    return r;
  },

  // A token walk through an activity diagram (also used for the SDLC as a flow): actions pass the token on,
  // a decision follows the arrow whose guard holds, a fork makes one token per arrow, a join waits for all.
  flow(s, { guards = {}, title }) {
    const node = id => s.nodes.find(n => n.id === id);
    const outs = id => s.edges.map((e, i) => [e, i]).filter(([e]) => e.from === id && e.type === 'flow');
    const ins = id => s.edges.filter(e => e.to === id && e.type === 'flow');
    const arrive = n => n.say || { action: `${n.label}.`, decision: `The token reaches a decision: ${n.label}`, fork: 'The token reaches a fork.', join: 'A token reaches the join.', end: 'The token reaches the activity final node.', flowEnd: 'The token reaches a flow final node.' }[n.type] || n.label;
    const r = recorder(s, 'flow', title || 'Follow the token', ['start: one token on the initial node', 'action: do it, then follow the arrow', 'decision: follow the arrow whose guard is true', 'fork: one token for every outgoing arrow', 'join: wait for a token on every incoming arrow', 'flow final: this path stops', 'activity final: the whole activity stops']);
    const done = {}, arrived = {};
    let queue = [s.nodes.find(n => n.type === 'start').id];
    const roles = (extra = {}) => ({ nodes: { ...Object.fromEntries(Object.keys(done).filter(id => done[id]).map(id => [id, 'done'])), ...extra.nodes }, edges: extra.edges || {}, tokens: [...queue] });
    r.step('One token sits on the start node.', 0, roles());
    const path = [];
    for (let guard = 0; queue.length && guard < 80; guard++) {
      const id = queue.shift(), n = node(id);
      done[id] = true;
      const go = ([e, i]) => { queue.push(e.to); path.push(e.to); r.step(arrive(node(e.to)), 1, roles({ nodes: { [e.to]: 'match' }, edges: { [i]: 'match' } })); };
      if (n.type === 'end') { queue = []; r.step('Activity final: the whole activity stops, along with every other path.', 6, roles({ nodes: { [id]: 'match' } })); break; }
      if (n.type === 'flowEnd') { r.step('Flow final: this path stops here. Any other token carries on.', 5, roles({ nodes: { [id]: 'match' } })); continue; }
      const out = outs(id);
      if (!out.length) { r.step(`Nothing leaves "${n.label}": the token is stuck there. That is a black hole.`, 1, roles({ nodes: { [id]: 'reject' } })); break; }
      if (n.type === 'decision') {
        const pick = out.find(([e]) => e.guard === guards[id]) || out.find(([e]) => e.guard === 'else');
        r.step(`Decision: ${n.label} The guard [${pick[0].guard}] holds, so only that arrow is followed.`, 2, roles({ nodes: { [id]: 'scan' } }));
        go(pick);
      } else if (n.type === 'fork') {
        r.step(`A fork: ${out.length} tokens leave at once, one per arrow. These paths run in parallel.`, 3, roles({ nodes: { [id]: 'scan' } }));
        out.forEach(go);
      } else if (n.type === 'join') {
        arrived[id] = (arrived[id] || 0) + 1;
        const need = ins(id).length;
        if (arrived[id] < need) { done[id] = false; r.step(`The join has ${arrived[id]} of ${need} tokens. It waits for the rest.`, 4, roles({ nodes: { [id]: 'scan' } })); continue; }
        r.step(`All ${need} tokens have arrived, so the join lets one token through.`, 4, roles({ nodes: { [id]: 'match' } }));
        go(out[0]);
      } else go(out[0]);
    }
    r.complexity = { time: plural(path.length, 'move'), space: '–', why: 'A decision picks one path; a fork runs them all.' };
    r.result = path;
    return r;
  },

  // Checks a diagram against a list of rules and flags every element that breaks one.
  audit(s, { checks, title }) {
    const node = id => s.nodes.find(n => n.id === id);
    const isActor = id => node(id)?.type === 'actor';
    const flows = s.edges.filter(e => e.type === 'flow');
    const boundary = s.nodes.find(n => n.type === 'boundary');
    const inside = n => boundary && n.x > boundary.x && n.x < boundary.x + boundary.w && n.y > boundary.y && n.y < boundary.y + boundary.h;
    const ids = test => s.nodes.filter(test).map(n => n.id);
    const edgeIdx = test => s.edges.map((e, i) => [e, i]).filter(([e]) => test(e)).map(([, i]) => i);
    const flowNode = n => ['action', 'state', 'decision', 'fork', 'join', 'merge'].includes(n.type);
    const RULES = {
      actorsOutside: ['Every actor stands outside the system boundary', () => ({ nodes: ids(n => n.type === 'actor' && inside(n)) })],
      actorsAreRoles: ['Every actor is a role, not a person', () => ({ nodes: ids(n => n.type === 'actor' && n.person) })],
      noActorToActor: ['No line joins two actors', () => ({ edges: edgeIdx(e => e.type === 'assoc' && isActor(e.from) && isActor(e.to)) })],
      goalNames: ['Every use case is a goal, not a button or a step', () => ({ nodes: ids(n => n.type === 'usecase' && n.physical) })],
      useCaseHasActor: ['Every use case has an actor, or is included or extended', () => ({ nodes: ids(n => n.type === 'usecase' && !s.edges.some(e =>
        (e.type === 'assoc' && (e.from === n.id || e.to === n.id)) || (e.type === 'include' && e.to === n.id) || (e.type === 'extend' && e.from === n.id))) })],
      includeDirection: ['Include points from the base use case to the shared one', () => ({ edges: edgeIdx(e => e.type === 'include' && e.base && e.base !== e.from) })],
      extendIsOptional: ['Extend is only for behavior that happens sometimes', () => ({ edges: edgeIdx(e => e.type === 'extend' && e.always) })],
      noBlackHoles: ['Every activity has a way out (no black holes)', () => ({ nodes: ids(n => flowNode(n) && !flows.some(e => e.from === n.id)) })],
      noMiracles: ['Every activity has a way in (no miracles)', () => ({ nodes: ids(n => flowNode(n) && !flows.some(e => e.to === n.id)) })],
      guardedDecisions: ['Every arrow out of a decision has a guard', () => ({ edges: edgeIdx(e => e.type === 'flow' && node(e.from)?.type === 'decision' && !e.guard) })],
      noOverlap: ['Guards on the same event never overlap', () => ({ edges: edgeIdx(e => e.range && flows.some(f => f !== e && f.range && f.from === e.from && f.event === e.event && f.range[0] <= e.range[1] && e.range[0] <= f.range[1])) })],
    };
    const r = recorder(s, 'audit', title || 'Check the diagram', checks.map(c => RULES[c][0]));
    let problems = 0;
    const all = { nodes: {}, edges: {} };   // the summary step keeps every flag in view
    checks.forEach((c, line) => {
      const [rule, test] = RULES[c];
      const hit = test();
      const bad = [...(hit.nodes || []).map(id => `"${nameOf(node(id))}"`), ...(hit.edges || []).map(i => `the line ${nameOf(node(s.edges[i].from))} to ${nameOf(node(s.edges[i].to))}`)];
      problems += bad.length;
      const flags = { nodes: Object.fromEntries((hit.nodes || []).map(id => [id, 'reject'])), edges: Object.fromEntries((hit.edges || []).map(i => [i, 'reject'])) };
      Object.assign(all.nodes, flags.nodes); Object.assign(all.edges, flags.edges);
      r.step(bad.length ? `${rule}? No: ${bad.join(', ')}.` : `${rule}? Yes.`, line, flags);
    });
    r.step(problems ? `${plural(problems, 'problem')} to fix before anyone else reads this diagram.` : 'Every check passes.', null, all);
    r.complexity = { time: plural(checks.length, 'check'), space: plural(problems, 'problem'), why: 'A checklist catches the mistakes that are easy to draw and hard to spot.' };
    r.result = problems;
    return r;
  },

  // Chooses the relationship between two use cases from one fact, then draws it the right way round.
  relate(s, { base, other, says }) {
    const node = id => s.nodes.find(n => n.id === id), nm = id => nameOf(node(id));
    const r = recorder(s, 'relate', `${nm(base)} and ${nm(other)}`, ['the base needs it every time: include, arrow from the base', 'only sometimes, under a condition: extend, arrow to the base', 'a special kind of the base: generalization, triangle at the base']);
    r.step(`${nm(other)} happens ${{ always: `every single time ${nm(base)} runs`, sometimes: `only now and then, under a condition`, kind: `as a special kind of ${nm(base)}` }[says]}.`, null, { nodes: { [base]: 'scan', [other]: 'scan' } });
    const [type, from, to, line] = { always: ['include', base, other, 0], sometimes: ['extend', other, base, 1], kind: ['gen', other, base, 2] }[says];
    s.edges.push({ from, to, type });
    r.step({ include: `Include: the arrow goes from ${nm(base)} to ${nm(other)}, because the base needs it every time.`,
      extend: `Extend: the arrow goes from ${nm(other)} back to ${nm(base)}. The base is complete without it.`,
      gen: `Generalization: a solid line with a hollow triangle at ${nm(base)}, the general one.` }[type], line,
    { nodes: { [base]: 'match', [other]: 'match' }, edges: { [s.edges.length - 1]: 'new' } });
    r.result = type;
    return r;
  },

  // Checks an object diagram against the multiplicities of a class diagram.
  // set: { from, of, count } first rebuilds the links from one object to `count` objects of a class.
  multiplicity(s, { set } = {}) {
    const node = id => s.nodes.find(n => n.id === id);
    if (set) {
      s.edges = s.edges.filter(e => !(e.type === 'link' && e.from === set.from && node(e.to).of === set.of));
      s.nodes.filter(n => n.type === 'object' && n.of === set.of).slice(0, set.count).forEach(n => s.edges.push({ from: set.from, to: n.id, type: 'link' }));
    }
    const range = m => { const [lo, hi = lo] = m.split('..'); return [lo === '*' ? 0 : +lo, hi === '*' ? Infinity : +hi]; };
    const assocs = s.edges.filter(e => e.type === 'assoc' && e.mult);
    const r = recorder(s, 'multiplicity', 'Does the example fit the class diagram?', ['for each object: count its links along each association', 'inside the multiplicity at the far end: it fits', 'outside it: the example (or the diagram) is wrong']);
    r.step('Every object is checked against the multiplicity at the far end of each of its associations.', 0);
    let problems = 0;
    const bad = {};   // the summary step keeps every failing object in view
    for (const a of assocs) {
      for (const [mine, theirs, mult] of [[a.from, a.to, a.mult.to], [a.to, a.from, a.mult.from]]) {
        const [lo, hi] = range(mult), other = node(theirs).label;
        for (const o of s.nodes.filter(n => n.type === 'object' && n.of === node(mine).label)) {
          const n = s.edges.filter(e => e.type === 'link' && ((e.from === o.id && node(e.to).of === other) || (e.to === o.id && node(e.from).of === other))).length;
          const ok = n >= lo && n <= hi;
          if (!ok) { problems++; bad[o.id] = 'reject'; }
          r.step(`${o.label} is linked to ${plural(n, other)}. Each ${node(mine).label} needs ${mult}. ${ok ? 'It fits.' : 'It does not fit.'}`, ok ? 1 : 2,
            { nodes: { [o.id]: ok ? 'match' : 'reject', [mine]: 'scan', [theirs]: 'scan' } });
        }
      }
    }
    r.step(problems ? `${plural(problems, 'object')} ${problems === 1 ? 'breaks' : 'break'} the multiplicities. Either the example is impossible, or the class diagram is wrong.` : 'Every object fits every multiplicity.', null, { nodes: bad });
    r.complexity = { time: plural(assocs.length, 'association'), space: plural(problems, 'problem'), why: 'If you cannot draw a valid example, the class diagram is wrong.' };
    r.result = problems;
    return r;
  },

  // Plays a sequence or communication diagram: the messages in order, top to bottom. Messages are edges of
  // type call, return or create; the ones with `loop: true` sit inside the loop frame and repeat `times` times.
  play(s, { times = 1, each = 'round', title }) {
    const nm = id => nameOf(s.nodes.find(n => n.id === id));
    const msgs = s.edges.map((e, i) => [e, i]).filter(([e]) => ['call', 'return', 'create'].includes(e.type));
    const frame = s.nodes.find(n => n.type === 'frame');
    const r = recorder(s, 'play', title || 'Play the messages', ['take the next message, top to bottom', 'call: the sender asks the receiver to run an operation', 'return: the answer comes back (dashed arrow)', 'create: a new object starts its life here', 'loop: repeat the framed messages']);
    const order = [];
    const send = ([e, i], round) => {
      const head = `${e.seq ? `${e.seq}: ` : ''}${e.label}${round ? ` (${each} ${round} of ${times})` : ''}.`;
      const said = e.say || { call: `${nm(e.from)} asks ${nm(e.to)} to do it.`, return: `The answer goes back to ${nm(e.to)}.`, create: `${nm(e.from)} creates ${nm(e.to)}: its life starts here.` }[e.type];
      order.push(e.label);
      r.step(`${head} ${said}`, { call: 1, return: 2, create: 3 }[e.type], { nodes: { [e.from]: 'scan', [e.to]: 'match' }, edges: { [i]: 'match' } });
    };
    r.step('Time runs from top to bottom. Read the messages in that order.', 0);
    for (let k = 0; k < msgs.length; k++) {
      if (!msgs[k][0].loop) { send(msgs[k]); continue; }
      const block = [];
      while (k < msgs.length && msgs[k][0].loop) block.push(msgs[k++]);
      k--;
      r.step(`${frame ? `A loop frame, ${frame.label}` : 'An asterisk marks iteration'}: the next ${plural(block.length, 'message')} run ${times === 1 ? 'once' : `${times} times`}.`, 4, { nodes: frame ? { [frame.id]: 'scan' } : {} });
      for (let t = 1; t <= times; t++) block.forEach(m => send(m, t));
    }
    r.step(`${plural(order.length, 'message')} in this scenario.`, null);
    r.complexity = { time: plural(order.length, 'message'), space: plural(new Set(msgs.flatMap(([e]) => [e.from, e.to])).size, 'object'), why: 'One instance diagram per scenario keeps each one simple enough to check.' };
    r.result = order;
    return r;
  },

  // A CRUDE matrix: every message on the sequence diagrams goes in the cell sender:receiver (row:column)
  // as C, R, U, D or E. Then two checks: is every class created somewhere, and which class changes most?
  crude(s, { table, classes }) {
    const t = tableOf(s, table);
    const WORD = { C: 'a create', R: 'a read', U: 'an update', D: 'a delete', E: 'an execute' };
    const r = recorder(s, 'crude', 'Fill the CRUDE matrix', ['read the next message', 'row = sender, column = receiver: write its letter', 'every class needs a C in its column', 'many C, U, D in one column: a complex object']);
    const names = classes.map(c => c.name);
    const cell = names.map(() => ({}));
    const matrix = () => ({ title: 'CRUDE matrix (row sends to column)', cols: ['sender', ...names], rows: names.map((n, k) => ({ sender: n, ...Object.fromEntries(names.map(c => [c, [...'CRUDE'].filter(l => cell[k][c]?.has(l)).join(', ')])) })) });
    t.rows.forEach((m, i) => {
      const k = names.indexOf(m.from);
      (cell[k][m.to] ??= new Set()).add(m.letter);
      s.output = matrix();
      r.step(`"${m.message}": ${m.from} sends ${WORD[m.letter]} to ${m.to}, so ${m.letter} goes in ${m.from}:${m.to}.`, 1, { ...marks(table, i, 'match'), out: { [k]: 'new' } });
    });
    const column = c => names.map((_, k) => [...(cell[k][c] || [])]).flat();
    const noCreate = classes.filter(c => c.kind === 'class' && !column(c.name).includes('C')).map(c => c.name);
    r.step(noCreate.length ? `Every class created somewhere? No: nothing creates ${noCreate.join(' or ')}. A use case is missing.` : 'Every class is created somewhere.', 2);
    const counts = Object.fromEntries(classes.filter(c => c.kind === 'class').map(c => [c.name, column(c.name).filter(l => 'CUD'.includes(l)).length]));
    const busiest = Object.keys(counts).reduce((a, b) => (counts[b] > counts[a] ? b : a));
    r.step(`${busiest} receives the most C, U and D entries (${counts[busiest]}). Its state changes often: draw a state machine for it.`, 3);
    r.complexity = { time: plural(t.rows.length, 'message'), space: `${names.length} × ${names.length} cells`, why: 'One matrix for the whole system shows gaps the single diagrams hide.' };
    r.result = { noCreate, counts, busiest, matrix: s.output.rows };
    return r;
  },

  // A behavioral state machine: one object, one event at a time. An event moves the object only along a
  // transition that leaves its current state with that label ("event" or "event [guard]"); otherwise nothing happens.
  events(s, { events, title }) {
    const node = id => s.nodes.find(n => n.id === id);
    const outs = id => s.edges.map((e, i) => [e, i]).filter(([e]) => e.from === id && e.type === 'flow');
    const tag = e => `${e.event || ''}${e.guard ? ` [${e.guard}]` : ''}`.trim();
    const r = recorder(s, 'events', title || 'Send events to the object', ['created: the object enters its first state', 'event: follow the transition with that label', 'no such transition here: nothing happens', 'final state: the object is deleted']);
    const [[first, fi]] = outs(s.nodes.find(n => n.type === 'start').id);
    let cur = first.to, ended = false, rejected = 0;
    const path = [node(cur).label];
    r.step(`The object is created and enters ${node(cur).label}.`, 0, { nodes: { [cur]: 'match' }, edges: { [fi]: 'match' }, tokens: [cur] });
    for (const ev of events) {
      if (ended) break;
      const hit = outs(cur).find(([e]) => tag(e) === ev);
      if (!hit) { rejected++; r.step(`"${ev}" while ${node(cur).label}: no transition with that label leaves this state, so nothing happens.`, 2, { nodes: { [cur]: 'reject' }, tokens: [cur] }); continue; }
      const [e, i] = hit, to = node(e.to);
      if (to.type === 'end') { ended = true; r.step(`"${ev}": the object reaches the final state and is deleted.`, 3, { nodes: { [e.to]: 'match' }, edges: { [i]: 'match' }, tokens: [] }); break; }
      r.step(`"${ev}": ${node(cur).label} → ${to.label}.${e.op ? ` The class needs an operation for it: ${e.op}().` : ''}`, 1, { nodes: { [cur]: 'done', [e.to]: 'match' }, edges: { [i]: 'match' }, tokens: [e.to] });
      cur = e.to; path.push(to.label);
    }
    r.step(ended ? `Its whole life: ${path.join(' → ')}, then deleted.` : `It is now ${node(cur).label}.${rejected ? ` ${plural(rejected, 'event')} changed nothing.` : ''}`, null, { nodes: { [cur]: ended ? 'done' : 'match' }, tokens: ended ? [] : [cur] });
    r.complexity = { time: plural(events.length, 'event'), space: '1 current state', why: 'A state machine follows one object across every use case that touches it.' };
    r.result = { path, rejected, ended };
    return r;
  },

  // Package dependencies: change one package, and every package with a dashed arrow to it may have to change,
  // and then every package that depends on those, and so on.
  ripple(s, { changed, what = 'package' }) {
    const node = id => s.nodes.find(n => n.id === id), nm = id => nameOf(node(id));
    const r = recorder(s, 'ripple', `Change ${nm(changed)}`, [`change one ${what}`, `every ${what} with a dashed arrow to it may have to change`, 'repeat for each of those', 'no arrows left: the change stops']);
    const hit = { [changed]: true }, edges = {}, queue = [changed];
    const roles = () => ({ nodes: Object.fromEntries(Object.keys(hit).map(id => [id, id === changed ? 'scan' : 'reject'])), edges: { ...edges } });
    r.step(`${nm(changed)} changes.`, 0, roles());
    while (queue.length) {
      const id = queue.shift();
      s.edges.forEach((e, i) => {
        if (e.type !== 'dep' || e.to !== id || hit[e.from]) return;
        hit[e.from] = true; edges[i] = 'reject'; queue.push(e.from);
        r.step(`${nm(e.from)} depends on ${nm(id)}, so it may have to change too.`, 1, roles());
      });
    }
    const affected = Object.keys(hit).filter(id => id !== changed);
    r.step(affected.length ? `${plural(affected.length, `other ${what}`)} may have to change: ${affected.map(nm).join(', ')}.` : `Nothing depends on ${nm(changed)}: the change stays inside it.`, 3, roles());
    r.complexity = { time: plural(Object.keys(hit).length, what), space: plural(Object.keys(edges).length, 'dependency'), why: 'Dependencies point one way, so a change only travels against the arrows.' };
    r.result = affected.sort();
    return r;
  },

  // Volumetrics: how big will one table get? Record size (sum of the columns), plus overhead, times the rows now
  // and after `months` of growth.
  volume(s, { table, overhead, rows, growth, months }) {
    const t = tableOf(s, table);
    const num = n => (Number.isInteger(n) ? n.toLocaleString('en-US') : fixed(n, 1));
    const r = recorder(s, 'volume', `How big will ${t.name.split('_')[0]} get?`, ['record size = add the size of every column', `overhead = ${Math.round(overhead * 100)}% of the record`, 'initial volume = rows now × total record size', `volume later = (rows now + ${months} × growth) × total record size`]);
    let record = 0;
    t.rows.forEach((c, i) => { record += c.bytes; r.step(`${c.column}: ${c.bytes} bytes. Record so far: ${record}.`, 0, marks(table, i, 'scan')); });
    const extra = record * overhead, total = record + extra, later = rows + months * growth;
    const out = [];
    const add = (item, value, text, line) => { out.push({ item, value }); s.output = { title: 'Size estimate (bytes)', cols: ['item', 'value'], rows: [...out] }; r.step(text, line, { out: { [out.length - 1]: 'new' } }); };
    add('record size', num(record), `One row holds ${record} bytes of data.`, 0);
    add(`overhead (${Math.round(overhead * 100)}%)`, num(extra), `The database needs about ${Math.round(overhead * 100)}% more for its own work: ${num(extra)} bytes.`, 1);
    add('total record size', num(total), `Total: ${num(total)} bytes per row.`, 1);
    add('initial volume', num(rows * total), `${num(rows)} rows now × ${num(total)} = ${num(rows * total)} bytes.`, 2);
    add(`after ${months} months`, num(later * total), `After ${months} months: ${num(rows)} + ${months} × ${num(growth)} = ${num(later)} rows × ${num(total)} = ${num(later * total)} bytes, about ${fixed(later * total / 1e6, 1)} MB.`, 3);
    r.complexity = { time: plural(t.rows.length, 'column'), space: `${fixed(later * total / 1e6, 1)} MB later`, why: 'Every number is an estimate: take the overhead from the vendor or from similar systems.' };
    r.result = { record, total, initial: rows * total, rowsLater: later, later: later * total };
    return r;
  },
};

export function run(op, state, args = []) {
  const fn = OPS[op];
  if (!fn) throw new Error(`unknown operation ${op}`);
  const next = clone(state);
  if (next.kind === 'db') next.output = null;
  return fn(next, args[0] && typeof args[0] === 'object' ? args[0] : {});
}

// The engine as a lesson uses it. The playground's buttons send numbers; `ops` turns
// { name: (...numbers) => [engineOp, args] } into real engine calls, so lessons stay plain data.
export function lessonEngine(ops = {}) {
  return {
    create, toArray,
    run(op, state, args = []) {
      if (ops[op]) { const [real, a] = ops[op](...args); return run(real, state, [a]); }
      return run(op, state, args);
    },
  };
}
