import { term, choice } from '../kit/term.js';

// Primitives: named by what they look like. Concrete colours are the subject here, so they are explicit.
const P = {
  'white': 'oklch(100% 0 0)', 'gray-100': 'oklch(95.5% 0.006 355)', 'gray-300': 'oklch(86% 0.008 355)',
  'gray-400': 'oklch(72% 0.012 355)', 'gray-500': 'oklch(54% 0.012 355)', 'gray-700': 'oklch(34% 0.014 355)',
  'gray-900': 'oklch(22% 0.014 355)', 'gray-950': 'oklch(15.5% 0.012 355)',
  'pink-400': 'oklch(74% 0.15 355)', 'pink-600': 'oklch(55% 0.2 355)',
  'red-400': 'oklch(73% 0.16 25)', 'red-600': 'oklch(54% 0.2 25)',
  'green-400': 'oklch(80% 0.15 152)', 'green-600': 'oklch(50% 0.13 152)',
};
// [selector, property, role token, light primitive, dark primitive]
const ROWS = [
  ['.card', 'background', 'surface', 'white', 'gray-900'],
  ['.title', 'color', 'text', 'gray-900', 'gray-100'],
  ['.meta', 'color', 'text-muted', 'gray-500', 'gray-400'],
  ['.save', 'background', 'action', 'pink-600', 'pink-400'],
  ['.cancel', 'color', 'danger', 'red-600', 'red-400'],
  ['.paid', 'color', 'success', 'green-600', 'green-400'],
];
// Supporting roles the card also uses (not listed in the code panel).
const EXTRA = [['line', 'gray-300', 'gray-700'], ['on-action', 'white', 'gray-950']];

