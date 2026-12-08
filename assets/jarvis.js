// Step-by-step walkthrough: captions that explain each step while the stage animates. Two parts:
//   1. Narrator: turns a lesson file into a playlist of { text, show } items and plays it, one caption
//      at a time (CaptionVoice paces it by reading time; self-paced mode waits for Next).
//   2. mountJarvis: wires a narrator to the buttons on a page (data-jarvis="..." attributes).
// No audio: captions only (decided 2026-12-08).
import * as listEngine from './linked-list-engine.js';

// A lesson can bring its own engine ({ create, run, toArray }); lessons without one use the linked list engine.
export const engineOf = lesson => lesson.engine || { create: listEngine.createList, run: listEngine.run, toArray: listEngine.toArray };

// Shows captions and waits long enough to read them.
// shortcut: reading time is estimated from word count; only pacing depends on it, never which step is shown.
export class CaptionVoice {
  constructor() { this.timer = null; this.resolve = null; }
  get supported() { return true; }
  speak(text, { rate = 1 } = {}) {
    this.cancel();
    const ms = Math.max(1800, (text.split(/\s+/).length / (190 * rate)) * 60000);
    return new Promise(resolve => {
      this.resolve = resolve;
      this.timer = setTimeout(() => { this.resolve = null; resolve('end'); }, ms);
    });
  }
  cancel() { clearTimeout(this.timer); if (this.resolve) { const r = this.resolve; this.resolve = null; r('cancelled'); } }
}

// Turns a lesson file into the flat list of captions, each with what the stage shows.
export function buildPlaylist(lesson, { difficulty = 'standard' } = {}) {
  const items = [];
  const { create, run } = engineOf(lesson);
  lesson.segments.forEach((seg, segIndex) => {
    const base = create(seg.setup || []);
    const still = { kind: 'state', step: { state: base, roles: {} }, op: null, line: null };
    const say = [...seg.say, ...(difficulty === 'beginner' ? seg.beginner || [] : [])];
    say.forEach(text => items.push({ segIndex, text, show: still }));
    if (seg.run) {
      const r = run(seg.run.op, base, seg.run.args || []);
      r.steps.forEach((step, i) => items.push({ segIndex, text: step.text, show: { kind: 'op', step, op: r, line: step.line, stepIndex: i } }));
      const final = { kind: 'op', step: r.steps[r.steps.length - 1], op: r, line: null };
      (seg.after || []).forEach(text => items.push({ segIndex, text, show: final }));
    } else {
      (seg.after || []).forEach(text => items.push({ segIndex, text, show: still }));
    }
  });
  return items;
}

export class Narrator {
  constructor({ lesson, onShow, onUpdate, onSegmentDone }) {
    this.lesson = lesson;
    this.onShow = onShow;
    this.onUpdate = onUpdate;
    this.onSegmentDone = onSegmentDone || (() => {});
    this.captions = new CaptionVoice();
    this.rate = 1;
    this.mode = 'guided';         // 'guided' plays on; 'self' stops after each sentence
    this.difficulty = 'standard'; // 'beginner' adds extra explanations
    this.items = buildPlaylist(lesson, { difficulty: this.difficulty });
    this.index = 0;
    this.playing = false;
    this.status = 'ready';
    this.run = 0;                 // increases on every interruption, so stale promises are ignored
  }

  get item() { return this.items[this.index]; }
  get segment() { return this.lesson.segments[this.item.segIndex]; }

  emit() { this.onUpdate(this); }
  show() { this.onShow(this.item, this); this.emit(); }

  async play() {
    if (this.playing) return;
    if (this.index >= this.items.length - 1 && this.status === 'done') this.index = 0;
    this.playing = true;
    const runId = ++this.run;
    while (this.playing && runId === this.run && this.index < this.items.length) {
      this.status = 'playing';
      this.show();
      await this.captions.speak(this.item.text, { rate: this.rate });
      if (runId !== this.run) return;             // interrupted: someone else owns the playlist now
      const next = this.items[this.index + 1];
      if (!next || next.segIndex !== this.item.segIndex) this.onSegmentDone(this.segment, this);
      if (!next) { this.playing = false; this.status = 'done'; this.emit(); return; }
      if (this.mode === 'self') { this.playing = false; this.status = 'waiting'; this.emit(); return; }  // Next shows the following sentence
      this.index++;
    }
  }

  interrupt() { this.run++; this.captions.cancel(); }
  pause() { this.interrupt(); this.playing = false; this.status = 'paused'; this.emit(); }
  toggle() { this.playing ? this.pause() : this.play(); }

