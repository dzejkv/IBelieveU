// Study mode page (study/index.html?course=<id>): flashcards with spaced repetition, a mixed practice test,
// endless drills and a cram sheet. A course brings its own deck in <course>/study/deck.js:
//   export default {
//     cards:  [{ id, week, front, back, code?, core? }],      // core: true puts it on the cram sheet
//     drills: [{ id, week, title, make(r) }],                 // make(r) -> { prompt, code?, options?, answer, why }
//     questions: [{ week, q, options, answer, why }],         // optional extra practice-test questions
//   }
// Practice-test questions come from every week's lesson.js (its `quiz` or `checks`), so nothing is typed twice.
// Progress lives in localStorage under ibu.study.<course>; every read and write is guarded.
import { courses } from './courses.js';
import { md } from './written-lesson.js';
import { initTheme } from './site.js';
import { escapeHtml } from './visualizer.js';
import * as E from './study-engine.js';

const NEW_PER_DAY = 20;
const today = () => new Date().toISOString().slice(0, 10);
const load = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* not saved; the page still works */ } };
const face = (text, code) => md(text) + (code ? `<pre><code>${escapeHtml(code)}</code></pre>` : '');

export async function mountStudy(root, courseId) {
  initTheme();
  const course = courses.find(c => c.id === courseId);
  if (!course) return pickCourse(root);
  document.title = `Study ${course.title} · I Believe U`;

  const [deckMod, questions] = await Promise.all([
    import(`../${course.id}/study/deck.js`).catch(() => ({ default: { cards: [], drills: [] } })),
    loadQuestions(course),
  ]);
  const deck = { cards: [], drills: [], questions: [], ...deckMod.default };
  questions.push(...deck.questions);
  const KEY = `ibu.study.${course.id}`;
  const store = { cards: {}, missed: {}, day: {}, ...load(KEY) };
  if (store.day.date !== today()) store.day = { date: today(), newSeen: 0 };
  const persist = () => save(KEY, store);
  const unit = course.unit || 'Week';
  const weeks = [...new Set([...deck.cards.map(c => c.week), ...questions.map(q => q.week)])].filter(Boolean).sort((a, b) => a - b);
  let week = 'all';
  let tab = 'cards';
  let cleanup = () => {};

  const allCards = () => [...deck.cards, ...Object.entries(store.missed).map(([id, m]) => ({ id, week: m.week, front: m.q, back: `**${m.a}**\n\n${m.why || ''}`, missed: true }))];
  const inWeek = list => (week === 'all' ? list : list.filter(x => x.week === Number(week)));

  root.innerHTML = `
    <p class="section-kicker">Study mode</p>
    <h1>${escapeHtml(course.title)}</h1>
    <p class="muted">Test yourself instead of rereading: flashcards come back just before you would forget them, the practice test mixes every ${unit.toLowerCase()}, and drills make new problems every time.</p>
    <div class="study-tabs" role="tablist">
      <button role="tab" data-tab="cards">Flashcards</button>
      <button role="tab" data-tab="test">Practice test</button>
      <button role="tab" data-tab="drills">Drills</button>
      <button role="tab" data-tab="cram">Cram sheet</button>
    </div>
    <div class="study-bar">
      <label>Show <select id="week-filter"><option value="all">All ${unit.toLowerCase()}s</option>${weeks.map(w => `<option value="${w}">${unit} ${w}${course.weeks.find(x => x.week === w)?.title ? `: ${escapeHtml(course.weeks.find(x => x.week === w).title)}` : ''}</option>`).join('')}</select></label>
    </div>
    <div id="panel"></div>`;
  const panel = root.querySelector('#panel');
  root.querySelector('#week-filter').addEventListener('change', e => { week = e.target.value; show(); });
  root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; show(); }));

  function show() {
    cleanup(); cleanup = () => {};
    root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    ({ cards: showCards, test: showTest, drills: showDrills, cram: showCram })[tab]();
  }

  // ---------- flashcards ----------
  function showCards() {
    const cards = inWeek(allCards());
    const c = E.counts(cards, store.cards, Date.now());
    const left = Math.max(0, NEW_PER_DAY - store.day.newSeen);
    const queue = E.buildQueue(cards, store.cards, Date.now(), { newLimit: left });
    if (!cards.length) { panel.innerHTML = `<p class="muted">No flashcards here yet.</p>`; return; }
    panel.innerHTML = `
      <ul class="stats">
        <li class="due"><b>${c.due}</b>due</li><li class="new"><b>${Math.min(c.new, left)}</b>new today</li>
        <li><b>${c.learned}</b>learned</li><li><b>${c.total}</b>cards</li>
      </ul>
      <div class="study-bar">
        <button class="btn btn-primary" id="go" ${queue.length ? '' : 'disabled'}>${queue.length ? `Study now (${queue.length})` : 'All done for today'}</button>
        <button class="btn" id="cram">Cram all ${cards.length} (ignores the schedule)</button>
      </div>
      <p class="muted">Rate each card honestly. <b>Again</b> brings it back in a minute; <b>Good</b> waits longer every time you get it right. Up to ${NEW_PER_DAY} new cards a day keeps the daily reviews small.</p>`;
    panel.querySelector('#go').addEventListener('click', () => session(queue, false));
    panel.querySelector('#cram').addEventListener('click', () => session(E.shuffle(cards, E.rng(Date.now())), true));
  }

  function session(initial, cram) {
    const queue = [...initial];
    let done = 0, revealed = false;
    const total = queue.length;
    const draw = () => {
      if (!queue.length) {
        panel.innerHTML = `<div class="flash"><h2>Session done</h2><p>${done} cards reviewed.${cram ? '' : ' Come back tomorrow for the cards that are due then.'}</p><div><button class="btn btn-primary" id="back">Back to the deck</button></div></div>`;
        panel.querySelector('#back').addEventListener('click', show);
        return;
      }
      const card = queue[0];
      const st = store.cards[card.id];
      const p = E.preview(st, Date.now());
      panel.innerHTML = `
        <div class="progress" aria-hidden="true"><span style="width:${Math.round((done / Math.max(total, done + queue.length)) * 100)}%"></span></div>
        <div class="flash">
          <div class="meta"><span>${unit} ${card.week}${card.missed ? ' · missed in a test' : ''}</span><span>${queue.length} left${cram ? ' · cram' : ''}</span></div>
          <div class="face">${face(card.front, card.frontCode)}</div>
          ${revealed ? `<div class="face back">${face(card.back, card.code)}</div>` : ''}
          ${revealed
            ? `<div class="grades">${[['again', 'Again', 1], ['hard', 'Hard', 2], ['good', 'Good', 3], ['easy', 'Easy', 4]].map(([cls, label, g]) =>
                `<button class="btn ${cls}" data-g="${g}">${label}${cram ? '' : `<small>${E.formatInterval(p[g])}</small>`}</button>`).join('')}</div>`
            : `<button class="btn btn-primary" id="reveal">Show answer</button>`}
          <p class="keys">Keys: Space shows the answer, 1–4 rate it.</p>
        </div>`;
      panel.querySelector('#reveal')?.addEventListener('click', () => { revealed = true; draw(); });
      panel.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => grade(Number(b.dataset.g))));
    };
    const grade = g => {
      const card = queue.shift();
      done++; revealed = false;
      if (cram) { if (g === 1) queue.push(card); draw(); return; }
      const before = store.cards[card.id];
      const next = E.schedule(before, g, Date.now());
      if (!before || before.state === 'new') store.day.newSeen++;
      store.cards[card.id] = next;
      persist();
      if (next.due - Date.now() < 20 * E.MIN) queue.push(card);   // learning steps come back in this session
      draw();
    };
    const onKey = e => {
      if (e.target.closest?.('input, select, textarea')) return;
      if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button')) return;   // the focused button handles it
      if (!revealed && (e.key === ' ' || e.key === 'Enter') && queue.length) { e.preventDefault(); revealed = true; draw(); }
      else if (revealed && ['1', '2', '3', '4'].includes(e.key)) grade(Number(e.key));
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => document.removeEventListener('keydown', onKey);
    draw();
  }

  // ---------- practice test ----------
  function showTest() {
    const pool = inWeek(questions);
    if (!pool.length) { panel.innerHTML = `<p class="muted">No questions here yet.</p>`; return; }
    panel.innerHTML = `
      <p>${pool.length} questions available. They are shuffled across ${week === 'all' ? `every ${unit.toLowerCase()}` : 'the lesson'}, because mixed practice is closer to the exam than one topic at a time. Every question you miss becomes a flashcard.</p>
      <div class="study-bar">${[10, 20, 40].filter(n => n < pool.length).map(n => `<button class="btn" data-n="${n}">${n} questions</button>`).join('')}
        <button class="btn btn-primary" data-n="${pool.length}">All ${pool.length}</button></div>`;
    panel.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => runTest(E.buildTest(pool, Number(b.dataset.n), E.rng(Date.now())))));
  }

  function runTest(test) {
    let i = 0, right = 0;
    const byWeek = {};
    const draw = () => {
      if (i >= test.length) {
        panel.innerHTML = `<div class="flash"><h2>${right} / ${test.length} right (${Math.round((right / test.length) * 100)}%)</h2>
          <ul>${Object.entries(byWeek).sort((a, b) => a[0] - b[0]).map(([w, s]) => `<li>${unit} ${w}: ${s.right}/${s.of}</li>`).join('')}</ul>
          <div class="study-bar"><button class="btn btn-primary" id="again">New test</button>${test.length > right ? '<button class="btn" id="cards">Review what I missed</button>' : ''}</div></div>`;
        panel.querySelector('#again').addEventListener('click', showTest);
        panel.querySelector('#cards')?.addEventListener('click', () => { tab = 'cards'; show(); });
        return;
      }
      const q = test[i];
      panel.innerHTML = `
        <div class="progress" aria-hidden="true"><span style="width:${Math.round((i / test.length) * 100)}%"></span></div>
        <div class="flash">
          <div class="meta"><span>${unit} ${q.week}</span><span>Question ${i + 1} of ${test.length}</span></div>
          <div class="face">${md(q.q)}</div>
          <div class="choices">${q.options.map((o, k) => `<button class="btn" data-k="${k}">${md(o).replace(/^<p>|<\/p>$/g, '')}</button>`).join('')}</div>
          <div id="fb"></div>
        </div>`;
      panel.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
        const k = Number(b.dataset.k), ok = k === q.answer;
        panel.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (Number(x.dataset.k) === q.answer) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        const s = (byWeek[q.week] ||= { right: 0, of: 0 }); s.of++;
        if (ok) { right++; s.right++; } else { store.missed[`missed-${E.hashId(q.q)}`] = { q: q.q, a: q.options[q.answer], why: q.why, week: q.week }; persist(); }
        panel.querySelector('#fb').innerHTML = `<p class="feedback ${ok ? 'ok' : 'bad'}">${ok ? 'Right.' : 'Not quite.'} ${md(q.why || '').replace(/^<p>|<\/p>$/g, '')}</p>
          <div class="study-bar" style="margin-top:12px"><button class="btn btn-primary" id="next">${i + 1 < test.length ? 'Next question' : 'See my score'}</button></div>`;
        const next = panel.querySelector('#next'); next.focus();
        next.addEventListener('click', () => { i++; draw(); });
      }));
    };
    draw();
  }

  // ---------- drills ----------
  function showDrills() {
    const list = inWeek(deck.drills);
    if (!list.length) { panel.innerHTML = `<p class="muted">No drills here yet.</p>`; return; }
    panel.innerHTML = `<p>Each drill makes a new problem every time and checks your answer, so you can practise until it is automatic.</p>
      <ul class="drill-list">${list.map(d => `<li><button class="btn" data-d="${d.id}"><span>${escapeHtml(d.title)}</span><small>${unit} ${d.week}</small></button></li>`).join('')}</ul>`;
    panel.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => runDrill(deck.drills.find(d => d.id === b.dataset.d))));
  }

  function runDrill(drill) {
    let seed = Date.now() >>> 0, right = 0, tries = 0, streak = 0;
    const draw = () => {
      const p = drill.make(E.rng(seed++));
      panel.innerHTML = `
        <div class="flash drill">
          <div class="meta"><span>${escapeHtml(drill.title)} · ${unit} ${drill.week}</span><span>${right}/${tries} right${streak > 1 ? ` · streak ${streak}` : ''}</span></div>
          <div class="face">${face(p.prompt, p.code)}</div>
          ${p.options
            ? `<div class="choices">${p.options.map((o, k) => `<button class="btn" data-k="${k}">${md(String(o)).replace(/^<p>|<\/p>$/g, '')}</button>`).join('')}</div>`
            : `<form class="typed" id="typed"><input id="ans" autocomplete="off" spellcheck="false" aria-label="Your answer" placeholder="${escapeHtml(p.placeholder || 'Type your answer')}"><button class="btn btn-primary">Check</button></form>`}
          <div id="fb"></div>
          <div class="study-bar"><button class="btn btn-ghost" id="list">All drills</button></div>
        </div>`;
      const finish = ok => {
        tries++; if (ok) { right++; streak++; } else streak = 0;
        const shown = p.options ? '' : ` Answer: <code>${escapeHtml([].concat(p.answer)[0])}</code>.`;
        panel.querySelector('#fb').innerHTML = `<p class="feedback ${ok ? 'ok' : 'bad'}">${ok ? 'Right.' : 'Not quite.'}${ok ? '' : shown} ${md(p.why || '').replace(/^<p>|<\/p>$/g, '')}</p>
          <div class="study-bar" style="margin-top:12px"><button class="btn btn-primary" id="next">Next problem</button></div>`;
        const next = panel.querySelector('#next'); next.focus();
        next.addEventListener('click', draw);
      };
      panel.querySelector('#list').addEventListener('click', showDrills);
      if (p.options) {
        panel.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
          panel.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (Number(x.dataset.k) === p.answer) x.classList.add('right'); });
          if (Number(b.dataset.k) !== p.answer) b.classList.add('wrong');
          finish(Number(b.dataset.k) === p.answer);
        }));
      } else {
        const input = panel.querySelector('#ans'); input.focus();
        panel.querySelector('#typed').addEventListener('submit', e => {
          e.preventDefault();
          if (input.readOnly || !input.value.trim()) return;
          input.readOnly = true;
          finish(E.sameAnswer(input.value, p.answer));
        });
      }
    };
    draw();
  }

  // ---------- cram sheet ----------
  function showCram() {
    const cards = inWeek(allCards());
    const core = cards.filter(c => c.core || c.missed);
    const list = core.length ? core : cards;
    if (!list.length) { panel.innerHTML = `<p class="muted">Nothing here yet.</p>`; return; }
    let weakFirst = false;
    const draw = () => {
      const body = weakFirst
        ? `<dl>${[...list].sort((a, b) => E.weakness(store.cards[b.id]) - E.weakness(store.cards[a.id])).map(row).join('')}</dl>`
        : [...new Set(list.map(c => c.week))].sort((a, b) => a - b).map(w =>
          `<section><h2>${unit} ${w}${course.weeks.find(x => x.week === w)?.title ? `: ${escapeHtml(course.weeks.find(x => x.week === w).title)}` : ''}</h2><dl>${list.filter(c => c.week === w).map(row).join('')}</dl></section>`).join('');
      panel.innerHTML = `
        <div class="study-bar">
          <label><input type="checkbox" id="weak" ${weakFirst ? 'checked' : ''}> Weakest first</label>
          <button class="btn btn-sm" id="print">Print</button>
        </div>
        <p class="muted">${core.length ? 'The must-know facts' : 'Every card'}${core.length ? ', plus anything you missed in a test' : ''}, on one page. Read it the night before; use the flashcards to actually learn it.</p>
        <div class="cram">${body}</div>`;
      panel.querySelector('#weak').addEventListener('change', e => { weakFirst = e.target.checked; draw(); });
      panel.querySelector('#print').addEventListener('click', () => print());
    };
    const row = c => {
      const s = store.cards[c.id];
      const weak = s && (s.lapses > 0 || s.ease < E.START_EASE) ? ` <span class="weak">missed ${s.lapses}×</span>` : '';
      return `<dt>${md(c.front)}${weak}</dt><dd>${face(c.back, c.code)}</dd>`;
    };
    draw();
  }

  show();
}

// Every week's quiz/checks, tagged with its week. A lesson that fails to load just adds nothing.
async function loadQuestions(course) {
  const weeks = course.weeks.filter(w => w.path);
  const mods = await Promise.allSettled(weeks.map(w => import(`../${w.path}lesson.js`)));
  return mods.flatMap((m, i) => m.status === 'fulfilled'
    ? (m.value.default.quiz || m.value.default.checks || []).map(q => ({ ...q, week: weeks[i].week }))
    : []);
}

function pickCourse(root) {
  root.innerHTML = `<p class="section-kicker">Study mode</p><h1>Pick a course</h1>
    <ul class="course-pick">${courses.map(c => `<li><a class="card" href="?course=${c.id}"><strong>${escapeHtml(c.title)}</strong><p class="muted">${escapeHtml(c.blurb || '')}</p></a></li>`).join('')}</ul>`;
}
