import { term, choice } from '../kit/term.js';

const CHECKS = [
  ['photo', 'Photos look like photos'],
  ['text', 'Small text stays readable (4.5:1)'],
  ['brand', 'Logo and brand colour survive'],
  ['depth', 'Card edges and depth still read'],
  ['status', 'Status colour keeps its meaning'],
];
const PASS = {
  invert: { photo: false, text: true, brand: false, depth: false, status: false },
  half: { photo: true, text: false, brand: false, depth: false, status: false },
  design: { photo: true, text: true, brand: true, depth: true, status: true },
};
const NOTE = {
  invert: '<strong>Inverted with a filter.</strong> Cheap and instant, and it shows: the photo turns into a negative, the shadow glows like a halo, and the brand green goes muddy.',
  half: '<strong>Background swapped, the rest hard-coded.</strong> The grey meta text sinks to 2:1, the dark logo vanishes, the shadow disappears and the pale status pill glares.',
  design: '<strong>Designed for dark.</strong> Same tokens, dark values: surfaces get lighter as they rise, a hairline replaces the shadow, the photo is dimmed a touch and every colour keeps its job.',
};

const card = `
  <article class="card">
    <div class="photo" data-overflow-ok><svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Harbour at sunset">
      <rect width="300" height="120" fill="oklch(80% 0.09 55)"/>
      <circle cx="210" cy="56" r="18" fill="oklch(93% 0.1 90)"/>
      <path d="M0 74 h40 v-22 h18 v22 h20 v-34 h14 v34 h30 v-16 h22 v16 h156 V120 H0Z" fill="oklch(46% 0.06 30)"/>
      <rect y="86" width="300" height="34" fill="oklch(52% 0.09 235)"/>
      <path d="M150 96 h60 M120 108 h40 M200 106 h50" stroke="oklch(85% 0.08 80)" stroke-width="3" stroke-linecap="round"/>
    </svg></div>
    <div class="body">
      <div class="brand"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 13 C6 5 10 5 18 9 C12 9 9 11 6 16Z"/></svg><span>Tern Air</span></div>
      <h3>Lisbon weekend</h3>
      <p class="meta">12–14 Apr · 2 guests · Seat 14A</p>
      <hr>
      <div class="foot"><span class="pill">● Confirmed</span><span class="cta">View booking</span></div>
    </div>
  </article>`;

