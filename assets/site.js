// Shared behaviour for every page: theme toggle, saved progress and bookmarks, copy buttons.

const THEME_KEY = 'ibu.theme';
const PROGRESS_KEY = 'ibu.progress';
const BOOKMARK_KEY = 'ibu.bookmarks';

// localStorage can be missing or blocked (private mode), so every read and write is guarded.
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not saved; the page still works */ }
}

// ---- theme ----
export function initTheme() {
  const saved = load(THEME_KEY, null);
  if (saved) document.documentElement.dataset.theme = saved;
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    const sync = () => btn.setAttribute('aria-label',
      document.documentElement.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    sync();
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      save(THEME_KEY, next);
      sync();
    });
  });
}

// ---- progress: { [lessonId]: { done: [segmentId...], total, quiz: { score, of } } } ----
export const progress = {
  get(lessonId) { return load(PROGRESS_KEY, {})[lessonId] || { done: [], total: 0 }; },
  markDone(lessonId, segmentId, total) {
    const all = load(PROGRESS_KEY, {});
    const p = all[lessonId] || { done: [], total };
    if (!p.done.includes(segmentId)) p.done.push(segmentId);
    p.total = total;
    all[lessonId] = p;
    save(PROGRESS_KEY, all);
    return p;
  },
  setQuiz(lessonId, score, of) {
    const all = load(PROGRESS_KEY, {});
    all[lessonId] = { ...(all[lessonId] || { done: [], total: 0 }), quiz: { score, of } };
    save(PROGRESS_KEY, all);
  },
  percent(lessonId) {
    const p = this.get(lessonId);
    return p.total ? Math.round((p.done.length / p.total) * 100) : 0;
  },
};

// ---- bookmarks: array of lesson ids ----
export const bookmarks = {
  has: id => load(BOOKMARK_KEY, []).includes(id),
  toggle(id) {
    const list = load(BOOKMARK_KEY, []);
    const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    save(BOOKMARK_KEY, next);
    return next.includes(id);
  },
};

export function initBookmarkButtons() {
  document.querySelectorAll('[data-bookmark]').forEach(btn => {
    const id = btn.dataset.bookmark;
    const sync = on => {
      btn.setAttribute('aria-pressed', on);
      btn.querySelector('.label').textContent = on ? 'Bookmarked' : 'Bookmark';
    };
    sync(bookmarks.has(id));
    btn.addEventListener('click', () => sync(bookmarks.toggle(id)));
  });
}

// ---- copy buttons on code blocks ----
export function initCopyButtons(root = document) {
  root.querySelectorAll('[data-copy]').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', async () => {
      const code = document.getElementById(btn.dataset.copy)?.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = 'Press ⌘C';
      }
      setTimeout(() => (btn.textContent = 'Copy'), 1600);
    });
  });
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
