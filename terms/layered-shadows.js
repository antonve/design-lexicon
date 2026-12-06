import { term, range } from '../kit/term.js';

// [y, blur, alpha] per layer. Each recipe keeps roughly the same total darkness so only the softness changes.
const RECIPES = {
  1: [[12, 24, 0.3]],
  2: [[1, 2, 0.14], [12, 28, 0.2]],
  3: [[1, 2, 0.1], [5, 12, 0.1], [18, 36, 0.14]],
  4: [[1, 1, 0.08], [2, 6, 0.08], [8, 18, 0.09], [24, 48, 0.12]],
  5: [[1, 1, 0.07], [2, 4, 0.07], [6, 12, 0.07], [14, 28, 0.08], [32, 64, 0.1]],
};
const NAMES = {
  1: ['one shadow'],
  2: ['contact', 'ambient'],
  3: ['contact', 'body', 'ambient'],
  4: ['contact', 'edge', 'body', 'ambient'],
  5: ['contact', 'edge', 'body', 'ambient', 'distance'],
};
const colour = (a) => `light-dark(oklch(25% 0.04 var(--hue) / ${a}), oklch(4% 0.01 var(--hue) / ${Math.min(0.9, a * 2.6).toFixed(2)}))`;
const css = (layers) => layers.map(([y, b, a]) => `0 ${y}px ${b}px ${colour(a)}`).join(', ');

