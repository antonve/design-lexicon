import { term, range } from '../kit/term.js';

// "tomorrow 3pm", resolved from today's date so the parsed result is never stale.
const TOMORROW = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); })();

const ITEMS = [
  { user: '<label class="f">Time zone<select><option>Choose a UTC offset…</option><option>UTC−05:00</option><option>UTC+00:00</option><option>UTC+01:00</option></select></label>',
    sys: '<span class="auto">Brussels time · detected</span>', code: 'detectTimeZone()', lines: 140 },
  { user: '<label class="f">Start<input placeholder="YYYY-MM-DD hh:mm"></label>',
    sys: `<label class="f">When<input value="tomorrow 3pm"></label><span class="auto">${TOMORROW}, 15:00</span>`, code: 'parseDate("tomorrow 3pm")', lines: 420 },
  { user: '<label class="f">Duration in minutes<input inputmode="numeric" placeholder="e.g. 30"></label>',
    sys: '<span class="auto">30 min, like your last 5</span>', code: 'guessDuration(history)', lines: 90 },
  { user: '<label class="f">Video call link<input placeholder="Paste a meeting URL"></label>',
    sys: '<span class="auto">Video link added on save</span>', code: 'createRoom()', lines: 260 },
];

export default term({
  hook: 'Complexity never disappears; it only moves. Decide who carries it: you or every user',
  explain: [
    'Tesler\'s law, from Larry Tesler, says every task has a core of complexity that cannot be removed. Someone has to deal with it: either the people using the product, or the people building it.',
    'Detecting a time zone, parsing "tomorrow 3pm" or guessing a sensible default is hard code. Skipping it does not make the problem go away; it hands the problem to every single user, every single time.',
  ],
  why: 'Good calendar apps accept "lunch with Sam friday". A developer writes that parser once; without it, thousands of users pick UTC offsets and date formats on every meeting, and some get them wrong.',
  rules: [
    'When a field is hard to fill, ask whether the system could fill it instead.',
    'Accept the formats people naturally type; normalise them in code.',
    'Count the cost per user times the number of users before calling a feature "not worth it".',
    'Do not hide essential complexity; move it, and keep an override for experts.',
  ],
  related: ['sensible-defaults', 'forgiving-formats', 'cognitive-load', 'error-prevention', 'progressive-disclosure'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .beam { transform-origin: 80px 66px; transform: rotate(-9deg); transition: transform .6s var(--ease-spring); }
      :host(:hover) .beam, :host(:focus-within) .beam { transform: rotate(9deg); }
    </style>
    <path class="fill-ink" d="M80 66 L92 88 L68 88 Z"/>
    <g class="beam">
      <rect class="fill-ink" x="16" y="62" width="128" height="6" rx="3"/>
      <rect class="fill-accent" x="24" y="48" width="14" height="14" rx="3"/><rect class="fill-accent" x="40" y="48" width="14" height="14" rx="3"/>
      <rect class="fill-accent" x="32" y="34" width="14" height="14" rx="3"/>
      <rect class="fill-muted" x="106" y="48" width="14" height="14" rx="3"/><rect class="fill-muted" x="122" y="48" width="14" height="14" rx="3"/>
    </g>
  </svg>`,
  thumbAlt: 'A seesaw on a triangle, with three blocks stacked on one end and two on the other',

  controls: {
    moved: range({ label: 'Handled by your team', min: 0, max: 4, step: 1, value: 0, unit: ' of 4' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        .wrap > *, .cols > * { min-inline-size: 0; }
        .cols { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items: start; }
        .col { padding: var(--space-4); display: grid; gap: var(--space-3); align-content: start; }
        .col h4 { font: var(--text-label); color: var(--ink-muted); display: flex; justify-content: space-between; gap: var(--space-2); }
        .title { font: 650 var(--step-0) / 1.3 var(--font-ui); }
        .f { display: grid; gap: 4px; font-size: var(--step--1); font-weight: 600; color: var(--ink-muted); }
        .f input, .f select { min-block-size: 36px; padding-inline: var(--space-2); border-radius: var(--radius-2); border: 1px solid var(--line-strong);
                              background: var(--surface); color: var(--ink); font-weight: 400; }
        .item { display: grid; gap: 6px; animation: pop var(--dur-3) var(--ease-out); }
        @keyframes pop { from { opacity: 0; translate: 0 6px; } }
        .auto { justify-self: start; display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px;
                font-size: var(--step--1); background: var(--accent-tint); color: var(--accent-ink); box-shadow: inset 0 0 0 1px var(--accent-soft); }
        .auto::before { content: '✓'; font-weight: 700; }
        .code { display: flex; justify-content: space-between; gap: var(--space-2); padding: 8px 10px; border-radius: var(--radius-2);
                background: var(--surface-2); font: 500 var(--step--1) / 1.3 var(--font-mono); overflow-wrap: anywhere; animation: pop var(--dur-3) var(--ease-out); }
        .code span { color: var(--ink-muted); white-space: nowrap; }
        .empty { font-size: var(--step--1); color: var(--ink-faint); font-style: italic; }
        .scale { position: relative; block-size: 92px; inline-size: min(100%, 420px); margin-inline: auto; }
        .fulcrum { position: absolute; inset-inline-start: 50%; inset-block-end: 0; inline-size: 36px; block-size: 30px; translate: -50% 0;
                   background: var(--ink); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
        .beam { position: absolute; inset-inline: 0; inset-block-end: 30px; block-size: 6px; border-radius: 3px; background: var(--ink);
                transition: rotate var(--dur-4) var(--ease-spring); }
        .pan { position: absolute; inset-block-end: 6px; display: flex; gap: 4px; align-items: flex-end; inline-size: 40%; }
        .pan.u { inset-inline-start: 4%; } .pan.t { inset-inline-end: 4%; justify-content: flex-end; }
        .pan i { inline-size: 22px; block-size: 22px; border-radius: 5px; animation: pop var(--dur-3) var(--ease-out); }
        .pan.u i { background: var(--accent); } .pan.t i { background: var(--ink-faint); }
        .pan b { position: absolute; inset-block-start: calc(100% + 10px); font: var(--text-label); white-space: nowrap; color: var(--ink-muted); }
        .pan.t b { inset-inline-end: 0; }
        .total { text-align: center; text-wrap: balance; font: 650 clamp(1rem, 0.8rem + 1.6cqi, 1.25rem) / 1.2 var(--font-display); }
        .note { max-inline-size: 56ch; margin-inline: auto; }
        /* Narrow: the columns stack tall, so the seesaw and total move below them, next to the slider that moves them. */
        @container (max-width: 560px) { .cols { order: -1; } }
      </style>
      <div class="wrap">
        <div class="scale" aria-hidden="true">
          <div class="fulcrum"></div>
          <div class="beam"><div class="pan u"></div><div class="pan t"></div></div>
        </div>
        <p class="total" aria-live="polite"></p>
        <div class="cols">
          <section class="col raised" aria-label="What your users fill in">
            <h4><span>Your users see</span><span class="uc"></span></h4>
            <p class="title">New meeting with Ana</p>
            <div class="form"></div>
          </section>
          <section class="col surface" aria-label="What your team builds">
            <h4><span>Your team builds</span><span class="tc"></span></h4>
            <div class="team"></div>
          </section>
        </div>
        <p class="note caption"></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const [form, team, beam, panU, panT, total, note, uc, tc] = ['.form', '.team', '.beam', '.pan.u', '.pan.t', '.total', '.note', '.uc', '.tc'].map($);
    for (const c of [form, team]) { c.style.display = 'grid'; c.style.gap = 'var(--space-3)'; }
    const el = (cls, html) => Object.assign(stage.ownerDocument.createElement('div'), { className: cls, innerHTML: html });
    // One row per item. Only rows whose owner changed are replaced, so only they replay the entrance animation.
    const rows = ITEMS.map((it) => form.appendChild(el('item', it.user)));
    const codes = ITEMS.map((it) => el('code', `${it.code}<span>+${it.lines} lines</span>`));
    const empty = el('empty', 'Nothing. The form is four plain inputs.');
    let was = 0;

    return (s) => {
      const k = s.moved;
      ITEMS.forEach((it, i) => {
        if ((i < k) === (i < was)) return;
        const row = el('item', i < k ? it.sys : it.user);
        rows[i].replaceWith(row);
        rows[i] = row;
      });
      was = k;
      const lines = ITEMS.slice(0, k).reduce((a, it) => a + it.lines, 0);
      const want = k ? codes.slice(0, k) : [empty];
      for (const c of [...team.children]) if (!want.includes(c)) c.remove();
      for (const c of want) if (c.parentNode !== team) team.appendChild(c);
      panU.innerHTML = '<i></i>'.repeat(4 - k) + '<b>Users</b>';
      panT.innerHTML = '<i></i>'.repeat(k) + '<b>Your team</b>';
      beam.style.rotate = `${(k - 2) * 4}deg`;
      uc.textContent = `${4 - k} to work out`;
      tc.textContent = k ? `${lines} lines` : '';
      total.textContent = `Users ${4 - k} + team ${k} = 4. Always 4.`;
      note.textContent = [
        'Users carry everything: offsets, date formats, durations, links. Four chances to get it wrong, on every meeting.',
        'Your team detects the time zone once, so no user ever picks a UTC offset again.',
        'Now people type "tomorrow 3pm". The parser is hard; that is the point. It is hard once, for you.',
        'Three questions gone. The complexity did not vanish; it moved into code.',
        'One field. Your team wrote ~900 lines so that every user, every meeting, types a few words.',
      ][k];
    };
  },
});
