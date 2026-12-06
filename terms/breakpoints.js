import { term, range, choice } from '../kit/term.js';

const MIN = 320, MAX = 1280, PAD = 24, GAP = 16, CARD_MIN = 220;
const SETS = {
  none: [],
  devices: [768, 1024], // "iPad portrait, iPad landscape"
  content: [2, 3, 4].map((n) => n * CARD_MIN + (n - 1) * GAP + 2 * PAD), // the widths where one more card fits at 220px
};
const colsAt = (set, w) => (set === 'none' ? 3 : 1 + SETS[set].filter((b) => w >= b).length);
const cardAt = (set, w) => { const n = colsAt(set, w); return (w - 2 * PAD - (n - 1) * GAP) / n; };
const verdict = (cw) => (cw < CARD_MIN ? 'cramped' : cw > 480 ? 'stretched' : 'ok');
const pct = (w) => `${((w - MIN) / (MAX - MIN)) * 100}%`;

// Contiguous runs of the same value across the whole width range, for drawing the ruler.
function runs(fn) {
  const out = [];
  for (let w = MIN; w <= MAX; w += 2) {
    const v = fn(w), last = out.at(-1);
    if (last && last.v === v) last.to = w; else out.push({ v, from: w, to: w });
  }
  return out;
}

const PRODUCTS = [['Stoneware mug', 'Hand-thrown, 350 ml', 28], ['Pour-over set', 'Glass and oak', 64], ['Speckled bowl', 'Dishwasher safe', 22], ['Tea tin', 'Airtight, 120 g', 16], ['Oak tray', 'Oiled, 40 cm', 48], ['Linen napkins', 'Set of four', 24]];

