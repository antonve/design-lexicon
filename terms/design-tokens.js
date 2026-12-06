import { term, range, toggle } from '../kit/term.js';

const DEFAULTS = { hue: 150, radius: 10, space: 16 };

export default term({
  hook: 'Decide once, name it, reference it everywhere: change the token, the product follows',
  explain: [
    'A design token is a named design decision: `color.brand`, `radius.md`, `space.md`. Components never say "12px" or "this green"; they say "radius.md" and "color.brand".',
    'Because every button, card and switch points at the same name, changing one value restyles the whole product at once, in code and in the design file alike.',
  ],
  why: 'Without tokens, values get copied and copies drift: a rebrand becomes a hunt for every hex code, and the card someone hard-coded last year stays the old green forever. Tokens also ship light, dark and white-label themes.',
  rules: [
    'Reference tokens in components; never paste raw values.',
    'Name tokens by role (`color.danger`), not by look (`color.red-500`).',
    'Keep scales short: 3–5 radii plus full, 8–10 spacing steps.',
    'One token change should be one commit, with zero find-and-replace.',
  ],
  related: ['semantic-colour-tokens', 'corner-radius-scale', '8pt-spacing-scale', 'component-variants', 'dark-mode-parity'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ping { transform-box: fill-box; transform-origin: center; transition: transform .4s var(--ease-spring); }
      :host(:hover) .ping, :host(:focus-within) .ping { transform: scale(1.25); }
      .wire { stroke-dasharray: 3 3; stroke-width: 1.5; }
    </style>
    <path class="stroke-accent wire" d="M44 50 C70 50 70 20 96 20 M44 50 H96 M44 50 C70 50 70 80 96 80"/>
    <circle class="fill-accent ping" cx="30" cy="50" r="14"/>
    <circle class="fill-surface" cx="30" cy="50" r="5"/>
    <rect class="fill-accent" x="96" y="12" width="46" height="16" rx="8"/>
    <rect class="fill-surface stroke-accent" x="96.75" y="40.75" width="50" height="18.5" rx="4" stroke-width="1.5"/>
    <rect class="fill-accent" x="102" y="47" width="22" height="6" rx="3"/>
    <rect class="fill-accent-soft" x="96" y="72" width="30" height="16" rx="8"/>
    <circle class="fill-accent" cx="134" cy="80" r="6"/>
  </svg>`,
  thumbAlt: 'One coloured dot wired to a pill, a box and a switch, all painted in exactly the same colour',

  controls: {
    hue: range({ label: 'Brand hue', min: 0, max: 355, step: 5, value: DEFAULTS.hue }),
    radius: range({ label: 'Corner radius', min: 0, max: 22, step: 2, value: DEFAULTS.radius, unit: 'px' }),
    space: range({ label: 'Spacing', min: 8, max: 24, step: 4, value: DEFAULTS.space, unit: 'px' }),
    rogue: toggle({ label: 'Hard-code one card', value: false }),
  },

  spot: {
    scene: 'Two cards from the same app, after a rebrand',
    broken: { hue: 25, radius: 2, space: 12, rogue: true },
    fixed: { hue: 25, radius: 2, space: 12, rogue: false },
    answer: 'The settings card pasted the old colour, radius and spacing instead of referencing them, so the rebrand passed it by. Point it at the tokens and one change restyles both cards.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); align-items: start; }
        @container (min-width: 680px) { .wrap { grid-template-columns: minmax(250px, .85fr) 1.15fr; } }

        .sheet { padding: var(--space-4); display: grid; gap: var(--space-2); font-family: var(--font-mono); font-size: var(--step--1); }
        .sheet .label { font-family: var(--font-ui); margin-block-end: var(--space-1); }
        .tok { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: var(--space-3);
               padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); }
        .tok b { font-weight: 600; }
        .tok span { color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .tok.ping { animation: ping .7s var(--ease-out); }
        @keyframes ping { from { box-shadow: inset 0 0 0 2px var(--accent); } to { box-shadow: inset 0 0 0 2px transparent; } }
        .sw { inline-size: 22px; block-size: 22px; border-radius: 6px; background: var(--brand); }
        .rd { inline-size: 22px; block-size: 22px; border: 2px solid var(--ink-muted); border-radius: calc(var(--r) * 1px); border-block-end: 0; border-inline-start: 0; }
        .sp { inline-size: 22px; block-size: 22px; display: grid; place-items: center; }
        .sp i { block-size: 10px; inline-size: min(22px, calc(var(--s) * 1px)); background: var(--ink-muted); border-radius: 2px; opacity: .6; }
        .uses { font-family: var(--font-ui); color: var(--ink-muted); margin-block-start: var(--space-1); }

        .ui { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
        .wrap, .card { --brand: light-dark(oklch(55% .16 var(--bh)), oklch(74% .14 var(--bh)));
                --brand-soft: light-dark(oklch(93% .045 var(--bh)), oklch(32% .07 var(--bh)));
                --on-brand: light-dark(oklch(99% .01 var(--bh)), oklch(18% .03 var(--bh)));
                --rad: calc(var(--r) * 1px); --gap: calc(var(--s) * 1px); }
        .card { position: relative; display: grid; gap: var(--gap); padding: calc(var(--gap) + 4px);
                background: var(--surface-raised); border: 1px solid var(--line); border-radius: calc(var(--rad) + 6px);
                box-shadow: var(--shadow-1); transition: all var(--dur-3) var(--ease-out); }
        .card * { transition: background-color var(--dur-3), border-radius var(--dur-3), gap var(--dur-3), padding var(--dur-3); }
        .card h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .card p { font-size: var(--step--1); color: var(--ink-muted); }
        .pill { justify-self: start; padding: 2px 10px; border-radius: 99px; background: var(--brand-soft); color: var(--ink); font: var(--text-label); }
        .field { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        .field input { min-block-size: 40px; padding-inline: var(--space-3); border: 1.5px solid var(--brand); border-radius: var(--rad);
                       background: var(--surface); color: var(--ink); font: var(--text-body); font-size: var(--step--1); min-inline-size: 0; }
        .acts { display: flex; gap: var(--space-2); flex-wrap: wrap; }
        .b { min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--rad); font-weight: 600; cursor: pointer;
             background: var(--brand); color: var(--on-brand); }
        .b.quiet { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .set { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); font-size: var(--step--1); }
        .sw2 { inline-size: 40px; block-size: 24px; border-radius: 99px; background: var(--block); position: relative; flex: none; }
        .sw2::after { content: ''; position: absolute; inset-block: 3px; inset-inline-start: 3px; inline-size: 18px; border-radius: 99px; background: var(--surface); box-shadow: var(--shadow-1); transition: translate var(--dur-2) var(--ease-out); }
        .sw2.on { background: var(--brand); } .sw2.on::after { translate: 16px 0; }
        .stamp { position: absolute; inset-block-start: -10px; inset-inline-end: 10px; padding: 2px 8px; border-radius: 99px;
                 font: var(--text-label); font-size: var(--step--2); background: var(--danger); color: var(--surface); opacity: 0; transition: opacity var(--dur-2); }
        .card.rogue .stamp { opacity: 1; }
        @container (max-width: 480px) { .c2 .set ~ .set { display: none; } }
        .caption { margin-block-start: var(--space-5); }
      </style>
      <div class="wrap">
        <div class="sheet surface">
          <div class="label">tokens.json</div>
          <div class="tok" data-k="hue"><span class="sw"></span><b>color.brand</b><span class="v"></span></div>
          <div class="tok" data-k="radius"><span class="rd"></span><b>radius.md</b><span class="v"></span></div>
          <div class="tok" data-k="space"><span class="sp"><i></i></span><b>space.md</b><span class="v"></span></div>
        </div>
        <div class="ui">
          <div class="card">
            <span class="pill">Pro plan</span>
            <h3>Upgrade your workspace</h3>
            <p>Unlimited projects, version history and priority support.</p>
            <label class="field">Work email<input value="ana@studio.io" autocomplete="off"></label>
            <div class="acts"><button class="b">Upgrade</button><button class="b quiet">Not now</button></div>
          </div>
          <div class="card c2">
            <span class="stamp">Hard-coded</span>
            <span class="pill">Notifications</span>
            <div class="set"><span>Email alerts</span><span class="sw2 on" aria-hidden="true"></span></div>
            <div class="set"><span>Weekly digest</span><span class="sw2" aria-hidden="true"></span></div>
            <div class="set"><span>Mentions only</span><span class="sw2 on" aria-hidden="true"></span></div>
            <div class="acts"><button class="b">Save</button></div>
          </div>
        </div>
      </div>
      <p class="caption"></p>`;
    const ui = stage.querySelector('.wrap');
    const c2 = stage.querySelector('.c2');
    const caption = stage.querySelector('.caption');
    const vals = { hue: stage.querySelector('[data-k=hue] .v'), radius: stage.querySelector('[data-k=radius] .v'), space: stage.querySelector('[data-k=space] .v') };
    stage.querySelectorAll('.sw2').forEach((s) => s.parentElement.addEventListener('click', () => s.classList.toggle('on')));

    return (s, changed) => {
      ui.style.setProperty('--bh', s.hue);
      ui.style.setProperty('--r', s.radius);
      ui.style.setProperty('--s', s.space);
      vals.hue.textContent = `hue ${s.hue}`;
      vals.radius.textContent = `${s.radius}px`;
      vals.space.textContent = `${s.space}px`;
      if (changed && changed in vals) {
        const row = stage.querySelector(`[data-k=${changed}]`);
        row.classList.remove('ping'); void row.offsetWidth; row.classList.add('ping');
      }
      // Hard-coding copies the values in force at that moment (on first mount: the original defaults) and never updates them.
      if (s.rogue && (changed === 'rogue' || changed === null)) {
        const snap = changed === null || kit.quiz ? DEFAULTS : s; // quiz flips back and forth: always the old launch values
        c2.style.setProperty('--bh', snap.hue);
        c2.style.setProperty('--r', snap.radius);
        c2.style.setProperty('--s', snap.space);
      } else if (!s.rogue) for (const k of ['--bh', '--r', '--s']) c2.style.removeProperty(k);
      c2.classList.toggle('rogue', s.rogue && !kit.quiz);
      const snapped = s.rogue && ['--bh', '--r', '--s'].map((k) => c2.style.getPropertyValue(k)).join() !== [s.hue, s.radius, s.space].join();
      const drift = s.rogue ? snapped : s.hue !== DEFAULTS.hue || s.radius !== DEFAULTS.radius || s.space !== DEFAULTS.space;
      caption.textContent = !s.rogue
        ? (drift ? 'Three values changed in one file. Both cards followed, every border, button and switch at once.'
                 : 'Drag any slider: every element that references the token changes with it.')
        : (drift ? 'The settings card pasted the values instead of referencing them. One change later it is already off-brand.'
                 : 'The settings card now holds a copy of these values instead of a reference. Move a slider and watch it fall behind.');
    };
  },
});
