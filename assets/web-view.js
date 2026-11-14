// Draws assets/web-basics-engine.js states: a tree (folders or the DOM), a table (form controls, CSS rules,
// git files) or a layout (boxes along a width). Like the other views it only renders { state, roles }
// snapshots, so it can't disagree with the engine. StageView in visualizer.js picks it when state.view is set.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (list, x) => Array.isArray(list) && list.includes(x);

const css = `
.wv-stage { width: 100%; min-width: 0; border-radius: var(--r); background: var(--glow), var(--bg-2); border: 1px solid var(--border); padding: 14px; display: grid; gap: 12px; }
.wv-stage > * { min-width: 0; }
.wv-caption { font: 600 13px var(--mono); color: var(--muted); overflow-wrap: anywhere; }
.wv-out { margin: 0; padding: 10px 12px; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); font: 13px/1.6 var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; }
.wv-out:empty { display: none; }
.wv-tokens { display: flex; flex-wrap: wrap; gap: 6px; }
.wv-tok { font: 13px var(--mono); padding: 3px 7px; border-radius: 7px; border: 1px solid var(--border-strong); background: var(--surface); overflow-wrap: anywhere; }
.wv-tok.is-active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
.wv-tok.is-done { opacity: .45; }
.wv-tree { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.wv-node { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 5px 10px; border-radius: 9px; border: 2px solid var(--border-strong);
  background: var(--surface); font: 600 14px var(--mono); overflow-wrap: anywhere; transition: border-color .2s, background .2s, opacity .2s; }
.wv-node.text { font-weight: 400; border-style: dashed; }
.wv-node.folder::before { content: "📁"; font-size: 13px; }
.wv-node.file::before { content: "📄"; font-size: 13px; }
.wv-node.is-active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
.wv-node.is-ok { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 14%, var(--surface)); }
.wv-node.is-bad { border-color: var(--danger); background: color-mix(in srgb, var(--danger) 14%, var(--surface)); }
.wv-node.is-dim { opacity: .4; }
.wv-table { overflow-x: auto; }
.wv-table table { border-collapse: collapse; width: 100%; font: 13.5px var(--mono); }
.wv-table th, .wv-table td { text-align: left; padding: 7px 10px; border-bottom: 1px solid var(--border); white-space: nowrap; }
.wv-table th { color: var(--muted); font-weight: 600; }
.wv-table tr { transition: background .2s, opacity .2s; }
.wv-table tr.is-ok td { background: color-mix(in srgb, var(--ok) 14%, transparent); }
.wv-table tr.is-bad td { background: color-mix(in srgb, var(--danger) 12%, transparent); }
.wv-table tr.is-active td { box-shadow: inset 0 2px 0 var(--accent), inset 0 -2px 0 var(--accent); }
.wv-table tr.is-dim { opacity: .35; }
.wv-band { display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 8px; align-items: center; }
.wv-band-label { font: 600 12px var(--mono); color: var(--muted); overflow-wrap: anywhere; }
.wv-track { position: relative; height: 40px; border-radius: 8px; background: color-mix(in srgb, var(--border) 40%, transparent); }
.wv-item { position: absolute; top: 0; bottom: 0; display: grid; place-items: center; overflow: hidden; border-radius: 6px; font: 600 12px var(--mono);
  white-space: nowrap; border: 2px solid var(--border-strong); background: var(--surface); transition: left .45s var(--ease), width .45s var(--ease), border-color .2s; }
.wv-item.content { background: color-mix(in srgb, var(--accent) 22%, var(--surface)); }
.wv-item.padding { background: color-mix(in srgb, var(--ok) 20%, var(--surface)); }
.wv-item.border { background: var(--text); color: var(--bg); }
.wv-item.margin { background: color-mix(in srgb, var(--accent-2) 18%, transparent); border-style: dashed; }
.wv-item.free { background: transparent; border-style: dashed; color: var(--muted); }
.wv-item.is-hot { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 40%, transparent); }
@media (prefers-reduced-motion: reduce) { .wv-item, .wv-node, .wv-table tr { transition: none; } }
`;

let styled = false;
export class WebView {
  constructor(container, { label = 'Lesson visualization' } = {}) {
    if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
    this.stage = document.createElement('div');
    this.stage.className = 'wv-stage';
    this.stage.setAttribute('role', 'img');
    this.stage.setAttribute('aria-label', label);
    container.appendChild(this.stage);
    container.style.minWidth = '0';
  }

  render(step) {
    const { state, roles = {} } = step;
    const body = state.view === 'tree' ? this.tree(state, roles) : state.view === 'table' ? this.table(state, roles) : this.layout(state, roles);
    this.stage.innerHTML = `${state.caption ? `<div class="wv-caption">${esc(state.caption)}</div>` : ''}${body}<pre class="wv-out">${esc((state.out || []).join('\n'))}</pre>`;
    this.stage.setAttribute('aria-label', [state.caption, ...(state.out || [])].filter(Boolean).join('. '));
  }

  tree(s, roles) {
    const tokens = s.tokens?.length ? `<div class="wv-tokens">${s.tokens.map((t, k) =>
      `<span class="wv-tok${k === roles.token ? ' is-active' : roles.token > k ? ' is-done' : ''}">${esc(t)}</span>`).join('')}</div>` : '';
    const row = (id, depth) => {
      const n = s.nodes[id];
      const cls = [n.kind, id === roles.active && 'is-active', has(roles.ok, id) && 'is-ok', has(roles.bad, id) && 'is-bad', has(roles.dim, id) && 'is-dim'].filter(Boolean).join(' ');
      return `<li style="padding-left:${depth * 20}px"><span class="wv-node ${cls}">${esc(n.label)}</span></li>${n.children.map(c => row(c, depth + 1)).join('')}`;
    };
    return `${tokens}<ul class="wv-tree">${row(s.root, 0)}</ul>`;
  }

  table(s, roles) {
    const cls = i => [i === roles.row && 'is-active', has(roles.ok, i) && 'is-ok', has(roles.bad, i) && 'is-bad', has(roles.dim, i) && 'is-dim'].filter(Boolean).join(' ');
    return `<div class="wv-table"><table><thead><tr>${s.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${s.rows.length ? s.rows.map((r, i) => `<tr class="${cls(i)}">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${s.head.length}">(empty)</td></tr>`}</tbody></table></div>`;
  }

  // positions are percentages of state.width, so a 1300px window fits a phone without sideways scrolling
  layout(s, roles) {
    return s.bands.map((b, bi) => `<div class="wv-band"><span class="wv-band-label">${esc(b.label)}</span><div class="wv-track">${b.items.map((it, ii) =>
      `<span class="wv-item ${it.kind}${has(roles.hot, `${bi}:${ii}`) ? ' is-hot' : ''}" style="left:${(it.x / s.width) * 100}%;width:${(it.w / s.width) * 100}%" title="${esc(it.label)}">${esc(it.label)}</span>`).join('')}</div></div>`).join('');
  }
}
