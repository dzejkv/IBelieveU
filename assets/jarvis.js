// Jenny: the narrated instructor. Three parts, each replaceable:
//   1. Voices: anything with speak(text, { rate }) -> Promise<'end' | 'cancelled'> and cancel().
//      WebSpeechVoice uses the browser's built-in speech; CaptionVoice is the silent fallback.
//      A premium text-to-speech voice can be added later behind the same two methods
//      (through a server, never with an API key in this file).
//   2. Narrator: turns a lesson file into a playlist of { text, show } items and plays it.
//      It advances only when a voice says "end" or the student acts, never on a guessed duration,
//      so the animation is always on the step being spoken.
//   3. mountJarvis: wires a narrator to the buttons on a page (data-jarvis="..." attributes).
import * as listEngine from './linked-list-engine.js';

// A lesson can bring its own engine ({ create, run, toArray }); lessons without one use the linked list engine.
export const engineOf = lesson => lesson.engine || { create: listEngine.createList, run: listEngine.run, toArray: listEngine.toArray };

export class WebSpeechVoice {
  constructor() { this.synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null; this.current = null; }
  get supported() { return !!this.synth && typeof SpeechSynthesisUtterance !== 'undefined'; }
  pickVoice() {
    // Friendly, relaxed male voices, best first. Each device has different ones (Mac/iPhone, Edge, Chrome).
    const FRIENDLY = ['Evan', 'Nathan', 'Tom', 'Aaron', 'Microsoft Andrew', 'Microsoft Guy', 'Microsoft Brian', 'Reed', 'Eddy', 'Google UK English Male'];
    const natural = v => /premium|enhanced|natural/i.test(v.name) ? 0 : 1;
    const voices = this.synth.getVoices().filter(v => /^en/i.test(v.lang))
      .sort((a, b) => natural(a) - natural(b) || /en-US/i.test(b.lang) - /en-US/i.test(a.lang));
    for (const name of FRIENDLY) { const v = voices.find(v => v.name.startsWith(name)); if (v) return v; }
    return voices.find(v => v.localService) || voices[0] || null;
  }
  speak(text, { rate = 1 } = {}) {
    return new Promise(resolve => {
      this.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = rate * 0.85; // calm teaching pace: browser voices at 1.0 sound rushed
      u.pitch = 1;
      const voice = this.pickVoice();
      if (voice) u.voice = voice;
      let settled = false;
      const done = how => { if (!settled) { settled = true; clearTimeout(watchdog); if (this.current === u) this.current = null; resolve(how); } };
      u.onend = () => done('end');
      u.onerror = e => done(e.error === 'canceled' || e.error === 'interrupted' ? 'cancelled' : 'error');
      u.onstart = () => clearTimeout(watchdog);
      // Some browsers silently never start speaking; report it instead of hanging forever.
      const watchdog = setTimeout(() => { this.synth.cancel(); done('error'); }, 5000);
      this.current = u;
      this.synth.speak(u);
    });
  }
  cancel() { if (this.synth && (this.synth.speaking || this.synth.pending)) this.synth.cancel(); }
}

// Silent voice: shows captions and waits long enough to read them. Used when speech is off or unavailable.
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

