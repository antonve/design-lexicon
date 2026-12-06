import { term, choice } from '../kit/term.js';

const ITEMS = [
  ['Linen shirt', '€49', 0],
  ['Organic cotton oversized crewneck sweatshirt with raglan sleeves and ribbed hem', '€89', 1],
  ['Merino socks, three-pack, charcoal', '€24', 2],
];
const SAY = {
  wrap: 'Let it wrap: nothing is hidden, but one long title makes its card taller, and the prices and buttons no longer line up.',
  cut: 'Hard cut: the cards line up, but the title stops mid-word with no hint that anything is missing. It looks like a bug.',
  ellipsis: 'One line + ellipsis: tidy, and the … admits text is missing, but one line hides too much. "Organic cotton oversi…" what?',
  clamp: 'Clamp to 2 lines: enough of every title to recognise it, every card the same height, and the full name in the tooltip and on the product page.',
};

export default term({
  hook: 'Cut long text on purpose: show enough, admit the rest with …, keep it one tap away',
  explain: [
    'Truncation shortens text that would overflow its box. For one line: `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`. For several lines: `line-clamp: 2` (still written `-webkit-line-clamp` with `display: -webkit-box` in most browsers today).',
    'The ellipsis (…) is the honest part: it tells the reader there is more. The cut text should always be reachable, through a tooltip, an expand control or the detail page.',
  ],
  why: 'Grids only look calm when items share a height, and real product names are longer than the mock-up. That is why shopping sites clamp product titles to two lines: the rhythm holds and nothing pretends to be complete.',
  rules: [
    'Clamp card titles to 2 lines and descriptions to 3.',
    'Always show an ellipsis; never clip text silently.',
    'Make the full text reachable: a `title`, an expand button or a detail view.',
    'Never truncate the part people need to tell items apart, like the end of a file name.',
  ],
  related: ['text-wrap-balance-pretty', 'alignment', 'empty-states', 'data-tables'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .d { transition: opacity .3s var(--ease-out); }
      :host(:hover) .d2, :host(:focus-within) .d2 { opacity: .3; }
    </style>
    <rect class="fill-surface" x="18" y="14" width="124" height="72" rx="8"/>
    <rect class="fill-accent-soft" x="28" y="24" width="104" height="22" rx="4"/>
    <g class="fill-ink"><rect x="28" y="54" width="104" height="7" rx="3.5"/><rect x="28" y="67" width="76" height="7" rx="3.5"/></g>
    <g class="fill-accent d"><circle cx="113" cy="70.5" r="3"/><circle class="d2" cx="122" cy="70.5" r="3"/><circle cx="131" cy="70.5" r="3"/></g>
    <rect class="fill-muted" x="146" y="67" width="12" height="7" rx="3.5" opacity=".5"/>
  </svg>`,
  thumbAlt: 'A card whose second row of copy stops short and ends in three accent dots, with a faint leftover piece outside the card',

  controls: {
    mode: choice({ label: 'Titles', options: { wrap: 'Wrap', cut: 'Cut', ellipsis: 'Ellipsis', clamp: 'Clamp' }, value: 'wrap' }),
  },

  spot: {
    scene: 'Product cards in a clothing shop',
    broken: { mode: 'cut' },
    fixed: { mode: 'clamp' },
    answer: 'The long title is chopped mid-word with no sign that anything is missing, so it looks like a bug. Clamping to two lines with an ellipsis shows enough to recognise it and keeps every card the same height.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 128px), 1fr)); align-items: start; position: relative;
                max-inline-size: 640px; margin-inline: auto; }
        .card { display: grid; gap: var(--space-2); padding: var(--space-3); }
        .img { aspect-ratio: 4 / 3; border-radius: var(--radius-2); display: grid; place-items: center; font: 600 var(--step-3) / 1 var(--font-display); color: var(--accent-ink); }
        h4 { margin: 0; font: 600 15px/1.35 var(--font-ui); }
        .price { font: 650 15px/1.2 var(--font-ui); font-variant-numeric: tabular-nums; color: var(--ink-muted); }
        .btn { min-block-size: 36px; font-size: 14px; }
        .cut h4, .ellipsis h4 { white-space: nowrap; overflow: hidden; }
        .ellipsis h4 { text-overflow: ellipsis; }
        .cut h4 { text-overflow: clip; }
        .clamp h4 { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; min-block-size: 2lh; }
        .say { margin: var(--space-4) 0 0; }
      </style>
      <div class="grid wrap">
        ${ITEMS.map(([t, p, i]) => `
          <article class="card surface">
            <div class="img" style="background:${['var(--accent-soft)', 'var(--surface-2)', 'color-mix(in oklch, var(--accent-soft) 50%, var(--surface-2))'][i]}" aria-hidden="true">${t[0]}</div>
            <h4 title="${t}">${t}</h4>
            <span class="price">${p}</span>
            <button class="btn" type="button">Add to bag</button>
          </article>`).join('')}
      </div>
      <p class="say caption" aria-live="polite"></p>`;
    const grid = stage.querySelector('.grid');
    const say = stage.querySelector('.say');
    for (const b of stage.querySelectorAll('.btn')) b.addEventListener('click', () => { b.textContent = b.textContent === 'Added ✓' ? 'Add to bag' : 'Added ✓'; });

    return (s) => {
      grid.className = `grid ${s.mode}`;
      say.textContent = SAY[s.mode];
    };
  },
});
