import { term, range, choice } from '../kit/term.js';

const STEPS = [-1, 0, 1, 2, 3, 4];
// Sizes someone picked one at a time. Jumps of 1px next to jumps of 15px: nothing relates to anything.
const AD_HOC = { '-1': 13, 0: 16, 1: 17, 2: 18, 3: 26, 4: 41 };
const NAMES = { '1.125': 'major second', '1.25': 'major third', '1.5': 'perfect fifth' };

export default term({
  hook: 'Pick one ratio and multiply: every size in the UI is a rung on the same ladder',
  explain: [
    'A type scale is a short list of font sizes made by starting from your body size and multiplying by the same ratio, again and again: 16, 20, 25, 31, 39px with a ratio of 1.25.',
    'Small ratios (1.125–1.2) suit dense apps with many levels. Large ratios (1.333–1.5) suit marketing pages where the headline should feel like a poster.',
  ],
  why: 'Sizes picked one at a time drift into near-duplicates, and 17px next to 18px reads as a mistake, not a level. That is why design systems ship six to eight size steps as tokens.',
  rules: [
    'Start from the body size (16px on the web) and multiply by one ratio.',
    'Use 1.125–1.2 for dense product UI, 1.25–1.333 for most sites, 1.5+ for editorial.',
    'Ship six to eight steps as tokens and never set a size outside them.',
    'Round to whole pixels; the ratio matters more than the decimals.',
  ],
  related: ['weight-contrast', 'font-pairing', 'vertical-rhythm', 'line-height-leading', '8pt-spacing-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      text { font-family: var(--font-display); font-weight: 600; }
      .s { transition: translate .4s var(--ease-out); }
      :host(:hover) .s, :host(:focus-within) .s { translate: 0 -4px; }
    </style>
    <line class="stroke-muted" x1="10" y1="78" x2="150" y2="78" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text class="fill-ink" opacity=".4" x="14" y="78" font-size="13">A</text>
    <text class="fill-ink" opacity=".6" x="28" y="78" font-size="18">A</text>
    <text class="fill-ink" x="46" y="78" font-size="25">A</text>
    <text class="fill-ink" x="70" y="78" font-size="35">A</text>
    <text class="fill-accent s" x="103" y="78" font-size="49">A</text>
    <g class="fill-accent-soft"><rect x="14" y="85" width="9" height="4" rx="2"/><rect x="28" y="85" width="13" height="4" rx="2"/><rect x="46" y="85" width="18" height="4" rx="2"/><rect x="70" y="85" width="26" height="4" rx="2"/><rect x="103" y="85" width="36" height="4" rx="2"/></g>
  </svg>`,
  thumbAlt: 'One capital letter repeated five times on a shared baseline, each one a fixed step bigger than the last',

  controls: {
    ratio: choice({ label: 'Ratio', options: { adhoc: 'Ad hoc', '1.125': '1.125', '1.25': '1.25', '1.5': '1.5' }, value: '1.25' }),
    base: range({ label: 'Body size', min: 14, max: 20, value: 16, unit: 'px' }),
  },

  spot: {
    scene: 'A magazine article and the font sizes it uses',
    broken: { ratio: 'adhoc', base: 16 },
    fixed: { ratio: '1.25', base: 16 },
    answer: 'The sizes were picked one at a time (16, 17, 18, then 26), so the summary, subheading and body blur together. Multiplying one ratio (1.25) gives clearly different steps, and the hierarchy reads at a glance.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); }
        @container (min-width: 720px) { .wrap { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); align-items: center; } }
        @container (max-width: 719px) { .wrap { max-inline-size: 34rem; margin-inline: auto; } }
        .ladder { display: grid; gap: 2px; padding: var(--space-4); }
        .rung { display: grid; grid-template-columns: 2.5em 3.2em minmax(0, 1fr); align-items: baseline; gap: var(--space-3);
                padding-block: 4px; border-block-end: 1px dashed var(--line); }
        .rung:last-child { border: 0; }
        .rung .n { font: 500 var(--step--2)/1 var(--font-mono); color: var(--ink-faint); }
        .rung .px { font: 600 var(--step--1)/1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .rung .aa { font-family: var(--font-display); font-weight: 560; line-height: 1.05; white-space: nowrap; overflow: hidden;
                    text-overflow: clip; font-size: var(--fs); transition: font-size var(--dur-3) var(--ease-out); }
        .rung.base .aa { color: var(--accent); }
        article { padding: var(--space-5); display: grid; gap: .6em; align-content: start; overflow-wrap: anywhere; }
        article > * { margin: 0; transition: font-size var(--dur-3) var(--ease-out); }
        .ov { font-size: var(--s-1); font-weight: 650; color: var(--accent-ink); }
        h3 { font: 600 var(--s3)/1.08 var(--font-display); letter-spacing: -.02em; text-wrap: balance; }
        .dek { font-size: var(--s1); line-height: 1.35; color: var(--ink-muted); }
        h4 { font: 600 var(--s2)/1.2 var(--font-display); margin-block-start: .4em; }
        .body { font-size: var(--s0); line-height: 1.55; }
        .cap { font-size: var(--s-1); color: var(--ink-faint); }
        .note { margin: var(--space-4) 0 0; }
        .note b { color: var(--accent-ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="wrap">
        <div class="ladder surface" role="list" aria-label="Scale steps"></div>
        <article class="raised">
          <p class="ov">Field notes</p>
          <h3>Small rooms, big light</h3>
          <p class="dek">How three architects squeezed a whole house onto a parking spot.</p>
          <h4>The window wall</h4>
          <p class="body">The south side is glass from floor to ceiling, so the four-metre room borrows the street as its living room.</p>
          <p class="cap">Photo: the house at 7am, blinds open.</p>
        </article>
      </div>
      <p class="note caption" aria-live="polite"></p>`;
    const ladder = stage.querySelector('.ladder');
    const article = stage.querySelector('article');
    const note = stage.querySelector('.note');
    ladder.innerHTML = STEPS.slice().reverse().map((n) => `
      <div class="rung${n === 0 ? ' base' : ''}" role="listitem" data-n="${n}">
        <span class="n">${n > 0 ? '+' : ''}${n}</span><span class="px"></span><span class="aa">Aa Gg</span>
      </div>`).join('');
    const rungs = [...ladder.children];

    return (s) => {
      const r = Number(s.ratio);
      const size = (n) => (s.ratio === 'adhoc' ? AD_HOC[n] + (s.base - 16) : Math.round(s.base * r ** n));
      const sizes = STEPS.map(size);
      for (const el of rungs) {
        const px = size(Number(el.dataset.n));
        el.style.setProperty('--fs', `${px}px`);
        el.querySelector('.px').textContent = `${px}px`;
      }
      STEPS.forEach((n, i) => article.style.setProperty(`--s${n}`, `${sizes[i]}px`));
      const jumps = sizes.slice(1).map((v, i) => v - sizes[i]);
      note.innerHTML = s.ratio === 'adhoc'
        ? `Ad hoc: <b>${sizes.join(' · ')}px</b>. Jumps of ${Math.min(...jumps)}px sit next to jumps of ${Math.max(...jumps)}px, so the summary, subheading and body blur into one.`
        : `Ratio <b>${r}</b> (${NAMES[s.ratio]}): each step is ${Math.round((r - 1) * 100)}% bigger than the last — <b>${sizes.join(' → ')}px</b>.`;
    };
  },
});
