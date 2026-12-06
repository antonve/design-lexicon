import { term, choice, range, toggle } from '../kit/term.js';

// Spans per layout piece for each column count. Every span divides cleanly into its grid — that is the point.
const SPANS = {
  4: { hero: 4, main: 4, side: 4, card: 2 },
  8: { hero: 8, main: 5, side: 3, card: 4 },
  12: { hero: 12, main: 8, side: 4, card: 4 },
};

export default term({
  hook: 'Invisible columns that make everything line up — on purpose',
  explain: [
    'A grid system divides the page into equal columns separated by gutters, with margins at the edges. Every element starts and ends on a column line instead of wherever it happened to land.',
    'Common choices are 4 columns on phones, 8 on tablets and 12 on desktops, because 12 splits evenly into halves, thirds and quarters.',
  ],
  why: 'Shared edges make a busy page feel calm and intentional. They also speed up decisions: "how wide is this card?" becomes "how many columns?", which keeps teams and screens consistent.',
  rules: [
    'Use 12 columns on wide screens and fewer as the viewport narrows.',
    'Take gutters and margins from your spacing scale, not ad-hoc pixel values.',
    'Span whole columns; never stop an element in the middle of one.',
    'Break the grid deliberately and rarely, so the break gets noticed.',
  ],
  related: ['gutters-margins', 'alignment', 'bento-grid', '8pt-spacing-scale', 'breakpoints'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .col { opacity: .35; transition: opacity .3s var(--ease-out); }
      :host(:hover) .col, :host(:focus-within) .col { opacity: .9; }
    </style>
    <g class="fill-accent-soft">
      <rect class="col" x="12" y="8" width="30" height="84" rx="2"/><rect class="col" x="47" y="8" width="30" height="84" rx="2"/>
      <rect class="col" x="83" y="8" width="30" height="84" rx="2"/><rect class="col" x="118" y="8" width="30" height="84" rx="2"/>
    </g>
    <rect class="fill-ink" x="12" y="14" width="136" height="8" rx="2"/>
    <rect class="fill-accent" x="12" y="28" width="136" height="26" rx="3"/>
    <rect class="fill-muted" x="12" y="60" width="65" height="26" rx="3"/>
    <rect class="fill-muted" x="83" y="60" width="65" height="26" rx="3"/>
    <path class="stroke-accent" stroke-width="1" stroke-dasharray="2 2" d="M12 4V96M42 4V96M47 4V96M77 4V96M83 4V96M113 4V96M118 4V96M148 4V96"/>
  </svg>`,
  thumbAlt: 'Four faint vertical bands with dashed edges; a header, a banner and two cards all start and stop exactly on those lines',

  controls: {
    snap: toggle({ label: 'Snap to grid', value: false }),
    columns: choice({ label: 'Columns', options: { 4: '4', 8: '8', 12: '12' }, value: '12' }),
    gutter: range({ label: 'Gutter', min: 0, max: 40, step: 8, value: 16, unit: 'px' }),
    overlay: toggle({ label: 'Show columns', value: true }),
  },

  spot: {
    scene: 'A product landing page, with its column guides switched on',
    broken: { snap: false, overlay: true },
    fixed: { snap: true, overlay: true },
    answer: 'The blocks ignore the columns, so no two edges agree and the page feels restless. Snapping every block to whole columns gives it one structure.',
  },

  demo(stage) {
    const card = (n, title) => `<div class="card c${n} box"><i class="ic"></i><b>${title}</b><div class="lines"><i></i><i style="--w:70%"></i></div></div>`;
    stage.innerHTML = `
      <style>
        .page { position: relative; display: grid; gap: var(--space-3) min(var(--gutter), 4cqi);
                grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); padding: var(--space-4); font-size: var(--step--2); }
        .page > .hero { grid-column: span var(--hero); min-block-size: 88px; }
        .page > .main { grid-column: span var(--main); min-block-size: 120px; }
        .page > .side { grid-column: span var(--side); min-block-size: 120px; }
        .page > .card { grid-column: span var(--card); min-block-size: 64px; }
        .page > .head { grid-column: 1 / -1; }
        .box { border-radius: var(--radius-2); background: var(--surface-2); padding: var(--space-2) var(--space-3); min-inline-size: 0; overflow: hidden; }
        .head { display: flex; align-items: center; gap: var(--space-3); padding-block: 6px; }
        .head b { font: 700 var(--step--1) / 1 var(--font-ui); }
        .head span { margin-inline-start: auto; color: var(--ink-muted); white-space: nowrap; }
        .hero { background: var(--accent); color: var(--on-accent); display: grid; align-content: center; justify-items: start; gap: var(--space-2); }
        .hero strong { font: 640 var(--step-1) / 1.1 var(--font-display); letter-spacing: -0.01em; }
        .hero span { padding: 4px 10px; border-radius: 99px; background: var(--on-accent); color: var(--accent-ink); font-weight: 600; }
        .main { background: var(--accent-soft); display: grid; place-items: center; }
        .main svg { inline-size: min(70%, 140px); }
        .side, .card { display: grid; align-content: start; gap: 6px; }
        .side b, .card b { font: 600 var(--step--1) / 1.2 var(--font-ui); }
        .ic { inline-size: 18px; block-size: 18px; border-radius: 99px; background: var(--accent-soft); }
        .lines > i { block-size: 6px; }
        /* Unsnapped: the same pieces placed by eye. Nothing shares an edge, and nothing lands on a column line. */
        .page.loose { display: flex; flex-wrap: wrap; align-content: start; gap: 11px 7px; }
        .page.loose > .head { inline-size: 100%; }
        .page.loose > .hero { inline-size: 94%; margin-inline-start: 3%; }
        .page.loose > .main { inline-size: 59%; }
        .page.loose > .side { inline-size: 34%; margin-inline-start: 2%; }
        .page.loose > .c1 { inline-size: 27%; margin-inline-start: 1%; }
        .page.loose > .c2 { inline-size: 36%; }
        .page.loose > .c3 { inline-size: 24%; margin-inline-start: 4%; }
        /* The overlay stays on when unsnapped: seeing blocks miss the lines is the lesson. Hairlines, not stripes. */
        .cols { position: absolute; inset: 0; display: grid; padding: var(--space-4); column-gap: min(var(--gutter), 4cqi);
                grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); pointer-events: none; z-index: 1; transition: opacity .3s; }
        .cols > i { background: color-mix(in oklch, var(--accent) 7%, transparent); border-inline: 1px solid color-mix(in oklch, var(--accent) 50%, transparent); }
        .page:not(.overlay) .cols { opacity: 0; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="page surface">
        <div class="cols" aria-hidden="true"></div>
        <div class="head box"><b>Trailmark</b><span>Tours · Pricing · Log in</span></div>
        <div class="hero box"><strong>Plan the whole trip in one place</strong><span>Start free</span></div>
        <div class="main box"><svg viewBox="0 0 56 40" aria-hidden="true"><path class="stroke-accent" stroke-width="3" fill="none" stroke-linejoin="round" d="M4 34 18 18l10 10 8-8 16 14"/><circle class="fill-accent" cx="40" cy="10" r="5"/></svg></div>
        <div class="side box"><b>Shared maps</b><div class="lines"><i></i><i></i><i style="--w:60%"></i></div></div>
        ${card(1, 'Routes')}${card(2, 'Budgets')}${card(3, 'Gear')}
      </div>
      <p class="caption"></p>`;
    const page = stage.querySelector('.page');
    const cols = stage.querySelector('.cols');
    const note = stage.querySelector('.caption');

    return (s) => {
      const spans = SPANS[s.columns];
      page.style.setProperty('--cols', s.columns);
      page.style.setProperty('--gutter', `${s.gutter}px`);
      for (const [k, v] of Object.entries(spans)) page.style.setProperty(`--${k}`, v);
      cols.innerHTML = '<i></i>'.repeat(Number(s.columns));
      page.classList.toggle('loose', !s.snap);
      page.classList.toggle('overlay', s.overlay);
      note.textContent = s.snap
        ? `Snapped: the photo spans ${spans.main} of ${s.columns} columns, the sidebar ${spans.side}, each feature card ${spans.card}.`
        : 'Placed by eye: the blocks ignore the column lines, so every edge is slightly different. Turn on Snap to grid.';
    };
  },
});
