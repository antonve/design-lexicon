import { term, range, choice } from '../kit/term.js';

const MIN = 320, MAX = 1280;
const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
// Each value: [size at 320px, size at 1280px] for fluid; [base, ≥640, ≥1024] for stepped.
const SIZES = {
  head: { fluid: [28, 56], steps: [28, 40, 56] },
  pad: { fluid: [16, 64], steps: [16, 32, 64] },
  body: { fluid: [16, 19], steps: [16, 17, 19] },
};
const fluid = ([a, b], w) => clamp(a, a + ((b - a) * (w - MIN)) / (MAX - MIN), b);
const stepped = ([a, b, c], w) => (w >= 1024 ? c : w >= 640 ? b : a);
const size = (k, mode, w) => (mode === 'fluid' ? fluid(SIZES[k].fluid, w) : stepped(SIZES[k].steps, w));
// The clamp() a developer would write for [a, b] between 320 and 1280px, in rem + vw.
function clampCss([a, b]) {
  const slope = (b - a) / (MAX - MIN), icept = a - slope * MIN;
  const r = (n) => +(n / 16).toFixed(2);
  return `clamp(${r(a)}rem, ${icept ? `${r(icept)}rem + ` : ''}${+(slope * 100).toFixed(2)}vw, ${r(b)}rem)`;
}

// Graph geometry (SVG user units).
const G = { w: 400, h: 172, l: 34, r: 392, t: 12, b: 146, lo: 24, hi: 60 };
const gx = (w) => G.l + ((w - MIN) / (MAX - MIN)) * (G.r - G.l);
const gy = (px) => G.b - ((px - G.lo) / (G.hi - G.lo)) * (G.b - G.t);

