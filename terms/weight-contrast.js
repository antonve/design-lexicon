import { term, range, toggle } from '../kit/term.js';

const PEOPLE = [
  ['Mara Lindqvist', '9:41', 'Draft of the launch email is ready for a look'],
  ['Joon Park', '9:12', 'Moved standup to 10:30, the room was double booked'],
  ['Priya Raman', 'Mon', 'Invoices for March are attached, two need a signature'],
  ['Tomás Vidal', 'Sun', 'Photos from the offsite, the good ones are at the end'],
];

export default term({
  hook: 'Weights must differ by a lot or not at all: 400 vs 500 is a whisper, 400 vs 700 a voice',
  explain: [
    'Weight contrast is the difference in stroke thickness between two pieces of text, such as a name in 700 next to details in 400.',
    'Because it changes the darkness of the text, it creates hierarchy without changing size or colour. But the eye only notices big steps: neighbouring weights (400 and 500) read as the same, or as a rendering glitch.',
  ],
  why: 'Lists and inboxes live on weight contrast: names and totals pop out while the details recede. When the step is too small, everything looks equally important and people read every row word by word.',
  rules: [
    'Pair weights at least 200–300 apart: 400 with 600 or 700.',
    'Use two or three weights in a UI, not six.',
    'Let weight do the work before reaching for another size or colour.',
    'Squint at the screen: the important things should still stand out.',
  ],
  related: ['type-scale', 'font-pairing', 'variable-fonts', 'density'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .w { font-family: var(--font-ui); font-size: 34px; letter-spacing: -0.01em; }
      .lt { font-weight: 300; } .hv { font-weight: 800; transition: opacity .35s var(--ease-out); }
      :host(:hover) .lt, :host(:focus-within) .lt { opacity: .45; }
    </style>
    <text class="w hv fill-ink" x="14" y="44">Inbox</text>
    <text class="w lt" x="14" y="84" style="fill: var(--ink-muted)">Inbox</text>
    <rect class="fill-accent" x="116" y="22" width="30" height="16" rx="8"/>
  </svg>`,
  thumbAlt: 'The same word set twice, once heavy and dark and once thin and pale; the heavy one is what you see first',

  controls: {
    w: range({ label: 'Name weight', min: 300, max: 800, step: 100, value: 500 }),
    squint: toggle({ label: 'Squint test', value: false }),
  },

  spot: {
    scene: 'An email inbox in a desktop mail app',
    broken: { w: 400, squint: false },
    fixed: { w: 700, squint: false },
    answer: 'Sender names and message text share one weight, so every row is the same grey block and you read word by word. Setting names about 300 heavier (700 over 400) makes them scannable at a glance.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 36rem; margin-inline: auto; }
        .inbox { padding: var(--space-2); transition: filter var(--dur-3) var(--ease-out); }
        .inbox.squint { filter: blur(2.6px); }
        .msg { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 2px var(--space-3); padding: var(--space-3); border-radius: var(--radius-2); }
        .msg + .msg { border-block-start: 1px solid var(--line); border-radius: 0; }
        .msg .avatar { grid-row: span 2; display: grid; place-items: center; font: 600 13px/1 var(--font-ui); color: var(--accent-ink); }
        .msg b, .msg time, .msg p { font-size: 15px; line-height: 1.35; color: var(--ink); }
        .msg b { font-weight: var(--w); transition: font-weight var(--dur-3) var(--ease-out); }
        .msg time { font-weight: 400; font-variant-numeric: tabular-nums; }
        .msg p { grid-column: 2 / -1; margin: 0; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dial { position: relative; block-size: 40px; margin-inline: 12px; }
        .dial .track { position: absolute; inset-inline: 0; inset-block-start: 18px; block-size: 4px; border-radius: 2px; background: var(--block); }
        .dial .span { position: absolute; inset-block-start: 18px; block-size: 4px; border-radius: 2px; transition: inset-inline-start var(--dur-3) var(--ease-out), inline-size var(--dur-3) var(--ease-out); }
        .dial .pin { position: absolute; inset-block-start: 0; translate: -50% 0; display: grid; justify-items: center; gap: 4px;
                     font: 600 11px/1 var(--font-mono); color: var(--ink-muted); transition: inset-inline-start var(--dur-3) var(--ease-out); }
        .dial .pin::after { content: ''; inline-size: 12px; block-size: 12px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 3px var(--ink-muted); }
        .dial .pin.name { color: var(--accent-ink); }
        .dial .pin.name::after { box-shadow: inset 0 0 0 3px var(--accent); }
        .say { margin: 0; }
        .say b { font-variant-numeric: tabular-nums; color: var(--ink); }
        :host([data-quiz]) .dial { visibility: hidden; } /* the weight pins give the answer away */
      </style>
      <div class="wrap">
        <div class="inbox surface" role="list" aria-label="Inbox">
          ${PEOPLE.map(([n, t, p]) => `<div class="msg" role="listitem"><span class="avatar" aria-hidden="true">${n.split(' ').map((x) => x[0]).join('')}</span><b>${n}</b><time>${t}</time><p>${p}</p></div>`).join('')}
        </div>
        <div class="dial" aria-hidden="true"><i class="track"></i><i class="span"></i><span class="pin body">400</span><span class="pin name"></span></div>
        <p class="say caption" aria-live="polite"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const inbox = stage.querySelector('.inbox');
    const span = stage.querySelector('.span');
    const pinName = stage.querySelector('.pin.name');
    const say = stage.querySelector('.say');
    const x = (w) => `${((w - 300) / 500) * 100}%`;
    stage.querySelector('.pin.body').style.insetInlineStart = x(400);

    return (s) => {
      wrap.style.setProperty('--w', s.w);
      inbox.classList.toggle('squint', s.squint);
      const d = s.w - 400;
      pinName.style.insetInlineStart = x(s.w);
      pinName.textContent = s.w;
      span.style.insetInlineStart = x(Math.min(400, s.w));
      span.style.inlineSize = `${(Math.abs(d) / 500) * 100}%`;
      span.style.background = Math.abs(d) >= 200 ? 'var(--success)' : 'var(--danger)';
      const sq = s.squint ? 'Squinting, t' : 'T';
      say.innerHTML = d < 0
        ? `<b>Names ${-d} lighter than the text.</b> ${sq}he hierarchy is upside down: the details look more important.`
        : d === 0 ? `<b>Same weight.</b> ${s.squint ? 'Squinting, n' : 'N'}ames and messages are one grey block. You have to read every row.`
        : d < 200 ? `<b>${d} apart.</b> ${sq}he names are a touch darker, but not enough to scan. It looks like a rendering glitch.`
        : `<b>${d} apart.</b> ${sq}he names jump out first, then the messages. That's hierarchy with nothing but weight.`;
    };
  },
});
