// Draws linked list engine steps, plus a small step player. Knows nothing about the algorithms:
// it only renders { state, roles } snapshots, so it can't disagree with the engine.
import { nodeIds } from './linked-list-engine.js';

const NODE_W = 92, NODE_H = 54, GAP = 150, PAD = 56, ROW = 92, FLOAT_DY = 112, H = 300;
const ROLE_LABELS = [['newNode', 'new'], ['prev', 'prev'], ['current', 'current'], ['found', 'found']];

const css = `
.ll-stage { position: relative; width: 100%; overflow: hidden; border-radius: var(--r); background:
  var(--glow), var(--bg-2); border: 1px solid var(--border); }
.ll-inner { position: relative; height: ${H}px; transform-origin: 0 0; }
.ll-arrows { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.ll-node { position: absolute; width: ${NODE_W}px; height: ${NODE_H}px; display: flex; border-radius: 12px;
  background: var(--surface); border: 2px solid var(--border-strong); box-shadow: var(--shadow);
  transition: left .55s var(--ease), top .55s var(--ease), opacity .4s, border-color .2s, background .2s, transform .2s; }
.ll-node .v { flex: 1; display: grid; place-items: center; font: 700 22px var(--font); }
.ll-node .p { width: 28px; border-left: 2px solid var(--border-strong); display: grid; place-items: center; color: var(--muted); font-size: 18px; }
.ll-node .p::after { content: "•"; }
.ll-node.is-current { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, var(--surface)); }
.ll-node.is-prev { border-color: var(--accent-2); background: color-mix(in srgb, var(--accent-2) 14%, var(--surface)); }
.ll-node.is-new { border-color: var(--ok); border-style: dashed; }
.ll-node.is-found { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 18%, var(--surface)); transform: scale(1.06); }
.ll-node.is-deleted { border-color: var(--danger); opacity: .45; }
.ll-node.is-gone { opacity: 0; }
.ll-label { position: absolute; transform: translateX(-50%); font: 600 13px var(--mono); white-space: nowrap; pointer-events: none;
  transition: left .55s var(--ease), top .55s var(--ease), opacity .25s; }
.ll-label::after { content: " ▾"; }
.ll-label.head { color: var(--text); }
.ll-label.current { color: var(--accent); }
.ll-label.prev { color: var(--accent-2); }
.ll-label.new, .ll-label.found { color: var(--ok); }
.ll-empty { position: absolute; left: ${PAD}px; top: ${ROW + 14}px; color: var(--muted); font: 14px var(--mono); }
`;

let styled = false;
function injectStyles() {
  if (styled) return;
  styled = true;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
}

export class ListView {
  constructor(container, { label = 'Linked list visualization' } = {}) {
    injectStyles();
    this.stage = document.createElement('div');
    this.stage.className = 'll-stage';
    this.stage.setAttribute('role', 'img');
    this.stage.setAttribute('aria-label', label);
    this.inner = document.createElement('div');
    this.inner.className = 'll-inner';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.classList.add('ll-arrows');
    this.inner.appendChild(this.svg);
    this.stage.appendChild(this.inner);
    container.appendChild(this.stage);
    container.style.minWidth = '0';  // inside a grid/flex parent, let the stage shrink so it can scale down
    this.els = new Map();     // node id -> element
    this.labels = new Map();  // label name -> element
    this.pos = new Map();     // node id -> last {x, y}
    this.scale = 1;
    this.step = null;
    this.frameUntil = 0;
    new ResizeObserver(() => this.step && this.render(this.step)).observe(this.stage);
  }