export default term({
  hook: 'Real light is never one shadow: stack a sharp one, a soft one and a far one',
  explain: [
    'A layered shadow is several `box-shadow` values on one element, each with a bigger offset, a bigger blur and a lower opacity than the last.',
    'The small, tight layer grounds the object where it touches the surface. The big, faint layers suggest distance and ambient light. Together they fall off gradually, the way shadows do on a real desk.',
  ],
  why: 'A single dark shadow reads as a grey sticker stuck behind the card: hard-edged, muddy and cheap. Layered shadows are why cards in polished apps feel like paper lifted a few millimetres off the page instead of a box with a smudge.',
  rules: [
    'Use 3–5 layers; double the offset and blur at each step.',
    'Keep each layer faint (4–12% opacity) and let them add up.',
    'Tint shadows toward your neutral hue instead of pure black.',
    'Store the stacks as elevation tokens so nobody hand-tunes them twice.',
  ],
  related: ['elevation-scale', 'inset-highlights', 'border-vs-shadow-separation', 'tinted-neutrals'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ly { transition: transform .45s var(--ease-out); }
      :host(:hover) .ly1, :host(:focus-within) .ly1 { transform: translateY(3px); }
      :host(:hover) .ly2, :host(:focus-within) .ly2 { transform: translateY(6px); }
      :host(:hover) .ly3, :host(:focus-within) .ly3 { transform: translateY(10px); }
    </style>
    <g style="fill:oklch(0% 0 0)">
      <rect class="ly ly3" x="34" y="30" width="92" height="58" rx="18" opacity=".08"/>
      <rect class="ly ly2" x="40" y="24" width="80" height="56" rx="13" opacity=".11"/>
      <rect class="ly ly1" x="45" y="21" width="70" height="52" rx="9" opacity=".16"/>
    </g>
    <rect class="fill-surface" x="46" y="16" width="68" height="52" rx="7"/>
    <circle class="fill-accent" cx="60" cy="30" r="6"/>
    <rect class="fill-muted" x="72" y="26" width="32" height="5" rx="2.5"/>
    <rect class="fill-muted" x="56" y="44" width="48" height="5" rx="2.5"/>
    <rect class="fill-muted" x="56" y="54" width="34" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'A white card hovering over three nested dark halos, each one larger and fainter than the one inside it',

  controls: {
    layers: range({ label: 'Layers', min: 1, max: 5, value: 4 }),
  },

  spot: {
    scene: 'A payout confirmation card floating over the page',
    broken: { layers: 1 },
    answer: 'One big shadow gives a muddy, even smudge with nothing where the card meets the page. Stack a tight contact shadow under softer, wider ones so it fades like real light.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .scene { display: grid; place-items: center; padding-block: var(--space-6) var(--space-7); }
        .card { inline-size: min(300px, 100%); padding: var(--space-5); border-radius: var(--radius-4); background: var(--surface-raised);
          display: grid; gap: var(--space-4); transition: box-shadow var(--dur-4) var(--ease-out); }
        .top { display: flex; align-items: center; gap: var(--space-3); }
        .icon { inline-size: 36px; block-size: 36px; border-radius: 99px; display: grid; place-items: center; background: var(--accent); color: var(--on-accent); font-weight: 700; }
        .top b { display: block; font: 600 var(--step-0)/1.2 var(--font-ui); }
        .top small { color: var(--ink-muted); font-size: var(--step--1); }
        .amt { font: 600 var(--step-3)/1 var(--font-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        /* Dark: a lighter plate under the recipe so each layer's shadow is visible on its own. */
        .recipe { display: grid; gap: var(--space-3); grid-template-columns: repeat(var(--n), minmax(0, 1fr)); max-inline-size: 560px; margin-inline: auto;
          padding: var(--space-2); border-radius: var(--radius-3); background: light-dark(transparent, oklch(40% 0.014 var(--hue))); }
        .layer { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-2) var(--space-2);
          animation: in var(--dur-3) var(--ease-out) both; }
        .chipcard { inline-size: min(64px, 100%); block-size: 44px; margin-block-end: var(--space-2); border-radius: var(--radius-2); background: light-dark(var(--surface-raised), oklch(56% 0.014 var(--hue))); }
        .layer span { font: var(--text-label); font-size: var(--step--2); color: light-dark(var(--ink-muted), oklch(90% 0.01 var(--hue))); text-align: center; }
        .layer code { font: 500 var(--step--2)/1.3 var(--font-mono); color: light-dark(var(--accent-ink), oklch(96% 0.01 var(--hue))); white-space: nowrap; margin-block-start: -6px; }
        .layer code + code { color: light-dark(var(--ink-muted), oklch(86% 0.01 var(--hue))); }
        @keyframes in { from { opacity: 0; translate: 0 6px; } }
        .plus { display: flex; align-items: center; gap: var(--space-2); justify-content: center; margin-block-end: var(--space-3); }
        .code { margin-block-start: var(--space-4); font: 500 var(--step--2)/1.6 var(--font-mono); color: var(--ink-muted);
          background: var(--surface-2); border-radius: var(--radius-2); padding: var(--space-2) var(--space-3); overflow-wrap: anywhere; }
      </style>
      <div class="scene"><article class="card">
        <div class="top"><div class="icon" aria-hidden="true">✓</div><div><b>Payout sent</b><small>To account ending 4402</small></div></div>
        <div class="amt">€1,240.00</div>
        <div class="lines"><i></i><i style="--w:64%"></i></div>
      </article></div>
      <p class="label plus">The recipe: y offset / blur, opacity</p>
      <div class="recipe"></div>
      <p class="code"></p>
      <p class="caption note" style="margin-block-start: var(--space-3)"></p>`;
    const card = stage.querySelector('.card');
    const recipe = stage.querySelector('.recipe');
    const code = stage.querySelector('.code');
    const note = stage.querySelector('.note');

    return (s) => {
      const layers = RECIPES[s.layers];
      card.style.boxShadow = css(layers);
      const names = NAMES[s.layers];
      recipe.style.setProperty('--n', s.layers);
      recipe.innerHTML = layers.map(([y, b, a], i) => `<div class="layer">
          <div class="chipcard" style="box-shadow: ${css([[y, b, Math.min(0.55, a * 3.5)]])}"></div>
          <span>${names[i]}</span><code>${y}/${b}</code><code>${Math.round(a * 100)}%</code></div>`).join('');
      code.textContent = `box-shadow: ${layers.map(([y, b, a]) => `0 ${y}px ${b}px oklch(0% 0 0 / ${Math.round(a * 100)}%)`).join(', ')};`;
      note.textContent = s.layers === 1
        ? '1 layer: a blurry grey smudge with no contact line. The card looks pasted on, not lifted.'
        : s.layers === 2
          ? '2 layers: a crisp contact line plus a soft pool. Already better; the falloff still steps.'
          : `${s.layers} layers: dark where it touches, fading smoothly into the page. Same total darkness as one shadow.`;
    };
  },
});