export default term({
  hook: 'Name colours by their job, not their looks: --danger, never --red-600',
  explain: [
    'A primitive token says what a colour is: `--pink-600`. A semantic token says what it is for: `--action`, `--surface`, `--danger`. Components only ever use the semantic names.',
    'Each semantic token points at a primitive, and that pointer is the only thing that changes between light mode, dark mode or a rebrand. Components never notice.',
  ],
  why: 'Without roles, every theme change is a find-and-replace across hundreds of files, and something always gets missed: the one white card glowing in an otherwise dark app. With roles, dark mode is a second column of mappings, not a rewrite.',
  rules: [
    'Components reference semantic tokens only; primitives live in one mapping file.',
    'Name by role and state: surface, text-muted, action, action-hover, danger.',
    'Every semantic token needs a value in every theme before it ships.',
    'Keep the set small: about 20–40 roles cover most products.',
  ],
  related: ['design-tokens', 'dark-mode-parity', 'neutral-ramp', 'contrast-ratio-wcag-aa'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .wire { stroke-width: 2; stroke-dasharray: 3 3; }
      .dot { transition: transform .4s var(--ease-spring); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .dot, :host(:focus-within) .dot { transform: scale(1.25); }
    </style>
    <circle class="dot fill-accent" cx="20" cy="26" r="9"/>
    <circle class="dot fill-ink" cx="20" cy="50" r="9"/>
    <circle class="dot fill-muted" cx="20" cy="74" r="9"/>
    <path class="wire stroke-muted" d="M31 26 C 60 26, 70 72, 96 72"/>
    <path class="wire stroke-muted" d="M31 50 C 58 50, 66 38, 96 38"/>
    <path class="wire stroke-muted" d="M31 74 C 52 74, 56 22, 78 18"/>
    <rect class="fill-surface stroke-muted" x="78" y="12" width="70" height="76" rx="8" stroke-width="1.5"/>
    <rect class="fill-ink" x="88" y="32" width="44" height="7" rx="3.5"/>
    <rect class="fill-muted" x="88" y="45" width="50" height="5" rx="2.5"/>
    <rect class="fill-accent" x="88" y="64" width="40" height="16" rx="5"/>
  </svg>`,
  thumbAlt: 'Three dots wired by dashed lines to the background, heading and button of a small card',

  controls: {
    theme: choice({ label: 'App theme', options: { light: 'Light', dark: 'Dark' }, value: 'dark' }),
    naming: choice({ label: 'Colours named', options: { value: 'By value', role: 'By role' }, value: 'value' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); align-items: center; }
        @container (min-width: 700px) { .wrap { grid-template-columns: 1fr 1.15fr; } }
        .app { --t: background-color var(--dur-4) var(--ease-out), color var(--dur-4) var(--ease-out), border-color var(--dur-4) var(--ease-out);
               padding: var(--space-6) var(--space-5); border-radius: var(--radius-4); background: var(--canvas); transition: var(--t);
               box-shadow: inset 0 0 0 1px oklch(50% 0.01 355 / .18); }
        .card { background: var(--c-card); color: var(--c-title); border: 1px solid var(--c-line); border-radius: var(--radius-3);
                padding: var(--space-5); display: grid; gap: var(--space-4); transition: var(--t); max-inline-size: 360px; margin-inline: auto; }
        .card * { transition: var(--t); }
        .head { display: flex; justify-content: space-between; align-items: start; gap: var(--space-3); }
        .title { font: 650 var(--step-1) / 1.2 var(--font-display); color: var(--c-title); }
        .meta { color: var(--c-meta); font-size: var(--step--1); margin-block-start: 2px; }
        .paid { color: var(--c-paid); font: var(--text-label); display: inline-flex; gap: 6px; align-items: center; padding: 4px 10px;
                border-radius: 99px; box-shadow: inset 0 0 0 1px currentColor; white-space: nowrap; }
        .paid::before { content: ''; inline-size: 6px; block-size: 6px; border-radius: 99px; background: currentColor; }
        .price { font: 650 var(--step-3) / 1 var(--font-display); color: var(--c-title); font-variant-numeric: tabular-nums; }
        .price small { font: 400 var(--step--1) var(--font-ui); color: var(--c-meta); }
        .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; padding-block-start: var(--space-4); border-block-start: 1px solid var(--c-line); }
        .save { background: var(--c-save); color: var(--c-on-action); font-weight: 650; font-size: var(--step--1); padding: 10px 16px; border-radius: var(--radius-2); }
        .cancel { color: var(--c-cancel); font-weight: 600; font-size: var(--step--1); padding: 10px 4px; }
        .code { font: 500 var(--step--1) / 1.5 var(--font-mono); background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-3);
                padding: var(--space-4); display: grid; gap: 2px; min-inline-size: 0; }
        .code .file { color: var(--ink-faint); font-size: var(--step--2); margin-block-end: var(--space-2); }
        .ln { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: .6ch; padding: 3px 6px; border-radius: var(--radius-1);
              transition: background-color var(--dur-4) var(--ease-out); }
        .ln.flash { background: color-mix(in oklch, var(--success) 18%, transparent); }
        .ln.stuck { background: color-mix(in oklch, var(--danger) 14%, transparent); }
        .sel { color: var(--accent-ink); min-inline-size: 7ch; }
        .val { color: var(--ink); }
        .res { color: var(--ink-muted); display: inline-flex; gap: 6px; align-items: baseline; margin-inline-start: auto; }
        .res i { inline-size: 10px; block-size: 10px; border-radius: 3px; display: inline-block; box-shadow: inset 0 0 0 1px oklch(50% 0 0 / .3); transform: translateY(1px); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="wrap">
        <div class="app">
          <div class="card">
            <div class="head">
              <div><div class="title">Pro plan</div><div class="meta">Renews 12 January</div></div>
              <span class="paid">Paid</span>
            </div>
            <div class="price">$24<small> / month</small></div>
            <div class="actions"><span class="save">Save changes</span><span class="cancel">Cancel plan</span></div>
          </div>
        </div>
        <div class="code" role="group" aria-label="Component styles"><div class="file">billing-card.css</div></div>
      </div>
      <p class="caption"></p>`;
    const app = stage.querySelector('.app');
    const code = stage.querySelector('.code');
    const caption = stage.querySelector('.caption');
    const lines = ROWS.map(() => code.appendChild(Object.assign(stage.ownerDocument.createElement('div'), { className: 'ln' })));
    let prev = null;

    return (s) => {
      const dark = s.theme === 'dark';
      const byRole = s.naming === 'role';
      const pick = (light, darkP) => (byRole && dark ? darkP : light);
      app.style.setProperty('--canvas', P[dark ? 'gray-950' : 'gray-100']);
      for (const [name, l, d] of EXTRA) app.style.setProperty(`--c-${name}`, P[pick(l, d)]);
      let stuck = 0;
      ROWS.forEach(([sel, prop, role, l, d], i) => {
        const prim = pick(l, d);
        app.style.setProperty(`--c-${sel.slice(1)}`, P[prim]);
        if (dark && !byRole) stuck++;
        const value = byRole ? `var(--${role})` : prim;
        const res = byRole ? `<span class="res"><i style="background:${P[prim]}"></i>${prim}</span>` : '';
        lines[i].innerHTML = `<span class="sel">${sel}</span><span class="val">${prop}: ${value};</span>${res}`;
        lines[i].classList.toggle('stuck', dark && !byRole);
        const changed = prev && byRole && prev.byRole && prev.dark !== dark;
        lines[i].classList.toggle('flash', !!changed);
      });
      if (prev && byRole) for (const ln of lines) if (ln.classList.contains('flash')) ln.addEventListener('transitionend', () => ln.classList.remove('flash'), { once: true });
      prev = { dark, byRole };
      caption.textContent = byRole
        ? (dark ? 'Same CSS, new mapping: --surface now points at gray-900, so the card follows the theme for free.'
                : 'Each role points at a primitive. Flip the theme and watch only the right-hand column change.')
        : (dark ? `The app went dark; this card didn’t. All ${stuck} colours were written as values, so nothing knew to change.`
                : 'Looks fine in light mode. Now switch the app to dark.');
    };
  },
});
