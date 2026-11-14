// Renders a written, lab-based lesson ("How Nummo Works", "Intro to dB") from a lesson data file.
// The page shell only has the header, the empty layout and the footer; everything in <main> comes from here.
// Lesson text is authored in a tiny markup: `code`, **bold**, and a blank line for a new paragraph.
import { courses } from './courses.js';
import { renderSidebar, renderPrevNext, initToc } from './lesson-page.js';
import { initTheme, initBookmarkButtons, initCopyButtons, progress } from './site.js';
import { escapeHtml } from './visualizer.js';

// The lab app (nummo/lab/lab.sh). Two addresses = two separate logins, because the app keeps
// its token in localStorage, which browsers keep per address.
export const LAB = { amina: 'http://localhost:8190', tarik: 'http://127.0.0.1:8190' };
const PARTS = ['walkthrough', 'lab', 'checks'];   // what "complete" means for one lesson
const LAST_KEY = 'ibu.nummo.last';

const $ = sel => document.querySelector(sel);
export const md = s => escapeHtml(s ?? '')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
const inline = s => md(s).replace(/^<p>|<\/p>$/g, '');

export function lastOpened() { try { return localStorage.getItem(LAST_KEY); } catch { return null; } }
function remember(id) { try { localStorage.setItem(LAST_KEY, id); } catch { /* device-local only */ } }
export const percentDone = id => Math.round((progress.get(id).done.filter(p => PARTS.includes(p)).length / PARTS.length) * 100);

const section = (id, toc, kicker, inner) =>
  `<section id="${id}" data-toc="${escapeHtml(toc)}"><p class="section-kicker">${escapeHtml(kicker)}</p>${inner}</section>`;

