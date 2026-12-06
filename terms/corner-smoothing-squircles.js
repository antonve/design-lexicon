import { term, range, toggle } from '../kit/term.js';

const rad = (deg) => (deg * Math.PI) / 180;

// Smoothed rounded rectangle (the "corner smoothing" construction): a shorter circular arc, eased into each straight
// edge by a cubic Bézier. smoothing 0 = plain border-radius. Always emits the same commands, so CSS can morph `d`.
function shape(w, h, radius, smoothing) {
  const budget = Math.min(w, h) / 2;
  const R = Math.min(radius, budget);
  const s = Math.min(smoothing, budget / R - 1);
  const p = Math.min((1 + s) * R, budget);
  const arcDeg = 90 * (1 - s);
  const arc = Math.sin(rad(arcDeg / 2)) * R * Math.SQRT2;
  const p34 = R * Math.tan(rad((90 - arcDeg) / 4));
  const c = p34 * Math.cos(rad(45 * s));
  const d = c * Math.tan(rad(45 * s));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;
  const n = (v) => +v.toFixed(2);
  const [A, AB, ABC, BC, C, D, X] = [a, a + b, a + b + c, b + c, c, d, arc].map(n);
  return {
    d: `M ${n(w - p)} 0 c ${A} 0 ${AB} 0 ${ABC} ${D} a ${n(R)} ${n(R)} 0 0 1 ${X} ${X} c ${D} ${C} ${D} ${BC} ${D} ${ABC} `
      + `L ${w} ${n(h - p)} c 0 ${A} 0 ${AB} ${-D} ${ABC} a ${n(R)} ${n(R)} 0 0 1 ${-X} ${X} c ${-C} ${D} ${-BC} ${D} ${-ABC} ${D} `
      + `L ${n(p)} ${h} c ${-A} 0 ${-AB} 0 ${-ABC} ${-D} a ${n(R)} ${n(R)} 0 0 1 ${-X} ${-X} c ${-D} ${-C} ${-D} ${-BC} ${-D} ${-ABC} `
      + `L 0 ${n(p)} c 0 ${-A} 0 ${-AB} ${D} ${-ABC} a ${n(R)} ${n(R)} 0 0 1 ${X} ${-X} c ${C} ${-D} ${BC} ${-D} ${ABC} ${-D} Z`,
    ease: Math.hypot(ABC, D), // length of each easing section
    arcLen: R * rad(arcDeg),
  };
}

// Curvature along one corner, as a little chart: flat (straight edge), up to 1/R, flat (arc), back to 0.
function curvature(ease, arcLen) {
  const mid = 160, base = 70, top = 18;
  const x1 = mid - arcLen / 2 - ease, x2 = mid - arcLen / 2, x3 = mid + arcLen / 2, x4 = mid + arcLen / 2 + ease;
  const k = ease * 0.55;
  return `M 0 ${base} L ${x1} ${base} C ${x1 + k} ${base} ${x2 - k} ${top} ${x2} ${top} L ${x3} ${top} C ${x3 + k} ${top} ${x4 - k} ${base} ${x4} ${base} L 320 ${base}`;
}

