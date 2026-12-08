// Study mode logic, no DOM: the flashcard scheduler, session queues and practice-test picking.
// The scheduler is the classic Anki-style one (SM-2 with learning steps), so cards you know come back
// after days or weeks and cards you miss come back in minutes.

export const MIN = 60e3;
export const DAY = 864e5;
export const LEARN_STEPS = [1 * MIN, 10 * MIN];
export const RELEARN = 10 * MIN;
export const START_EASE = 2.5;

export const newState = () => ({ state: 'new', due: 0, ivl: 0, ease: START_EASE, step: 0, reps: 0, lapses: 0 });

const graduate = (c, now, days) => ({ ...c, state: 'review', step: 0, ivl: days, due: now + days * DAY });

// Returns the card's next state after a grade (1 Again, 2 Hard, 3 Good, 4 Easy). Never mutates `card`.
export function schedule(card, grade, now) {
  const c = { ...(card || newState()), reps: (card?.reps || 0) + 1 };
  if (c.state === 'new' || c.state === 'learning') {
    if (grade === 1) return { ...c, state: 'learning', step: 0, due: now + LEARN_STEPS[0] };
    if (grade === 2) return { ...c, state: 'learning', due: now + (c.step === 0 ? (LEARN_STEPS[0] + LEARN_STEPS[1]) / 2 : LEARN_STEPS[c.step]) };
    if (grade === 3) return c.step + 1 < LEARN_STEPS.length
      ? { ...c, state: 'learning', step: c.step + 1, due: now + LEARN_STEPS[c.step + 1] }
      : graduate(c, now, 1);
    return graduate(c, now, 4);
  }
  if (c.state === 'relearning') {
    if (grade <= 2) return { ...c, due: now + RELEARN };
    return graduate(c, now, c.ivl);
  }
  // review
  if (grade === 1) return { ...c, state: 'relearning', lapses: c.lapses + 1, ease: Math.max(1.3, c.ease - 0.2), ivl: Math.max(1, Math.round(c.ivl * 0.2)), due: now + RELEARN };
  if (grade === 2) { const ivl = Math.max(c.ivl + 1, Math.round(c.ivl * 1.2)); return { ...c, ease: Math.max(1.3, c.ease - 0.15), ivl, due: now + ivl * DAY }; }
  if (grade === 3) { const ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease)); return { ...c, ivl, due: now + ivl * DAY }; }
  const ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease * 1.3));
  return { ...c, ease: c.ease + 0.15, ivl, due: now + ivl * DAY };
}

// What each button would do, shown under it ("1m", "10m", "1d", "4d").
export const preview = (card, now) => Object.fromEntries([1, 2, 3, 4].map(g => [g, schedule(card, g, now).due - now]));

export function formatInterval(ms) {
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))}m`;
  if (ms < DAY) return `${Math.round(ms / (60 * MIN))}h`;
  const d = Math.round(ms / DAY);
  if (d < 31) return `${d}d`;
  if (d < 365) return `${Math.round(d / 30)}mo`;
  return `${(d / 365).toFixed(1)}y`;
}

// Today's queue: learning cards first, then due reviews (oldest first), then up to `newLimit` new cards in deck order.
export function buildQueue(cards, states, now, { newLimit = 20 } = {}) {
  const st = id => states[id] || newState();
  const due = cards.filter(c => st(c.id).state !== 'new' && st(c.id).due <= now);
  const learning = due.filter(c => st(c.id).state !== 'review').sort((a, b) => st(a.id).due - st(b.id).due);
  const reviews = due.filter(c => st(c.id).state === 'review').sort((a, b) => st(a.id).due - st(b.id).due);
  const fresh = cards.filter(c => st(c.id).state === 'new').slice(0, Math.max(0, newLimit));
  return [...learning, ...reviews, ...fresh];
}

export function counts(cards, states, now) {
  let fresh = 0, due = 0, learned = 0;
  for (const c of cards) {
    const s = states[c.id];
    if (!s || s.state === 'new') fresh++;
    else { if (s.due <= now) due++; if (s.state === 'review') learned++; }
  }
  return { new: fresh, due, learned, total: cards.length };
}

// Cards to show first on the cram sheet: missed most, then lowest ease, then never seen.
export const weakness = s => (s ? s.lapses * 10 + (START_EASE - s.ease) * 4 + (s.state === 'review' ? 0 : 1) : 0.5);

// Deterministic random numbers, so a drill or test can be replayed from its seed.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, list) => list[Math.floor(r() * list.length)];
export const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
export function shuffle(list, r) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Interleaved practice test: n questions from all chosen weeks, shuffled, each with its options shuffled too.
export function buildTest(questions, n, r) {
  return shuffle(questions, r).slice(0, n).map(q => {
    const order = shuffle(q.options.map((_, i) => i), r);
    return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
  });
}

// A typed drill answer is right when it matches after trimming, lowercasing and collapsing spaces/commas.
export const normalize = s => String(s).trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/[\s,]+/g, ' ').trim();
export const sameAnswer = (given, expected) => [].concat(expected).some(e => normalize(given) === normalize(e));

// Short stable id for a missed test question, so it becomes one flashcard however often it is missed.
export function hashId(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h.toString(36);
}
