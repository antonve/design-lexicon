import { term, toggle, choice, action } from '../kit/term.js';

const SWATCHES = [
  ['Saffron', 70, 'warm'], ['Lagoon', 200, 'cool'], ['Ember', 35, 'warm'], ['Fjord', 235, 'cool'], ['Clay', 50, 'warm'],
  ['Moss', 140, 'cool'], ['Coral', 20, 'warm'], ['Iris', 285, 'cool'], ['Marigold', 85, 'warm'],
];
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const DUR = 420;

export default term({
  hook: 'When the layout changes, things should travel to their new spot, not teleport',
  explain: [
    'Layout animation smooths the jump when items are added, removed, filtered or reordered. Instead of snapping to their new positions, the survivors glide there while newcomers fade in and leavers fade out.',
    'The trick is FLIP: record where each item is, change the layout, then use a `transform` to start every item back where it was and animate the transform to zero. The layout changes once; only cheap transforms move.',
  ],
  why: 'When a filter applies and nine cards silently rearrange, nobody can tell which card went where, so they re-scan the grid. Motion carries identity: Kanban boards and photo grids let you watch your card slide over.',
  rules: [
    'Animate transforms, never top/left/width, so it stays at 60fps.',
    'Move survivors, fade newcomers in and leavers out.',
    'Keep it brisk: 250–450ms with an ease-out curve.',
    'Skip it for huge lists; animate only what is on screen.',
  ],
  related: ['shared-element-transitions', 'layout-shift-cls', 'search-filters-facets', 'stagger', 'drag-and-drop-affordances'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .mv { transition: transform .6s var(--ease-out); }
      :host(:hover) .mv { transform: translateX(42px); }
    </style>
    <rect class="fill-muted" x="12" y="12" width="36" height="34" rx="5"/>
    <rect class="stroke-muted" stroke-width="2" stroke-dasharray="4 4" x="62" y="12" width="36" height="34" rx="5"/>
    <rect class="mv fill-accent" x="112" y="12" width="36" height="34" rx="5"/>
    <rect class="fill-muted" x="12" y="56" width="36" height="34" rx="5"/>
    <rect class="fill-accent-soft" x="62" y="56" width="36" height="34" rx="5"/>
    <rect class="fill-muted" x="112" y="56" width="36" height="34" rx="5"/>
    <path class="stroke-ink" stroke-width="2.5" stroke-linecap="round" d="M108 29H76M82 23l-6 6 6 6"/>
  </svg>`,
  thumbAlt: 'A grid with one empty slot; the tile beside it slides left along an arrow to fill the gap',

  controls: {
    animate: toggle({ label: 'Animate layout', value: true }),
    filter: choice({ label: 'Show', options: { all: 'All', warm: 'Warm', cool: 'Cool' }, value: 'all' }),
    shuffle: action({ label: 'Shuffle' }),
  },

  spot: {
    scene: 'A colour palette being reshuffled',
    broken: { animate: false },
    answer: 'The cards teleport to new slots, so nobody can tell which went where and the whole grid must be re-read. Gliding each card from its old slot to its new one (FLIP) keeps every card trackable.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .board { position: relative; padding: var(--space-4); }
        .board h3 { font: 650 var(--step-1)/1.1 var(--font-display); margin-block-end: var(--space-3); display: flex; justify-content: space-between; align-items: baseline; }
        .board h3 span { font: var(--text-label); color: var(--ink-muted); }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: var(--space-3); }
        .card { border-radius: var(--radius-2); overflow: clip; background: var(--surface-raised); box-shadow: var(--shadow-1); }
        .card[hidden] { display: none; }
        .card i { display: block; block-size: 54px; }
        .card div { padding: 6px 8px 8px; }
        .card b { display: block; font: 600 var(--step--1)/1.2 var(--font-ui); }
        .card span { font: 500 var(--step--2)/1.2 var(--font-mono); color: var(--ink-muted); }
        .ghost { position: absolute; margin: 0; pointer-events: none; }
        p.cap { text-align: start; margin-block-start: var(--space-4); }
      </style>
      <div class="board surface">
        <h3>Palette <span class="count"></span></h3>
        <div class="grid">${SWATCHES.map(([n, h, t]) => `
          <div class="card" data-n="${n}" data-t="${t}"><i style="background:oklch(70% 0.15 ${h})"></i><div><b>${n}</b><span>h ${h}</span></div></div>`).join('')}
        </div>
      </div>
      <p class="caption cap"></p>`;
    const board = stage.querySelector('.board'), grid = stage.querySelector('.grid'), cap = stage.querySelector('.cap');
    const cards = () => [...grid.children];
    let animate = true;

    // FLIP around any DOM change: First, (change), Last, Invert, Play.
    const flip = (change) => {
      const first = new Map(cards().filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
      const box = board.getBoundingClientRect();
      change();
      if (!animate || kit.reducedMotion) return 0;
      let moved = 0;
      for (const c of cards()) {
        c.getAnimations().forEach((a) => a.cancel());
        const a = first.get(c);
        if (c.hidden) {
          if (!a) continue;
          const g = c.cloneNode(true);
          g.hidden = false;
          g.classList.add('ghost');
          Object.assign(g.style, { left: `${a.left - box.left}px`, top: `${a.top - box.top}px`, width: `${a.width}px` });
          board.append(g);
          g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
          kit.after(240, () => g.remove());
          continue;
        }
        const b = c.getBoundingClientRect();
        if (!a) { c.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 120, easing: EASE, fill: 'backwards' }); continue; }
        const dx = a.left - b.left, dy = a.top - b.top;
        if (!dx && !dy) continue;
        moved++;
        c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: DUR, easing: EASE });
      }
      return moved;
    };

    return (s, changed) => {
      animate = s.animate;
      let moved = 0;
      const shuffle = () => flip(() => {
        const list = cards();
        for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
        grid.append(...list);
      });
      // Spot the problem hides the Shuffle button, so shuffle twice for the reader.
      if (kit.quiz && (changed === null || changed === 'animate')) { kit.after(900, shuffle); kit.after(2700, shuffle); }
      if (changed === 'shuffle') {
        moved = shuffle();
      } else if (changed === 'filter' || changed === null) {
        moved = flip(() => cards().forEach((c) => { c.hidden = s.filter !== 'all' && c.dataset.t !== s.filter; }));
      }
      const shown = cards().filter((c) => !c.hidden).length;
      stage.querySelector('.count').textContent = `${shown} of ${SWATCHES.length}`;
      cap.textContent = !animate
        ? 'Animation off: filter or shuffle and the cards teleport. Which one went where? You have to re-read the whole grid.'
        : changed && moved ? `${moved} cards glided from their old slot to their new one, so you can follow each of them.`
        : 'Filter or shuffle the palette. Each card glides to its new slot; leavers fade out and newcomers fade in.';
    };
  },
});
