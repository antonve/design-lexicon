import { term, choice } from '../kit/term.js';

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger'];
const SIZES = ['sm', 'md', 'lg'];
const LABEL = { primary: 'Save', secondary: 'Edit', ghost: 'Skip', danger: 'Delete' };

// What a codebase without variants looks like: twelve buttons, each styled by hand on a different day.
const MIX = (pct, other) => `color-mix(in oklab, var(--accent) ${pct}%, ${other})`;
const ONE_OFFS = [
  { label: 'Save', bg: 'var(--accent)', fg: 'var(--on-accent)', h: 32, px: 12, r: 4, fs: 13, fw: 600 },
  { label: 'EDIT', bg: 'transparent', fg: 'var(--ink)', bd: '2px', h: 30, px: 10, r: 0, fs: 11, fw: 700 },
  { label: 'skip', bg: 'var(--block)', fg: 'var(--ink-muted)', h: 26, px: 8, r: 99, fs: 12, fw: 400 },
  { label: 'Delete', bg: MIX(30, 'var(--danger)'), fg: 'var(--on-accent)', h: 34, px: 14, r: 6, fs: 13, fw: 600 },
  { label: 'Save →', bg: MIX(80, 'var(--ink)'), fg: 'var(--on-accent)', h: 40, px: 16, r: 8, fs: 14, fw: 500 },
  { label: 'Edit', bg: 'var(--surface)', fg: MIX(60, 'var(--focus)'), bd: '1px', h: 38, px: 18, r: 12, fs: 15, fw: 500 },
  { label: 'Skip', bg: 'transparent', fg: 'var(--focus)', h: 36, px: 4, r: 2, fs: 14, fw: 400, ul: true },
  { label: 'Trash', bg: 'transparent', fg: 'var(--danger)', bd: '1px', h: 36, px: 12, r: 99, fs: 13, fw: 600 },
  { label: 'SAVE', bg: MIX(75, 'var(--focus)'), fg: 'var(--on-accent)', h: 48, px: 14, r: 3, fs: 13, fw: 800 },
  { label: 'Edit…', bg: 'var(--surface-2)', fg: 'var(--ink)', bd: '1px', h: 42, px: 16, r: 10, fs: 16, fw: 600 },
  { label: 'Skip', bg: 'var(--accent-soft)', fg: 'var(--accent-ink)', h: 46, px: 12, r: 16, fs: 15, fw: 500 },
  { label: 'Delete', bg: 'var(--danger)', fg: 'var(--surface)', h: 44, px: 13, r: 99, fs: 16, fw: 700 },
];
const distinct = (k) => new Set(ONE_OFFS.map((b) => b[k])).size;

