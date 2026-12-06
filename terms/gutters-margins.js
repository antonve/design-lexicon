import { term, range, toggle } from '../kit/term.js';

const ITEMS = [['Linen shirt', '$68'], ['Canvas tote', '$24'], ['Wool beanie', '$32'], ['Clay mug', '$18'], ['Oak tray', '$46'], ['Cotton throw', '$90']];

export default term({
  hook: 'Gutters keep items apart; margins keep the page from touching the frame',
  explain: [
    'Gutters are the gaps between columns (and rows) of a grid. Margins are the space between the outermost content and the edge of the screen or container.',
    'They do different jobs, so they get different values. Gutters separate siblings; margins frame the whole group. A margin narrower than the gutter makes content look like it is sliding off the edge.',
  ],
  why: 'Tiny gutters fuse cards into one slab; tiny margins let content crash into the screen edge, where it is hard to read and easy to mis-tap. Shopping grids and photo galleries live or die by these two numbers.',
  rules: [
    'Make the outer margin at least as wide as the gutter.',
    'Take both from your spacing scale: 16px gutters on phones, 24–32px on desktop.',
    'Grow margins with the viewport (`clamp(16px, 4vw, 48px)`), keep gutters steadier.',
    'Use the same gutter for rows and columns unless you have a reason not to.',
  ],
  related: ['grid-systems', 'content-max-width', '8pt-spacing-scale', 'whitespace-negative-space', 'safe-areas-notch'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-accent-soft" x="4" y="6" width="152" height="88" rx="5"/>
    <rect class="fill-surface" x="22" y="18" width="116" height="64" rx="2"/>
    <g class="fill-muted">
      <rect x="22" y="18" width="34" height="64" rx="3"/><rect x="63" y="18" width="34" height="64" rx="3"/><rect x="104" y="18" width="34" height="64" rx="3"/>
    </g>
    <rect class="fill-accent" x="57.5" y="18" width="4" height="64" rx="2"/><rect class="fill-accent" x="98.5" y="18" width="4" height="64" rx="2"/>
    <path class="stroke-accent" stroke-width="1.5" d="M5 50H20M140 50H155"/>
  </svg>`,
  thumbAlt: 'Three cards with thin coloured strips between them, inside a wide tinted border that holds them away from the edge',

  controls: {
    gutter: range({ label: 'Gutter', min: 0, max: 48, step: 8, value: 40, unit: 'px' }),
    margin: range({ label: 'Margin', min: 0, max: 64, step: 8, value: 8, unit: 'px' }),
    show: toggle({ label: 'Show spacing', value: true }),
  },

  spot: {
    scene: 'A product grid in a shop app',
    broken: { gutter: 40, margin: 8, show: false },
    fixed: { gutter: 16, margin: 32, show: true },
    answer: 'The cards sit further from each other than from the frame, so the grid looks like it is sliding off the page. An outer margin at least as wide as the gutter holds the group inside the frame.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .page { --g: 24px; --m: 32px; --cols: 3; position: relative; max-inline-size: 600px; margin-inline: auto; padding: var(--m); border-radius: var(--radius-3); border: 1px solid var(--line);
                background: var(--surface); transition: padding var(--dur-3) var(--ease-out); }
        @container (max-width: 520px) { .page { --cols: 2; } }
        .grid { position: relative; display: grid; gap: var(--g); grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); transition: gap var(--dur-3) var(--ease-out); }
        .card { display: grid; gap: var(--space-2); padding-block-end: var(--space-3); background: var(--surface-raised); border-radius: var(--radius-2); overflow: hidden; box-shadow: var(--shadow-1); }
        .img { aspect-ratio: 3 / 2; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent-ink); font: 600 var(--step-2) / 1 var(--font-display); }
        .card:nth-child(3n + 2) .img { background: color-mix(in oklch, var(--accent-soft) 70%, var(--block)); }
        .card:nth-child(3n + 3) .img { background: color-mix(in oklch, var(--accent-soft) 40%, var(--block)); }
        .card b, .card span { padding-inline: var(--space-3); font-size: var(--step--1); line-height: 1.2; }
        .card span { color: var(--ink-muted); font-family: var(--font-mono); font-size: var(--step--2); }
        .show.page { background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--accent) 40%, transparent) 0 1px, transparent 1px 7px), var(--accent-tint); }
        .show .grid { background: var(--accent-soft); }
        .tag { position: absolute; z-index: 1; font: 600 10px/1 var(--font-mono); padding: 3px 6px; border-radius: 99px; white-space: nowrap; translate: -50% -50%;
               background: var(--accent); color: var(--on-accent); opacity: 0; transition: opacity var(--dur-2), inset-inline-start var(--dur-3) var(--ease-out); }
        .show .tag { opacity: 1; }
        /* The margin tag rides on the page's top edge, in the margin band, so it never covers a card. */
        .tag.m { inset-block-start: 0; inset-inline-start: var(--space-2); translate: 0 -50%; background: var(--ink); color: var(--surface); }
        .tag.g { inset-block-start: 0; inset-inline-start: calc((100% - (var(--cols) - 1) * var(--g)) / var(--cols) + var(--g) / 2); }
        .tight .tag.m { background: var(--danger); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="page">
        <span class="tag m" aria-hidden="true"></span>
        <div class="grid">
          <span class="tag g" aria-hidden="true"></span>
          ${ITEMS.map(([n, p]) => `<div class="card"><div class="img" aria-hidden="true">${n[0]}</div><b>${n}</b><span>${p}</span></div>`).join('')}
        </div>
      </div>
      <p class="caption"></p>`;

    const page = stage.querySelector('.page');
    const tm = stage.querySelector('.tag.m');
    const tg = stage.querySelector('.tag.g');
    const caption = stage.querySelector('.caption');

    return (s) => {
      page.style.setProperty('--g', `${s.gutter}px`);
      page.style.setProperty('--m', `${s.margin}px`);
      page.classList.toggle('show', s.show);
      page.classList.toggle('tight', s.margin < s.gutter);
      tm.textContent = `margin ${s.margin}`;
      tg.textContent = `gutter ${s.gutter}`;
      caption.textContent = s.gutter === 0
        ? 'No gutter: six products fuse into one slab and the eye cannot tell where one ends.'
        : s.margin < s.gutter
          ? `Margin ${s.margin}px < gutter ${s.gutter}px: the cards are further from each other than from the edge, so the grid looks like it is sliding off the page.`
          : `Margin ${s.margin}px ≥ gutter ${s.gutter}px: each card has its own air, and the group sits safely inside the frame.`;
    };
  },
});
