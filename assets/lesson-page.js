// Wires up a lesson page: sidebar, table of contents, Jenny classroom, playground, predict
// challenge, real source code, quiz and progress. Any lesson page calls mountLesson(lessonData).
import { courses } from './courses.js';
import { StageView, StepPlayer, renderPseudocode, escapeHtml } from './visualizer.js';
import { Narrator, mountJarvis, engineOf } from './jarvis.js';
import { extractSnippet } from './source-snippets.js';
import { initTheme, initBookmarkButtons, initCopyButtons, progress } from './site.js';

const $ = sel => document.querySelector(sel);
const highlight = el => { if (window.Prism) window.Prism.highlightElement(el); };
const REPO = 'https://github.com/dzejkv/IBelieveU/blob/main/';

export async function mountLesson(lesson, { root = '../../', folder = '' } = {}) {
  initTheme();
  initBookmarkButtons();
  renderSidebar(lesson, root);
  renderPrevNext(lesson, root);
  initToc();
  renderObjectives(lesson);
  updateProgress(lesson);
  // segments point at code by name; code.file picks another header than lesson.sourceFile
  const files = [...new Set([lesson.sourceFile, ...lesson.segments.map(s => s.code?.file).filter(Boolean)])];
  const sources = Object.fromEntries(await Promise.all(files.map(async f =>
    [f, await fetch(f).then(r => (r.ok ? r.text() : '')).catch(() => '')])));
  mountClassroom(lesson, sources);
  mountPlayground(lesson);
  mountPredict(lesson);
  mountCode(folder);
  mountQuiz(lesson);
}

// ---------- navigation ----------
export function renderSidebar(lesson, root) {
  const course = courses.find(c => c.id === lesson.course);
  const nav = $('#course-nav');
  const week = course.weeks.find(w => w.id === lesson.id)?.week;
  nav.innerHTML = `<details class="weeks-menu"><summary class="nav-course">${escapeHtml(course.title)}<span class="here">${course.unit || 'Week'} ${week} of ${course.weeks.length}</span></summary><ol class="weeks">${course.weeks.map(w => {
    const label = `<span class="wk">${course.unit || 'Week'} ${w.week}</span><span class="wt">${escapeHtml(w.title)}</span>`;
    if (w.id === lesson.id) return `<li><a href="./" aria-current="page">${label}</a></li>`;
    if (w.path) return `<li><a href="${root}${w.path}">${label}</a></li>`;
    return `<li><span class="planned">${label}<span class="chip chip-plan">Planned</span></span></li>`;
  }).join('')}</ol></details><p class="study-link"><a class="btn btn-sm" href="${root}study/?course=${course.id}">⚡ Study this course</a></p>`;
  // open on wide screens; on phones it starts closed so the lesson comes first
  nav.querySelector('details').open = matchMedia('(min-width: 861px)').matches;
}

export function renderPrevNext(lesson, root) {
  const course = courses.find(c => c.id === lesson.course);
  const i = course.weeks.findIndex(w => w.id === lesson.id);
  const cell = (w, dir) => {
    if (!w) return '<span></span>';
    const text = `<small>${dir === 'prev' ? '← Previous' : 'Next →'} · ${course.unit || 'Week'} ${w.week}</small><span>${escapeHtml(w.title)}</span>`;
    return w.path ? `<a class="pn ${dir}" href="${root}${w.path}">${text}</a>`
      : `<span class="pn ${dir} disabled" aria-disabled="true">${text}<em>Coming soon</em></span>`;
  };
  $('#prev-next').innerHTML = cell(course.weeks[i - 1], 'prev') + cell(course.weeks[i + 1], 'next');
}

export function initToc() {
  const sections = [...document.querySelectorAll('[data-toc]')];
  const toc = $('#toc-list');
  toc.innerHTML = sections.map(s => `<li><a href="#${s.id}">${escapeHtml(s.dataset.toc)}</a></li>`).join('');
  const links = new Map(sections.map(s => [s.id, toc.querySelector(`a[href="#${s.id}"]`)]));
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) {
      links.forEach(a => a.removeAttribute('aria-current'));
      links.get(e.target.id)?.setAttribute('aria-current', 'true');
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach(s => io.observe(s));
}

function renderObjectives(lesson) {
  $('#objectives').innerHTML = lesson.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('');
}

function updateProgress(lesson) {
  const p = progress.get(lesson.id);
  const total = lesson.segments.length;
  const done = p.done.length;
  $('#progress-bar').style.width = `${Math.round((done / total) * 100)}%`;
  $('#progress-text').textContent = `${done} of ${total} steps done${p.quiz ? ` · quiz ${p.quiz.score}/${p.quiz.of}` : ''}`;
  $('#progress').setAttribute('aria-valuenow', Math.round((done / total) * 100));
}

