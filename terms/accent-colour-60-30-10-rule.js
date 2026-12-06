import { term, choice } from '../kit/term.js';

// Which colour family each painted region gets in each mode: d = dominant neutral, s = secondary, a = accent.
const PAINT = {
  loud: { top: 'a', side: 'a', nav: 'a', card: 'a', bar: 'a', hot: 'a', cta: 'a', chip: 'a' },
  rule: { top: 's', side: 's', nav: 's', card: 'd', bar: 'd', hot: 'a', cta: 'a', chip: 'a', active: 'a' },
  flat: { top: 'd', side: 'd', nav: 'd', card: 'd', bar: 'd', hot: 'd', cta: 'd', chip: 'd' },
};
const CAPTIONS = {
  loud: 'Accent everywhere: the button is the same colour as the sidebar, the header and the chart. Nothing is special, so nothing is clicked.',
  rule: 'Mostly calm neutral, a darker supporting colour for structure, and accent only on the button, the active tab and one data point. Your eye lands on the button first.',
  flat: 'No accent at all: tidy, but the primary action is grey like everything else. Where do you click?',
};

export default term({
  hook: '60% calm, 30% support, 10% accent: the accent only works because it is rare',
  explain: [
    'The 60-30-10 rule comes from interior design: a dominant colour covers about 60% of the space, a secondary colour 30%, and an accent the last 10%.',
    'In interfaces the 60 is your background and surfaces, the 30 is structure like navigation and headers, and the 10 is the accent: primary buttons, the selected item, the one number that matters. The exact split matters less than the order of magnitude.',
  ],
  why: 'An accent is a spotlight: spread it over every header and card and it points at nothing, so users hunt for the primary action. That is why checkout pages are mostly white with one coloured button.',
  rules: [
    'Reserve the accent for the primary action, the current selection and key data.',
    'Keep accent coverage around 10% of the screen; under 5% is fine, over 20% is noise.',
    'Use one primary button per view; secondary actions get neutral styling.',
    'Pick the secondary colour from your neutrals or a deep shade, not a second loud hue.',
  ],
  related: ['saturation-discipline', 'button-hierarchy', 'visual-hierarchy', 'von-restorff-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .seg { transition: transform .45s var(--ease-spring); transform-origin: 80px 50px; }
      :host(:hover) .acc, :host(:focus-within) .acc { transform: translate(4px, -3px); }
    </style>
    <g transform="rotate(-90 80 50)">
      <circle class="seg stroke-muted" cx="80" cy="50" r="32" stroke-width="20" pathLength="100" stroke-dasharray="59 41" stroke-dashoffset="0"/>
      <circle class="seg stroke-ink" cx="80" cy="50" r="32" stroke-width="20" pathLength="100" stroke-dasharray="29 71" stroke-dashoffset="-60"/>
      <circle class="seg acc stroke-accent" cx="80" cy="50" r="32" stroke-width="20" pathLength="100" stroke-dasharray="9 91" stroke-dashoffset="-90"/>
    </g>
  </svg>`,
  thumbAlt: 'A ring split into a large grey arc, a medium dark arc and one small bright slice',

  controls: {
    mix: choice({ label: 'Colour mix', options: { loud: 'All accent', rule: '60‑30‑10', flat: 'No accent' }, value: 'rule' }),
  },

  spot: {
    scene: 'A sales dashboard with one job: create an invoice',
    broken: { mix: 'loud' },
    answer: 'The brand colour covers the header, sidebar, cards and chart, so the button that matters blends in. Keep the accent near 10% of the screen, on the one action and the one number.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .win, .meter { --s: light-dark(oklch(29% 0.03 var(--h)), oklch(31% 0.025 var(--h))); }
        .win { --d: var(--surface); --d2: var(--surface-2); --a: var(--accent); --a2: var(--accent-soft);
               --t: background-color var(--dur-4) var(--ease-out), color var(--dur-4) var(--ease-out), box-shadow var(--dur-4) var(--ease-out);
               display: grid; grid-template-columns: minmax(96px, 26%) 1fr; grid-template-rows: auto 1fr; background: var(--d);
               border-radius: var(--radius-3); overflow: hidden; box-shadow: var(--shadow-2), inset 0 0 0 1px var(--line); min-block-size: 280px; }
        .win * { transition: var(--t); }
        [data-c="d"] { background: var(--d2); color: var(--ink); }
        [data-c="s"] { background: var(--s); color: oklch(95% 0.01 var(--h)); }
        [data-c="a"] { background: var(--a); color: var(--on-accent); }
        .top { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); font-weight: 650; }
        .top .dotlogo { inline-size: 18px; block-size: 18px; border-radius: 6px; background: currentColor; opacity: .85; }
        .side { padding: var(--space-3) var(--space-2); display: grid; gap: 4px; align-content: start; }
        .side span { font-size: var(--step--1); padding: 6px 10px; border-radius: var(--radius-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .side span[data-c="s"], .side span[data-c="a"]:not(.active) { background: transparent; color: inherit; opacity: .75; }
        .side span[data-c="d"]:not(.active) { background: transparent; color: var(--ink-muted); }
        .side span.active[data-c="d"] { background: var(--block); }
        .side span.active { font-weight: 650; opacity: 1; }
        .main { padding: var(--space-4); display: grid; gap: var(--space-3); align-content: start; min-inline-size: 0; background: var(--d); }
        .main h4 { margin: 0; font: 650 var(--step-1) / 1.1 var(--font-display); }
        .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: var(--space-3); }
        .card { border-radius: var(--radius-2); padding: var(--space-3); display: grid; gap: 4px; }
        .card[data-c="d"] { box-shadow: inset 0 0 0 1px var(--line); }
        .card[data-c="a"] { background: var(--a2); color: var(--accent-ink); }
        .card small { font-size: var(--step--2); opacity: .75; }
        .card b { font: 650 var(--step-2) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .chart { display: flex; align-items: end; gap: 6px; block-size: 56px; }
        .chart i { flex: 1; border-radius: 4px 4px 2px 2px; }
        .chart i[data-c="d"] { background: var(--block); }
        .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
        .chipx { font: var(--text-label); padding: 4px 10px; border-radius: 99px; }
        .chipx[data-c="d"] { background: var(--block); }
        .cta { font-weight: 650; font-size: var(--step--1); padding: 10px 18px; border-radius: var(--radius-2); }
        .cta[data-c="d"] { background: var(--block); color: var(--ink-muted); }
        .meter { margin-block-start: var(--space-5); display: grid; gap: var(--space-2); }
        .track { display: flex; block-size: 28px; border-radius: var(--radius-2); overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); }
        .track span { transition: flex-grow var(--dur-4) var(--ease-out); flex: 0 0 0; min-inline-size: 0; }
        .track .d { background: var(--surface-2); } .track .s { background: var(--s); } .track .a { background: var(--accent); }
        .legend { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); font-size: var(--step--1); color: var(--ink-muted); }
        .legend b { font: 650 var(--step-0) var(--font-mono); color: var(--ink); font-variant-numeric: tabular-nums; }
        .legend i { display: inline-block; inline-size: 10px; block-size: 10px; border-radius: 3px; margin-inline-end: 6px; box-shadow: inset 0 0 0 1px var(--line-strong); }
        .caption { margin-block-start: var(--space-3); }
      </style>
      <div class="win" aria-hidden="true">
        <div class="top" data-p="top"><i class="dotlogo"></i>Harbor</div>
        <nav class="side" data-p="side"><span data-p="nav" class="active">Home</span><span data-p="nav">Orders</span><span data-p="nav">Clients</span><span data-p="nav">Admin</span></nav>
        <div class="main">
          <h4>This week</h4>
          <div class="cards">
            <div class="card" data-p="card"><small>Revenue</small><b>$18.4k</b></div>
            <div class="card" data-p="card"><small>Orders</small><b>312</b></div>
          </div>
          <div class="chart"><i data-p="bar" style="block-size:40%"></i><i data-p="bar" style="block-size:55%"></i><i data-p="bar" style="block-size:48%"></i><i data-p="bar" style="block-size:70%"></i><i data-p="hot" style="block-size:100%"></i><i data-p="bar" style="block-size:62%"></i></div>
          <div class="foot"><span class="chipx" data-p="chip">3 new</span><span class="cta" data-p="cta">Create invoice</span></div>
        </div>
      </div>
      <div class="meter">
        <div class="track" aria-hidden="true"><span class="d"></span><span class="s"></span><span class="a"></span></div>
        <div class="legend"></div>
      </div>
      <p class="caption"></p>`;
    const win = stage.querySelector('.win');
    const parts = [...win.querySelectorAll('[data-p]')];
    const segs = stage.querySelectorAll('.track span');
    const legend = stage.querySelector('.legend');
    const caption = stage.querySelector('.caption');
    // Quiz mode: the Dominant / Secondary / Accent legend would name the answer.
    if (kit.quiz) stage.querySelector('.meter').style.display = 'none';

    // Measure real painted areas: each region's own box minus painted regions inside it.
    const measure = () => {
      const area = (el) => { const r = el.getBoundingClientRect(); return r.width * r.height; };
      const total = area(win);
      if (!total) return;
      const sum = { d: 0, s: 0, a: 0 };
      for (const el of parts) {
        const inner = [...el.querySelectorAll('[data-p]')].reduce((n, c) => n + area(c), 0);
        sum[el.dataset.c] += area(el) - inner;
      }
      sum.d = total - sum.s - sum.a;
      const pct = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round((v / total) * 100)]));
      segs.forEach((sg) => { sg.style.flexGrow = pct[sg.className]; });
      legend.innerHTML = `<span><i style="background:var(--surface-2)"></i>Dominant <b>${pct.d}%</b></span>
        <span><i style="background:var(--s)"></i>Secondary <b>${pct.s}%</b></span>
        <span><i style="background:var(--accent)"></i>Accent <b>${pct.a}%</b></span>`;
    };
    const ro = new ResizeObserver(() => measure());
    ro.observe(win);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      const map = PAINT[s.mix];
      for (const el of parts) {
        const key = el.classList.contains('active') && map.active ? 'active' : el.dataset.p;
        el.dataset.c = map[key];
      }
      measure();
      caption.textContent = CAPTIONS[s.mix];
    };
  },
});
