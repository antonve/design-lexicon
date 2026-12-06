import { term, choice, toggle } from '../kit/term.js';

// [label → its input, input → next label, section → section, heading → first label]
const GAPS = {
  even: [12, 12, 12, 12],
  grouped: [6, 18, 40, 12],
  wrong: [22, 4, 22, 4],
};
const NOTES = {
  even: 'Every gap is 12px, so the eye can\'t tell which label owns which box. Ten things in a row, no structure.',
  grouped: 'Label to box: 6px. Field to field: 18px. Section to section: 40px. Three distances, three levels of "belongs together".',
  wrong: 'Each label now sits closer to the box above it. Your eye pairs them wrongly before you can read a word.',
};

export default term({
  hook: 'Things that sit close together are read as one thing. Distance is grammar',
  explain: [
    'Proximity is the Gestalt principle that we see nearby elements as a group and distant ones as separate. Space is the cheapest way to say "these belong together" — no border, box or colour required.',
    'The trick is having clearly different distances: small inside a group, larger between groups, larger still between sections. If every gap is the same, there is no grouping at all.',
  ],
  why: 'Even spacing makes people hunt for which label owns which field, and a label that drifts toward the wrong input causes data-entry mistakes. That is why good settings pages use three or four distinct gap sizes.',
  rules: [
    'Make the space between groups at least twice the space inside them.',
    'Put a label closer to its own field than to anything else (4–8px vs 16–24px).',
    'Reach for space before borders: add a box only when space alone fails.',
    'Use 3–4 distinct gap sizes per screen, taken from your spacing scale.',
  ],
  related: ['gestalt-principles', 'whitespace-negative-space', 'dividers-vs-spacing', 'label-vs-placeholder', '8pt-spacing-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .l { transition: transform .45s var(--ease-out); }
      :host(:hover) .l, :host(:focus-within) .l { transform: translateX(-8px); }
      :host(:hover) .r, :host(:focus-within) .r { transform: translateX(8px); }
      .r { transition: transform .45s var(--ease-out); }
    </style>
    <g class="l fill-accent">
      <circle cx="26" cy="32" r="7"/><circle cx="46" cy="32" r="7"/><circle cx="66" cy="32" r="7"/>
      <circle cx="26" cy="52" r="7"/><circle cx="46" cy="52" r="7"/><circle cx="66" cy="52" r="7"/>
      <circle cx="26" cy="72" r="7"/><circle cx="46" cy="72" r="7"/><circle cx="66" cy="72" r="7"/>
    </g>
    <g class="r fill-muted">
      <circle cx="98" cy="32" r="7"/><circle cx="118" cy="32" r="7"/><circle cx="138" cy="32" r="7"/>
      <circle cx="98" cy="52" r="7"/><circle cx="118" cy="52" r="7"/><circle cx="138" cy="52" r="7"/>
      <circle cx="98" cy="72" r="7"/><circle cx="118" cy="72" r="7"/><circle cx="138" cy="72" r="7"/>
    </g>
  </svg>`,
  thumbAlt: 'Eighteen identical dots split by one wider gap, so they read as two squares of nine',

  controls: {
    spacing: choice({ label: 'Spacing', options: { even: 'All equal', grouped: 'Grouped', wrong: 'Misgrouped' }, value: 'even' }),
    show: toggle({ label: 'Show gaps', value: false }),
  },

  spot: {
    scene: 'A checkout form on a phone',
    broken: { spacing: 'wrong', show: false },
    fixed: { spacing: 'grouped', show: false },
    answer: 'Each label sits closer to the field above it than to its own, so the eye pairs them wrongly. A tight label-to-field gap and wider gaps between fields and sections fix it.',
  },

  demo(stage) {
    const field = (id, label, value, type = 'text') => `
      <label for="${id}">${label}</label><i class="gap" data-g="0"></i>
      <input id="${id}" type="${type}" value="${value}" autocomplete="off" spellcheck="false">`;
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .form { inline-size: min(100%, 380px); margin-inline: auto; padding: var(--space-5); display: flex; flex-direction: column; }
        h4 { margin: 0; font: 600 var(--step-0) / 1.2 var(--font-ui); }
        label { font: 600 var(--step--1) / 1.2 var(--font-ui); }
        input { block-size: 38px; padding-inline: var(--space-3); border: 1px solid var(--line-strong); border-radius: var(--radius-2);
                background: var(--surface); font-size: var(--step--1); min-inline-size: 0; }
        .gap { position: relative; display: block; flex: none; block-size: var(--g); transition: block-size var(--dur-3) var(--ease-out); }
        .gap::after { content: attr(data-v); position: absolute; inset-inline-end: calc(-1 * var(--space-5) + 2px); inset-block-start: 50%; translate: 0 -50%;
                      font: 600 10px/1 var(--font-mono); color: var(--accent-ink); opacity: 0; transition: opacity var(--dur-2); }
        .show .gap { background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--accent) 55%, transparent) 0 1px, transparent 1px 5px), var(--accent-soft); }
        .show .gap::after { opacity: 1; }
        .caption { margin-block-start: var(--space-5); max-inline-size: 60ch; margin-inline: auto; }
      </style>
      <form class="form raised" aria-label="Checkout details">
        <h4>Contact</h4><i class="gap" data-g="3"></i>
        ${field('pg-name', 'Full name', 'Ada Lovelace')}<i class="gap" data-g="1"></i>
        ${field('pg-mail', 'Email', 'ada@example.com', 'email')}<i class="gap" data-g="2"></i>
        <h4>Shipping</h4><i class="gap" data-g="3"></i>
        ${field('pg-street', 'Street', '12 Analytical Way')}<i class="gap" data-g="1"></i>
        ${field('pg-city', 'City', 'London')}<i class="gap" data-g="1"></i>
        ${field('pg-post', 'Postcode', 'N1 9GU')}
      </form>
      <p class="caption"></p>`;

    const form = stage.querySelector('.form');
    const gaps = [...stage.querySelectorAll('.gap')];
    const caption = stage.querySelector('.caption');
    form.addEventListener('submit', (e) => e.preventDefault());

    return (s) => {
      const g = GAPS[s.spacing];
      for (const el of gaps) {
        const v = g[Number(el.dataset.g)];
        el.style.setProperty('--g', `${v}px`);
        el.dataset.v = v;
      }
      form.classList.toggle('show', s.show);
      caption.textContent = NOTES[s.spacing];
    };
  },
});