// ---------- Jenny classroom ----------
// Also used by written lessons (assets/written-lesson.js): they have no code panel and count Jenny as one part.
export function mountClassroom(lesson, sources = {}, { onSegmentDone } = {}) {
  const view = new StageView($('#classroom-stage'), { label: 'Lesson visualization' });
  const pseudo = $('#classroom-pseudo');
  const opTitle = $('#classroom-op');
  const codeEl = $('#classroom-code');
  const codeLabel = $('#classroom-code-label');
  let shownFn = null;

  const narrator = new Narrator({
    lesson,
    onShow(item, n) {
      const { show } = item;
      view.render(show.step);
      if (show.op) {
        opTitle.textContent = show.op.heading || (show.op.complexity.time ? `${show.op.title} · ${show.op.complexity.time} time` : show.op.title);
        renderPseudocode(pseudo, show.op.pseudocode, show.line);
      } else {
        opTitle.textContent = 'No operation running';
        pseudo.innerHTML = '<li class="empty">The stage shows the structure as it is. Steps with an operation highlight its pseudocode here.</li>';
      }
      const fn = n.segment.code?.fn;
      const file = n.segment.code?.file || lesson.sourceFile;
      if (codeEl && `${file}#${fn}` !== shownFn) {
        shownFn = `${file}#${fn}`;
        const snip = fn && sources[file] ? extractSnippet(sources[file], fn) : null;
        codeEl.textContent = snip ? snip.text : '// This step has no code of its own.';
        codeLabel.textContent = snip ? `${file} · lines ${snip.start}–${snip.end}` : file;
        highlight(codeEl);
      }
    },
    onUpdate: n => update(n),
    onSegmentDone: onSegmentDone || (seg => {
      progress.markDone(lesson.id, seg.id, lesson.segments.length);
      updateProgress(lesson);
    }),
  });
  const update = mountJarvis($('#jarvis'), narrator);

  // start where the student left off: the first segment they haven't finished
  const done = onSegmentDone ? [] : progress.get(lesson.id).done;
  const firstOpen = lesson.segments.findIndex(s => !done.includes(s.id));
  narrator.index = Math.max(0, narrator.segmentStart(firstOpen < 0 ? 0 : firstOpen));
  narrator.show();
  window.jarvis = narrator; // handy in the console: jarvis.getContext()
}

// ---------- playground ----------
// A lesson can offer several structures (lesson.playground.kinds); the page's #pg-kind select picks one,
// and buttons with data-kinds show only for matching structures. data-args lists the inputs an op reads.
const MAX_NODES = 7;
const LIST_PLAYGROUND = { kinds: [{ label: 'linked list', setup: [3, 7, 1], start: 'traverse', resetText: 'Reset to 3 → 7 → 1.' }] };
export function mountPlayground(lesson) {
  const { create, run, toArray } = engineOf(lesson);
  const kinds = (lesson.playground || LIST_PLAYGROUND).kinds;
  let cfg = kinds[0];
  const view = new StageView($('#pg-stage'), { label: 'Playground visualization' });
  let list = create(cfg.setup);
  const status = $('#pg-status');
  const player = new StepPlayer((r, i, p) => {
    const step = r.steps[i];
    view.render(step);
    $('#pg-title').textContent = r.title;
    renderPseudocode($('#pg-pseudo'), r.pseudocode, step.line);
    $('#pg-explain').textContent = step.text;
    $('#pg-counter').textContent = `Step ${i + 1} of ${r.steps.length}`;
    $('#pg-time').textContent = r.complexity.time ?? '';
    $('#pg-space').textContent = r.complexity.space ?? '';
    $('#pg-why').textContent = r.complexity.why;
    $('#pg-toggle').textContent = p.playing ? '❚❚ Pause' : '▶ Play';
    $('#pg-prev').disabled = i === 0;
    $('#pg-next').disabled = i >= r.steps.length - 1;
  });

  const readInt = (sel, name) => {
    const raw = $(sel).value.trim();
    const n = Number(raw);
    if (raw === '' || !Number.isInteger(n) || n < -99 || n > 999) { status.textContent = `${name} must be a whole number from -99 to 999.`; return null; }
    return n;
  };

  const buttons = [...document.querySelectorAll('#playground [data-op]')];
  buttons.forEach(btn => btn.addEventListener('click', () => {
    const args = [];
    for (const a of (btn.dataset.args || '').split(' ').filter(Boolean)) {
      const v = readInt(`#pg-${a}`, a[0].toUpperCase() + a.slice(1));
      if (v === null) return;
      args.push(v);
    }
    const r = run(btn.dataset.op, list, args);
    // only ops that grow the structure are capped (a sort may run on a longer array)
    if (toArray(r.state).length > Math.max(MAX_NODES, toArray(list).length)) { status.textContent = `The playground holds up to ${MAX_NODES} elements. Remove one or reset.`; return; }
    status.textContent = r.message || `${r.title}: done.`;
    list = r.state;
    player.load(r);
    player.play();
  }));

  // the starting picture: the kind's start op (Week 2 traverses), or just the structure as it is
  const still = () => cfg.start ? run(cfg.start, list) : { title: cfg.label, pseudocode: [], complexity: { time: '–', space: '–', why: 'Pick an operation above to see its cost.' },
    steps: [{ state: list, line: -1, roles: {}, text: `A ${cfg.label}. Pick an operation above.` }] };
  const reset = () => { list = create(cfg.setup); player.load(still()); };
  const showKind = () => buttons.forEach(b => { b.hidden = !!b.dataset.kinds && !b.dataset.kinds.split(' ').includes(cfg.setup.kind); });
  $('#pg-kind')?.addEventListener('change', e => { cfg = kinds[Number(e.target.value)]; showKind(); reset(); status.textContent = ''; });
  showKind();
  $('#pg-reset').addEventListener('click', () => { reset(); status.textContent = cfg.resetText || `Reset to the starting ${cfg.label}.`; });
  $('#pg-toggle').addEventListener('click', () => player.toggle());
  $('#pg-prev').addEventListener('click', () => player.prev());
  $('#pg-next').addEventListener('click', () => player.next());
  $('#pg-first').addEventListener('click', () => player.first());
  $('#pg-speed').addEventListener('input', e => {
    player.setSpeed(Number(e.target.value));
    $('#pg-speed-out').textContent = `${e.target.value}×`;
  });
  player.load(still());
}

