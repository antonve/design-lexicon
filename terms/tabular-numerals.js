import { term, choice, action } from '../kit/term.js';

const ROWS = [
  ['Rent', 1111.11], ['Groceries', 418.08], ['Transit', 81.1], ['Utilities', 208.88], ['Coffee', 41.11],
];
const money = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('.', '<b class="pt">.</b>');
const clock = (cs) => {
  const m = Math.floor(cs / 6000), s = Math.floor(cs / 100) % 60, c = cs % 100;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
};

export default term({
  hook: 'Give every digit the same width, so numbers line up in columns and stop wobbling',
  explain: [
    'Most fonts draw digits at their natural width: a 1 is skinny, an 8 is wide. That looks nice inside a sentence, but in a column the decimal points stagger, and in a ticking timer the whole number shuffles sideways every time a digit changes.',
    'Tabular numerals are alternate digits that all share one width, like a monospace font for numbers only. Turn them on with `font-variant-numeric: tabular-nums`.',
  ],
  why: 'Proportional figures make a column of amounts look ragged and a countdown jitter like it is broken. That is why banking apps, stopwatches and stock tickers all use tabular figures.',
  rules: [
    'Use `tabular-nums` in tables, prices, timers, counters and anything that updates live.',
    'Right-align numeric columns so the decimal points line up.',
    'Keep proportional figures for numbers inside running text.',
  ],
  related: ['alignment', 'data-tables', 'font-pairing', 'density'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .n { font-family: var(--font-mono); font-weight: 600; }
      .col { transition: opacity .35s var(--ease-out); }
      :host(:hover) .col, :host(:focus-within) .col { opacity: 1; }
    </style>
    <g class="fill-accent-soft col" opacity=".6"><rect x="30" y="8" width="22" height="84" rx="3"/><rect x="56" y="8" width="22" height="84" rx="3"/><rect x="82" y="8" width="22" height="84" rx="3"/><rect x="108" y="8" width="22" height="84" rx="3"/></g>
    <g class="n" font-size="30" text-anchor="middle">
      <text class="fill-ink" y="40"><tspan x="41">1</tspan><tspan x="67">1</tspan><tspan x="93">1</tspan><tspan x="119">1</tspan></text>
      <text class="fill-accent" y="78"><tspan x="41">8</tspan><tspan x="67">0</tspan><tspan x="93">4</tspan><tspan x="119">8</tspan></text>
    </g>
  </svg>`,
  thumbAlt: 'Two rows of digits, narrow ones above wide ones, each digit sitting in an identical tinted column slot',

  controls: {
    figs: choice({ label: 'Figures', options: { proportional: 'Proportional', tabular: 'Tabular' }, value: 'proportional' }),
    tick: action({ label: 'Update numbers' }),
  },

  spot: {
    scene: 'A spending summary and a lap timer in a finance app',
    broken: { figs: 'proportional' },
    fixed: { figs: 'tabular' },
    answer: 'Each digit has its own width, so the decimal points zig-zag down the column and the timer shuffles sideways as it counts. Tabular figures give every digit the same width, so columns align and the timer holds still.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items: stretch; }
        .wrap.p * { font-variant-numeric: proportional-nums; }
        .wrap.t * { font-variant-numeric: tabular-nums; }
        .watch { padding: var(--space-5) var(--space-4); display: grid; gap: var(--space-3); justify-items: center; align-content: center; }
        .clock { font: 300 clamp(44px, 13cqi, 64px)/1 var(--font-ui); letter-spacing: -.02em; }
        .watch .label { display: flex; gap: var(--space-2); align-items: center; }
        .dot { inline-size: 8px; block-size: 8px; border-radius: 99px; background: var(--danger); }
        table { inline-size: 100%; border-collapse: collapse; font-size: 15px; }
        caption { text-align: start; padding: var(--space-3) var(--space-4) var(--space-2); }
        td, th { padding: 7px var(--space-4); border-block-start: 1px solid var(--line); }
        th { text-align: start; font-weight: 450; color: var(--ink-muted); }
        td { text-align: end; font-weight: 550; position: relative; }
        tr.total th, tr.total td { font-weight: 700; color: var(--ink); border-block-start: 2px solid var(--line-strong); }
        .pt { color: var(--accent); font-weight: 800; }
        td.flash { animation: flash var(--dur-4) var(--ease-out); }
        @keyframes flash { from { background: var(--accent-soft); } }
        .say { margin: var(--space-4) 0 0; }
      </style>
      <div class="wrap p">
        <div class="watch surface">
          <span class="label"><i class="dot" aria-hidden="true"></i>Lap timer</span>
          <output class="clock" aria-label="Elapsed time">00:00.00</output>
        </div>
        <table class="surface" aria-label="Monthly spending">
          <caption class="label">March spending</caption>
          <tbody>${ROWS.map(([k]) => `<tr><th scope="row">${k}</th><td></td></tr>`).join('')}
            <tr class="total"><th scope="row">Total</th><td></td></tr></tbody>
        </table>
      </div>
      <p class="say caption" aria-live="polite"></p>`;
    const wrap = stage.querySelector('.wrap');
    const out = stage.querySelector('.clock');
    const tds = [...stage.querySelectorAll('td')];
    const say = stage.querySelector('.say');
    const vals = ROWS.map(([, v]) => v);
    let cs = 4111;

    const paint = (flash) => {
      vals.forEach((v, i) => {
        tds[i].innerHTML = money(v);
        if (flash && !kit.reducedMotion) { tds[i].classList.remove('flash'); void tds[i].offsetWidth; tds[i].classList.add('flash'); }
      });
      tds.at(-1).innerHTML = money(vals.reduce((a, b) => a + b, 0));
    };
    const shuffle = () => {
      // Swing between skinny 1s and wide 8s/0s, which is exactly where proportional digits disagree.
      const pick = ['1111.11', '808.08', '41.18', '1080.81', '181.11', '88.80', '211.01', '1818.88'];
      for (let i = 0; i < vals.length; i++) vals[i] = Number(pick[Math.floor(Math.random() * pick.length)]);
      paint(true);
    };
    paint(false);
    out.textContent = clock(cs);
    // The timer is the lesson (it should visibly wobble), but it is ambient motion: it waits when motion is reduced.
    kit.every(70, () => { if (kit.reducedMotion) return; cs += 7 + Math.floor(Math.random() * 5); out.textContent = clock(cs); });

    return (s, changed) => {
      if (changed === 'tick') { shuffle(); cs += 1111; out.textContent = clock(cs); }
      wrap.className = `wrap ${s.figs === 'tabular' ? 't' : 'p'}`;
      say.textContent = s.figs === 'tabular'
        ? 'Tabular: every digit is the same width. Decimal points stack in a straight line and the timer holds perfectly still.'
        : 'Proportional: a 1 is narrower than an 8, so the decimal points zig-zag down the column and the timer shuffles sideways as it counts.';
    };
  },
});