export default term({
  hook: 'Stairs jump at every landing; a ramp gets you there with no jolt',
  explain: [
    'Fluid sizing scales type and spacing smoothly with the screen instead of jumping at breakpoints. One CSS line does it: `font-size: clamp(1.75rem, 1.17rem + 2.92vw, 3.5rem)` means "never below 28px, never above 56px, and in between grow with the viewport".',
    'The same trick works for padding, gaps and margins, so a section breathes a little more on every extra pixel of width rather than in three sudden steps.',
  ],
  why: 'Stepped sizes only look right at the widths someone checked. One pixel below a breakpoint, the headline is at its smallest for the widest screen in the range, then it snaps to a new size and the layout shifts. Fluid values are right everywhere, and they mean fewer breakpoints to maintain. Most modern design systems define their biggest type sizes this way.',
  rules: [
    'Always set a minimum and a maximum: `clamp(min, preferred, max)`.',
    'Mix `rem` into the middle value so the size still follows the user’s font settings.',
    'Let large headings grow up to 2× and body text only ~20%.',
    'Scale padding and gaps with the same curve so space and type stay in proportion.',
  ],
  related: ['type-scale', 'breakpoints', 'dynamic-type-text-scaling', '8pt-spacing-scale', 'container-queries'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .dot { transition: transform .6s var(--ease-in-out); }
      :host(:hover) .dot, :host(:focus-within) .dot { transform: translate(52px, -34px); }
    </style>
    <path class="stroke-muted" d="M14 80 H58 V62 H100 V36 H146" stroke-width="2.5" stroke-dasharray="3 4" stroke-linejoin="round"/>
    <path class="stroke-accent" d="M14 80 H40 L118 32 H146" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="fill-accent dot" cx="66" cy="64" r="6"/>
    <text class="fill-ink" x="16" y="70" font-size="12" font-weight="700" font-family="var(--font-display)">Aa</text>
    <text class="fill-ink" x="114" y="24" font-size="22" font-weight="700" font-family="var(--font-display)">Aa</text>
  </svg>`,
  thumbAlt: 'A smooth ramp with flat ends rising from a small “Aa” to a large one, beside a dashed staircase',

  controls: {
    mode: choice({ label: 'Sizes change', options: { steps: 'At breakpoints', fluid: 'Fluidly' }, value: 'fluid' }),
    width: range({ label: 'Window width', min: MIN, max: MAX, step: 1, value: 800, unit: 'px' }),
  },

  demo(stage, kit) {
    const path = (fn) => {
      let d = '';
      for (let w = MIN; w <= MAX; w += 4) d += `${d ? 'L' : 'M'}${gx(w).toFixed(1)} ${gy(fn(w)).toFixed(1)}`;
      return d;
    };
    stage.innerHTML = `
      <style>
        h3, p, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        @container (min-width: 760px) { .wrap { grid-template-columns: minmax(280px, 1fr) minmax(0, 1.3fr); align-items: start; } }
        .chart { display: grid; gap: var(--space-3); align-content: start; }
        .chart svg { inline-size: 100%; block-size: auto; overflow: visible; }
        .axis { fill: none; stroke: var(--line-strong); stroke-width: 1; }
        .grid line { stroke: var(--line); stroke-width: 1; }
        .lbl { fill: var(--ink-faint); font: 500 12px var(--font-mono); }
        .ln { fill: none; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; transition: stroke var(--dur-2), opacity var(--dur-2), stroke-width var(--dur-2); }
        .ln.on { stroke: var(--accent); opacity: 1; stroke-width: 4; }
        .ln.off { stroke: var(--ink-faint); opacity: .45; stroke-dasharray: 2 6; stroke-width: 2.5; }
        .cursor { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 3 3; opacity: .5; }
        .dot { fill: var(--accent); stroke: var(--surface); stroke-width: 3; }
        .chart circle, .chart line.cursor { transition: cx var(--dur-1) var(--ease-out), cy var(--dur-2) var(--ease-out), x1 var(--dur-1), x2 var(--dur-1); }
        .code { padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line);
                font: 500 12px / 1.6 var(--font-mono); color: var(--ink-muted); overflow-wrap: anywhere; }
        .code b { color: var(--accent-ink); }
        .stats { display: flex; flex-wrap: wrap; gap: var(--space-2); }
        .stats span { padding: 3px 10px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font: var(--text-label); color: var(--ink-muted); }
        .stats b { color: var(--ink); font-variant-numeric: tabular-nums; }
        .note { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; min-block-size: 3em; }

        .fit { min-inline-size: 0; }
        .win { margin-inline: auto; border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: clip; }
        .bar { display: flex; align-items: center; gap: 5px; padding: 8px 10px; background: var(--surface-2); border-block-end: 1px solid var(--line); }
        .bar i { inline-size: 7px; block-size: 7px; border-radius: 99px; background: var(--line-strong); flex: none; }
        .px { margin-inline-start: auto; font: 650 var(--step--2) / 1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .vp { position: relative; overflow: clip; }
        .screen { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; background: var(--surface); }
        .hero { display: grid; gap: calc(var(--pad) * .4); padding: var(--pad); line-height: 1.5; font-size: var(--body);
                background: linear-gradient(180deg, var(--accent-tint), var(--surface)); }
        .hero small { font: 700 13px / 1 var(--font-ui); letter-spacing: .12em; text-transform: uppercase; color: var(--accent-ink); }
        .hero h3 { font: 650 var(--head) / 1.04 var(--font-display); letter-spacing: -.02em; max-inline-size: 16ch; text-wrap: balance; }
        .hero p { max-inline-size: 46ch; color: var(--ink-muted); }
        .hero u { justify-self: start; text-decoration: none; padding: .6em 1.2em; border-radius: 10px; background: var(--accent); color: var(--on-accent); font-weight: 650; }
        .hero > * { transition: font-size var(--dur-2) var(--ease-out); }
        .hero { transition: padding var(--dur-2) var(--ease-out), gap var(--dur-2) var(--ease-out); }
      </style>
      <div class="wrap">
        <div class="chart">
          <svg viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="Headline size plotted against window width">
            <g class="grid">${[28, 40, 56].map((v) => `<line x1="${G.l}" x2="${G.r}" y1="${gy(v)}" y2="${gy(v)}"/><text class="lbl" x="${G.l - 6}" y="${gy(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>
            <path class="axis" d="M${G.l} ${G.t} V${G.b} H${G.r}"/>
            ${[320, 640, 1024, 1280].map((v) => `<text class="lbl" x="${gx(v)}" y="${G.b + 18}" text-anchor="${v === 320 ? 'start' : v === 1280 ? 'end' : 'middle'}">${v}</text>`).join('')}
            <path class="ln steps" d="${path((w) => stepped(SIZES.head.steps, w))}"/>
            <path class="ln fluid" d="${path((w) => fluid(SIZES.head.fluid, w))}"/>
            <line class="cursor" y1="${G.t}" y2="${G.b}"/>
            <circle class="dot" r="7"/>
          </svg>
          <code class="code"></code>
          <div class="stats" aria-live="polite"><span>Headline <b class="s-head"></b></span><span>Padding <b class="s-pad"></b></span><span>Body <b class="s-body"></b></span></div>
          <p class="note"></p>
        </div>
        <div class="fit">
          <div class="win">
            <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="px"></span></div>
            <div class="vp" aria-hidden="true" data-overflow-ok>
              <div class="screen">
                <section class="hero"><small>Spring issue</small><h3>Small screens, big ideas</h3>
                  <p>Twelve essays on designing for the phone in your pocket and the monitor on your desk, at the same time.</p><u>Read the issue</u></section>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const fit = $('.fit'), win = $('.win'), vp = $('.vp'), screen = $('.screen'), hero = $('.hero');
    const lines = { steps: $('.ln.steps'), fluid: $('.ln.fluid') }, dot = $('.dot'), cursor = $('.cursor');
    const code = $('.code'), px = $('.px'), note = $('.note');
    const stat = { head: $('.s-head'), pad: $('.s-pad'), body: $('.s-body') };

    let W = 800;
    const layout = () => {
      const s = Math.min(1, fit.clientWidth / W);
      win.style.inlineSize = `${W * s}px`;
      screen.style.inlineSize = `${W}px`;
      screen.style.scale = String(s);
      vp.style.blockSize = `${screen.offsetHeight * s}px`;
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    ro.observe(screen);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      W = s.width;
      const v = { head: size('head', s.mode, W), pad: size('pad', s.mode, W), body: size('body', s.mode, W) };
      hero.style.setProperty('--head', `${v.head}px`);
      hero.style.setProperty('--pad', `${v.pad}px`);
      hero.style.setProperty('--body', `${v.body}px`);
      layout();
      for (const k of ['steps', 'fluid']) { lines[k].classList.toggle('on', k === s.mode); lines[k].classList.toggle('off', k !== s.mode); }
      dot.setAttribute('cx', gx(W)); dot.setAttribute('cy', gy(v.head));
      cursor.setAttribute('x1', gx(W)); cursor.setAttribute('x2', gx(W));
      px.textContent = `${W}px`;
      const f = (n) => `${+n.toFixed(1)}px`;
      stat.head.textContent = f(v.head); stat.pad.textContent = f(v.pad); stat.body.textContent = f(v.body);
      const bp = W >= 1024 ? '(min-width: 1024px)' : W >= 640 ? '(min-width: 640px)' : 'base';
      code.innerHTML = s.mode === 'fluid'
        ? `font-size: ${clampCss(SIZES.head.fluid)} <b>→ ${f(v.head)}</b>`
        : `font-size: ${v.head}px; <span>/* ${bp} */</span> <b>→ ${f(v.head)}</b>`;
      const next = W < 640 ? 640 : W < 1024 ? 1024 : null;
      note.textContent = s.mode === 'fluid'
        ? `Every 100px of width adds ${(((56 - 28) / 960) * 100).toFixed(1)}px of headline and 5px of padding. No jumps, and no in-between width that nobody checked.`
        : next
          ? `${W}px gets the same ${v.head}px headline as ${W < 640 ? 320 : 640}px. At ${next}px it jumps to ${stepped(SIZES.head.steps, next)}px in one go and everything below it shifts.`
          : `${v.head}px from here on. The 1023px window got 40px: a 16px jump for one pixel of width.`;
    };
  },
});