const table = t => `<figure class="wl-table">${t.caption ? `<figcaption>${inline(t.caption)}</figcaption>` : ''}
  <div class="scroll"><table class="compare"><thead><tr>${t.head.map(h => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead>
  <tbody>${t.rows.map(r => `<tr>${r.map((c, i) => `<td data-label="${escapeHtml(t.head[i])}">${inline(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`;

// A request path or state change drawn as boxes and arrows; wraps on narrow screens.
const diagram = d => `<figure class="wl-flow" aria-label="${escapeHtml(d.title)}">
  <figcaption>${inline(d.title)}</figcaption>
  <ol>${d.steps.map(s => `<li class="${s.kind || ''}"><b>${inline(s.label)}</b>${s.sub ? `<small>${inline(s.sub)}</small>` : ''}</li>`).join('')}</ol>
  ${d.note ? `<p class="muted">${inline(d.note)}</p>` : ''}</figure>`;

let codeId = 0;
const code = (label, text) => {
  const id = `wl-code-${++codeId}`;
  return `<div class="code-block"><div class="code-head"><span class="lang">${escapeHtml(label)}</span><span class="spacer"></span>
    <button class="btn btn-sm" type="button" data-copy="${id}">Copy</button></div><pre><code id="${id}">${escapeHtml(text)}</code></pre></div>`;
};

const appLink = (link, cls = 'btn btn-primary') =>
  `<a class="${cls}" href="${LAB[link.as || 'amina']}${link.hash || '/'}" target="_blank" rel="noopener">${escapeHtml(link.label)} ↗</a>`;

export function mountWrittenLesson(lesson, { root = '../../' } = {}) {
  initTheme();
  const course = courses.find(c => c.id === lesson.course);
  const entry = course.weeks.find(w => w.id === lesson.id);
  remember(lesson.id);
  document.title = `${entry.week}. ${entry.title} · ${course.title} · I Believe U`;
  const unit = course.unit || 'Week';

  $('#main').insertAdjacentHTML('afterbegin', `
    <header class="lesson-head">
      <div class="crumbs"><a href="${root}#courses">Courses</a> / ${course.home ? `<a href="${root}${course.home}">${escapeHtml(course.title)}</a>` : escapeHtml(course.title)} / ${lesson.module ? `Module ${lesson.module} / ` : ''}${unit} ${entry.week}</div>
      <h1>${escapeHtml(entry.title)}</h1>
      <div class="meta">
        <span class="chip chip-ok">Available</span><span class="chip">${unit} ${entry.week}</span>
        <span class="chip">~${entry.minutes} min</span><span class="chip">Lab: ${escapeHtml(course.lab || 'local app')}</span>
        ${lesson.segments ? '<a class="btn btn-sm btn-primary" href="visual.html">▶ Animated lesson with Jenny</a>' : ''}
        ${lesson.notes ? `<a class="btn btn-sm" href="${lesson.notes}">Cheat sheet</a>` : ''}
        <button class="btn btn-sm" type="button" data-bookmark="${lesson.id}" aria-pressed="false">★ <span class="label">Bookmark</span></button>
      </div>
      <div class="progress-wrap">
        <div class="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100"><div id="progress-bar"></div></div>
        <span id="progress-text"></span>
      </div>
    </header>

    ${section('objective', 'Objective', 'By the end you can', `<p class="wl-objective">${inline(lesson.objective)}</p>
      <p class="wl-question">${inline(lesson.question)}</p>${md(lesson.explanation)}
      ${lesson.terms?.length ? `<dl class="wl-terms">${lesson.terms.map(t => `<div><dt>${escapeHtml(t.term)}</dt><dd>${inline(t.def)}</dd></div>`).join('')}</dl>` : ''}
      ${(lesson.diagrams || []).map(diagram).join('')}`)}

    ${section('walkthrough', 'Walkthrough', 'Walkthrough', `<p class="muted">${inline(lesson.walkthroughIntro || 'Follow along in the lab app. Each row says who acts, on which screen, and what you should see.')}</p>
      <ol class="wl-steps">${lesson.walkthrough.map(s => `<li><div class="who"><span class="chip">${escapeHtml(s.actor)}</span><span class="screen">${escapeHtml(s.screen)}</span></div>
        <p>${inline(s.action)}</p><p class="expect"><span>You see</span> ${inline(s.expected)}</p></li>`).join('')}</ol>
      <p class="wl-actions">${lesson.appLink ? appLink(lesson.appLink) : ''} <button class="btn" type="button" data-part="walkthrough">Mark walkthrough done</button></p>`)}

    ${lesson.behind ? section('behind', lesson.behind.title || 'Behind the screen', lesson.behind.title || 'Behind the screen', `
      ${lesson.behind.requests ? `<ul class="wl-routes">${lesson.behind.requests.map(r => `<li><span class="verb verb-${r.method.toLowerCase()}">${r.method}</span><code>${escapeHtml(r.route)}</code><span>${inline(r.note)}</span></li>`).join('')}</ul>` : ''}
      ${lesson.behind.code ? `<h3>Code path</h3><ol class="wl-path">${lesson.behind.code.map(c => `<li><code>${escapeHtml(c.file)}</code> ${inline(c.what)}</li>`).join('')}</ol>` : ''}
      ${lesson.behind.db ? `<h3>Database</h3><ul class="wl-db">${lesson.behind.db.map(d => `<li><span class="verb">${escapeHtml(d.op)}</span><code>${escapeHtml(d.table)}</code> ${inline(d.what)}</li>`).join('')}</ul>` : ''}
      ${(lesson.behind.excerpts || []).map(e => code(e.label, e.text)).join('')}
      ${(lesson.behind.tables || []).map(table).join('')}`) : ''}

    ${section('lab', 'Lab', 'Lab', `<div class="wl-lab">
      <h3>Before you start</h3><ul>${lesson.lab.prerequisites.map(p => `<li>${inline(p)}</li>`).join('')}</ul>
      <h3>Starting data</h3>${table(lesson.lab.start)}
      <h3>Steps</h3><ol class="wl-steps compact">${lesson.lab.steps.map(s => `<li><div class="who"><span class="chip">${escapeHtml(s.actor)}</span></div><p>${inline(s.do)}</p>${s.predict ? `<p class="predict"><span>Predict first</span> ${inline(s.predict)}</p>` : ''}</li>`).join('')}</ol>
      <details><summary>Check your results</summary>${lesson.lab.expected.map(table).join('')}${lesson.lab.explain ? md(lesson.lab.explain) : ''}</details>
      <p class="wl-actions">${(lesson.lab.links || (lesson.appLink ? [lesson.appLink] : [])).map((l, i) => appLink(l, i ? 'btn' : 'btn btn-primary')).join(' ')} <button class="btn" type="button" data-part="lab">I ran this lab</button></p>
    </div>`)}

    ${section('checks', 'Knowledge checks', 'Check your understanding', `<form id="quiz-form" class="wl-checks"></form>`)}

    <section id="misconception" data-toc="Common misconception">
      <div class="callout mistake"><strong>Common misconception.</strong> <em>“${inline(lesson.misconception.myth)}”</em>${md(lesson.misconception.truth)}</div>
      ${lesson.docsNote ? `<div class="callout key"><strong>Docs vs. code.</strong>${md(lesson.docsNote)}</div>` : ''}
    </section>

    <section id="video" data-toc="Video">
      <p class="section-kicker">Video</p>
      <p>The video for this lesson is coming soon. Everything above works without it.${course.recording ? ` Teachers can record it from the
      <a href="video-script.md">instructor script</a> (narration, shots and the lab answer key), using the <a href="${root}${course.recording}">recording checklist</a>.` : ''}</p>
    </section>`);

  renderSidebar(lesson, root);
  renderPrevNext(lesson, root);
  initToc();
  initBookmarkButtons();
  initCopyButtons();
  mountChecks(lesson);
  document.querySelectorAll('[data-part]').forEach(btn => btn.addEventListener('click', () => markPart(lesson, btn.dataset.part)));
  updateProgress(lesson);
}

function markPart(lesson, part) {
  progress.markDone(lesson.id, part, PARTS.length);
  updateProgress(lesson);
}

function updateProgress(lesson) {
  const done = progress.get(lesson.id).done.filter(p => PARTS.includes(p));
  const pct = Math.round((done.length / PARTS.length) * 100);
  $('#progress-bar').style.width = `${pct}%`;
  $('.progress').setAttribute('aria-valuenow', pct);
  const quiz = progress.get(lesson.id).quiz;
  $('#progress-text').textContent = `${pct === 100 ? 'Lesson complete' : `${done.length} of ${PARTS.length} parts done`}${quiz ? ` · checks ${quiz.score}/${quiz.of}` : ''} · saved on this device only`;
  document.querySelectorAll('[data-part]').forEach(btn => {
    const isDone = done.includes(btn.dataset.part);
    btn.disabled = isDone;
    if (isDone) btn.textContent = '✓ Done';
  });
}

function mountChecks(lesson) {
  const form = $('#quiz-form');
  form.innerHTML = lesson.checks.map((q, qi) => `
    <fieldset class="q" data-q="${qi}">
      <legend><span class="qn">${qi + 1}</span><span>${q.predict ? '<span class="chip">Predict</span> ' : ''}${inline(q.q)}</span></legend>
      ${q.options.map((o, oi) => `<label class="opt"><input type="radio" name="q${qi}" value="${oi}"> <span>${inline(o)}</span></label>`).join('')}
      <p class="why" hidden></p>
    </fieldset>`).join('') + '<div class="quiz-actions"><button class="btn btn-primary" type="submit">Check answers</button><span id="quiz-score" aria-live="polite"></span></div>';
  form.addEventListener('submit', e => {
    e.preventDefault();
    let score = 0;
    lesson.checks.forEach((q, qi) => {
      const fs = form.querySelector(`[data-q="${qi}"]`);
      const picked = fs.querySelector('input:checked');
      const right = picked && Number(picked.value) === q.answer;
      if (right) score++;
      fs.dataset.result = right ? 'right' : 'wrong';
      const why = fs.querySelector('.why');
      why.hidden = false;
      why.innerHTML = `${right ? '✓ Correct.' : picked ? '✗ Not quite.' : '✗ No answer yet.'} ${inline(q.why)}`;
    });
    $('#quiz-score').textContent = `You scored ${score} of ${lesson.checks.length}.`;
    progress.setQuiz(lesson.id, score, lesson.checks.length);
    if (form.querySelectorAll('input:checked').length === lesson.checks.length) progress.markDone(lesson.id, 'checks', PARTS.length);
    updateProgress(lesson);
  });
}