export default term({
  hook: 'Put the line where the layout breaks, not where some phone happens to end',
  explain: [
    'A breakpoint is a width at which the layout changes: one column becomes two, a menu button becomes a row of links. In CSS each one is a media or container query such as `@media (min-width: 740px)`.',
    'Device widths (375, 768, 1024) are tempting but arbitrary: windows come in every size in between. Instead, drag the window wider until the design starts to look wrong, and put the breakpoint there.',
  ],
  why: 'Windows come in every width, not just device sizes. Pick breakpoints from devices and a half-width laptop window gets one giant card or a crushed row of three. That is why good design systems name breakpoints after layouts, not products.',
  rules: [
    'Find breakpoints by resizing until something breaks; never copy a list of device sizes.',
    'Keep it to three or four; every extra one is a layout you must design and test.',
    'Set limits on the content (cards 220–480px, text 45–75 characters) and let those choose the widths.',
    'Name breakpoints by what changes, not by device.',
  ],
  related: ['mobile-first', 'container-queries', 'grid-systems', 'fluid-type-and-spacing', 'content-max-width'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bp { transition: translate .35s var(--ease-out); }
      :host(:hover) .bp, :host(:focus-within) .bp { translate: -4px 0; }
    </style>
    <g class="fill-surface stroke-muted" stroke-width="1.5">
      <rect x="8.75" y="18.75" width="38" height="54" rx="5"/><rect x="52.75" y="18.75" width="29" height="54" rx="5"/>
      <rect x="87.75" y="18.75" width="20" height="54" rx="5"/><rect x="124.75" y="18.75" width="12" height="54" rx="4"/>
    </g>
    <g class="fill-accent-soft">
      <rect x="13" y="23" width="29" height="22" rx="3"/><rect x="57" y="23" width="20" height="22" rx="3"/>
      <rect x="92" y="23" width="11" height="22" rx="2"/><rect x="128" y="23" width="5" height="22" rx="2"/>
    </g>
    <g class="fill-ink">
      <rect x="13" y="51" width="26" height="5" rx="2"/><rect x="57" y="51" width="19" height="5" rx="2"/>
      <rect x="92" y="51" width="11" height="5" rx="2"/><rect x="128" y="51" width="24" height="5" rx="2"/>
    </g>
    <g class="fill-muted"><rect x="13" y="60" width="18" height="4" rx="2"/><rect x="57" y="60" width="13" height="4" rx="2"/>
      <rect x="92" y="60" width="9" height="4" rx="2"/><rect x="128" y="60" width="20" height="4" rx="2"/></g>
    <path class="stroke-ink" d="M8 86 H152" stroke-width="2" stroke-linecap="round"/>
    <g class="bp"><path class="stroke-accent" d="M116 8 V92" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 5"/>
      <circle class="fill-accent" cx="116" cy="86" r="4.5"/></g>
  </svg>`,
  thumbAlt: 'The same card drawn narrower and narrower along a ruler; a dotted line marks the spot just before its text spills out',

  controls: {
    set: choice({ label: 'Breakpoints at', options: { none: 'None', devices: 'Devices', content: 'Content' }, value: 'none' }),
    width: range({ label: 'Window width', min: MIN, max: MAX, step: 10, value: 360, unit: 'px' }),
  },

  spot: {
    scene: 'A shop page in a half-width laptop window',
    broken: { set: 'devices', width: 700 },
    fixed: { set: 'content', width: 700 },
    answer: 'Breakpoints copied from devices (768, 1024) leave 529–767px with one stretched card. Breakpoints placed where a 220px card stops fitting keep every width comfortable.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .fit { min-inline-size: 0; }
        .win { margin-inline: auto; border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: clip;
               transition: inline-size var(--dur-2) var(--ease-out); }
        .bar { display: flex; align-items: center; gap: 5px; padding: 8px 10px; background: var(--surface-2); border-block-end: 1px solid var(--line); }
        .bar i { inline-size: 7px; block-size: 7px; border-radius: 99px; background: var(--line-strong); flex: none; }
        .url { flex: 1; min-inline-size: 0; margin-inline-start: 6px; padding: 1px 10px; border-radius: 99px; background: var(--surface); color: var(--ink-muted);
               font: 500 var(--step--2) / 1.7 var(--font-mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .vp { position: relative; block-size: clamp(350px, 48cqi, 420px); overflow: clip; }
        .screen { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; background: var(--surface); font-size: 16px; line-height: 1.35; overflow: clip;
                  transition: inline-size var(--dur-2) var(--ease-out), block-size var(--dur-2) var(--ease-out), scale var(--dur-2) var(--ease-out); }

        .s-head { display: flex; align-items: center; justify-content: space-between; padding: 14px ${PAD}px; border-block-end: 1px solid var(--line); }
        .logo { font: 700 20px / 1 var(--font-display); letter-spacing: -.01em; }
        .logo em { font-style: normal; color: var(--accent-ink); }
        .bag { inline-size: 34px; block-size: 34px; border-radius: 99px; display: grid; place-items: center; background: var(--surface-2); font: 700 13px / 1 var(--font-ui); }
        .shop { padding: 18px ${PAD}px; display: grid; gap: 14px; }
        .shop h3 { font: 650 22px / 1.1 var(--font-display); letter-spacing: -.01em; }
        .grid { display: grid; gap: ${GAP}px; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); }
        .card { display: grid; gap: 6px; align-content: start; }
        .card i { aspect-ratio: 4 / 3; border-radius: 12px;
                  background: radial-gradient(ellipse 30% 34% at 50% 56%, color-mix(in oklab, var(--accent) 70%, var(--surface)) 0 96%, transparent),
                              linear-gradient(var(--accent-soft), color-mix(in oklab, var(--accent-soft) 70%, var(--surface))); }
        .card:nth-child(2n) i { background: radial-gradient(ellipse 34% 26% at 50% 60%, var(--line-strong) 0 96%, transparent), var(--surface-2); }
        .card b { font-size: 16px; font-weight: 650; }
        .card small { font-size: 13px; color: var(--ink-muted); }
        .card span { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-weight: 650; }
        .card u { text-decoration: none; padding: 7px 12px; border-radius: 8px; background: var(--accent); color: var(--on-accent); font-size: 14px; }

        /* the ruler: zones by column count, a health strip underneath, a marker for the current width */
        .ruler { position: relative; display: grid; gap: 4px; padding-block: 22px 18px; }
        .zones, .health { position: relative; border-radius: 6px; overflow: clip; }
        .zones { block-size: 26px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .zones span { position: absolute; inset-block: 0; display: grid; place-items: center; font: 650 var(--step--2) / 1 var(--font-ui); color: var(--accent-ink); white-space: nowrap; overflow: hidden;
                      border-inline-start: 2px solid var(--accent); background: color-mix(in oklab, var(--accent-soft) calc(var(--n) * 22%), var(--surface)); }
        .zones span:first-child { border-inline-start: 0; }
        .health { block-size: 6px; }
        .health span { position: absolute; inset-block: 0; }
        .health .ok { background: var(--success); } .health .cramped { background: var(--danger); } .health .stretched { background: var(--warning); }
        .ticks span { position: absolute; inset-block-start: 2px; translate: -50% 0; font: 600 var(--step--2) / 1 var(--font-mono); color: var(--accent-ink); }
        .ends { display: flex; justify-content: space-between; font: 500 var(--step--2) / 1 var(--font-mono); color: var(--ink-faint); }
        .marker { position: absolute; inset-block: 16px 22px; inline-size: 0; border-inline-start: 2px solid var(--ink); translate: -1px 0; transition: inset-inline-start var(--dur-2) var(--ease-out); }
        .marker::before { content: ''; position: absolute; inset-block-start: -5px; inset-inline-start: -6px; inline-size: 10px; block-size: 10px; border-radius: 99px; background: var(--ink); }

        .read { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-4); }
        .num { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .num small { font: 500 var(--step--1) / 1 var(--font-ui); color: var(--ink-muted); letter-spacing: 0; }
        .tag { padding: 3px 10px; border-radius: 99px; font: var(--text-label); }
        .tag.ok { color: var(--success); background: color-mix(in oklab, var(--success) 14%, transparent); }
        .tag.cramped { color: var(--danger); background: color-mix(in oklab, var(--danger) 14%, transparent); }
        .tag.stretched { color: var(--warning); background: color-mix(in oklab, var(--warning) 16%, transparent); }
        .note { flex-basis: 100%; text-align: start; text-wrap: pretty; min-block-size: 3em; }
        .legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); font-size: var(--step--2); color: var(--ink-muted); }
        .legend span::before { content: ''; display: inline-block; inline-size: 10px; block-size: 4px; border-radius: 2px; margin-inline-end: 6px; vertical-align: middle; background: var(--c); }
      </style>
      <div class="wrap">
        <div class="fit">
          <div class="win">
            <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">kiln.shop/new</span></div>
            <div class="vp" aria-hidden="true" data-overflow-ok>
              <div class="screen">
                <header class="s-head"><span class="logo">Kiln <em>&amp;</em> Co.</span><span class="bag">2</span></header>
                <section class="shop"><h3>New this week</h3>
                  <div class="grid">${PRODUCTS.map(([n, d, p]) => `<div class="card"><i></i><b>${n}</b><small>${d}</small><span>$${p}<u>Add to cart</u></span></div>`).join('')}</div>
                </section>
              </div>
            </div>
          </div>
        </div>
        <div class="ruler" aria-hidden="true">
          <div class="ticks"></div>
          <div class="zones"></div>
          <div class="health"></div>
          <div class="ends"><span>${MIN}px</span><span>${MAX}px</span></div>
          <div class="marker"></div>
        </div>
        <div class="legend" aria-hidden="true"><span style="--c: var(--success)">Cards ${CARD_MIN}–480px</span><span style="--c: var(--danger)">Crushed</span><span style="--c: var(--warning)">Stretched</span></div>
        <div class="read" aria-live="polite">
          <span class="num"><span class="cw"></span> <small>px per card</small></span><span class="tag"></span>
          <p class="note caption"></p>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const fit = $('.fit'), win = $('.win'), vp = $('.vp'), screen = $('.screen'), grid = $('.grid');
    const zones = $('.zones'), health = $('.health'), ticks = $('.ticks'), marker = $('.marker');
    const cwEl = $('.cw'), tag = $('.tag'), note = $('.note');
    // In a quiz the verdict words would name the fault; the layout has to speak for itself.
    if (kit.quiz) { tag.style.display = 'none'; $('.legend').style.display = 'none'; }

    let W = 360;
    const layout = () => {
      const s = Math.min(1, fit.clientWidth / W);
      win.style.inlineSize = `${W * s}px`;
      screen.style.inlineSize = `${W}px`;
      screen.style.blockSize = `${vp.clientHeight / s}px`;
      screen.style.scale = String(s);
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    let drawn = '';
    return (s) => {
      W = s.width;
      if (drawn !== s.set) {
        drawn = s.set;
        zones.innerHTML = runs((w) => colsAt(s.set, w)).map((r) =>
          `<span style="inset-inline-start:${pct(r.from)}; inline-size:calc(${pct(r.to)} - ${pct(r.from)} + 2px); --n:${r.v}">${r.v} col${r.v > 1 ? 's' : ''}</span>`).join('');
        health.innerHTML = runs((w) => verdict(cardAt(s.set, w))).map((r) =>
          `<span class="${r.v}" style="inset-inline-start:${pct(r.from)}; inline-size:calc(${pct(r.to)} - ${pct(r.from)} + 2px)"></span>`).join('');
        ticks.innerHTML = SETS[s.set].map((b) => `<span style="inset-inline-start:${pct(b)}">${b}</span>`).join('');
      }
      const n = colsAt(s.set, W), cw = Math.round(cardAt(s.set, W)), v = verdict(cw);
      grid.style.setProperty('--cols', n);
      marker.style.insetInlineStart = pct(W);
      layout();
      cwEl.textContent = cw;
      tag.className = `tag ${v}`;
      tag.textContent = { ok: 'Comfortable', cramped: 'Crushed', stretched: 'Stretched' }[v];
      const where = s.set === 'none' ? 'with no breakpoints' : s.set === 'devices' ? 'with breakpoints at 768 and 1024' : `with breakpoints at ${SETS.content.join(', ')}`;
      note.textContent = v === 'cramped'
        ? `${n} columns at ${W}px leaves ${cw}px per card: names wrap and buttons break. The layout needs a breakpoint here.`
        : v === 'stretched'
          ? `One card ${cw}px wide: a single mug fills the window. Plenty of windows land between 529 and 767px, so this gap is real.`
          : s.set === 'content'
            ? `${n} column${n > 1 ? 's' : ''} ${where}: each one sits where a ${CARD_MIN}px card would no longer fit, so the strip stays green all the way.`
            : `${n} column${n > 1 ? 's' : ''} ${where}. Fine here, but drag across the whole ruler and watch the strip.`;
    };
  },
});
