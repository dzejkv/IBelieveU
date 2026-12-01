// Draws assets/tree-engine.js states as one SVG: a binary search tree, or a binary heap with its array
// underneath (both forms of the same heap). Like the other views it only renders { state, roles }
// snapshots, so it can't disagree with the engine. StageView in visualizer.js picks it for kind 'heap' or 'bst'.
// Layout: a node's column is its place in an inorder walk, its row is its depth, so the picture is always in
// symmetric order and never overlaps. The SVG scales down to fit narrow screens.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (list, x) => Array.isArray(list) && list.includes(x);
const COL = 52, ROW = 74, R = 20, PAD = 30, CELL = 46;

const css = `
.trv-stage { width: 100%; min-width: 0; border-radius: var(--r); background: var(--glow), var(--bg-2); border: 1px solid var(--border); padding: 10px; }
.trv-stage svg { display: block; width: 100%; height: auto; margin: 0 auto; font-family: var(--font); }
.trv-edge { stroke: var(--border-strong); stroke-width: 2; }
.trv-edge.is-path { stroke: var(--accent); stroke-width: 3; }
.trv-null { stroke: var(--danger); stroke-width: 2; stroke-dasharray: 5 4; fill: none; }
.trv-null-box { fill: color-mix(in srgb, var(--danger) 14%, var(--surface)); stroke: var(--danger); stroke-width: 1.5; }
.trv-node circle, .trv-cell rect { fill: var(--surface); stroke: var(--border-strong); stroke-width: 2; transition: fill .2s, stroke .2s; }
.trv-node text, .trv-cell text { fill: var(--text); font-weight: 700; font-size: 15px; }
.trv-small { fill: var(--muted) !important; font: 500 11px var(--mono) !important; }
.trv-label { fill: var(--accent) !important; font: 600 11.5px var(--mono) !important; }
.is-path circle, .is-path rect { stroke: var(--accent); fill: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
.is-hot circle, .is-hot rect { stroke: var(--accent); stroke-width: 3; fill: color-mix(in srgb, var(--accent) 24%, var(--surface)); }
.is-swap circle, .is-swap rect { stroke: var(--accent-2); stroke-width: 3; fill: color-mix(in srgb, var(--accent-2) 22%, var(--surface)); }
.is-found circle, .is-found rect, .is-fresh circle, .is-fresh rect { stroke: var(--ok); stroke-width: 3; fill: color-mix(in srgb, var(--ok) 20%, var(--surface)); }
.is-fresh { animation: trv-pop .45s var(--ease); }
.is-gone circle, .is-gone rect { stroke: var(--danger); stroke-dasharray: 5 3; fill: color-mix(in srgb, var(--danger) 14%, var(--surface)); }
.is-sorted rect { stroke: color-mix(in srgb, var(--ok) 70%, var(--border-strong)); fill: color-mix(in srgb, var(--ok) 12%, var(--surface)); }
.is-unused rect { fill: transparent; stroke-dasharray: 4 3; }
.trv-info { margin: 8px 4px 0; color: var(--muted); font: 13px var(--mono); overflow-wrap: anywhere; }
.trv-info b { color: var(--text); }
@keyframes trv-pop { from { opacity: .2; } }
@media (prefers-reduced-motion: reduce) { .is-fresh { animation: none; } }
`;

// { id: { key, left, right, depth, col } } plus the column count and depth, for either kind of tree
function layout(s) {
  const out = {};
  let col = 0, maxDepth = 0;
  const kidsOf = s.kind === 'heap'
    ? id => [2 * id <= s.n ? 2 * id : null, 2 * id + 1 <= s.n ? 2 * id + 1 : null]
    : id => [s.nodes[id].left, s.nodes[id].right];
  const walk = (id, depth) => {
    if (id === null) return;
    const [left, right] = kidsOf(id);
    walk(left, depth + 1);
    out[id] = { key: s.kind === 'heap' ? s.pq[id] : id, left, right, depth, col: col++ };
    maxDepth = Math.max(maxDepth, depth);
    walk(right, depth + 1);
  };
  walk(s.kind === 'heap' ? (s.n ? 1 : null) : s.root, 0);
  return { nodes: out, cols: col, depth: maxDepth };
}

let styled = false;
export class TreeView {
  constructor(container, { label = 'Tree visualization' } = {}) {
    if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
    this.stage = document.createElement('div');
    this.stage.className = 'trv-stage';
    this.stage.setAttribute('role', 'img');
    this.stage.setAttribute('aria-label', label);
    container.appendChild(this.stage);
    container.style.minWidth = '0';
  }