export default term({
  hook: 'Dark mode is a second design, not the first one with the lights off',
  explain: [
    'Dark mode parity means the dark theme gets the same care as the light one: every screen, state, chart and illustration checked, with colours chosen for a dark background rather than flipped.',
    'Inverting colours breaks photos and shadows. Swapping only the background leaves hard-coded greys, dark logos and pale badges behind. Parity comes from semantic tokens (`--surface`, `--ink-muted`) that each have a light and a dark value, then looking at every screen in both.',
  ],
  why: 'Many phones switch to dark at night, so for many people the dark theme is the product. One forgotten screen with a white flash, an invisible logo or unreadable grey text tells them dark mode was an afterthought.',
  rules: [
    'Define every colour as a token with a light and a dark value; never hard-code one.',
    'In dark, show elevation with lighter surfaces and hairlines, not shadows.',
    'Lower saturation a little in dark and dim photos slightly so they don\'t glare.',
    'Review every screen and state in both themes before shipping, side by side.',
  ],
  related: ['dark-mode-elevation', 'semantic-colour-tokens', 'design-tokens', 'contrast-ratio-wcag-aa', 'design-qa'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .moon { transition: transform .5s var(--ease-out); transform-origin: 116px 42px; }
      :host(:hover) .moon { transform: rotate(-25deg); }
    </style>
    <rect x="10" y="14" width="68" height="72" rx="8" style="fill: oklch(99% 0.004 275); stroke: oklch(82% 0.01 275)" stroke-width="1.5"/>
    <rect x="82" y="14" width="68" height="72" rx="8" style="fill: oklch(22% 0.015 275); stroke: oklch(36% 0.015 275)" stroke-width="1.5"/>
    <circle cx="44" cy="42" r="12" style="fill: oklch(55% 0.17 120)"/>
    <rect x="22" y="62" width="44" height="5" rx="2" style="fill: oklch(22% 0.02 275)"/><rect x="22" y="72" width="30" height="4" rx="2" style="fill: oklch(80% 0.01 275)"/>
    <g class="moon"><circle cx="116" cy="42" r="12" style="fill: oklch(78% 0.15 120)"/><circle cx="122" cy="37" r="10" style="fill: oklch(22% 0.015 275)"/></g>
    <rect x="94" y="62" width="44" height="5" rx="2" style="fill: oklch(94% 0.008 275)"/><rect x="94" y="72" width="30" height="4" rx="2" style="fill: oklch(48% 0.015 275)"/>
  </svg>`,
  thumbAlt: 'Two matching cards side by side, one pale with a sun, one inky with a moon, both with the same readable layout',

  controls: {
    dark: choice({ label: 'Dark version', options: { invert: 'Inverted', half: 'Half-converted', design: 'Designed' }, value: 'half' }),
  },

  spot: {
    scene: 'A booking card, in the app’s light and dark themes',
    broken: { dark: 'half' },
    fixed: { dark: 'design' },
    answer: 'Only the background went dark: the grey text sinks to 2:1, the logo vanishes, the shadow disappears and the pale pill glares. Giving every colour a designed dark value fixes all of it.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        .pair { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); }
        .screen { margin: 0; display: grid; gap: var(--space-3); align-content: start; padding: var(--space-4); border-radius: var(--radius-4);
                  background: var(--bg); color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); }
        .screen.light { color-scheme: light; }
        .screen.dark { color-scheme: dark; }
        .screen > figcaption { font: var(--text-label); color: var(--ink-muted); }
        .card { background: var(--surface-raised); border-radius: var(--radius-3); box-shadow: var(--shadow-2); overflow: hidden; color: var(--ink); }
        .photo { block-size: 110px; overflow: hidden; } .photo svg { display: block; inline-size: 100%; block-size: 100%; }
        .body { display: grid; gap: var(--space-1); padding: var(--space-3) var(--space-4) var(--space-4); }
        .brand { display: flex; align-items: center; gap: 6px; font: 700 var(--step--1) / 1 var(--font-ui); color: var(--accent-ink); letter-spacing: .02em; }
        .brand svg { inline-size: 16px; block-size: 16px; fill: currentColor; }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .meta { font-size: var(--step--1); color: var(--ink-muted); }
        hr { border: 0; border-block-start: 1px solid var(--line); margin: var(--space-2) 0; inline-size: 100%; }
        .foot { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
        .pill { font: var(--text-label); padding: 4px 10px; border-radius: 99px; color: var(--success);
                background: color-mix(in oklch, var(--success) 14%, transparent); }
        .cta { font: var(--text-label); padding: 8px 12px; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); }

        /* Designed dark: lighter raised surface, hairline instead of shadow, photo dimmed. */
        .dark.design .card { box-shadow: inset 0 0 0 1px var(--line-strong); }
        .dark.design .photo { filter: brightness(.82) saturate(.9); }
        /* Inverted: the light card through a filter. */
        .dark.invert { color-scheme: light; filter: invert(1) hue-rotate(180deg); }
        /* Half-converted: dark backgrounds, but these were hard-coded for light. */
        .dark.half .card { box-shadow: 0 4px 14px oklch(20% 0.02 275 / .12); }
        .dark.half .meta { color: oklch(42% 0.02 275); }
        .dark.half .brand { color: oklch(24% 0.03 275); }
        .dark.half hr { border-color: oklch(91% 0.007 275); }
        .dark.half .pill { background: oklch(93% 0.06 150); color: oklch(70% 0.1 150); }

        .checks { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2) var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
        .checks li { display: flex; gap: var(--space-2); align-items: baseline; font-size: var(--step--1); }
        .checks b { inline-size: 1.2em; flex: none; text-align: center; }
        .checks .y b { color: var(--success); } .checks .n b { color: var(--danger); } .checks .n { color: var(--ink-muted); }
        .cap { max-inline-size: 64ch; color: var(--ink-muted); text-align: start; font-size: var(--step-0); }
        .cap strong { color: var(--ink); }
        .score { font: 650 var(--step-2) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="wrap">
        <div class="pair">
          <figure class="screen light"><figcaption>${kit.quiz ? 'Light' : 'Light · the reference'}</figcaption>${card}</figure>
          <figure class="screen dark"><figcaption>Dark</figcaption>${card}</figure>
        </div>
        <div class="row" style="align-items: baseline"${kit.quiz ? ' hidden' : ''}><span class="score"></span><p class="cap caption" aria-live="polite"></p></div>
        <ul class="checks"${kit.quiz ? ' hidden' : ''}>${CHECKS.map(([k, t]) => `<li data-k="${k}"><b></b>${t}</li>`).join('')}</ul>
      </div>`;
    const dark = stage.querySelector('.screen.dark');
    const darkCap = dark.querySelector('figcaption');
    const cap = stage.querySelector('.cap');
    const score = stage.querySelector('.score');
    const items = [...stage.querySelectorAll('.checks li')];
    const LABEL = { invert: 'Dark · inverted with a filter', half: 'Dark · half-converted', design: 'Dark · designed' };

    return (s) => {
      dark.classList.remove('invert', 'half', 'design');
      dark.classList.add(s.dark);
      darkCap.textContent = kit.quiz ? 'Dark' : LABEL[s.dark];
      let n = 0;
      for (const li of items) {
        const ok = PASS[s.dark][li.dataset.k];
        n += ok;
        li.className = ok ? 'y' : 'n';
        li.querySelector('b').textContent = ok ? '✓' : '✕';
      }
      score.textContent = `${n}/5`;
      score.style.color = n === 5 ? 'var(--success)' : 'var(--danger)';
      cap.innerHTML = NOTE[s.dark];
    };
  },
});
