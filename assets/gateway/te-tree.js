/* A schematic, synthetic TE-copy tree. No inferred topology or research data. */
(() => {
  'use strict';
  const mount = document.getElementById('te-tree-demo');
  if (!mount) return;
  const NS = 'http://www.w3.org/2000/svg';
  const copies = [
    { id: 'copy_01', host: 'A', clade: 'I', parent: 'a1', y: 42 },
    { id: 'copy_02', host: 'B', clade: 'I', parent: 'a1', y: 82 },
    { id: 'copy_03', host: 'A', clade: 'I', parent: 'a2', y: 122 },
    { id: 'copy_04', host: 'C', clade: 'I', parent: 'a2', y: 162 },
    { id: 'copy_05', host: 'B', clade: 'II', parent: 'b1', y: 212 },
    { id: 'copy_06', host: 'C', clade: 'II', parent: 'b1', y: 252 },
    { id: 'copy_07', host: 'A', clade: 'II', parent: 'b2', y: 292 },
    { id: 'copy_08', host: 'B', clade: 'II', parent: 'b2', y: 332 }
  ];
  const nodes = {
    root: { x: 70, y: 187 },
    I: { x: 200, y: 102, parent: 'root' },
    II: { x: 200, y: 272, parent: 'root' },
    a1: { x: 325, y: 62, parent: 'I' },
    a2: { x: 325, y: 142, parent: 'I' },
    b1: { x: 325, y: 232, parent: 'II' },
    b2: { x: 325, y: 312, parent: 'II' }
  };
  copies.forEach(copy => { nodes[copy.id] = { x: 465, y: copy.y, parent: copy.parent }; });
  const colors = { I: '#28674b', II: '#a8842e', A: '#28674b', B: '#a8842e', C: '#a64d47' };
  let mode = 'clade';
  let selected = copies[2];
  const compactMedia = window.matchMedia('(max-width: 700px)');
  let compact = compactMedia.matches;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const svgEl = (tag, attrs, text) => {
    const el = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) el.setAttribute(key, value);
    if (text) el.textContent = text;
    return el;
  };
  mount.classList.add('te-explorer');
  const toolbar = make('div', 'te-toolbar');
  const toolbarLabel = make('span', '', 'Color copies by');
  toolbarLabel.id = 'te-color-label';
  toolbar.append(toolbarLabel);
  const modeGroup = make('div', 'te-mode-group');
  modeGroup.setAttribute('role', 'group');
  modeGroup.setAttribute('aria-labelledby', toolbarLabel.id);
  const modeButtons = {};
  for (const [value, label] of [['clade', 'TE clade'], ['host', 'Host genome']]) {
    const button = make('button', 'te-mode', label);
    button.type = 'button';
    button.dataset.mode = value;
    button.addEventListener('click', () => { mode = value; render(); });
    modeButtons[value] = button;
    modeGroup.append(button);
  }
  toolbar.append(modeGroup);
  const stage = make('div', 'te-stage');
  const svg = svgEl('svg', {
    class: 'te-svg', viewBox: '0 0 640 360',
    'aria-labelledby': 'te-tree-title te-tree-description'
  });
  svg.append(svgEl('title', { id: 'te-tree-title' }, 'A synthetic tree of eight transposable-element copies'));
  svg.append(svgEl('desc', { id: 'te-tree-description' }, 'Select a labeled copy to trace its path through this schematic tree. TE clades and host genomes are separate annotations. Branch lengths are arbitrary.'));
  const edgeGroup = svgEl('g', { class: 'te-branches', fill: 'none' });
  edgeGroup.append(svgEl('path', { d: 'M32 187H70', class: 'te-trunk', stroke: '#b8c6bc', 'stroke-width': '2' }));
  const edges = new Map();
  for (const [id, node] of Object.entries(nodes)) {
    if (!node.parent) continue;
    const parent = nodes[node.parent];
    const edge = svgEl('path', {
      d: `M${parent.x} ${parent.y}V${node.y}H${node.x}`,
      class: 'te-branch', stroke: '#cbd4cd', 'stroke-width': '1.8',
      'stroke-linejoin': 'round', 'data-node': id
    });
    edges.set(id, edge);
    edgeGroup.append(edge);
  }
  svg.append(edgeGroup);
  // A separate overlay keeps a selected root-to-tip path above shared branches.
  const selectedPath = svgEl('path', {
    class: 'te-selected-path', fill: 'none', 'stroke-width': '2.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none'
  });
  svg.append(selectedPath);
  svg.append(svgEl('text', { x: 200, y: 20, class: 'te-clade-label', fill: '#5f6d63', 'font-size': '14', 'font-family': 'monospace' }, 'TE clade I'));
  svg.append(svgEl('text', { x: 200, y: 190, class: 'te-clade-label', fill: '#5f6d63', 'font-size': '14', 'font-family': 'monospace' }, 'TE clade II'));
  const tips = new Map();
  for (const copy of copies) {
    const tip = svgEl('g', {
      class: 'te-tip', tabindex: '0', role: 'button',
      'aria-label': `${copy.id}, host genome ${copy.host}, TE clade ${copy.clade}. Trace this copy.`,
      'data-copy': copy.id
    });
    tip.append(svgEl('rect', { x: 447, y: copy.y - 17, width: 182, height: 34, rx: 4, class: 'te-tip-hit', fill: 'transparent' }));
    tip.append(svgEl('circle', { cx: 465, cy: copy.y, r: 5, class: 'te-tip-dot' }));
    tip.append(svgEl('text', { x: 481, y: copy.y + 4, class: 'te-tip-label', fill: '#253b2d', 'font-size': '16', 'font-family': 'monospace' }, `${copy.id} · ${copy.host}`));
    const select = () => { selected = copy; render(); };
    tip.addEventListener('click', select);
    tip.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
    });
    tips.set(copy.id, tip);
    svg.append(tip);
  }
  const inspector = make('aside', 'te-inspector');
  inspector.setAttribute('aria-live', 'polite');
  inspector.setAttribute('aria-atomic', 'true');
  const plot = make('div', 'te-plot');
  plot.append(svg);
  stage.append(plot, inspector);
  const legend = make('div', 'te-legend');
  const note = make('p', 'te-note', 'Select a copy to trace its ancestry. Synthetic copies and topology; branch lengths are arbitrary. This is a tree of TE copies, not a species tree.');
  mount.replaceChildren(toolbar, stage, legend, note);
  function render() {
    for (const [value, button] of Object.entries(modeButtons)) button.setAttribute('aria-pressed', String(mode === value));
    const color = colors[mode === 'clade' ? selected.clade : selected.host];
    const path = [];
    let id = selected.id;
    while (nodes[id]?.parent) {
      const node = nodes[id], parent = nodes[node.parent];
      path.push(`M${parent.x} ${parent.y}V${node.y}H${node.x}`);
      id = node.parent;
    }
    selectedPath.setAttribute('d', (compact ? 'M12 187H35 ' : 'M32 187H70 ') + path.reverse().join(' '));
    selectedPath.setAttribute('stroke', color);
    for (const copy of copies) {
      const tip = tips.get(copy.id), active = copy.id === selected.id;
      tip.setAttribute('aria-pressed', String(active));
      tip.classList.toggle('is-selected', active);
      tip.querySelector('.te-tip-dot').setAttribute('fill', colors[mode === 'clade' ? copy.clade : copy.host]);
      tip.querySelector('.te-tip-hit').setAttribute('fill', active ? '#eef3ed' : 'transparent');
      tip.querySelector('.te-tip-label').setAttribute('font-weight', active ? '700' : '400');
    }
    inspector.replaceChildren();
    inspector.append(make('p', 'te-inspector-kicker', 'Selected copy'));
    inspector.append(make('h3', '', selected.id));
    const facts = make('dl', 'te-facts');
    for (const [label, value] of [['Host genome', selected.host], ['TE clade', selected.clade]]) {
      const row = make('div'); row.append(make('dt', '', label), make('dd', '', value)); facts.append(row);
    }
    inspector.append(facts);
    inspector.append(make('p', '', mode === 'host'
      ? 'Host color tells you where a copy occurs. Switching colors leaves the TE-copy tree unchanged.'
      : 'A TE clade groups descendant copies in this example. Copies from one host can occur in more than one clade.'));
    inspector.append(make('p', 'te-inspector-note', 'Tip labels show copy ID · host.'));
    legend.replaceChildren();
    const values = mode === 'clade' ? [['I', 'TE clade I'], ['II', 'TE clade II']] : [['A', 'Host A'], ['B', 'Host B'], ['C', 'Host C']];
    for (const [value, label] of values) {
      const item = make('span', 'te-legend-item'), swatch = make('span', 'te-swatch');
      swatch.style.backgroundColor = colors[value];swatch.setAttribute('aria-hidden', 'true');
      item.append(swatch, document.createTextNode(label));legend.append(item);
    }
  }
  function layout() {
    compact = compactMedia.matches;
    svg.setAttribute('viewBox', compact ? '0 0 360 360' : '0 0 640 360');
    for (const [id, node] of Object.entries(nodes)) {
      node.x = id === 'root' ? (compact ? 35 : 70)
        : id === 'I' || id === 'II' ? (compact ? 90 : 200)
        : id.startsWith('copy_') ? (compact ? 210 : 465)
        : (compact ? 145 : 325);
    }
    edgeGroup.querySelector('.te-trunk').setAttribute('d', compact ? 'M12 187H35' : 'M32 187H70');
    for (const [id, edge] of edges) {
      const node = nodes[id], parent = nodes[node.parent];
      edge.setAttribute('d', `M${parent.x} ${parent.y}V${node.y}H${node.x}`);
    }
    svg.querySelectorAll('.te-clade-label').forEach(label => label.setAttribute('x', compact ? '90' : '200'));
    for (const tip of tips.values()) {
      const hit = tip.querySelector('.te-tip-hit');
      hit.setAttribute('x', compact ? '192' : '447');
      hit.setAttribute('width', compact ? '160' : '182');
      tip.querySelector('.te-tip-dot').setAttribute('cx', compact ? '210' : '465');
      tip.querySelector('.te-tip-label').setAttribute('x', compact ? '226' : '481');
    }
    render();
  }
  compactMedia.addEventListener('change', layout);
  layout();
})();