  layout(state, roles) {
    const chain = nodeIds(state);
    const x = i => PAD + i * GAP;
    const out = new Map();
    chain.forEach((id, i) => out.set(id, { x: x(i), y: ROW }));
    for (const id of Object.keys(state.nodes)) {
      if (out.has(id)) continue;
      const n = state.nodes[id];
      let ax;
      if (roles.prev && out.has(roles.prev)) ax = out.get(roles.prev).x + GAP / 2;
      else if (n.next && out.has(n.next)) ax = out.get(n.next).x;
      else if (this.pos.has(id) && id === roles.deleted) ax = this.pos.get(id).x;
      else ax = x(chain.length);
      out.set(id, { x: ax, y: ROW + FLOAT_DY });
    }
    return { chain, positions: out, width: x(Math.max(chain.length, 1)) + GAP };
  }

  render(step) {
    this.step = step;
    const { state, roles = {} } = step;
    const { chain, positions, width } = this.layout(state, roles);
    const avail = this.stage.clientWidth || width;
    this.scale = Math.min(1, avail / width);
    this.inner.style.width = width + 'px';
    this.inner.style.transform = `scale(${this.scale})`;
    this.stage.style.height = H * this.scale + 'px';

    // nodes
    for (const [id, el] of this.els) {
      if (!state.nodes[id]) {
        el.classList.add('is-gone');
        setTimeout(() => { if (!this.step.state.nodes[id]) { el.remove(); this.els.delete(id); this.pos.delete(id); } }, 450);
      }
    }
    for (const [id, p] of positions) {
      let el = this.els.get(id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'll-node';
        el.innerHTML = '<div class="v"></div><div class="p" aria-hidden="true"></div>';
        // new nodes appear where they will sit, slightly lower, then settle
        el.style.left = p.x + 'px';
        el.style.top = p.y + 16 + 'px';
        this.inner.appendChild(el);
        this.els.set(id, el);
        el.getBoundingClientRect();
      }
      el.querySelector('.v').textContent = state.nodes[id].value;
      el.className = 'll-node';
      if (id === roles.current) el.classList.add('is-current');
      if (id === roles.prev) el.classList.add('is-prev');
      if (id === roles.newNode) el.classList.add('is-new');
      if (id === roles.found) el.classList.add('is-found');
      if (id === roles.deleted) el.classList.add('is-deleted');
      el.style.left = p.x + 'px';
      el.style.top = p.y + 'px';
      this.pos.set(id, p);
    }

    // pointer labels: head plus the role pointers, stacked above their node
    const stacks = new Map();
    const want = [['head', state.head]];
    for (const [role, name] of ROLE_LABELS) if (roles[role] && state.nodes[roles[role]]) want.push([name, roles[role]]);
    const seen = new Set();
    for (const [name, id] of want) {
      seen.add(name);
      let el = this.labels.get(name);
      if (!el) {
        el = document.createElement('div');
        el.className = `ll-label ${name}`;
        this.inner.appendChild(el);
        this.labels.set(name, el);
      }
      if (!id) {
        el.textContent = 'head = nullptr';
        el.style.left = PAD + 50 + 'px';
        el.style.top = ROW - 34 + 'px';
      } else {
        const p = positions.get(id);
        const k = stacks.get(id) || 0;
        stacks.set(id, k + 1);
        el.textContent = name;
        el.style.left = p.x + NODE_W / 2 + 'px';
        el.style.top = p.y - 26 - k * 20 + 'px';
      }
      el.style.opacity = 1;
    }
    for (const [name, el] of this.labels) if (!seen.has(name)) el.style.opacity = 0;

    // empty-list message
    let empty = this.inner.querySelector('.ll-empty');
    if (!chain.length && !Object.keys(state.nodes).length) {
      if (!empty) { empty = document.createElement('div'); empty.className = 'll-empty'; this.inner.appendChild(empty); }
      empty.textContent = '(empty list)';
    } else if (empty) empty.remove();

    this.stage.setAttribute('aria-label', `Linked list: ${chain.map(id => state.nodes[id].value).join(' → ') || 'empty'}`);

    // redraw arrows while the boxes animate, then stop
    this.frameUntil = performance.now() + 700;
    if (!this.animating) { this.animating = true; requestAnimationFrame(() => this.drawArrows()); }
  }