export default term({
  hook: 'One component with a few named options beats twelve almost-identical buttons',
  explain: [
    'A variant is a named option on a component, like `variant="secondary"` or `size="lg"`. Instead of styling each new button by hand, you pick from a short, designed menu.',
    'Variants combine along axes: 4 variants × 3 sizes gives 12 buttons from one component, and each one is guaranteed to match its siblings.',
  ],
  why: 'Audit any older codebase and you will find a dozen greens and five corner radii on things that are all just "a button". Each one-off is an inconsistency users feel and a style the team maintains. Variants make it a vocabulary.',
  rules: [
    'Name variants by intent (`primary`, `danger`), never by colour.',
    'Keep each axis to 2–5 options; more is a sign of a second component.',
    'Add a variant only after the same one-off appears 3 times.',
    'Document the full matrix so people choose instead of invent.',
  ],
  related: ['design-tokens', 'button-hierarchy', 'interaction-states-hover-focus-active-disabled', 'chips-badges-tags'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g > * { transition: transform .3s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .g > *:nth-child(5), :host(:focus-within) .g > *:nth-child(5) { transform: scale(1.12); }
    </style>
    <g class="g">
      <rect class="fill-accent" x="14" y="16" width="34" height="12" rx="6"/>
      <rect class="stroke-accent" x="64" y="16.75" width="32" height="10.5" rx="5.25" stroke-width="1.5"/>
      <rect class="fill-muted" x="112" y="16" width="34" height="12" rx="6"/>
      <rect class="fill-accent" x="10" y="40" width="42" height="16" rx="8"/>
      <rect class="stroke-accent" x="59.75" y="40.75" width="40.5" height="14.5" rx="7.25" stroke-width="1.5"/>
      <rect class="fill-muted" x="108" y="40" width="42" height="16" rx="8"/>
      <rect class="fill-accent" x="9" y="68" width="44" height="20" rx="10"/>
      <rect class="stroke-accent" x="58.75" y="68.75" width="42.5" height="18.5" rx="9.25" stroke-width="1.5"/>
      <rect class="fill-muted" x="107" y="68" width="44" height="20" rx="10"/>
    </g>
  </svg>`,
  thumbAlt: 'A tidy three-by-three grid of pills: solid, outlined and soft across, small to large down',

  controls: {
    mode: choice({ label: 'Codebase', options: { loose: 'One-offs', system: 'Variants' }, value: 'loose' }),
  },

  spot: {
    scene: 'Every button in a five-year-old web app, side by side',
    broken: { mode: 'loose' },
    fixed: { mode: 'system' },
    answer: 'Twelve buttons were styled by hand, so heights, radii and fills all drift. One Button component with a few named variants and sizes makes every button match its siblings.',
  },

  demo(stage) {
    const cells = SIZES.flatMap((sz) => VARIANTS.map((v) => ({ v, sz })));
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .board { --off: 2; display: grid; grid-template-columns: 28px repeat(4, minmax(0, 1fr)); gap: var(--space-4) var(--space-2);
                 align-items: center; justify-items: center; padding: var(--space-5) var(--space-3); }
        .hd.v { grid-row: 1; grid-column: calc(var(--vi) + var(--off)); }
        .hd.s { grid-column: 1; grid-row: calc(var(--si) + 2); }
        .b { grid-column: calc(var(--vi) + var(--off)); grid-row: calc(var(--si) + 2); }
        @container (max-width: 520px) {
          .board { --off: 1; grid-template-columns: repeat(4, minmax(0, 1fr)); padding-inline: var(--space-1); }
          .hd.s { display: none; }
          .b { --k: .85; }
        }
        .hd { font: 500 var(--step--2) / 1 var(--font-mono); color: var(--ink-muted); transition: opacity var(--dur-3); }
        /* One-offs: no header row, so the buttons start at the top instead of under an empty row. */
        .board:not(.system) .hd { display: none; }
        .board:not(.system) .b { grid-row: calc(var(--si) + 1); }
        .b { --bd: 0px; display: inline-grid; place-items: center; max-inline-size: 100%; white-space: nowrap; cursor: pointer;
             block-size: var(--h); padding-inline: calc(var(--px) * var(--k, 1)); border-radius: var(--r); font-size: calc(var(--fs) * var(--k, 1)); font-weight: var(--fw);
             background: var(--bg); color: var(--fg); border: 0; box-shadow: inset 0 0 0 var(--bd) currentColor; text-decoration: none;
             transition: all var(--dur-4) var(--ease-out); }
        .b.ul { text-decoration: underline; text-underline-offset: 3px; }
        .system .b { --fw: 600; --r: var(--radius-2); }
        .system .b[data-sz=sm] { --h: 28px; --px: 10px; --fs: 12px; }
        .system .b[data-sz=md] { --h: 36px; --px: 14px; --fs: 13px; }
        .system .b[data-sz=lg] { --h: 44px; --px: 18px; --fs: 15px; }
        @container (max-width: 520px) { .system .b[data-sz=lg] { --px: 10px; --fs: 14px; } }
        .system .b[data-v=primary] { --bg: var(--accent); --fg: var(--on-accent); }
        .system .b[data-v=secondary] { --bg: transparent; --fg: var(--ink); --bd: 1.5px; }
        .system .b[data-v=ghost] { --bg: transparent; --fg: var(--accent-ink); }
        .system .b[data-v=danger] { --bg: var(--danger); --fg: var(--surface); }
        .b.picked { translate: 0 -2px; filter: drop-shadow(0 4px 6px color-mix(in oklab, var(--ink) 25%, transparent)); }
        .caption { margin-block-start: var(--space-3); }
        .code { margin-block-start: var(--space-4); padding: var(--space-3) var(--space-4); border-radius: var(--radius-2);
                background: var(--surface-2); font: 500 var(--step--1) / 1.5 var(--font-mono); overflow-wrap: anywhere; min-block-size: 3.4em; }
        .code .k { color: var(--accent-ink); }
        .stats { display: flex; flex-wrap: wrap; gap: var(--space-2); justify-content: center; margin-block-start: var(--space-4); }
        .stats span { padding: 4px 10px; border-radius: 99px; background: var(--surface-2); font: var(--text-label); font-variant-numeric: tabular-nums; }
        .stats b { color: var(--accent-ink); }
      </style>
      <div class="board surface">
        ${VARIANTS.map((v, c) => `<span class="hd v" style="--vi:${c}">${v}</span>`).join('')}
        ${SIZES.map((sz, r) => `<span class="hd s" style="--si:${r}">${sz}</span>${VARIANTS.map((v, c) => `<button class="b" style="--vi:${c};--si:${r}" data-v="${v}" data-sz="${sz}"></button>`).join('')}`).join('')}
      </div>
      <div class="stats"></div>
      <div class="code" aria-live="polite"></div>
      <p class="caption"></p>`;
    const board = stage.querySelector('.board');
    const btns = [...stage.querySelectorAll('.b')];
    const code = stage.querySelector('.code');
    const stats = stage.querySelector('.stats');
    const caption = stage.querySelector('.caption');
    let mode = 'loose';
    let picked = 5;

    const describe = () => {
      btns.forEach((b, i) => b.classList.toggle('picked', i === picked));
      const { v, sz } = cells[picked];
      const o = ONE_OFFS[picked];
      code.innerHTML = mode === 'system'
        ? `&lt;Button <span class="k">variant</span>="${v}" <span class="k">size</span>="${sz}"&gt;${LABEL[v]}&lt;/Button&gt;`
        : `.btn-${o.label.toLowerCase().replace(/[^a-z]/g, '')}-${picked + 1} { height: ${o.h}px; padding: 0 ${o.px}px; border-radius: ${o.r}px; font: ${o.fw} ${o.fs}px; … }`;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { picked = i; describe(); }));

    return (s) => {
      mode = s.mode;
      board.classList.toggle('system', mode === 'system');
      btns.forEach((b, i) => {
        const o = ONE_OFFS[i];
        const { v } = cells[i];
        b.textContent = mode === 'system' ? LABEL[v] : o.label;
        b.classList.toggle('ul', mode !== 'system' && !!o.ul);
        const props = { '--bg': o.bg, '--fg': o.fg, '--bd': o.bd ?? '0px', '--h': `${o.h}px`, '--px': `${o.px}px`, '--r': `${o.r}px`, '--fs': `${o.fs}px`, '--fw': o.fw };
        for (const [k, val] of Object.entries(props)) {
          if (mode === 'system') b.style.removeProperty(k); else b.style.setProperty(k, val);
        }
      });
      stats.innerHTML = mode === 'system'
        ? '<span><b>1</b> component</span><span><b>4</b> variants</span><span><b>3</b> sizes</span><span><b>2</b> props to learn</span>'
        : `<span><b>12</b> hand-made styles</span><span><b>${distinct('h')}</b> heights</span><span><b>${distinct('r')}</b> radii</span><span><b>${distinct('bg')}</b> fills</span>`;
      caption.textContent = mode === 'system'
        ? 'The same twelve buttons, now one component. Click any to read its props.'
        : 'Twelve buttons, each styled by hand on a different day. Click any to read its CSS.';
      describe();
    };
  },
});
