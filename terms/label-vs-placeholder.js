import { term, choice, toggle } from '../kit/term.js';

// Values chosen to be meaningless without their labels: which name is which, and what are 12 and 4071?
const FIELDS = [
  { id: 'fn', label: 'First name', value: 'Morgan', auto: 'given-name' },
  { id: 'ln', label: 'Last name', value: 'Lee', auto: 'family-name' },
  { id: 'apt', label: 'Apartment', value: '12', auto: 'address-line2' },
  { id: 'code', label: 'Door code', value: '4071', auto: 'off' },
];

export default term({
  hook: 'A placeholder is a hint written in disappearing ink',
  explain: [
    'A label sits outside the field and stays there. A placeholder is the grey text inside an empty field, and it vanishes the moment you type the first character.',
    'Using the placeholder as the only label looks tidy in a screenshot of an empty form, but a filled-in form then can’t explain itself. Placeholder text is also pale by design, so it’s hard to read and easy to mistake for an answer already filled in.',
  ],
  why: 'People check a form before submitting, return after an error, or get interrupted. With placeholder-only fields they must clear a value to learn what it was for. That’s why careful checkout forms keep a label above every field.',
  rules: [
    'Give every field a visible label that stays visible when it’s filled.',
    'Use a placeholder only for an optional example, never for instructions.',
    'Floating labels are fine as long as the label never fully disappears.',
    'Keep the `<label for>` link even when the design hides the label.',
  ],
  related: ['helper-text', 'inline-validation', 'recognition-over-recall', 'aria-roles-labels', 'microcopy'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ghost { stroke: var(--ink-muted); fill: none; stroke-width: 2.5; stroke-dasharray: 5 4; stroke-linecap: round;
               transition: translate .5s var(--ease-out), opacity .5s; }
      .bits { fill: var(--ink-muted); transition: translate .5s var(--ease-out), opacity .5s; }
      :host(:hover) .ghost, :host(:hover) .bits, :host(:focus-within) .ghost, :host(:focus-within) .bits { translate: 6px -10px; opacity: 0; }
    </style>
    <g class="ghost"><rect x="22" y="14" width="58" height="14" rx="7"/></g>
    <g class="bits"><circle cx="88" cy="16" r="2.5"/><circle cx="98" cy="10" r="2"/><circle cx="92" cy="26" r="1.6"/></g>
    <rect class="fill-surface stroke-ink" x="14" y="40" width="132" height="44" rx="10" stroke-width="3"/>
    <rect class="fill-ink" x="28" y="56" width="58" height="12" rx="4"/>
    <rect class="fill-accent" x="92" y="52" width="4" height="20" rx="2"/>
  </svg>`,
  thumbAlt: 'One big filled-in field; the dashed outline of the hint that used to sit inside it drifts up and crumbles away',

  controls: {
    style: choice({ label: 'Field style', options: { ph: 'Placeholder', label: 'Label', float: 'Floating' }, value: 'ph' }),
    filled: toggle({ label: 'Filled in', value: true }),
  },

  spot: {
    scene: 'A delivery address form, filled in and ready to confirm',
    broken: { style: 'ph', filled: true },
    fixed: { style: 'label', filled: true },
    answer: 'The field names were placeholders, so they vanished on the first keystroke: which name is which, and what are 12 and 4071? A visible label above each field stays put.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .card { inline-size: min(100%, 460px); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); }
        h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .sub { color: var(--ink-muted); font-size: var(--step--1); margin-block-start: var(--space-1); }
        .grid { display: grid; gap: var(--space-4) var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); }
        .f { position: relative; display: grid; gap: 6px; }
        label { font: var(--text-label); transition: all var(--dur-2) var(--ease-out); }
        input { inline-size: 100%; block-size: 48px; padding: 0 var(--space-3); border: 1.5px solid var(--line-strong); border-radius: var(--radius-2);
                background: var(--surface); color: var(--ink); font-size: var(--step-0); transition: padding var(--dur-2) var(--ease-out), border-color var(--dur-2); }
        input:focus { border-color: var(--focus); }
        input::placeholder { color: var(--ink-faint); opacity: 1; }
        .huh { position: absolute; inset-block-end: 12px; inset-inline-end: 10px; inline-size: 24px; block-size: 24px; border-radius: 99px;
               display: grid; place-items: center; font: 800 13px / 1 var(--font-ui); color: var(--on-accent); background: var(--accent);
               scale: 0; transition: scale var(--dur-3) var(--ease-spring); pointer-events: none; }
        /* Placeholder only: the label still exists for assistive tech, it just isn't drawn. */
        .m-ph label { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
        .m-ph .f.has .huh { scale: 1; }
        /* Floating: the label lives inside the field, then shrinks to its top edge instead of leaving. */
        .m-float .f { gap: 0; }
        .m-float label { position: absolute; inset-inline-start: calc(var(--space-3) + 1.5px); inset-block-start: 14px; z-index: 1;
                       font: 400 var(--step-0) / 1.2 var(--font-ui); color: var(--ink-muted); pointer-events: none; }
        .m-float .f:is(.has, :focus-within) label { inset-block-start: 6px; font: 600 11px / 1.2 var(--font-ui); color: var(--ink-muted); }
        .m-float input { padding-block-start: 16px; }
        .note { text-align: start; text-wrap: pretty; min-block-size: 3lh; }
        .note b { color: var(--ink); }
        .end { display: flex; justify-content: flex-end; }
      </style>
      <div class="card raised">
        <header><h3>Where should we deliver?</h3><p class="sub">We’ll text the courier these details.</p></header>
        <div class="grid">
          ${FIELDS.map((f) => `<div class="f"><label for="${f.id}">${f.label}</label><input id="${f.id}" autocomplete="${f.auto}"><span class="huh" aria-hidden="true">?</span></div>`).join('')}
        </div>
        <p class="note caption" aria-live="polite"></p>
        <div class="end"><button class="btn" type="button">Confirm address</button></div>
      </div>`;
    const card = stage.querySelector('.card');
    const boxes = [...stage.querySelectorAll('.f')];
    const inputs = boxes.map((b) => b.querySelector('input'));
    const note = stage.querySelector('.note');
    let style = 'ph';
    let run = 0;
    let said = '';

    const sync = () => {
      boxes.forEach((b, i) => b.classList.toggle('has', inputs[i].value !== ''));
      const filled = inputs.filter((i) => i.value).length;
      const html = style === 'ph'
        ? (filled ? '<b>Which one was the first name? What are 12 and 4071?</b> The hints left the moment someone typed.'
                  : 'Looks tidy and minimal… while it’s empty. Fill it in and watch what disappears.')
        : style === 'label'
          ? '<b>Every value keeps its name.</b> You can check the form at a glance, or come back after an interruption.'
          : '<b>The label shrinks out of the way but never leaves.</b> It costs a little height, not the meaning.';
      // Only touch the live region when its words change, or every simulated keystroke is re-announced.
      if (html !== said) { said = html; note.innerHTML = html; }
    };
    inputs.forEach((i) => i.addEventListener('input', sync));

    // Type values one character at a time so you watch the hint vanish on the first keystroke.
    const type = (animate) => {
      const me = ++run;
      inputs.forEach((i) => { i.value = ''; });
      if (!animate) { inputs.forEach((i, n) => { i.value = FIELDS[n].value; }); return sync(); }
      sync();
      let t = 200;
      FIELDS.forEach((f, n) => {
        [...f.value].forEach((_, c) => {
          kit.after(t, () => { if (me === run) { inputs[n].value = f.value.slice(0, c + 1); sync(); } });
          t += 70;
        });
        t += 220;
      });
    };

    return (s, changed) => {
      style = s.style;
      card.classList.remove('m-ph', 'm-label', 'm-float');
      card.classList.add(`m-${s.style}`);
      inputs.forEach((i, n) => { i.placeholder = s.style === 'ph' ? FIELDS[n].label : s.style === 'float' ? ' ' : ''; });
      if (changed === 'filled' || changed === null) {
        if (s.filled) type(changed === 'filled' && !kit.reducedMotion);
        else { run++; inputs.forEach((i) => { i.value = ''; }); }
      }
      sync();
    };
  },
});
