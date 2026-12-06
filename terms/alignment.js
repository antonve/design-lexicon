import { term, choice, toggle } from '../kit/term.js';

export default term({
  hook: 'Every edge you add is another line for the eye to follow. Share them',
  explain: [
    'Alignment means placing elements so their edges or centres line up along the same invisible lines. In most interfaces that means one strong left edge that text, images and buttons all start from.',
    'Each distinct starting position creates a new edge the eye has to trace. Five edges in one card read as clutter even when the spacing is perfect; one edge reads as order.',
  ],
  why: 'Misaligned layouts look careless and scan slower, because the eye re-finds the start of every line. Mail clients and settings screens hang everything off one left edge for exactly this reason.',
  rules: [
    'Pick one left edge per container and start everything from it.',
    'Left-align text that runs longer than two lines; centre only short, standalone moments.',
    'Avoid mixing centred and left-aligned blocks in the same group.',
    'Turn on your design tool\'s guides and count the edges: fewer is calmer.',
  ],
  related: ['grid-systems', 'optical-alignment', 'gestalt-principles', 'visual-hierarchy'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { transition: opacity .3s; opacity: .55; } :host(:hover) .g, :host(:focus-within) .g { opacity: 1; }
    </style>
    <path class="g stroke-accent" stroke-width="2" stroke-dasharray="4 3" d="M36 6V94"/>
    <rect class="fill-accent" x="36" y="16" width="88" height="22" rx="3"/>
    <rect class="fill-ink" x="36" y="46" width="70" height="8" rx="2"/>
    <rect class="fill-muted" x="36" y="60" width="96" height="5" rx="2.5"/>
    <rect class="fill-muted" x="36" y="70" width="80" height="5" rx="2.5"/>
    <rect class="fill-ink" x="36" y="80" width="34" height="10" rx="3"/>
  </svg>`,
  thumbAlt: 'An image, title, text lines and a button all starting from one dashed vertical line',

  controls: {
    layout: choice({ label: 'Layout', options: { ragged: 'Placed by eye', aligned: 'One edge' }, value: 'ragged' }),
    edges: toggle({ label: 'Show edges', value: true }),
  },

  spot: {
    scene: 'An event card in a workshop listing',
    broken: { layout: 'ragged', edges: false },
    fixed: { layout: 'aligned', edges: true },
    answer: 'Image, text and button each start from a different edge, and the title and button are centred, so the eye has nothing to follow. Starting everything from one left edge makes the card read in one line.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .wrap { display: grid; place-items: center; }
        .card { position: relative; inline-size: min(100%, 380px); padding: var(--space-5); display: grid; gap: var(--space-3); }
        .card > * { margin: 0; transition: margin var(--dur-3) var(--ease-out); }
        .media { block-size: 112px; border-radius: var(--radius-2); background: var(--accent-soft); display: grid; place-items: center; inline-size: 100%; }
        .media svg { inline-size: 56px; }
        .meta, h3, .host, .fake { inline-size: fit-content; }
        h3 { font: 640 var(--step-2) / 1.1 var(--font-display); letter-spacing: -0.02em; }
        .meta { font: var(--text-label); color: var(--accent-ink); }
        .lines { inline-size: 100%; }
        .host { display: flex; align-items: center; gap: var(--space-2); font-size: var(--step--1); color: var(--ink-muted); }
        .host .avatar { inline-size: 28px; block-size: 28px; }
        .fake { display: inline-flex; align-items: center; min-block-size: 40px; font-size: var(--step--1); }

        .ragged .media { inline-size: 92%; margin-inline-start: 5%; }
        .ragged .meta  { margin-inline-start: 9px; }
        .ragged h3     { justify-self: center; text-align: center; }
        .ragged .lines { inline-size: 84%; margin-inline-start: 18px; }
        .ragged .host  { margin-inline-start: 4px; }
        .ragged .fake  { justify-self: center; }

        .edge { position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 0; border-inline-start: 1.5px dashed var(--accent); pointer-events: none;
                opacity: 0; transition: opacity var(--dur-2), translate var(--dur-3) var(--ease-out); }
        .show .edge { opacity: .9; }
        .ragged .edge { border-color: var(--danger); }
        .count { position: absolute; inset-block-start: calc(-1 * var(--space-3)); inset-inline-end: var(--space-3); font: 600 var(--step--2)/1 var(--font-mono);
                 padding: 5px 9px; border-radius: 99px; background: var(--accent); color: var(--on-accent); opacity: 0; transition: opacity var(--dur-2); }
        .ragged .count { background: var(--danger); }
        .show .count { opacity: 1; }
        .caption { margin-block-start: var(--space-5); }
      </style>
      <div class="wrap">
        <article class="card raised">
          <div class="media"><svg viewBox="0 0 56 40" aria-hidden="true"><path class="stroke-accent" stroke-width="3" fill="none" stroke-linejoin="round" d="M4 34 18 18l10 10 8-8 16 14"/><circle class="fill-accent" cx="40" cy="10" r="5"/></svg></div>
          <span class="meta">Workshop · Thu 14 Nov</span>
          <h3>Designing with grids</h3>
          <div class="lines"><i></i><i></i><i style="--w:70%"></i></div>
          <div class="host"><span class="avatar"></span>Hosted by Mara Ito</div>
          <span class="btn fake">Reserve a seat</span>
          <span class="count" aria-hidden="true"></span>
        </article>
      </div>
      <p class="caption"></p>`;

    const wrap = stage.querySelector('.wrap');
    const card = stage.querySelector('.card');
    const count = stage.querySelector('.count');
    const caption = stage.querySelector('.caption');
    const items = [...card.children].filter((c) => c !== count);
    let pool = [];

    // Measure where each element actually starts, merge near-identical edges, draw one guide per distinct edge.
    const draw = () => {
      const base = card.getBoundingClientRect();
      if (!base.width) return;
      const xs = [];
      for (const el of items) {
        const x = el.getBoundingClientRect().left - base.left;
        if (!xs.some((v) => Math.abs(v - x) < 1.5)) xs.push(x);
      }
      while (pool.length < xs.length) { card.insertAdjacentHTML('beforeend', '<i class="edge" aria-hidden="true"></i>'); pool = [...card.querySelectorAll('.edge')]; }
      pool.forEach((e, i) => { e.hidden = i >= xs.length; if (i < xs.length) e.style.translate = `${xs[i]}px 0`; });
      count.textContent = `${xs.length} left ${xs.length === 1 ? 'edge' : 'edges'}`;
      caption.textContent = xs.length === 1
        ? 'One shared left edge. The card reads top to bottom in a single, calm line.'
        : `${xs.length} different left edges, plus a centred title and button on an axis of their own. The card looks careless.`;
    };
    const ro = new ResizeObserver(draw);
    ro.observe(card);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      wrap.classList.toggle('ragged', s.layout === 'ragged');
      wrap.classList.toggle('show', s.edges);
      draw();
      kit.after(340, draw);
    };
  },
});