  box(id) {
    const el = this.els.get(id);
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect(), b = this.inner.getBoundingClientRect();
    return { x: (r.left - b.left) / this.scale, y: (r.top - b.top) / this.scale, w: NODE_W, h: NODE_H };
  }

  drawArrows() {
    const { state, roles = {} } = this.step;
    const chain = nodeIds(state);
    const last = chain[chain.length - 1];
    let out = `<defs><marker id="ll-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;
    for (const [id, n] of Object.entries(state.nodes)) {
      const a = this.box(id);
      if (!a) continue;
      if (n.next) {
        const b = this.box(n.next);
        if (!b) continue;
        const [x1, y1, x2, y2] = edgeToEdge(a, b);
        const hot = id === roles.newNode || id === roles.prev ? 'var(--accent)' : 'var(--muted)';
        out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot}" stroke-width="2.5" style="color:${hot}" marker-end="url(#ll-ah)"/>`;
      } else if (id === last) {
        const y = a.y + a.h / 2;
        out += `<line x1="${a.x + a.w}" y1="${y}" x2="${a.x + a.w + 26}" y2="${y}" stroke="var(--muted)" stroke-width="2.5" style="color:var(--muted)" marker-end="url(#ll-ah)"/>
          <text x="${a.x + a.w + 32}" y="${y + 5}" fill="var(--muted)" font-family="var(--mono)" font-size="14">nullptr</text>`;
      }
    }
    this.svg.innerHTML = out;
    if (performance.now() < this.frameUntil) requestAnimationFrame(() => this.drawArrows());
    else this.animating = false;
  }
}

function edgeToEdge(a, b) {
  const ac = [a.x + a.w / 2, a.y + a.h / 2], bc = [b.x + b.w / 2, b.y + b.h / 2];
  const dx = bc[0] - ac[0], dy = bc[1] - ac[1];
  if (!dx && !dy) return [ac[0], ac[1], bc[0], bc[1]];
  const exit = (c, w, h, sx, sy) => {
    const t = Math.min(sx ? (w / 2) / Math.abs(sx) : Infinity, sy ? (h / 2) / Math.abs(sy) : Infinity);
    return [c[0] + sx * t, c[1] + sy * t];
  };
  const [x1, y1] = exit(ac, a.w, a.h, dx, dy);
  const [x2, y2] = exit(bc, b.w, b.h, -dx, -dy);
  return [x1, y1, x2, y2];
}

// Shows one operation's pseudocode with the active line highlighted.
export function renderPseudocode(el, lines, active) {
  el.innerHTML = lines.map((l, i) =>
    `<li${i === active ? ' class="active" aria-current="step"' : ''}><code>${escapeHtml(l)}</code></li>`).join('');
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Steps through one operation's steps on a timer. Speed only changes timing, never the steps.
export class StepPlayer {
  constructor(onStep) {
    this.onStep = onStep;
    this.result = null;
    this.index = 0;
    this.playing = false;
    this.speed = 1;
    this.timer = null;
  }
  load(result) { this.pause(); this.result = result; this.index = 0; this.emit(); }
  emit() { if (this.result) this.onStep(this.result, this.index, this); }
  get atEnd() { return !this.result || this.index >= this.result.steps.length - 1; }
  play() {
    if (!this.result) return;
    if (this.atEnd) this.index = 0;
    this.playing = true;
    this.emit();
    this.tick();
  }
  tick() {
    clearTimeout(this.timer);
    if (!this.playing) return;
    if (this.atEnd) { this.playing = false; this.emit(); return; }
    this.timer = setTimeout(() => { this.index++; this.emit(); this.tick(); }, 1200 / this.speed);
  }
  pause() { this.playing = false; clearTimeout(this.timer); this.emit(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  next() { this.pause(); if (!this.atEnd) this.index++; this.emit(); }
  prev() { this.pause(); if (this.index > 0) this.index--; this.emit(); }
  first() { this.pause(); this.index = 0; this.emit(); }
  setSpeed(s) { this.speed = s; if (this.playing) this.tick(); }
}
