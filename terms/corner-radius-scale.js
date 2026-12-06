import { term, choice, range } from '../kit/term.js';

const STEPS = [['xs', 4, 'Checkbox'], ['s', 8, 'Button'], ['m', 12, 'Card'], ['l', 24, 'Sheet']];

export default term({
  hook: 'Small things get small corners, big things get big ones; pick from four sizes',
  explain: [
    'A corner radius scale is a short list of radii, for example 4, 8, 12 and 24px plus "full" for pills, and every component picks one by its size. A checkbox gets 4, a button 8, a card 12, a sheet 24.',
    'The radius has to grow with the element, because the same 12px looks almost square on a 400px sheet and turns an 18px checkbox into a circle. Scaling the whole list up or down then sets the product\'s personality: sharp and serious or soft and friendly.',
  ],
  why: 'Without a scale, every component ships whatever radius its author liked that day, and the UI looks assembled from three kits. With one, a single multiplier makes the whole product friendlier or more businesslike.',
  rules: [
    'Define 3–5 radius tokens plus a "full" pill value; nothing else is allowed.',
    'Choose by size: the bigger the element, the bigger the step.',
    'Never round a checkbox so much it reads as a radio button.',
    'Change personality by scaling the whole scale, never one component.',
  ],
  related: ['concentric-radii', 'corner-smoothing-squircles', 'design-tokens', 'component-variants', '8pt-spacing-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .grow { transition: transform .45s var(--ease-out); transform-origin: 50% 100%; transform-box: fill-box; }
      :host(:hover) .grow, :host(:focus-within) .grow { transform: scale(1.05); }
    </style>
    <rect class="fill-muted" x="8" y="72" width="12" height="12" rx="2"/>
    <rect class="fill-muted" x="29" y="62" width="22" height="22" rx="4.5"/>
    <rect class="fill-accent-soft" x="60" y="50" width="34" height="34" rx="8"/>
    <rect class="fill-accent grow" x="103" y="34" width="50" height="50" rx="14"/>
    <path class="stroke-muted" d="M6 88 H155" stroke-width="1.5"/>
  </svg>`,
  thumbAlt: 'Four squares lined up from tiny to large; the larger each square, the rounder its corners',

  controls: {
    mode: choice({ label: 'Corners', options: { scale: 'By size', same: '12px everywhere' }, value: 'scale' }),
    k: range({ label: 'Personality', min: 0, max: 1.5, step: 0.25, value: 1, unit: '×' }),
  },

  spot: {
    scene: 'An invite dialog with a checkbox, role chips and a plan card',
    broken: { mode: 'same' },
    answer: 'Every corner is 12px, so the tiny checkbox turns into a circle that reads as a radio button and the big sheet looks boxy. Pick radii by size: 4 for the checkbox, 24 for the sheet.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: 1fr; align-items: start; }
        @container (min-width: 680px) { .wrap { grid-template-columns: 1.3fr 1fr; } }
        * { transition: border-radius var(--dur-4) var(--ease-out); }
        .sheet { border-radius: var(--r-l); background: var(--surface-raised); box-shadow: var(--shadow-3); padding: var(--space-5); display: grid; gap: var(--space-4);
          max-inline-size: 420px; inline-size: 100%; justify-self: center; }
        .sheet h3 { font: 600 var(--step-1)/1.2 var(--font-display); }
        .field { display: grid; gap: 6px; font: var(--text-label); }
        .input { block-size: 40px; border-radius: var(--r-s); box-shadow: inset 0 0 0 1px var(--line-strong); display: flex; align-items: center;
          padding-inline: var(--space-3); font: 400 var(--step--1)/1 var(--font-ui); color: var(--ink-muted); background: var(--surface); }
        .chips { display: flex; gap: var(--space-2); flex-wrap: wrap; }
        .chips .chip { border-radius: var(--r-full); }
        .plan { border-radius: var(--r-m); background: var(--accent-tint); box-shadow: inset 0 0 0 1px var(--accent-soft); padding: var(--space-3) var(--space-4);
          display: flex; align-items: center; gap: var(--space-3); }
        .plan b { font: 600 var(--step--1)/1.2 var(--font-ui); display: block; } .plan small { color: var(--ink-muted); font-size: var(--step--2); }
        .plan .icon { inline-size: 32px; block-size: 32px; border-radius: var(--r-s); background: var(--accent); flex: none; }
        .check { display: flex; gap: var(--space-2); align-items: center; font-size: var(--step--1); }
        .box { inline-size: 18px; block-size: 18px; border-radius: var(--r-xs); background: var(--accent); display: grid; place-items: center; color: var(--on-accent); font: 700 12px/1 var(--font-ui); flex: none; }
        .actions { display: flex; gap: var(--space-2); justify-content: end; }
        .actions .btn { border-radius: var(--r-s); min-block-size: 40px; }
        .legend { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-2); }
        .sw { display: grid; justify-items: center; gap: 6px; text-align: center; }
        .sw i { inline-size: 100%; max-inline-size: 56px; aspect-ratio: 1; background: var(--accent-soft); border: 2px solid var(--accent); }
        .sw b { font: 600 var(--step--1)/1 var(--font-mono); color: var(--accent-ink); }
        .sw small { font-size: var(--step--2); color: var(--ink-muted); line-height: 1.2; }
        .note { margin-block-start: var(--space-5); }
      </style>
      <div class="wrap">
        <div class="sheet">
          <h3>Invite your team</h3>
          <label class="field">Email<span class="input">name@company.com</span></label>
          <div class="chips"><span class="chip">Editor</span><span class="chip">Viewer</span><span class="chip">Billing</span></div>
          <div class="plan"><span class="icon"></span><div><b>Team plan</b><small>5 seats left</small></div></div>
          <div class="check"><span class="box" aria-hidden="true">✓</span>Send a welcome email</div>
          <div class="actions"><button class="btn secondary" type="button">Cancel</button><button class="btn" type="button">Send invite</button></div>
        </div>
        <div>
          <p class="label" style="margin-block-end: var(--space-3)">The scale</p>
          <div class="legend">
            ${STEPS.map(([k, , use]) => `<div class="sw"><i data-k="${k}" style="border-radius: var(--r-${k})"></i><b data-v="${k}"></b><small>${use}</small></div>`).join('')}
            <div class="sw"><i style="border-radius: var(--r-full)"></i><b data-v="full"></b><small>Chip, pill</small></div>
          </div>
        </div>
      </div>
      <p class="caption note"></p>`;
    const note = stage.querySelector('.note');
    const vals = Object.fromEntries([...stage.querySelectorAll('[data-v]')].map((el) => [el.dataset.v, el]));

    return (s) => {
      const r = {};
      for (const [k, base] of STEPS) r[k] = s.mode === 'same' ? 12 : Math.round(base * s.k);
      r.full = s.mode === 'same' ? 12 : s.k === 0 ? 0 : 999;
      for (const [k, v] of Object.entries(r)) {
        stage.style.setProperty(`--r-${k}`, `${v}px`);
        vals[k].textContent = k === 'full' && v === 999 ? '∞' : v;
      }
      const mood = s.k === 0 ? 'Square: precise, technical, a little severe' : s.k < 1 ? 'Crisp: businesslike and calm'
        : s.k === 1 ? 'Balanced: friendly without being cute' : s.k < 1.5 ? 'Soft: approachable, consumer-app warm' : 'Bubbly: playful, as round as a checkbox can go';
      note.textContent = s.mode === 'same'
        ? 'One radius for everything: the 18px checkbox becomes a circle (a radio button?), and the big sheet looks stiff and boxy. Personality has nothing to scale here.'
        : `${mood}. Every corner moved together because they all come from the same ${STEPS.length + 1} tokens.`;
    };
  },
});
