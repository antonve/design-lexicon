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
  why: 'Subtle at 16px, obvious at 160px: large smoothed shapes look carved from one piece, plain-rounded ones look assembled. That is why phone app icons use it; on the web it needs SVG or CSS `corner-shape`.',
  rules: [
    'Use about 60% smoothing for icons and hero cards.',
    'Smoothing needs room: the corner eats up to 2× the radius along each edge.',
    'Skip it below ~24px radius; nobody can see the difference there.',
    'Use the same smoothing everywhere you use it, or the shapes look related but wrong.',
  ],
  related: ['corner-radius-scale', 'concentric-radii', 'optical-alignment', 'icon-stroke-weight-icon-grid'],

  // Thumb: the icon, plus its top-right edge stretched tall (as in the demo) so the red difference is visible at all.
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <path class="fill-accent" d="${shape(64, 64, 18, 0.8).d}" transform="translate(8 18)"/>
    <circle class="fill-surface" cx="40" cy="50" r="11"/>
    <rect class="fill-surface stroke-muted" x="84.5" y="14.5" width="68" height="72" rx="8"/>
    <svg x="85" y="15" width="67" height="71" viewBox="${200 - 1.6 * 44 - 6} -1 ${1.6 * 44 + 6 - 22} 9" preserveAspectRatio="none">
      <path class="fill-accent" d="${shape(200, 200, 44, 0.6).d}"/>
      <path d="${shape(200, 200, 44, 0.6).d} ${shape(200, 200, 44, 0).d}" style="fill:var(--danger);fill-rule:evenodd"/>
    </svg>
    <path class="stroke-ink" d="M70 24 L84 18" stroke-width="1.2" stroke-dasharray="2 2"/>
  </svg>`,
  thumbAlt: 'An app icon with gently eased bends, and a stretched close-up of one edge where a red wedge marks the change from a plain rounded square',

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
        .zoom { max-inline-size: 260px; aspect-ratio: 1; block-size: auto; justify-self: center; border-radius: var(--radius-3); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .shape, .diff { transition: d var(--dur-4) var(--ease-out); }
        .icon .shape { fill: var(--accent); filter: drop-shadow(0 10px 18px oklch(25% 0.06 var(--h) / .25)); }
        .zoom .shape { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
        /* The subject: everything that is inside one outline but not the other. */
        .diff { fill: var(--danger); fill-rule: evenodd; transition: d var(--dur-4) var(--ease-out), opacity var(--dur-2); }
        .ref { fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-dasharray: 4 4; vector-effect: non-scaling-stroke; transition: d var(--dur-4) var(--ease-out), opacity var(--dur-2); }
        .off .ref, .off .diff { opacity: 0; }
        .glyph { fill: none; stroke: var(--on-accent); stroke-width: 14; stroke-linecap: round; }
        .side { display: grid; gap: var(--space-2); justify-items: center; }
        .hold { min-block-size: 44px; touch-action: none; user-select: none; -webkit-user-select: none; }
        .hold[aria-pressed="true"] { background: var(--ink); color: var(--surface); }
        .key { display: flex; align-items: center; gap: var(--space-2); justify-content: center; font-size: var(--step--1); color: var(--ink-muted); }
        .key i { inline-size: 12px; block-size: 12px; border-radius: 3px; background: var(--danger); }
        .plot { margin-block-start: var(--space-5); display: grid; gap: var(--space-1); max-inline-size: 560px; margin-inline: auto; }
        .plot svg { inline-size: 100%; overflow: visible; }
        .curve { fill: none; stroke: var(--accent); stroke-width: 3; stroke-linejoin: round; vector-effect: non-scaling-stroke; transition: d var(--dur-4) var(--ease-out); }
        .curve.ref { stroke: var(--ink); stroke-width: 1.5; }
        .axis { stroke: var(--line-strong); stroke-width: 1; }
        .plot .ticks { display: flex; justify-content: space-between; font-size: var(--step--2); color: var(--ink-muted); }
        .plot .label { font-size: var(--step--2); }
        .note { margin-block-start: var(--space-3); }
      </style>
      <div class="wrap">
        <svg class="icon" viewBox="-10 -10 220 220" role="img" aria-label="App icon shape; the strips where it differs from a plain rounded square are filled red">
          <path class="shape"/><circle class="glyph" cx="100" cy="100" r="34"/><path class="diff"/><path class="ref"/>
        </svg>
        <div class="side">
          <svg class="zoom" data-overflow-ok viewBox="120 -1 60 9" preserveAspectRatio="none" role="img" aria-label="Where the top edge meets the bend, magnified and stretched tall">
            <path class="shape"/><path class="diff"/><path class="ref"/></svg>
          <span class="label">Where the edge meets the bend, magnified and stretched tall</span>
          <span class="key"><i></i>The part smoothing changes</span>
          <button class="btn secondary hold" type="button" aria-pressed="false">Hold to flip to plain</button>
        </div>
      </div>
      <div class="plot">
        <span class="label">How hard it bends</span>
        <svg viewBox="0 0 320 76" role="img" aria-label="How sharply the outline bends, from one edge through the corner to the next">
          <path class="axis" d="M0 70 H320"/>
          <path class="curve ref"/><path class="curve main"/>
        </svg>
        <div class="ticks" aria-hidden="true"><span>Edge</span><span>Corner</span><span>Edge</span></div>
      </div>
      <p class="caption note"></p>`;
    const shapes = stage.querySelectorAll('.shape');
    const refs = stage.querySelectorAll('.wrap .ref');
    const diffs = stage.querySelectorAll('.diff');
    const zoom = stage.querySelector('.zoom');
    const wrap = stage.querySelector('.wrap');
    const plot = stage.querySelector('.plot');
    const main = stage.querySelector('.curve.main');
    const ref = stage.querySelector('.curve.ref');
    const hold = stage.querySelector('.hold');
    const note = stage.querySelector('.note');
    // Set both the CSS `d` (so it animates) and the attribute (fallback where CSS `d` is unsupported).
    const draw = (el, d) => { el.style.d = `path("${d}")`; el.setAttribute('d', d); };
    let st = null;
    let held = false;

    const paint = () => {
      const smooth = shape(200, 200, st.radius, held ? 0 : st.smooth / 100);
      const plain = shape(200, 200, st.radius, 0);
      for (const el of shapes) draw(el, smooth.d);
      for (const el of refs) draw(el, plain.d);
      for (const el of diffs) draw(el, `${smooth.d} ${plain.d}`);
      draw(main, curvature(smooth.ease, smooth.arcLen));
      draw(ref, curvature(0.01, plain.arcLen));
      // The two outlines differ by well under 1% of the size, so magnify the transition zone on the top edge (from just
      // before the bend starts to halfway into the corner) and stretch it about 6× taller than wide, like a road profile.
      const p = Math.min((1 + st.smooth / 100) * st.radius, 100);
      const w = Math.max(12, p + 6 - st.radius * 0.5);
      const h = Math.max(4, st.radius * 0.2);
      zoom.setAttribute('viewBox', `${(200 - p - 6).toFixed(1)} -1 ${w.toFixed(1)} ${h.toFixed(1)}`);
      hold.setAttribute('aria-pressed', String(held));
    };
    const press = (on) => { if (held === on || !st) return; held = on; paint(); };
    hold.addEventListener('pointerdown', () => press(true));
    for (const t of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) hold.addEventListener(t, () => press(false));
    hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } });
    hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') press(false); });

    return (s) => {
      st = s;
      paint();
      wrap.classList.toggle('off', !s.plain);
      plot.classList.toggle('off', !s.plain);
      note.textContent = s.smooth === 0
        ? '0%: plain border-radius, so the close-up shows no red. Straight, then instantly bent at full strength: that cliff in the chart is the kink you feel.'
        : `${s.smooth}%: the red in the close-up is what smoothing changes. The bend starts earlier and tightens gradually: a ramp, not a cliff. Hold the button to watch it snap back.`;
    };
  },
});
