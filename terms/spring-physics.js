import { term, range, action } from '../kit/term.js';

// Mass is fixed at 1, so the spring is just: acceleration = -stiffness * offset - damping * velocity.
const simulate = (k, c, ms = 2000, step = 1 / 600) => {
  let x = 1, v = 0, crossings = 0, settle = 0;
  const pts = [];
  for (let i = 0, t = 0; t <= ms / 1000; i++, t += step) {
    const pv = v;
    v += (-k * x - c * v) * step;
    x += v * step;
    if (pv !== 0 && Math.sign(v) !== Math.sign(pv) && Math.abs(x) > 0.02) crossings++; // a visible swing past rest
    if (Math.abs(x) > 0.01 || Math.abs(v) > 0.05) settle = t;
    if (i % 6 === 0) pts.push([t, x]);
  }
  return { pts, crossings, settle: Math.round(settle * 1000) };
};

export default term({
  hook: 'Give motion a stiffness and a friction, and let physics pick the duration',
  explain: [
    'A spring animation does not run for a fixed time along a fixed curve. It simulates a weight on a spring: stiffness pulls the element toward its target, damping bleeds off speed, and the frame-by-frame result is the motion.',
    'Low damping overshoots and wobbles; high damping glides in with no bounce. Because the simulation keeps velocity, a spring can be grabbed mid-flight and thrown again without a jump.',
  ],
  why: 'iOS sheets, map pins and drag-to-dismiss cards run on springs because they settle like real objects and answer how hard you flicked. A little bounce reads as playful; too much reads as a toy.',
  rules: [
    'Start near critical damping (ratio 0.7–1) and add bounce only for playful moments.',
    'Carry the release velocity of a drag or flick into the spring.',
    'Never let a spring overshoot more than 2–3 times; it starts to feel seasick.',
    'Use springs for things the user moves; use curves for ambient fades.',
  ],
  related: ['easing-curves', 'interruptible-animation', 'direct-manipulation', 'gestures'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bob { transition: transform .9s var(--ease-spring); }
      :host(:hover) .bob { transform: translateX(-18px); }
    </style>
    <path class="stroke-muted" stroke-width="1.5" stroke-dasharray="3 4" d="M10 78H150"/>
    <path class="stroke-accent" stroke-width="2.5" stroke-linejoin="round" fill="none"
      d="M10 78Q19 14 28 78T46 78Q53 40 60 78T74 78Q80 58 86 78T98 78Q103 68 108 78T118 78Q122 73 126 78T134 78Q138 76 150 78"/>
    <rect class="fill-muted" x="8" y="6" width="4" height="28" rx="2"/>
    <g class="bob">
      <path class="stroke-ink" stroke-width="2.5" stroke-linejoin="round" d="M12 20L18 12L24 28L30 12L36 28L42 12L48 28L54 12L60 28L66 20H74"/>
      <circle class="fill-accent" cx="86" cy="20" r="13"/>
    </g>
  </svg>`,
  thumbAlt: 'A weight on a coil above a wave that overshoots its baseline a few times, each swing smaller, then rests',

  controls: {
    stiffness: range({ label: 'Stiffness', min: 40, max: 400, step: 10, value: 180 }),
    damping: range({ label: 'Damping', min: 2, max: 40, step: 1, value: 14 }),
    pull: action({ label: 'Pull and release' }),
  },

  spot: {
    scene: 'A card you drag to dismiss in a banking app',
    broken: { stiffness: 180, damping: 2 },
    answer: 'The tile swings past its rest point a dozen times before settling, which feels like a toy. Raise damping toward a ratio of 0.5–1 so it lands with at most one small overshoot.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .field { position: relative; block-size: 210px; border-radius: var(--radius-3); overflow: clip;
                 background: radial-gradient(circle at center, var(--surface) 0 30%, transparent 70%); }
        .home { position: absolute; left: 50%; top: 50%; inline-size: 72px; block-size: 72px; translate: -50% -50%;
                border-radius: 22px; border: 2px dashed var(--line-strong); }
        .coil { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; overflow: visible; }
        .coil path { stroke: var(--ink-muted); stroke-width: 2; fill: none; stroke-linejoin: round; }
        .knob { position: absolute; left: calc(50% - 36px); top: calc(50% - 36px); inline-size: 72px; block-size: 72px;
                border: 0; border-radius: 22px; background: var(--accent); color: var(--on-accent); cursor: grab; touch-action: none;
                box-shadow: var(--shadow-2), inset 0 1px 0 oklch(100% 0 0 / .25); display: grid; place-items: center; }
        .knob:active { cursor: grabbing; }
        .knob svg { inline-size: 30px; }
        .hint { position: absolute; inset-inline: 0; bottom: var(--space-2); text-align: center; font: var(--text-label); color: var(--ink-muted); pointer-events: none; }
        .chart { padding: var(--space-3) var(--space-4); }
        .chart svg { block-size: 96px; overflow: visible; }
        .chart .rest { stroke: var(--line-strong); stroke-dasharray: 4 4; vector-effect: non-scaling-stroke; }
        .chart .resp { stroke: var(--accent); stroke-width: 2.5; fill: none; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
        .legend { display: flex; justify-content: space-between; font: var(--text-label); color: var(--ink-muted); }
        .stats { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-5); font-variant-numeric: tabular-nums; }
        .stats b { font: 650 var(--step-1)/1.1 var(--font-display); display: block; color: var(--ink); }
        .stats span { font: var(--text-label); color: var(--ink-muted); }
      </style>
      <div class="stack">
        <div class="field" data-overflow-ok>
          <i class="home" aria-hidden="true"></i>
          <svg class="coil" aria-hidden="true"><path/></svg>
          <button class="knob" type="button" aria-label="Spring-loaded tile: drag it and let go, or press to pull and release">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>
          </button>
          <p class="hint">Drag the tile anywhere and let go</p>
        </div>
        <div class="chart surface">
          <div class="legend"><span>offset</span><span>first 2 seconds after release</span></div>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path class="rest" d="M0 60H300"/><path class="resp"/></svg>
        </div>
        <div class="stats" aria-live="off">
          <div class="z"><b class="zeta"></b><span>damping ratio</span></div>
          <div><b class="over"></b><span>overshoots</span></div>
          <div><b class="settle"></b><span>until it rests</span></div>
        </div>
        <p class="caption cap" style="text-align:start"></p>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const field = q('.field'), knob = q('.knob'), coil = q('.coil path');
    q('.z').hidden = kit.quiz; // the parameter name would give the answer away
    let k = 180, c = 14, x = 0, y = 0, vx = 0, vy = 0, drag = null, running = false, moved = false;

    const place = () => {
      knob.style.translate = `${x}px ${y}px`;
      const len = Math.hypot(x, y);
      if (len < 6) return coil.setAttribute('d', '');
      const w = field.clientWidth / 2, h = field.clientHeight / 2;
      const ux = x / len, uy = y / len, n = 14, amp = Math.max(3, 9 - len / 40);
      let d = `M${w} ${h}`;
      for (let i = 1; i < n; i++) {
        const along = (i / n) * len, side = i % 2 ? amp : -amp;
        d += `L${w + ux * along - uy * side} ${h + uy * along + ux * side}`;
      }
      coil.setAttribute('d', `${d}L${w + x} ${h + y}`);
    };
    const release = () => {
      if (kit.reducedMotion) { x = y = vx = vy = 0; place(); return; }
      if (running) return;
      running = true;
      kit.frame((dt) => {
        if (drag) { running = false; return false; }
        const h = Math.min(dt, 34) / 1000 / 8;
        for (let i = 0; i < 8; i++) {
          vx += (-k * x - c * vx) * h; x += vx * h;
          vy += (-k * y - c * vy) * h; y += vy * h;
        }
        if (Math.hypot(x, y) < 0.3 && Math.hypot(vx, vy) < 4) { x = y = vx = vy = 0; place(); running = false; return false; }
        place();
      });
    };

    knob.addEventListener('pointerdown', (e) => {
      knob.setPointerCapture(e.pointerId);
      drag = { px: e.clientX - x, py: e.clientY - y, t: e.timeStamp, lx: e.clientX, ly: e.clientY };
      vx = vy = 0; moved = false;
    });
    knob.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const bx = field.clientWidth / 2 - 36, by = field.clientHeight / 2 - 36;
      x = Math.max(-bx, Math.min(bx, e.clientX - drag.px));
      y = Math.max(-by, Math.min(by, e.clientY - drag.py));
      const dt = Math.max(8, e.timeStamp - drag.t) / 1000;
      vx = (e.clientX - drag.lx) / dt; vy = (e.clientY - drag.ly) / dt;
      Object.assign(drag, { t: e.timeStamp, lx: e.clientX, ly: e.clientY });
      if (Math.hypot(x, y) > 4) moved = true;
      place();
    });
    // Held still before letting go? Then there is no throw: a stale velocity would fling the tile anyway.
    const up = (e) => { if (!drag) return; if (e.timeStamp - drag.t > 80) vx = vy = 0; drag = null; release(); };
    knob.addEventListener('pointerup', up);
    knob.addEventListener('pointercancel', up);
    const pull = () => { x = -Math.min(110, field.clientWidth / 2 - 40); y = -50; vx = vy = 0; place(); release(); };
    knob.addEventListener('click', () => { if (!moved) pull(); moved = false; });

    return (s, changed) => {
      k = s.stiffness; c = s.damping;
      const sim = simulate(k, c);
      q('.resp').setAttribute('d', 'M' + sim.pts.map(([t, v]) => `${(t / 2) * 300} ${60 - v * 50}`).join('L'));
      const zeta = c / (2 * Math.sqrt(k));
      q('.zeta').textContent = zeta.toFixed(2);
      q('.over').textContent = zeta >= 1 ? '0' : String(sim.crossings);
      q('.settle').textContent = sim.settle >= 1990 ? '> 2 s' : `${sim.settle} ms`;
      q('.cap').textContent = zeta < 0.35 ? 'Very bouncy: fun for a game, exhausting in a settings screen.'
        : zeta < 0.8 ? 'A lively spring: a visible overshoot that says "I have weight". Notice there is no duration control: the physics decides.'
        : zeta < 1.05 ? 'Near critical damping: the fastest arrival with no bounce. The safe default for product UI.'
        : 'Over-damped: it creeps in slowly. Stiffen it or lower damping.';
      if (changed === 'pull') pull();
    };
  },
});
