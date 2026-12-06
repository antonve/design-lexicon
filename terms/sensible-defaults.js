import { term, toggle } from '../kit/term.js';

// [label, options, index of the sensible default]
const FIELDS = [
  ['Country', ['United Kingdom', 'Ireland', 'France', 'Germany'], 0],
  ['Currency', ['£ GBP', '€ EUR', '$ USD'], 0],
  ['Quantity', ['1', '2', '3', '4'], 0],
  ['Delivery', ['Tomorrow', 'In 3–5 days', 'In store'], 0],
  ['Gift wrap', ['No', 'Yes, £3'], 0],
  ['Receipt', ['By email', 'On paper'], 0],
];

export default term({
  hook: 'Most people never change a setting, so the default is the decision',
  explain: [
    'A sensible default is the value a field starts with, chosen to be right for most people most of the time: the country the device is in, a quantity of 1, the delivery most people pick.',
    'Defaults are not about hiding choices. Every option stays one click away; the form simply stops asking questions it can answer itself.',
  ],
  why: 'A well-known look at Microsoft Word users found fewer than 5% had changed any setting, so your default is what nearly everyone gets. Blank fields turn a one-click checkout into six chances to stall.',
  rules: [
    'Prefill anything the system can know or guess well: country, currency, a quantity of 1.',
    'Pick the safest, most common option, never the one that earns you the most.',
    'Keep every default visible and changeable in one click.',
    'Leave a field blank only when a guess would be worse than asking.',
  ],
  related: ['cognitive-load', 'teslers-law', 'hicks-law', 'progressive-disclosure', 'onboarding-ftue'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hand { opacity: .35; transition: transform .5s var(--ease-out), opacity .5s; }
      :host(:hover) .hand, :host(:focus-within) .hand { transform: translate(12px, 10px); opacity: .15; }
    </style>
    <g class="stroke-muted" stroke-width="3"><circle cx="40" cy="22" r="9"/><circle cx="40" cy="78" r="9"/></g>
    <circle class="stroke-accent" cx="40" cy="50" r="9" stroke-width="3"/><circle class="fill-accent" cx="40" cy="50" r="4.5"/>
    <g class="fill-muted"><rect x="58" y="19" width="44" height="6" rx="3"/><rect x="58" y="75" width="36" height="6" rx="3"/></g>
    <rect class="fill-ink" x="58" y="47" width="52" height="6" rx="3"/>
    <path class="fill-ink hand" d="M120 54 L120 78 L126 72.5 L130 82 L134.5 80 L130.5 70.7 L138 70 Z"/>
  </svg>`,
  thumbAlt: 'Three radio buttons; the middle one is already selected, and a faint pointer rests beside it untouched',

  controls: {
    defaults: toggle({ label: 'Prefill sensible values', value: false }),
  },

  spot: {
    scene: 'A one-item checkout on a shop you have never used',
    broken: { defaults: false },
    fixed: { defaults: true },
    answer: 'Six blank selects for things the shop already knows or can guess: country, currency, a quantity of 1. Prefill the likely answer and keep each one a click away.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 540px; margin-inline: auto; }
        .card { display: grid; gap: var(--space-4); padding: var(--space-5); }
        .top { display: flex; align-items: center; gap: var(--space-3); }
        .top h3 { font: 600 var(--step-1) / 1.2 var(--font-ui); }
        .top p { font-size: var(--step--1); color: var(--ink-muted); }
        .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 120px), 1fr)); gap: var(--space-3); }
        label { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        select { inline-size: 100%; min-block-size: 40px; padding: 0 var(--space-3); border-radius: var(--radius-2);
                 border: 1px solid var(--line-strong); background: var(--surface); font-weight: 500; color: var(--ink);
                 transition: background var(--dur-3), border-color var(--dur-3); }
        select.empty { color: var(--ink-faint); border-style: dashed; }
        select.guess { background: var(--accent-tint); border-color: color-mix(in oklch, var(--accent) 45%, var(--line)); }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .left { font: var(--text-label); font-variant-numeric: tabular-nums; }
        .left.todo { color: var(--warning); } .left.done { color: var(--success); }
        .btn:disabled { background: var(--block); color: var(--ink-faint); cursor: not-allowed; }
        .note { margin: 0; min-block-size: 3em; }
      </style>
      <div class="wrap">
        <form class="card raised">
          <div class="top"><span class="avatar" aria-hidden="true"></span><div><h3>Linen apron · £28</h3><p>Checkout</p></div></div>
          <div class="fields">${FIELDS.map(([name, opts]) => `
            <label>${name}<select><option value="">Choose…</option>${opts.map((o, i) => `<option value="${i}">${o}</option>`).join('')}</select></label>`).join('')}</div>
          <div class="foot"><span class="left" aria-live="polite"></span><button class="btn" type="submit">Place order</button></div>
        </form>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const form = stage.querySelector('form'), left = stage.querySelector('.left'), note = stage.querySelector('.note'), send = stage.querySelector('.btn');
    const selects = [...stage.querySelectorAll('select')];
    let auto = false;
    let made = 0; // choices the reader made by hand since the form was reset

    const refresh = () => {
      const blank = selects.filter((el) => !el.value).length;
      selects.forEach((el, i) => {
        el.classList.toggle('empty', !el.value);
        el.classList.toggle('guess', auto && el.value === String(FIELDS[i][2]));
      });
      send.disabled = blank > 0;
      left.className = `left ${blank ? 'todo' : 'done'}`;
      left.textContent = blank ? `${blank} decision${blank > 1 ? 's' : ''} before you can order` : 'Ready to order';
    };
    selects.forEach((el) => el.addEventListener('change', () => { made += 1; refresh(); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (i) => FIELDS[i][1][selects[i].value];
      const after = made ? `Ordered after ${made} decision${made > 1 ? 's' : ''}.` : 'Ordered after 0 decisions: one click.';
      note.textContent = `${v(2)} × apron to ${v(0)}, ${v(3).toLowerCase()}. ${after}`;
    });

    return (s) => {
      auto = s.defaults;
      selects.forEach((el, i) => { el.value = auto ? String(FIELDS[i][2]) : ''; });
      made = 0;
      refresh();
      note.textContent = auto
        ? 'Every field holds the most likely answer, tinted so you can see it was a guess. Most people press Place order and move on.'
        : 'Six blank questions the shop could have answered itself. Each one is a small chance to stall, pick wrong or give up.';
    };
  },
});