  // Moving resumes playing if it was already playing (or in self-paced mode); otherwise it just shows.
  jump(index) {
    const wasPlaying = this.playing;
    this.interrupt();
    this.playing = false;
    this.index = Math.max(0, Math.min(this.items.length - 1, index));
    this.status = 'paused';
    this.show();
    if (wasPlaying || this.mode === 'self') this.play();
  }
  next() { this.jump(this.index + 1); }
  prev() { this.jump(this.index - 1); }
  segmentStart(segIndex) { return this.items.findIndex(it => it.segIndex === segIndex); }
  replay() { this.interrupt(); this.playing = false; this.index = this.segmentStart(this.item.segIndex); this.play(); }
  skip() {
    const target = this.segmentStart(this.item.segIndex + 1);
    if (target >= 0) this.jump(target);
  }
  goToSegment(segIndex) { this.jump(this.segmentStart(segIndex)); }

  setRate(rate) { this.rate = rate; if (this.playing) { const i = this.index; this.jump(i); } }
  setMode(mode) { this.mode = mode; this.emit(); }
  setDifficulty(difficulty) {
    const seg = this.item.segIndex;
    this.interrupt();
    this.playing = false;
    this.difficulty = difficulty;
    this.items = buildPlaylist(this.lesson, { difficulty });
    this.index = this.segmentStart(seg);
    this.status = 'paused';
    this.show();
  }

  // Everything a future AI tutor needs to answer "why did that pointer change?" without losing the student's place.
  getContext() {
    const { show } = this.item;
    return {
      lesson: { id: this.lesson.id, title: this.lesson.title },
      segment: { id: this.segment.id, title: this.segment.title },
      narration: this.item.text,
      list: engineOf(this.lesson).toArray(show.step.state),
      operation: show.op ? { name: show.op.op, pseudocode: show.op.pseudocode, line: show.line } : null,
      code: this.segment.code || null,
    };
  }
}

const STATUS_TEXT = {
  ready: 'Ready when you are',
  playing: 'Playing',
  paused: 'Paused',
  waiting: 'Press Next to continue',
  done: 'Lesson complete',
};

// Connects a Narrator to a page. Elements are found by data-jarvis="name" inside root.
export function mountJarvis(root, narrator) {
  const $ = name => root.querySelector(`[data-jarvis="${name}"]`);
  const el = {
    status: $('status'), caption: $('caption'), segment: $('segment'), counter: $('counter'),
    play: $('play'), prev: $('prev'), next: $('next'), replay: $('replay'), skip: $('skip'),
    rate: $('rate'), mode: $('mode'), difficulty: $('difficulty'), segments: $('segments'),
  };

  // segment chips: jump straight to any teaching step
  el.segments.innerHTML = narrator.lesson.segments.map((s, i) =>
    `<li><button type="button" data-seg="${i}"><span class="n">${i + 1}</span>${s.title}</button></li>`).join('');
  el.segments.addEventListener('click', e => {
    const b = e.target.closest('[data-seg]');
    if (b) narrator.goToSegment(Number(b.dataset.seg));
  });

  el.play.addEventListener('click', () => narrator.toggle());
  el.prev.addEventListener('click', () => narrator.prev());
  el.next.addEventListener('click', () => narrator.next());
  el.replay.addEventListener('click', () => narrator.replay());
  el.skip.addEventListener('click', () => narrator.skip());
  el.rate.addEventListener('change', () => narrator.setRate(Number(el.rate.value)));
  el.mode.addEventListener('change', () => narrator.setMode(el.mode.checked ? 'self' : 'guided'));
  el.difficulty.addEventListener('change', () => narrator.setDifficulty(el.difficulty.checked ? 'beginner' : 'standard'));

  return function update(n) {
    const seg = n.segment;
    el.caption.textContent = n.item.text;
    el.segment.textContent = seg.title;
    el.counter.textContent = `Step ${n.item.segIndex + 1} of ${n.lesson.segments.length}`;
    el.status.textContent = STATUS_TEXT[n.status] || '';
    el.play.setAttribute('aria-label', n.playing ? 'Pause' : 'Play');
    el.play.querySelector('.label').textContent = n.playing ? 'Pause' : (n.status === 'ready' ? 'Start lesson' : n.status === 'done' ? 'Play again' : 'Resume');
    el.play.querySelector('.ico').textContent = n.playing ? '❚❚' : '▶';
    el.prev.disabled = n.index === 0;
    el.next.disabled = n.index >= n.items.length - 1;
    el.segments.querySelectorAll('[data-seg]').forEach(b => {
      const i = Number(b.dataset.seg);
      b.setAttribute('aria-current', i === n.item.segIndex ? 'step' : 'false');
    });
  };
}