export default term({
  hook: 'A circle glued to a straight line has a kink; a squircle eases into the bend',
  explain: [
    'A normal `border-radius` corner is a quarter circle stuck onto two straight edges. The edge is perfectly straight, then instantly curved at full strength. Your eye notices that sudden switch as a faint kink.',
    'Corner smoothing (a "squircle") starts the bend earlier and tightens it gradually, so the curvature ramps up instead of jumping. Design tools expose it as a smoothing percentage; around 60% matches the app icons on a modern phone home screen.',
  ],
  why: 'It is subtle at 16px and obvious at 160px: large smoothed shapes look carved from one piece, plain-rounded ones look assembled. That is why phone app icons, phone hardware and many brand cards use it. On the web you need SVG or the newer CSS `corner-shape` property, so save it for big, prominent shapes.',
  rules: [
    'Use about 60% smoothing for icons and hero cards.',
    'Smoothing needs room: the corner eats up to 2× the radius along each edge.',
    'Skip it below ~24px radius; nobody can see the difference there.',
    'Use the same smoothing everywhere you use it, or the shapes look related but wrong.',
  ],
  related: ['corner-radius-scale', 'concentric-radii', 'optical-alignment', 'icon-stroke-weight-icon-grid'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <path class="fill-accent" d="${shape(76, 76, 30, 0.8).d}" transform="translate(42 12)"/>
    <rect class="stroke-ink" x="42" y="12" width="76" height="76" rx="30" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>
    <circle class="fill-surface" cx="80" cy="50" r="13"/>
  </svg>`,
  thumbAlt: 'A filled app-icon shape with gently eased corners, and a dashed outline of an ordinary rounded square on it for comparison',

  controls: {
    smooth: range({ label: 'Smoothing', min: 0, max: 100, step: 10, value: 60, unit: '%' }),
    radius: range({ label: 'Radius', min: 16, max: 60, step: 2, value: 44, unit: 'px' }),
    plain: toggle({ label: 'Compare with plain', value: true }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: 1fr; align-items: center; }
        @container (min-width: 640px) { .wrap { grid-template-columns: 1fr 1fr; } }
        .icon, .zoom { display: block; inline-size: 100%; }
        .icon { overflow: visible; } .zoom { overflow: hidden; }
        .icon { max-inline-size: 220px; justify-self: center; }
        .zoom { max-inline-size: 260px; justify-self: center; border-radius: var(--radius-3); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .shape { transition: d var(--dur-4) var(--ease-out); }
        .icon .shape { fill: var(--accent); filter: drop-shadow(0 10px 18px oklch(25% 0.06 var(--h) / .25)); }
        .zoom .shape { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1.2; }
        .ref { fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-dasharray: 4 4; transition: d var(--dur-4) var(--ease-out), opacity var(--dur-2); }
        .zoom .ref { stroke-width: .6; stroke-dasharray: 2 2; }
        .off .ref { opacity: 0; }
        .glyph { fill: none; stroke: var(--on-accent); stroke-width: 14; stroke-linecap: round; }
        .zcap { text-align: center; margin-block-start: var(--space-2); }
        .plot { margin-block-start: var(--space-5); display: grid; gap: var(--space-2); max-inline-size: 560px; margin-inline: auto; }
        .plot svg { inline-size: 100%; overflow: visible; }
        .curve { fill: none; stroke: var(--accent); stroke-width: 3; stroke-linejoin: round; transition: d var(--dur-4) var(--ease-out); }
        .curve.ref { stroke: var(--ink); stroke-width: 1.5; }
        .axis { stroke: var(--line-strong); stroke-width: 1; }
        .plot text { fill: var(--ink-muted); font: 600 10px var(--font-ui); letter-spacing: .04em; }
        .note { margin-block-start: var(--space-3); }
      </style>
      <div class="wrap">
        <svg class="icon" viewBox="-10 -10 220 220" role="img" aria-label="App icon shape">
          <path class="shape"/><circle class="glyph" cx="100" cy="100" r="34"/><path class="ref"/>
        </svg>
        <div><svg class="zoom" data-overflow-ok viewBox="128 -6 80 80" role="img" aria-label="Top right corner, magnified">
          <path class="shape"/><path class="ref"/></svg>
          <p class="label zcap">One corner, magnified</p></div>
      </div>
      <div class="plot">
        <svg viewBox="0 0 320 88" role="img" aria-label="How sharply the outline bends, from one edge through the corner to the next">
          <path class="axis" d="M0 70 H320"/>
          <text x="0" y="86">EDGE</text><text x="160" y="86" text-anchor="middle">CORNER</text><text x="320" y="86" text-anchor="end">EDGE</text>
          <text x="0" y="10">HOW HARD IT BENDS</text>
          <path class="curve ref"/><path class="curve main"/>
        </svg>
      </div>
      <p class="caption note"></p>`;
    const shapes = stage.querySelectorAll('.shape');
    const refs = stage.querySelectorAll('.wrap .ref');
    const wrap = stage.querySelector('.wrap');
    const plot = stage.querySelector('.plot');
    const main = stage.querySelector('.curve.main');
    const ref = stage.querySelector('.curve.ref');
    const note = stage.querySelector('.note');

    return (s) => {
      const smooth = shape(200, 200, s.radius, s.smooth / 100);
      const plain = shape(200, 200, s.radius, 0);
      for (const el of shapes) el.style.d = `path("${smooth.d}")`;
      for (const el of refs) el.style.d = `path("${plain.d}")`;
      main.style.d = `path("${curvature(smooth.ease, smooth.arcLen)}")`;
      ref.style.d = `path("${curvature(0.01, plain.arcLen)}")`;
      wrap.classList.toggle('off', !s.plain);
      plot.classList.toggle('off', !s.plain);
      note.textContent = s.smooth === 0
        ? '0%: plain border-radius. Straight, then instantly bent at full strength: that cliff in the chart is the kink you feel.'
        : `${s.smooth}%: the bend starts earlier and tightens gradually, a ramp instead of a cliff. The dashed line is plain border-radius.`;
    };
  },
});
