import { term, choice } from '../kit/term.js';

const I = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const TILES = [
  { key: 'battery', name: 'Battery', big: '22h', sub: 'of battery on one charge', art: '<span class="meter"><i></i></span>' },
  { key: 'photos', name: 'Photos', big: '4K', sub: 'photos sorted by face and place', art: '<span class="photos"><i></i><i></i><i></i><i></i><i></i><i></i></span>' },
  { key: 'weather', name: 'Weather', big: '18°', sub: 'and clear for the afternoon', art: I('M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z') },
  { key: 'sync', name: 'Sync', big: '0.4s', sub: 'to sync across every device', art: I('M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4') },
  { key: 'notes', name: 'Notes', big: '∞', sub: 'notes, all searchable', art: '<span class="lines"><i></i><i></i><i style="--w:60%"></i></span>' },
  { key: 'security', name: 'Security', big: 'E2E', sub: 'encrypted, end to end', art: I('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3') },
  { key: 'sharing', name: 'Sharing', big: '5', sub: 'people editing at once', art: '<span class="faces"><i></i><i></i><i></i></span>' },
];
const ROLES = ['hero', 'wide', 'tall'];

export default term({
  hook: 'A lunchbox of tiles: size each one by how much it matters',
  explain: [
    'A bento grid is a grid of rounded tiles in a few different sizes, like the compartments of a Japanese lunchbox. One big tile leads, a couple of medium tiles support it, and small tiles fill the gaps.',
    'Every tile still snaps to the same underlying columns and rows, so the page feels orderly even though nothing is the same size. Size becomes hierarchy: the eye reads big to small.',
  ],
  why: 'A row of equal cards says "these are all equally important", which is rarely true, so people skim all of them. Product launch pages and dashboards use bento layouts to show many features at once while still telling the eye where to start.',
  rules: [
    'Give exactly one tile the biggest span (2×2); it is the headline.',
    'Use 2–4 tile sizes, all whole multiples of one grid cell.',
    'Keep one gap size between every tile, and make it smaller than the tile padding.',
    'Collapse to 2 columns on narrow screens and keep the hero first.',
  ],
  related: ['grid-systems', 'visual-hierarchy', 'concentric-radii', 'container-queries', 'gutters-margins'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>.t { transition: opacity .3s; } :host(:hover) .t:not(.fill-accent), :host(:focus-within) .t:not(.fill-accent) { opacity: .55; }</style>
    <rect class="t fill-accent" x="10" y="10" width="68" height="80" rx="8"/>
    <rect class="t fill-muted" x="84" y="10" width="66" height="30" rx="7"/>
    <rect class="t fill-accent-soft" x="84" y="46" width="30" height="44" rx="7"/>
    <rect class="t fill-muted" x="120" y="46" width="30" height="19" rx="6"/>
    <rect class="t fill-muted" x="120" y="71" width="30" height="19" rx="6"/>
  </svg>`,
  thumbAlt: 'Rounded tiles of four different sizes fitted snugly together, one large coloured tile filling the left half',

  controls: {
    layout: choice({ label: 'Layout', options: { uniform: 'Equal tiles', bento: 'Sized by importance' }, value: 'bento' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .bento { display: grid; gap: var(--space-3); grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 104px; grid-auto-flow: row dense; }
        @container (max-width: 560px) { .bento { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 88px; } }
        .tile { position: relative; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; text-align: start;
                padding: var(--space-3) var(--space-4); border: 0; border-radius: var(--radius-4); background: var(--surface-raised); box-shadow: var(--shadow-1), inset 0 0 0 1px var(--line);
                cursor: pointer; overflow: hidden; transition: background-color var(--dur-3), color var(--dur-3), box-shadow var(--dur-2); }
        .tile:hover { box-shadow: var(--shadow-2), inset 0 0 0 1px var(--line-strong); }
        .tile.hero { grid-column: span 2; grid-row: span 2; background: var(--accent); color: var(--on-accent); box-shadow: var(--shadow-2); }
        .tile.wide { grid-column: span 2; background: var(--accent-soft); }
        .tile.tall { grid-row: span 2; }
        .name { font: var(--text-label); letter-spacing: .04em; text-transform: uppercase; opacity: .75; }
        .big { font: 650 var(--step-3) / .95 var(--font-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
        .sub { display: none; margin-block-start: var(--space-2); font-size: var(--step--1); line-height: 1.3; max-inline-size: 24ch; opacity: .85; }
        .hero .big { font-size: clamp(3rem, 10cqi, 5rem); }
        .hero .sub, .tall .sub { display: block; }
        .tile:not(.hero):not(.tall) .art { display: none; }
        .tall .ico { inline-size: 44px; block-size: 44px; }
        .top { display: flex; justify-content: space-between; align-items: flex-start; inline-size: 100%; gap: var(--space-2); }
        .ico { inline-size: 22px; block-size: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; opacity: .8; }
        .art { inline-size: 100%; }
        .meter { display: block; block-size: 8px; border-radius: 99px; background: color-mix(in oklch, currentColor 20%, transparent); }
        .meter i { display: block; inline-size: 82%; block-size: 100%; border-radius: inherit; background: currentColor; }
        .photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
        .photos i { aspect-ratio: 1; border-radius: 4px; background: color-mix(in oklch, currentColor 22%, transparent); }
        .photos i:nth-child(2n) { background: color-mix(in oklch, currentColor 38%, transparent); }
        .lines > i { background: color-mix(in oklch, currentColor 22%, transparent); }
        .faces { display: flex; } .faces i { inline-size: 26px; block-size: 26px; border-radius: 99px; background: var(--accent-soft); box-shadow: 0 0 0 2px var(--surface-raised); margin-inline-end: -8px; }
        .faces i:nth-child(2) { background: var(--block); } .faces i:nth-child(3) { background: var(--accent); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="bento">
        ${TILES.map((t) => `<button class="tile" type="button" data-key="${t.key}" aria-label="${t.name}: make this the main tile">
          <span class="top"><span class="name">${t.name}</span></span>
          <span class="art">${t.art}</span>
          <span><span class="big">${t.big}</span><span class="sub">${t.sub}</span></span>
        </button>`).join('')}
      </div>
      <p class="caption"></p>`;

    const tiles = [...stage.querySelectorAll('.tile')];
    const caption = stage.querySelector('.caption');
    let order = TILES.map((t) => t.key);
    let mode = 'bento';

    const apply = (animate) => {
      const before = animate ? new Map(tiles.map((el) => [el, el.getBoundingClientRect()])) : null;
      tiles.forEach((el) => {
        const rank = order.indexOf(el.dataset.key);
        el.style.order = rank;
        for (const r of ROLES) el.classList.toggle(r, mode === 'bento' && ROLES[rank] === r);
        el.setAttribute('aria-pressed', String(mode === 'bento' && rank === 0));
      });
      const lead = TILES.find((t) => t.key === order[0]).name;
      caption.textContent = mode === 'uniform'
        ? 'Seven equal boxes: everything looks equally important, so nothing is. Your eye has nowhere to start.'
        : `${lead} leads at four times the area of a small tile; a wide and a tall tile support it. Click any tile to promote it.`;
      if (!before || kit.reducedMotion) return;
      // FLIP: jump to the new layout, then animate each tile from where it was.
      for (const el of tiles) {
        const a = before.get(el), b = el.getBoundingClientRect();
        if (!b.width) continue;
        const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(1 - sx) + Math.abs(1 - sy) < 0.5) continue;
        el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      }
    };

    for (const el of tiles) {
      el.addEventListener('click', () => {
        if (order[0] === el.dataset.key) return;
        order = [el.dataset.key, ...order.filter((k) => k !== el.dataset.key)];
        apply(true);
        kit.announce(`${el.dataset.key} is now the main tile`);
      });
    }

    return (s, changed) => {
      mode = s.layout;
      apply(changed !== null);
    };
  },
});
