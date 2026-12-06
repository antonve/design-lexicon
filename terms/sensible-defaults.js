import { term, toggle } from '../kit/term.js';

// [label, options, index of the sensible default]
const FIELDS = [
  ['Day', ['Today', 'Tomorrow', 'Thursday', 'Friday'], 1],
  ['Start', ['09:00', '09:30', '10:00', '10:30', '14:00'], 2],
  ['Length', ['15 min', '30 min', '45 min', '1 hour'], 1],
  ['Time zone', ['Yours (detected)', 'UTC', 'New York', 'Tokyo'], 0],
  ['Call', ['Video link', 'Phone', 'In person'], 0],
  ['Reminder', ['None', '10 min before', '1 hour before'], 1],
];

export default term({
  hook: 'Most people never change a setting, so the default is the decision',
  explain: [
    'A sensible default is the value a field starts with, chosen to be right for most people most of the time: the next free time slot, a 30-minute length, the time zone the device already knows.',
    'Defaults are not about hiding choices. Every option stays one click away; the form simply stops asking questions it can answer itself.',
  ],
  why: 'A well-known look at Microsoft Word users found fewer than 5% had changed any setting, so whatever you pick is what nearly everyone gets. Blank fields turn a two-second task into six small decisions, each a chance to stall. That is why calendar apps open a new event at the next half hour, 30 minutes long, in your time zone.',
  rules: [
    'Prefill anything the system can know or guess well: time zone, country, the next free slot.',
    'Pick the safest, most common option, never the one that earns you the most.',
    'Keep every default visible and changeable in one click.',
    'Leave a field blank only when a guess would be worse than asking.',
  ],
  related: ['cognitive-load', 'teslers-law', 'hicks-law', 'progressive-disclosure', 'onboarding-ftue'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ok { opacity: .3; transition: opacity .4s; }
      :host(:hover) .ok, :host(:focus-within) .ok { opacity: 1; }
    </style>
    <rect class="fill-surface stroke-muted" x="28" y="8" width="104" height="84" rx="8" stroke-width="2"/>
    <g class="fill-accent-soft"><rect x="38" y="18" width="84" height="14" rx="4"/><rect x="38" y="38" width="84" height="14" rx="4"/></g>
    <g class="fill-accent"><circle cx="46" cy="25" r="3"/><circle cx="46" cy="45" r="3"/></g>
    <g class="fill-muted"><rect x="54" y="23" width="40" height="4" rx="2"/><rect x="54" y="43" width="30" height="4" rx="2"/></g>
    <rect class="fill-accent" x="38" y="62" width="22" height="12" rx="6"/><circle class="fill-surface" cx="54" cy="68" r="4"/>
    <rect class="fill-accent" x="82" y="64" width="40" height="18" rx="5"/>
    <path class="ok" d="M94 73 l5 4 l9 -9" fill="none" stroke="var(--on-accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'A small form whose fields and switch are already filled in, the submit button ready to press',

  controls: {
    defaults: toggle({ label: 'Prefill sensible values', value: true }),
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
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; min-block-size: 3em; }
      </style>
      <div class="wrap">
        <form class="card raised">
          <div class="top"><span class="avatar" aria-hidden="true"></span><div><h3>Meet with Sam</h3><p>New invite</p></div></div>
          <div class="fields">${FIELDS.map(([name, opts]) => `
            <label>${name}<select><option value="">Choose…</option>${opts.map((o, i) => `<option value="${i}">${o}</option>`).join('')}</select></label>`).join('')}</div>
          <div class="foot"><span class="left" aria-live="polite"></span><button class="btn" type="submit">Send invite</button></div>
        </form>
        <p class="note"></p>
      </div>`;
    const form = stage.querySelector('form'), left = stage.querySelector('.left'), note = stage.querySelector('.note'), send = stage.querySelector('.btn');
    const selects = [...stage.querySelectorAll('select')];
    let auto = true;

    const refresh = () => {
      const blank = selects.filter((el) => !el.value).length;
      selects.forEach((el, i) => {
        el.classList.toggle('empty', !el.value);
        el.classList.toggle('guess', auto && el.value === String(FIELDS[i][2]));
      });
      send.disabled = blank > 0;
      left.className = `left ${blank ? 'todo' : 'done'}`;
      left.textContent = blank ? `${blank} decision${blank > 1 ? 's' : ''} before you can send` : 'Ready to send';
    };
    selects.forEach((el) => el.addEventListener('change', refresh));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (i) => FIELDS[i][1][selects[i].value];
      note.textContent = `Sent: ${v(0)} at ${v(1)}, ${v(2)}, ${v(4).toLowerCase()}. One click.`;
    });

    return (s) => {
      auto = s.defaults;
      selects.forEach((el, i) => { el.value = auto ? String(FIELDS[i][2]) : ''; });
      refresh();
      note.textContent = auto
        ? 'Every field holds the most likely answer, tinted so you can see it was a guess. Most people press Send and move on.'
        : 'Six blank questions the app could have answered itself. Each one is a small chance to stall, pick wrong or give up.';
    };
  },
});