// ---------- predict the next step ----------
export function mountPredict(lesson) {
  const p = lesson.predict;
  const { create, run } = engineOf(lesson);
  const r = run(p.run.op, create(p.setup), p.run.args);
  const pause = r.steps.findIndex(s => s.line === p.pauseAtLine);
  const view = new StageView($('#predict-stage'), { label: 'Predict the next step' });
  const feedback = $('#predict-feedback');
  const showAt = i => { view.render(r.steps[i]); renderPseudocode($('#predict-pseudo'), r.pseudocode, r.steps[i].line); };
  showAt(pause);
  $('#predict-question').textContent = p.question;
  const opts = $('#predict-options');
  opts.innerHTML = p.options.map((o, i) => `<button type="button" class="btn option" data-i="${i}"><code>${escapeHtml(o)}</code></button>`).join('');
  opts.addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    const right = Number(b.dataset.i) === p.answer;
    opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
    b.classList.add(right ? 'right' : 'wrong');
    feedback.innerHTML = `<strong>${right ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(p.why)}`;
    // then play the real remaining steps so the student sees the answer happen
    let i = pause;
    const step = () => { if (++i < r.steps.length) { showAt(i); setTimeout(step, 1100); } };
    setTimeout(step, 600);
    $('#predict-retry').hidden = false;
  });
  $('#predict-retry').addEventListener('click', () => {
    opts.querySelectorAll('button').forEach(x => { x.disabled = false; x.classList.remove('right', 'wrong'); });
    feedback.textContent = '';
    $('#predict-retry').hidden = true;
    showAt(pause);
  });
}

// ---------- real source code, highlighted ----------
function mountCode(folder) {
  const view = $('#code-view');
  const tabs = [...document.querySelectorAll('#code-tabs [role="tab"]')];
  const cache = {};
  async function open(tab) {
    tabs.forEach(t => t.setAttribute('aria-selected', t === tab));
    const file = tab.dataset.file;
    $('#code-file').textContent = file;
    $('#code-github').href = `${REPO}${folder}${file}`;
    cache[file] ??= await fetch(file).then(r => (r.ok ? r.text() : `// Could not load ${file}`)).catch(() => `// Could not load ${file}`);
    view.textContent = cache[file];
    highlight(view);
  }
  tabs.forEach(t => t.addEventListener('click', () => open(t)));
  document.querySelector('#code-tabs').addEventListener('keydown', e => {
    const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const next = e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length] : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length] : null;
    if (next) { next.focus(); open(next); }
  });
  open(tabs[0]);
  initCopyButtons();
}

// ---------- quiz ----------
function mountQuiz(lesson) {
  const form = $('#quiz-form');
  form.innerHTML = lesson.quiz.map((q, qi) => `
    <fieldset class="q" data-q="${qi}">
      <legend><span class="qn">${qi + 1}</span>${escapeHtml(q.q)}</legend>
      ${q.options.map((o, oi) => `<label class="opt"><input type="radio" name="q${qi}" value="${oi}"> <span>${escapeHtml(o)}</span></label>`).join('')}
      <p class="why" hidden></p>
    </fieldset>`).join('') + '<div class="quiz-actions"><button class="btn btn-primary" type="submit">Check answers</button><span id="quiz-score" aria-live="polite"></span></div>';
  form.addEventListener('submit', e => {
    e.preventDefault();
    let score = 0;
    lesson.quiz.forEach((q, qi) => {
      const fs = form.querySelector(`[data-q="${qi}"]`);
      const picked = fs.querySelector('input:checked');
      const right = picked && Number(picked.value) === q.answer;
      if (right) score++;
      fs.dataset.result = right ? 'right' : 'wrong';
      const why = fs.querySelector('.why');
      why.hidden = false;
      why.textContent = `${right ? '✓ Correct.' : picked ? '✗ Not quite.' : '✗ No answer.'} ${q.why}`;
    });
    $('#quiz-score').textContent = `You scored ${score} of ${lesson.quiz.length}.`;
    progress.setQuiz(lesson.id, score, lesson.quiz.length);
    updateProgress(lesson);
  });
}
