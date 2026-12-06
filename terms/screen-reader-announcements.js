import { term, toggle } from '../kit/term.js';

const READ_SO_FAR = ['Linen shirt, heading level 3', '€59, sand, size M', 'Add to cart, button'];

export default term({
  hook: 'If a change only happens on screen, for a screen reader it never happened',
  explain: [
    'A screen reader reads what has focus. When something changes somewhere else on the page (a cart badge ticks up, a form saves, a search finds 12 results) it stays silent unless you tell it.',
    'You tell it with a live region: an element with `aria-live="polite"` (or `role="status"`) that already exists on the page. Put new text into it and the screen reader reads it out at the next pause. `assertive` interrupts mid-sentence; save that for errors that can’t wait.',
  ],
  why: 'Press “Add to cart” with a screen reader and, on most shops, nothing is said. Did it work? People press again and end up with three shirts. The same silence follows saved settings, copied links, filtered lists and failed uploads, wherever the only feedback is a visual change somewhere else.',
  rules: [
    'Put the live region in the page on load; regions added at the moment of change are often missed.',
    'Use `polite` for confirmations and `assertive` only for errors.',
    'Keep messages short and complete: “Added to cart. 3 items.”',
    'Don’t announce what the user is already focused on; announce what changed elsewhere.',
  ],
  related: ['aria-roles-labels', 'toasts-snackbars', 'optimistic-ui', 'success-states', 'semantic-html'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .w { opacity: .25; transition: opacity .3s var(--ease-out); }
      :host(:hover) .w1, :host(:focus-within) .w1 { opacity: 1; transition-delay: 0s; }
      :host(:hover) .w2, :host(:focus-within) .w2 { opacity: 1; transition-delay: .12s; }
      :host(:hover) .w3, :host(:focus-within) .w3 { opacity: 1; transition-delay: .24s; }
    </style>
    <path class="stroke-ink" d="M22 34 h8 l8 34 h34 l6-24 H34" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="fill-ink" cx="44" cy="78" r="4.5"/><circle class="fill-ink" cx="68" cy="78" r="4.5"/>
    <circle class="fill-accent" cx="76" cy="30" r="12"/>
    <text class="fill-surface" x="76" y="34.5" text-anchor="middle" style="font: 800 15px var(--font-ui)">3</text>
    <g class="stroke-accent" stroke-width="4" stroke-linecap="round">
      <path class="w w1" d="M100 40 q6 10 0 20"/><path class="w w2" d="M112 32 q11 18 0 36"/><path class="w w3" d="M124 24 q16 26 0 52"/>
    </g>
  </svg>`,
  thumbAlt: 'A shopping cart with a number badge; sound waves ripple out from it',

  controls: {
    live: toggle({ label: 'Live region', value: false }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ol { margin: 0; } ol { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr)); align-items: stretch; }
        .col { display: grid; gap: var(--space-3); align-content: start; }
        .col > h4 { display: flex; align-items: center; gap: var(--space-2); font: var(--text-label); letter-spacing: .04em; text-transform: uppercase; color: var(--ink-muted); }
        .col > h4 svg { inline-size: 18px; block-size: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .shop { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .top { display: flex; justify-content: space-between; align-items: center; }
        .brand { font: 650 var(--step-0) / 1 var(--font-display); }
        .cart { position: relative; inline-size: 40px; block-size: 40px; display: grid; place-items: center; color: var(--ink); }
        .cart svg { inline-size: 24px; block-size: 24px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .badge { position: absolute; inset-block-start: 0; inset-inline-end: -2px; min-inline-size: 20px; block-size: 20px; padding-inline: 5px; display: grid; place-items: center;
                 border-radius: 99px; background: var(--accent); color: var(--on-accent); font: 700 11px / 1 var(--font-ui); font-variant-numeric: tabular-nums;
                 box-shadow: 0 0 0 2px var(--surface); }
        .badge.bump { animation: bump var(--dur-4) var(--ease-spring); }
        @keyframes bump { 30% { scale: 1.45; } }
        .pic { block-size: 120px; border-radius: var(--radius-2); background: var(--accent-soft); display: grid; place-items: center; color: var(--accent-ink); }
        .pic svg { inline-size: 72px; block-size: 72px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linejoin: round; }
        .shop h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .shop .meta { font-size: var(--step--1); color: var(--ink-muted); }
        .add { min-block-size: 44px; border: 0; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; cursor: pointer; }
        .add:active { scale: .98; }
        .ears { padding: var(--space-4); border-radius: var(--radius-3); background: var(--ink); color: var(--bg); display: grid; gap: var(--space-3); align-content: start; min-block-size: 100%; }
        .ears li { display: grid; grid-template-columns: 18px 1fr; gap: var(--space-2); font: 450 var(--step-0) / 1.35 var(--font-display); }
        .ears li::before { content: "›"; opacity: .45; font-family: var(--font-ui); }
        .ears li.old { opacity: .5; }
        .ears li.silent { font-style: italic; opacity: .55; }
        .ears li.new { animation: in var(--dur-3) var(--ease-out); }
        .ears li.new.said { color: var(--accent-soft); }
        .ears li.said::before { content: "♪"; opacity: .8; }
        @keyframes in { from { opacity: 0; translate: 0 6px; } }
        .caption { margin-block-start: var(--space-4); }
        .caption code { font: 500 .9em var(--font-mono); padding: 1px 5px; border-radius: 4px; background: var(--surface-2); }
      </style>
      <div class="wrap">
        <section class="col">
          <h4><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>What the eye sees</h4>
          <div class="shop surface">
            <div class="top"><span class="brand">Atelier</span>
              <span class="cart" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg><span class="badge">2</span></span>
            </div>
            <div class="pic" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M24 10 12 16 6 30l9 3 3-7v28h28V26l3 7 9-3-6-14-12-6c-1 4-4 6-8 6s-7-2-8-6Z"/></svg></div>
            <h3>Linen shirt</h3>
            <p class="meta">€59 · Sand · Size M</p>
            <button type="button" class="add">Add to cart</button>
          </div>
        </section>
        <section class="col">
          <h4><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>What the ear hears</h4>
          <ol class="ears" aria-hidden="true"></ol>
        </section>
      </div>
      <p class="caption"></p>`;
    const badge = stage.querySelector('.badge');
    const ears = stage.querySelector('.ears');
    const caption = stage.querySelector('.caption');
    let count = 2;
    let live = false;

    const line = (text, cls = '') => {
      const li = Object.assign(ears.ownerDocument.createElement('li'), { className: `new ${cls}`, textContent: text });
      for (const old of ears.children) old.classList.replace('new', 'old');
      ears.append(li);
      while (ears.children.length > 6) ears.firstElementChild.remove();
    };
    const reset = () => {
      ears.innerHTML = READ_SO_FAR.map((t) => `<li class="old">“${t}”</li>`).join('');
      caption.innerHTML = live
        ? 'The page has a live region: <code>&lt;div aria-live="polite"&gt;</code>. Press Add to cart and listen.'
        : 'No live region. Press Add to cart and watch both columns.';
    };

    stage.querySelector('.add').addEventListener('click', () => {
      count += 1;
      badge.textContent = count;
      badge.classList.remove('bump');
      badge.getBoundingClientRect();
      badge.classList.add('bump');
      const msg = `Linen shirt added to cart. ${count} items.`;
      if (live) {
        line('…', 'silent');
        kit.after(450, () => { line(`“${msg}”`, 'said'); kit.announce(msg); });
        caption.textContent = `The badge says ${count}, and the live region said so out loud at the next pause.`;
      } else {
        line('(silence)', 'silent');
        caption.textContent = `The badge says ${count}. The ear heard nothing, so did it work? Many people press again.`;
      }
    });

    return (s) => { live = s.live; reset(); };
  },
});
