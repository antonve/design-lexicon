import { term, choice, toggle } from '../kit/term.js';

const U = 24; // one line of body text: 16px × 1.5

export default term({
  hook: 'Lined paper for the screen: every line and gap lands on the same 24px beat',
  explain: [
    'Vertical rhythm means every vertical measurement on the page, from line heights to margins to image heights, is a multiple of one base unit, usually the body line height (16px × 1.5 = 24px).',
    'Headings get a line height of two units, margins of one or two, images a height of whole units. Text in neighbouring columns then sits on the same invisible lines, like writing on lined paper.',
  ],
  why: 'Spacing picked one element at a time (13px here, 21px there) piles up small errors until side-by-side columns no longer line up. That is why design systems derive their spacing from the body line height.',
  rules: [
    'Pick one base unit: the body line height, often 24px.',
    'Make line heights, margins and paddings whole multiples of it (or of half of it).',
    'Give images and embeds heights that are whole multiples too.',
    'Space above a heading should be larger than below it, still on the beat.',
  ],
  related: ['line-height-leading', '8pt-spacing-scale', 'visual-rhythm', 'type-scale', 'grid-systems'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .c { transition: translate .45s var(--ease-out); }
      :host(:hover) .c, :host(:focus-within) .c { translate: 0 -2px; }
    </style>
    <g class="stroke-muted" stroke-width="1"><path d="M8 20 H152 M8 32 H152 M8 44 H152 M8 56 H152 M8 68 H152 M8 80 H152 M8 92 H152"/></g>
    <g class="c">
      <rect class="fill-ink" x="18" y="10" width="78" height="10" rx="2"/>
      <g class="fill-muted"><rect x="18" y="27" width="124" height="5" rx="2.5"/><rect x="18" y="39" width="110" height="5" rx="2.5"/></g>
      <rect class="fill-accent" x="18" y="50" width="60" height="30" rx="3"/>
      <g class="fill-muted"><rect x="84" y="51" width="58" height="5" rx="2.5"/><rect x="84" y="63" width="50" height="5" rx="2.5"/><rect x="84" y="75" width="58" height="5" rx="2.5"/><rect x="18" y="87" width="96" height="5" rx="2.5"/></g>
    </g>
  </svg>`,
  thumbAlt: 'A heading, copy and a picture whose bottoms all sit exactly on evenly spaced horizontal ruled guides',

  controls: {
    spacing: choice({ label: 'Spacing', options: { loose: 'Picked by eye', rhythm: 'On the beat' }, value: 'loose' }),
    grid: toggle({ label: 'Show the 24px grid', value: true }),
  },

  spot: {
    scene: 'A two-column recipe page, with a ruled guide behind the text',
    broken: { spacing: 'loose', grid: true },
    fixed: { spacing: 'rhythm', grid: true },
    answer: 'Each gap was picked by eye, so text drifts across the ruled lines and the two columns end at different heights. Making every line, gap and picture a whole number of 24px beats keeps them level.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .cols { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
        .col { position: relative; padding: ${U}px var(--space-5); isolation: isolate; align-self: start; }
        .col::before { content: ''; position: absolute; inset: ${U}px 0 0; z-index: -1; pointer-events: none; transition: opacity var(--dur-2);
                       background: repeating-linear-gradient(to bottom, transparent 0 ${U - 1}px, color-mix(in oklch, var(--accent) 45%, transparent) ${U - 1}px ${U}px); }
        .nogrid .col::before { opacity: 0; }
        :where(.col > *) { margin: 0; }
        .col > * { transition: margin var(--dur-3) var(--ease-out), line-height var(--dur-3) var(--ease-out), block-size var(--dur-3) var(--ease-out); }
        h3 { font: 640 28px/var(--h-lh) var(--font-display); letter-spacing: -.01em; margin-block-end: var(--h-mb); }
        h4 { font: 650 17px/var(--p-lh) var(--font-ui); margin-block: var(--h4-mt) var(--h4-mb); }
        p { font-size: 16px; line-height: var(--p-lh); }
        p + p { margin-block-start: var(--p-mt); }
        .fig { block-size: var(--fig); margin-block: var(--fig-m); border-radius: var(--radius-2);
               background: radial-gradient(circle at 70% 35%, var(--accent) 0 12%, transparent 13%), linear-gradient(170deg, var(--accent-soft), var(--surface-2)); }
        .k { font-size: 13px; line-height: var(--p-lh); color: var(--ink-muted); margin-block-start: var(--p-mt); }
        .loose { --h-lh: 1.15; --h-mb: 13px; --p-lh: 1.42; --p-mt: 11px; --h4-mt: 21px; --h4-mb: 5px; --fig: 110px; --fig-m: 9px; }
        .rhythm { --h-lh: ${U * 2}px; --h-mb: 0px; --p-lh: ${U}px; --p-mt: ${U}px; --h4-mt: ${U}px; --h4-mb: 0px; --fig: ${U * 5}px; --fig-m: ${U}px; }
        .meter { display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: var(--space-2) var(--space-3); margin-block-start: var(--space-4); }
        .meter b { font: 650 var(--step-2)/1 var(--font-display); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="cols loose">
        <section class="col surface" aria-label="Column one">
          <h3>Bread, slowly</h3>
          <p>A sourdough starter is a jar of flour and water that has learned to breathe. Feed it twice a day and it will raise a loaf for years.</p>
          <div class="fig" role="img" aria-label="Illustration: a loaf on a warm background"></div>
          <p>Most of the work is waiting. The dough does the rest overnight.</p>
        </section>
        <section class="col surface" aria-label="Column two">
          <h3>What you need</h3>
          <p>Flour, water, salt and a starter. A scale helps more than any gadget.</p>
          <h4>The first night</h4>
          <p>Mix, cover and leave it on the counter. In the morning it should smell like yoghurt and be full of bubbles.</p>
          <p class="k">Makes one loaf · 24 hours</p>
        </section>
      </div>
      <p class="meter caption" aria-live="polite"><b></b> <span class="muted"></span></p>`;
    const cols = stage.querySelector('.cols');
    const num = stage.querySelector('.meter b');
    const txt = stage.querySelector('.meter span');
    let s = null;

    // Score: how many block edges (tops and bottoms) sit on a 24px line, measured from each column's grid origin.
    const score = () => {
      if (!s) return;
      let on = 0, all = 0, worst = 0;
      for (const col of stage.querySelectorAll('.col')) {
        const origin = col.getBoundingClientRect().top + U;
        for (const el of col.children) {
          const r = el.getBoundingClientRect();
          for (const y of [r.top, r.bottom]) {
            const off = Math.abs(((y - origin) % U + U) % U);
            const d = Math.min(off, U - off);
            all++; if (d < 1.5) on++; worst = Math.max(worst, d);
          }
        }
      }
      num.textContent = `${on} of ${all}`;
      txt.textContent = s.spacing === 'rhythm'
        ? 'edges land on the grid. Every line, gap and picture is a whole number of beats, so side-by-side columns stay level.'
        : `edges land on the grid; the rest miss by up to ${Math.round(worst)}px. Watch the text cross the ruled lines as small errors add up.`;
    };
    const ro = new ResizeObserver(score);
    for (const c of stage.querySelectorAll('.col')) ro.observe(c);
    kit.signal.addEventListener('abort', () => ro.disconnect());
    stage.addEventListener('transitionend', score);

    return (next) => {
      s = next;
      cols.className = `cols ${s.spacing}${s.grid ? '' : ' nogrid'}`;
      score();
    };
  },
});
