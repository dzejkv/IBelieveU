// Draws assets/sad-engine.js model states as UML-style diagrams (use case, activity, class, object, sequence,
// communication, state machine, package and composite structure diagrams) in one SVG. Like the other views it only renders { state, roles } snapshots, so it can't
// disagree with the engine. StageView in visualizer.js picks it when state.kind is 'model'.
// Node x, y are centres in the state's own w × h space; a wide diagram scrolls inside its card on phones.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = `
.mv-stage { width: 100%; min-width: 0; border-radius: var(--r); background: var(--glow), var(--bg-2); border: 1px solid var(--border); padding: 10px; }
.mv-scroll { overflow-x: auto; }
.mv-stage svg { display: block; width: 100%; height: auto; font-family: var(--font); }
.mv-stage text { fill: var(--text); font-size: 12.5px; }
.mv-stage .mv-small { fill: var(--muted); font: 11px var(--mono); }
.mv-shape { fill: var(--surface); stroke: var(--border-strong); stroke-width: 1.6; transition: stroke .2s, fill .2s; }
.mv-solid { fill: var(--text); stroke: none; }
.mv-boundary { fill: color-mix(in srgb, var(--surface) 35%, transparent); stroke: var(--border-strong); stroke-width: 1.4; }
.mv-line { stroke: var(--muted); stroke-width: 1.5; fill: none; transition: stroke .2s; }
.mv-line.dashed { stroke-dasharray: 6 4; }
.mv-head { fill: none; stroke: var(--muted); stroke-width: 1.5; }
.mv-tri { fill: var(--surface); stroke: var(--muted); stroke-width: 1.5; }
.mv-fill { fill: var(--muted); }
.is-scan .mv-shape { stroke: var(--accent); fill: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
.is-match .mv-shape { stroke: var(--ok); fill: color-mix(in srgb, var(--ok) 18%, var(--surface)); }
.is-reject .mv-shape { stroke: var(--danger); fill: color-mix(in srgb, var(--danger) 16%, var(--surface)); }
.is-scan .mv-boundary { stroke: var(--accent); stroke-width: 2.2; }
.is-done .mv-shape { stroke: color-mix(in srgb, var(--ok) 55%, var(--border-strong)); }
.mv-node .mv-solid.mv-shape { fill: var(--text); }
.mv-edge.is-match .mv-line, .mv-edge.is-new .mv-line { stroke: var(--ok); stroke-width: 2.4; }
.mv-edge.is-reject .mv-line { stroke: var(--danger); stroke-width: 2.4; }
.mv-edge.is-scan .mv-line { stroke: var(--accent); stroke-width: 2.4; }
.mv-edge.is-new { animation: mv-pop .45s var(--ease); }
.mv-token { fill: var(--accent-2); stroke: var(--surface); stroke-width: 2; }
@keyframes mv-pop { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mv-edge.is-new { animation: none; } }
`;

// half-width and half-height of each node type, for drawing and for clipping lines at the node's edge
const SIZE = { actor: [22, 40], usecase: [78, 23], action: [72, 21], state: [72, 21], lifeline: [60, 15], package: [80, 26], decision: [18, 18], merge: [18, 18], start: [10, 10], end: [12, 12], flowEnd: [11, 11], box: [70, 22] };
const ROUND = new Set(['usecase', 'start', 'end', 'flowEnd']);
function half(n) {
  if (n.w) return [n.w / 2, (n.h || 16) / 2];
  if (n.type === 'class' || n.type === 'object') return [74, (26 + (n.lines?.length ? 12 + 16 * n.lines.length : 0)) / 2];
  return SIZE[n.type] || [60, 20];
}
function clip(n, tx, ty) {
  const [hw, hh] = half(n), dx = tx - n.x, dy = ty - n.y;
  if (!dx && !dy) return [n.x, n.y];
  const t = ROUND.has(n.type) ? 1 / Math.sqrt((dx / hw) ** 2 + (dy / hh) ** 2) : Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return [n.x + dx * t, n.y + dy * t];
}

const label = (x, y, text, cls = '') => String(text).split('\n').map((line, i, all) =>
  `<text x="${x}" y="${y + (i - (all.length - 1) / 2) * 15}" text-anchor="middle" dominant-baseline="middle" class="${cls}">${esc(line)}</text>`).join('');

function drawNode(n) {
  const [hw, hh] = half(n), { x, y } = n;
  switch (n.type) {
    case 'actor': return `<circle class="mv-shape" cx="${x}" cy="${y - 28}" r="8"/><path class="mv-line" d="M${x} ${y - 20}v24M${x - 13} ${y - 10}h26M${x} ${y + 4}l-11 15M${x} ${y + 4}l11 15"/>${label(x, y + 32, n.label)}`;
    case 'usecase': return `<ellipse class="mv-shape" cx="${x}" cy="${y}" rx="${hw}" ry="${hh}"/>${label(x, y, n.label)}`;
    case 'action': case 'state': case 'box': return `<rect class="mv-shape" x="${x - hw}" y="${y - hh}" width="${hw * 2}" height="${hh * 2}" rx="${n.type === 'box' ? 4 : 12}"/>${label(x, y, n.label)}`;
    case 'package': return `<path class="mv-shape" d="M${x - hw} ${y - hh}v-9h${Math.min(hw, 50)}v9"/><rect class="mv-shape" x="${x - hw}" y="${y - hh}" width="${hw * 2}" height="${hh * 2}" rx="2"/>${label(x, y, n.label)}`;
    case 'lifeline': {   // an object or actor at the top, its dashed lifeline down to `end`
      const head = n.actor ? `<circle class="mv-shape" cx="${x}" cy="${y - 30}" r="6"/><path class="mv-line" d="M${x} ${y - 24}v12M${x - 9} ${y - 20}h18M${x} ${y - 12}l-7 9M${x} ${y - 12}l7 9"/>${label(x, y + 6, n.label)}`
        : `<rect class="mv-shape" x="${x - hw}" y="${y - hh}" width="${hw * 2}" height="${hh * 2}" rx="3"/>${label(x, y, n.label)}`;
      return `<path class="mv-line dashed" d="M${x} ${y + hh}V${n.end}"/>${head}`;
    }
    case 'frame': return `<rect class="mv-boundary" x="${x}" y="${y}" width="${n.w}" height="${n.h}" rx="3"/><text x="${x + 6}" y="${y + 13}" class="mv-small">${esc(n.label)}</text>`;
    case 'decision': case 'merge': return `<path class="mv-shape" d="M${x} ${y - hh}L${x + hw} ${y}L${x} ${y + hh}L${x - hw} ${y}Z"/>${n.short ? `<text x="${x + hw + 6}" y="${y - hh + 2}" class="mv-small">${esc(n.short)}</text>` : ''}`;
    case 'start': return `<circle class="mv-shape mv-solid" cx="${x}" cy="${y}" r="${hw}"/>`;
    case 'end': return `<circle class="mv-shape" cx="${x}" cy="${y}" r="${hw}"/><circle class="mv-solid" cx="${x}" cy="${y}" r="${hw - 5}"/>`;
    case 'flowEnd': return `<circle class="mv-shape" cx="${x}" cy="${y}" r="${hw}"/><path class="mv-line" d="M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14"/>`;
    case 'fork': case 'join': return `<rect class="mv-shape mv-solid" x="${x - hw}" y="${y - hh}" width="${hw * 2}" height="${hh * 2}" rx="2"/>`;
    case 'class': case 'object': {
      const top = y - hh, lines = n.lines || [];
      const name = n.type === 'object'
        ? `<text x="${x}" y="${top + 14}" text-anchor="middle" dominant-baseline="middle" text-decoration="underline">${esc(`${n.label}: ${n.of}`)}</text>`
        : label(x, top + 14, n.label);
      return `<rect class="mv-shape" x="${x - hw}" y="${top}" width="${hw * 2}" height="${hh * 2}" rx="3"/>${name}`
        + (lines.length ? `<path class="mv-line" d="M${x - hw} ${top + 27}h${hw * 2}"/>${lines.map((l, i) => `<text x="${x - hw + 8}" y="${top + 44 + i * 16}" class="mv-small">${esc(l)}</text>`).join('')}` : '');
    }
    default: return label(x, y, n.label);
  }
}

export class ModelView {
  constructor(container, { label: name = 'Diagram' } = {}) {
    if (!ModelView.styled) { ModelView.styled = true; const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
    this.uid = `mv${ModelView.count = (ModelView.count || 0) + 1}`;   // marker ids per view, so a hidden stage never owns another's arrowheads
    this.stage = document.createElement('div');
    this.stage.className = 'mv-stage';
    this.stage.setAttribute('role', 'img');
    this.stage.setAttribute('aria-label', name);
    container.appendChild(this.stage);
    container.style.minWidth = '0';
  }

  render(step) {
    const { state: s, roles = {} } = step, id = this.uid;
    const byId = Object.fromEntries(s.nodes.map(n => [n.id, n]));
    const mark = (kind, key) => (roles[kind]?.[key] ? ` is-${roles[kind][key]}` : '');
    const edges = s.edges.map((e, i) => {
      const a = byId[e.from], b = byId[e.to];
      const [x1, y1] = clip(a, b.x, b.y), [x2, y2] = clip(b, a.x, a.y);
      if (e.y !== undefined) {   // a message on a sequence diagram: horizontal, at its own height, label above
        const dir = Math.sign(b.x - a.x) || 1, xb = e.type === 'create' ? b.x - dir * half(b)[0] : b.x;
        return `<g class="mv-edge${mark('edges', i)}"><path class="mv-line${e.type === 'return' ? ' dashed' : ''}" d="M${a.x} ${e.y}H${xb}" marker-end="url(#${id}-${e.type === 'return' ? 'open' : 'fill'})"/>${label((a.x + xb) / 2, e.y - 9, `${e.seq ? `${e.seq}: ` : ''}${e.label}`, 'mv-small')}</g>`;
      }
      const end = { include: 'open', extend: 'open', flow: 'open', dep: 'open', return: 'open', gen: 'tri', call: 'fill', create: 'fill' }[e.type];
      const at = f => [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f];
      let text = '';
      if (e.type === 'include' || e.type === 'extend') { const [mx, my] = at(0.5); text = label(mx, my - 9, `«${e.type}»`, 'mv-small'); }
      else if (e.guard || e.event || e.label) { const [gx, gy] = at(0.5), len = Math.hypot(x2 - x1, y2 - y1) || 1; text = label(gx - (y2 - y1) / len * 16, gy + (x2 - x1) / len * 12, e.label ? `${e.seq ? `${e.seq}: ` : ''}${e.label}` : `${e.event || ''}${e.guard ? ` [${e.guard}]` : ''}`.trim(), 'mv-small'); }   // beside the line, not on it
      if (e.mult) { const [ax, ay] = at(0.14), [bx, by] = at(0.86); text += label(ax + 12, ay - 9, e.mult.from, 'mv-small') + label(bx + 12, by - 9, e.mult.to, 'mv-small'); }
      const dashed = ['include', 'extend', 'dep', 'return'].includes(e.type) ? ' dashed' : '';
      return `<g class="mv-edge${mark('edges', i)}"><path class="mv-line${dashed}" d="M${x1} ${y1}L${x2} ${y2}"${end ? ` marker-end="url(#${id}-${end})"` : ''}/>${text}</g>`;
    }).join('');
    const boundary = s.nodes.filter(n => n.type === 'frame').map(n => `<g class="mv-node${mark('nodes', n.id)}">${drawNode(n)}</g>`).join('') + s.nodes.filter(n => n.type === 'boundary').map(n =>
      `<rect class="mv-boundary" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6"/>${label(n.x + n.w / 2, n.y + 14, n.label, 'mv-small')}`).join('');
    const nodes = s.nodes.filter(n => n.type !== 'boundary' && n.type !== 'frame').map(n => `<g class="mv-node${mark('nodes', n.id)}">${drawNode(n)}</g>`).join('');
    const tokens = (roles.tokens || []).map((t, i) => { const n = byId[t], [hw, hh] = half(n); return `<circle class="mv-token" cx="${n.x + hw - 2 + i * 4}" cy="${n.y - hh + 2}" r="7"/>`; }).join('');
    this.stage.innerHTML = `<div class="mv-scroll"><svg viewBox="0 0 ${s.w} ${s.h}" style="min-width:${Math.min(s.w, 560)}px">
      <defs><marker id="${id}-open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path class="mv-head" d="M1 1L11 6L1 11"/></marker>
      <marker id="${id}-fill" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path class="mv-fill" d="M1 1L11 6L1 11Z"/></marker>
      <marker id="${id}-tri" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="14" markerHeight="14" orient="auto-start-reverse"><path class="mv-tri" d="M1 1L13 7L1 13Z"/></marker></defs>
      ${boundary}${edges}${nodes}${tokens}</svg></div>`;
    const flagged = s.nodes.filter(n => roles.nodes?.[n.id] === 'reject').map(n => n.label);
    this.stage.setAttribute('aria-label', `Diagram: ${s.nodes.filter(n => n.label && n.type !== 'boundary').map(n => n.label.replace(/\n/g, ' ')).join(', ')}.${flagged.length ? ` Problems: ${flagged.join(', ')}.` : ''}`);
  }
}