  render(step) {
    const { state: s, roles = {} } = step;
    const heap = s.kind === 'heap';
    const { nodes, cols, depth } = layout(s);
    const cells = heap ? s.pq.length : 0;
    const x = c => PAD + c * COL + COL / 2, y = d => PAD + 8 + d * ROW;  // +8: room for the position number above the root
    const treeH = cols ? y(depth) + R + 22 : PAD + 30;
    const width = Math.max(2 * PAD + cols * COL, heap ? 2 * PAD + cells * CELL : 0, 260);
    const height = treeH + (heap ? 70 : 0);
    const cls = id => [has(roles.path, id) && 'is-path', roles.hot === id && 'is-hot', has(roles.swap, id) && 'is-swap',
      roles.found === id && 'is-found', roles.fresh === id && 'is-fresh', roles.gone === id && 'is-gone'].filter(Boolean).join(' ');

    // an edge lights up when both its ends are on the walked path
    const walked = new Set([...(roles.path || []), roles.hot, roles.found, roles.fresh].filter(v => v !== undefined));
    let edges = '', dots = '';
    for (const [id, n] of Object.entries(nodes)) {
      for (const child of [n.left, n.right]) {
        if (child === null) continue;
        const c = nodes[child];
        const onPath = walked.has(+id) && walked.has(child) && !roles.out;
        edges += `<line class="trv-edge${onPath ? ' is-path' : ''}" x1="${x(n.col)}" y1="${y(n.depth)}" x2="${x(c.col)}" y2="${y(c.depth)}"/>`;
      }
      const label = roles.labels?.[id];
      const size = !heap ? `<text class="trv-small" x="${x(n.col) + R + 2}" y="${y(n.depth) + R}" text-anchor="start">${s.nodes[id].size}</text>` : '';
      const pos = heap ? `<text class="trv-small" x="${x(n.col)}" y="${y(n.depth) - R - 6}" text-anchor="middle">${id}</text>` : '';
      dots += `<g class="trv-node ${cls(+id)}"><circle cx="${x(n.col)}" cy="${y(n.depth)}" r="${R}"/>
        <text x="${x(n.col)}" y="${y(n.depth)}" text-anchor="middle" dominant-baseline="central">${esc(n.key)}</text>${size}${pos}
        ${label ? `<text class="trv-label" x="${x(n.col)}" y="${y(n.depth) + R + 14}" text-anchor="middle">${esc(label)}</text>` : ''}</g>`;
    }
    if (roles.nullAt && nodes[roles.nullAt.id]) {
      const n = nodes[roles.nullAt.id], dx = roles.nullAt.side === 'left' ? -COL * 0.7 : COL * 0.7;
      const nx = x(n.col) + dx, ny = y(n.depth) + ROW * 0.72;
      edges += `<line class="trv-null" x1="${x(n.col)}" y1="${y(n.depth)}" x2="${nx}" y2="${ny - 10}"/>
        <rect class="trv-null-box" x="${nx - 18}" y="${ny - 10}" width="36" height="20" rx="5"/><text class="trv-small" x="${nx}" y="${ny}" text-anchor="middle" dominant-baseline="central">null</text>`;
    }
    if (!cols) dots += `<text class="trv-small" x="${width / 2}" y="${PAD + 10}" text-anchor="middle">(empty ${heap ? 'heap' : 'tree'})</text>`;

    let row = '';
    if (heap) {
      const left = (width - cells * CELL) / 2, top = treeH + 6;
      row += `<text class="trv-small" x="${left - 6}" y="${top + 19}" text-anchor="end">pq</text>`;
      for (let i = 0; i < cells; i++) {
        const c = i === 0 ? 'is-unused' : i > s.n ? 'is-sorted' : has(roles.sorted, i) ? 'is-sorted' : cls(i);
        row += `<g class="trv-cell ${has(roles.sorted, i) ? 'is-sorted' : c}"><rect x="${left + i * CELL + 3}" y="${top}" width="${CELL - 6}" height="38" rx="8"/>
          <text x="${left + i * CELL + CELL / 2}" y="${top + 19}" text-anchor="middle" dominant-baseline="central">${i === 0 ? '–' : esc(s.pq[i])}</text>
          <text class="trv-small" x="${left + i * CELL + CELL / 2}" y="${top + 54}" text-anchor="middle">${i}</text></g>`;
      }
    }

    this.stage.innerHTML = `<svg viewBox="0 0 ${width} ${height}" style="max-width:${width}px">${edges}${dots}${row}</svg>${this.info(s, roles, heap)}`;
    const keys = heap ? s.pq.slice(1, s.n + 1) : Object.values(nodes).sort((a, b) => a.col - b.col).map(n => n.key);
    this.stage.setAttribute('aria-label', heap ? `Heap of ${s.n} keys, array order: ${keys.join(', ') || 'empty'}.` : `Binary search tree, ${keys.length} keys, root ${s.root ?? 'none'}. In order: ${keys.join(', ') || 'empty'}.`);
  }

  info(s, roles, heap) {
    const stats = Object.entries(s.stats || {}).filter(([, v]) => v).map(([k, v]) => `${k} = ${v}`).join(' · ');
    const parts = [heap ? `n = ${s.n}` : `size = ${Object.keys(s.nodes).length}`, stats, roles.out ? `output: <b>${esc(roles.out.join(', '))}</b>` : ''].filter(Boolean);
    return `<p class="trv-info">${parts.join(' · ')}</p>`;
  }
}