// Turns a lesson file into the flat list of things Jenny says, each with what the stage shows.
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
    this.speech = new WebSpeechVoice();
    this.captions = new CaptionVoice();
    this.voiceOn = this.speech.supported;
    this.rate = 1;
    this.mode = 'guided';         // 'guided' plays on; 'self' stops after each sentence
    this.difficulty = 'standard'; // 'beginner' adds extra explanations
    this.items = buildPlaylist(lesson, { difficulty: this.difficulty });
    this.index = 0;
    this.playing = false;
    this.status = 'ready';
    this.run = 0;                 // increases on every interruption, so stale promises are ignored
  }

  get voice() { return this.voiceOn && this.speech.supported ? this.speech : this.captions; }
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
      this.status = 'speaking';
      this.show();
      const how = await this.voice.speak(this.item.text, { rate: this.rate });
      if (runId !== this.run) return;             // interrupted: someone else owns the playlist now
      if (how === 'error' && this.voiceOn) {       // speech failed: keep teaching with captions
        this.voiceOn = false;
        this.status = 'voice-unavailable';
        this.emit();
        continue;
      }
      const next = this.items[this.index + 1];
      if (!next || next.segIndex !== this.item.segIndex) this.onSegmentDone(this.segment, this);
      if (!next) { this.playing = false; this.status = 'done'; this.emit(); return; }
      if (this.mode === 'self') { this.playing = false; this.status = 'waiting'; this.emit(); return; }  // Next speaks the following sentence
      this.index++;
    }
  }

  interrupt() { this.run++; this.speech.cancel(); this.captions.cancel(); }
  pause() { this.interrupt(); this.playing = false; this.status = 'paused'; this.emit(); }
  toggle() { this.playing ? this.pause() : this.play(); }

  // Moving resumes speaking if Jenny was already talking (or in self-paced mode); otherwise it just shows.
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
  setVoice(on) { const wasPlaying = this.playing; this.interrupt(); this.playing = false; this.voiceOn = on; if (wasPlaying) this.play(); else this.emit(); }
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
  speaking: 'Speaking',
  paused: 'Paused',
  waiting: 'Press Next to continue',
  done: 'Lesson complete',
  'voice-unavailable': 'Voice unavailable: showing captions',
};

// Connects a Narrator to a page. Elements are found by data-jarvis="name" inside root.
export function mountJarvis(root, narrator) {
  const $ = name => root.querySelector(`[data-jarvis="${name}"]`);
  const el = {
    orb: $('orb'), status: $('status'), caption: $('caption'), segment: $('segment'), counter: $('counter'),
    play: $('play'), prev: $('prev'), next: $('next'), replay: $('replay'), skip: $('skip'),
    rate: $('rate'), voice: $('voice'), mode: $('mode'), difficulty: $('difficulty'), segments: $('segments'),
  };

  if (!narrator.speech.supported) {
    el.voice.checked = false;
    el.voice.disabled = true;
    el.voice.closest('label').title = 'Your browser has no speech synthesis, so Jenny shows captions only.';
  }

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
  el.voice.addEventListener('change', () => narrator.setVoice(el.voice.checked));
  el.mode.addEventListener('change', () => narrator.setMode(el.mode.checked ? 'self' : 'guided'));
  el.difficulty.addEventListener('change', () => narrator.setDifficulty(el.difficulty.checked ? 'beginner' : 'standard'));

  return function update(n) {
    const seg = n.segment;
    el.caption.textContent = n.item.text;
    el.segment.textContent = seg.title;
    el.counter.textContent = `Step ${n.item.segIndex + 1} of ${n.lesson.segments.length}`;
    el.status.textContent = STATUS_TEXT[n.status] || '';
    el.orb.dataset.state = n.status === 'speaking' ? 'speaking' : n.playing ? 'thinking' : 'idle';
    el.play.setAttribute('aria-label', n.playing ? 'Pause' : 'Play');
    el.play.querySelector('.label').textContent = n.playing ? 'Pause' : (n.status === 'ready' ? 'Start lesson' : n.status === 'done' ? 'Play again' : 'Resume');
    el.play.querySelector('.ico').textContent = n.playing ? '❚❚' : '▶';
    el.prev.disabled = n.index === 0;
    el.next.disabled = n.index >= n.items.length - 1;
    el.segments.querySelectorAll('[data-seg]').forEach(b => {
      const i = Number(b.dataset.seg);
      b.setAttribute('aria-current', i === n.item.segIndex ? 'step' : 'false');
    });
    if (!n.voiceOn && el.voice.checked && n.status === 'voice-unavailable') el.voice.checked = false;
  };
}
