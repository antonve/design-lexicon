import { term, range, toggle } from '../kit/term.js';

const verdict = (lh) =>
  lh < 1.3 ? ['bad', 'Cramped', 'descenders brush the ascenders below, and the paragraph turns into a grey slab']
  : lh <= 1.7 ? ['good', 'Comfortable', 'each line has its own lane, and the eye drops cleanly to the next one']
  : ['bad', 'Drifting', 'the gaps are wider than the letters are tall, so the lines read as a list of separate sentences'];

export default term({
  hook: 'The air between lines: too little and text clots, too much and it falls apart',
  explain: [
    'Line height is the distance from one line of text to the next. Printers called it leading, after the strips of lead they slid between rows of metal type.',
    'In CSS, write it unitless (`line-height: 1.5`) so it scales with the font size. Body text is comfortable around 1.4–1.6; big headlines want less, around 1.05–1.2, because their gaps are already huge in pixels.',
  ],
  why: 'Too tight and readers lose the line they were on; too loose and paragraphs stop looking like paragraphs. Every long-form site you enjoy reading has tuned this one property.',
  rules: [
    'Body text: line-height 1.4–1.6, unitless.',
    'Headlines: 1.05–1.2. The bigger the type, the tighter the leading.',
    'Longer lines need more leading; short captions can take less.',
    'Snap the resulting pixel height to your spacing grid where you can (16px × 1.5 = 24px).',
  ],
  related: ['measure-line-length', 'vertical-rhythm', 'type-scale', 'tracking-letter-spacing'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ln { transition: translate .45s var(--ease-out); }
      :host(:hover) .l2, :host(:focus-within) .l2 { translate: 0 4px; }
      :host(:hover) .l3, :host(:focus-within) .l3 { translate: 0 8px; }
    </style>
    <g class="ln l1"><rect class="fill-accent-soft" x="34" y="12" width="116" height="22" rx="3"/><rect class="fill-ink" x="40" y="19" width="104" height="8" rx="4"/></g>
    <g class="ln l2"><rect class="fill-accent-soft" x="34" y="38" width="116" height="22" rx="3"/><rect class="fill-ink" x="40" y="45" width="92" height="8" rx="4"/></g>
    <g class="ln l3"><rect class="fill-accent-soft" x="34" y="64" width="116" height="22" rx="3"/><rect class="fill-ink" x="40" y="71" width="64" height="8" rx="4"/></g>
    <path class="stroke-accent" stroke-width="2.5" stroke-linecap="round" d="M14 27 V53 M9 27 H19 M9 53 H19"/>
  </svg>`,
  thumbAlt: 'Three bars of copy, each sitting in its own tinted lane, with a measuring bracket spanning from one row to the next',

  controls: {
    lh: range({ label: 'Line height', min: 0.8, max: 2.4, step: 0.05, value: 1.15 }),
    boxes: toggle({ label: 'Show line boxes', value: true }),
  },

  spot: {
    scene: 'A travel story in a reading app',
    broken: { lh: 0.95, boxes: false },
    fixed: { lh: 1.5, boxes: true },
    answer: 'The lines sit so close that descenders brush the ascenders below and the paragraph turns into a grey slab. A line height around 1.5 gives each line its own lane, so the eye drops cleanly to the next.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 38rem; margin-inline: auto; padding: clamp(var(--space-4), 5cqi, var(--space-6)); }
        .meta { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); margin-block-end: var(--space-4); flex-wrap: wrap; }
        .meta h3 { margin: 0; font: 600 var(--step-2)/1.15 var(--font-display); letter-spacing: -.01em; }
        .chip.bad { background: color-mix(in oklch, var(--danger) 16%, transparent); color: var(--danger); }
        .chip.good { background: color-mix(in oklch, var(--success) 16%, transparent); color: var(--success); }
        .copy { margin: 0; font-size: 18px; line-height: var(--lh); transition: line-height var(--dur-3) var(--ease-out), background-color var(--dur-3);
                background-image: repeating-linear-gradient(to bottom, var(--accent-soft) 0 1lh, transparent 1lh 2lh); background-color: transparent; }
        .copy:not(.boxes) { background-image: none; }
        .copy + .copy { margin-block-start: 1lh; }
        .read { display: grid; grid-template-columns: auto 1fr; gap: var(--space-2) var(--space-4); align-items: baseline;
                margin-block-start: var(--space-5); padding-block-start: var(--space-4); border-block-start: 1px solid var(--line); }
        .read dt { font: var(--text-label); color: var(--ink-muted); }
        .read dd { margin: 0; font: 600 var(--step-0)/1.3 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .caption { margin-block-start: var(--space-4); }
        :host([data-quiz]) .meta .chip, :host([data-quiz]) .read { visibility: hidden; } /* verdict and readout name the fix */
      </style>
      <div class="card surface">
        <div class="meta"><h3>Notes from the night ferry</h3><span class="chip"></span></div>
        <p class="copy">The crossing takes eleven hours, and almost nobody sleeps through it. People drift up to the deck with paper cups of tea, wrapped in the thin blue blankets the crew hands out, and watch the lights of the coast slide past.</p>
        <p class="copy">Somewhere around three in the morning the engines change pitch, and the whole ship seems to take a breath.</p>
        <dl class="read">
          <dt>Font size</dt><dd>18px</dd>
          <dt>Line height</dt><dd class="v"></dd>
        </dl>
      </div>
      <p class="caption" aria-live="polite"></p>`;
    const card = stage.querySelector('.card');
    const copies = stage.querySelectorAll('.copy');
    const chip = stage.querySelector('.chip');
    const v = stage.querySelector('.v');
    const cap = stage.querySelector('.caption');

    return (s) => {
      card.style.setProperty('--lh', s.lh);
      for (const p of copies) p.classList.toggle('boxes', s.boxes);
      const [kind, word, why] = verdict(s.lh);
      chip.className = `chip ${kind}`;
      chip.textContent = `${kind === 'good' ? '✓' : '✕'} ${word}`;
      v.textContent = `${s.lh.toFixed(2)} × 18 = ${Math.round(s.lh * 18)}px`;
      cap.textContent = `${s.lh.toFixed(2)}: ${why}.`;
    };
  },
});
