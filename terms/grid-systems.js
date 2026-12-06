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
  why: 'Shared edges make a page feel calm and intentional, even when the content is busy. They also make decisions faster: "how wide is this card?" becomes "how many columns?", which keeps teams and screens consistent.',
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
  </svg>`,
  thumbAlt: 'Four faint vertical bands; a header, a banner and two cards all start and stop exactly on the bands',

  controls: {
    snap: toggle({ label: 'Snap to grid', value: true }),
    columns: choice({ label: 'Columns', options: { 4: '4', 8: '8', 12: '12' }, value: '12' }),
    gutter: range({ label: 'Gutter', min: 0, max: 40, step: 8, value: 16, unit: 'px' }),
    overlay: toggle({ label: 'Show columns', value: true }),
  },

  spot: {
    scene: 'A product landing page, laid out by eye',
    broken: { snap: false, overlay: false },
    fixed: { snap: true, overlay: true },
    answer: 'Nothing shares an edge, so the page feels restless. Snapping every block to a 12-column grid gives it one rhythm.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .page { position: relative; display: grid; gap: var(--space-3) min(var(--gutter), 4cqi);
                grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); padding: var(--space-4); }
        .page > .hero { grid-column: span var(--hero); min-block-size: 88px; }
        .page > .main { grid-column: span var(--main); min-block-size: 120px; }
        .page > .side { grid-column: span var(--side); min-block-size: 120px; }
        .page > .card { grid-column: span var(--card); min-block-size: 64px; }
        .page > .head { grid-column: 1 / -1; block-size: var(--space-4); }
        /* Unsnapped: the same pieces placed by eye. Nothing shares an edge. (children: cols, head, hero, main, side, card×3) */
        .page.loose { display: flex; flex-wrap: wrap; gap: 11px 7px; }
        .page.loose > .head { inline-size: 100%; }
        .page.loose > .hero { inline-size: 94%; margin-inline-start: 3%; }
        .page.loose > .main { inline-size: 59%; }
        .page.loose > .side { inline-size: 34%; margin-inline-start: 2%; }
        .page.loose > .card:nth-of-type(6) { inline-size: 27%; margin-inline-start: 1%; }
        .page.loose > .card:nth-of-type(7) { inline-size: 36%; }
        .page.loose > .card:nth-of-type(8) { inline-size: 24%; margin-inline-start: 4%; }
        .page.loose .cols { display: none; }
        .cols { position: absolute; inset: 0; display: grid; padding: inherit; column-gap: inherit;
                grid-template-columns: inherit; pointer-events: none; z-index: 1; transition: opacity .3s; }
        .cols > i { background: var(--accent-soft); opacity: .55; border-inline: 1px solid var(--accent); }
        .page:not(.overlay) .cols { opacity: 0; }
      </style>
      <div class="page surface">
        <div class="cols" aria-hidden="true"></div>
        <div class="block head"></div>
        <div class="block accent hero"></div>
        <div class="block main"></div>
        <div class="block side"></div>
        <div class="block card"></div><div class="block card"></div><div class="block card"></div>
      </div>
      <p class="muted"></p>`;
    const page = stage.querySelector('.page');
    const cols = stage.querySelector('.cols');
    const note = stage.querySelector('p');

    return (s) => {
      const spans = SPANS[s.columns];
      page.style.setProperty('--cols', s.columns);
      page.style.setProperty('--gutter', `${s.gutter}px`);
      for (const [k, v] of Object.entries(spans)) page.style.setProperty(`--${k}`, v);
      cols.innerHTML = '<i></i>'.repeat(Number(s.columns));
      page.classList.toggle('loose', !s.snap);
      page.classList.toggle('overlay', s.overlay);
      note.textContent = s.snap
        ? `Main content spans ${spans.main} of ${s.columns} columns; the sidebar spans ${spans.side}.`
        : 'Placed by eye: every edge is slightly different, so the page feels restless.';
    };
  },
});
