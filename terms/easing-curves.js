import { term, choice, range, action } from '../kit/term.js';

const CURVES = {
  linear: { name: 'linear', p: [0, 0, 1, 1], say: 'Linear: same speed every frame. It reads as mechanical, because nothing with weight moves like this.' },
  in: { name: 'ease-in', p: [0.55, 0, 1, 0.45], say: 'Ease-in: slow start, fast finish. Right for things leaving; on an arriving menu the slow part is exactly when you are waiting.' },
  out: { name: 'ease-out', p: [0.2, 0.8, 0.2, 1], say: 'Ease-out: fast start, soft landing. The default for anything entering or answering a tap.' },
  inout: { name: 'ease-in-out', p: [0.65, 0, 0.35, 1], say: 'Ease-in-out: gentle at both ends. For things travelling from one spot on screen to another.' },
};
const DUR = 1000;
const bez = (p) => `cubic-bezier(${p.join(', ')})`;
const path = ([x1, y1, x2, y2]) => `M0 100 C${x1 * 100} ${100 - y1 * 100} ${x2 * 100} ${100 - y2 * 100} 100 0`;

export default term({
  hook: 'Nothing real moves at constant speed, so nothing on screen should either',
  explain: [
    'An easing curve maps time to progress. Linear covers the same distance every frame; eased curves speed up, slow down, or both, the way objects with weight do.',
    'In CSS a curve is `cubic-bezier(x1, y1, x2, y2)`: two control points that bend the line. `ease-out` starts fast and lands softly, which is why it suits anything that appears or reacts to a tap.',
  ],
  why: 'The wrong curve feels wrong before anyone can say why. Linear looks robotic; ease-in on an opening menu feels laggy because its slow part lands exactly when the user is waiting. Good design systems ship two or three named curves (enter, exit, move) and reuse them everywhere, so the whole product moves with one personality.',
  rules: [
    'Use ease-out for anything entering or responding to input.',
    'Use ease-in only for things leaving, and keep it short.',
    'Use ease-in-out for things moving between two spots on screen.',
    'Keep linear for spinners, progress bars and colour fades.',
    'Name 2–3 curves as tokens and reuse them everywhere.',
  ],
  related: ['spring-physics', 'duration-scale', 'enter-exit-choreography', 'interruptible-animation'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .dot { transition: transform .9s cubic-bezier(.2,.8,.2,1); }
      :host(:hover) .dot { transform: translate(-58px, 54px); }
    </style>
    <path class="stroke-muted" stroke-width="1.5" d="M44 86H128M44 86V14"/>
    <path class="stroke-muted" stroke-width="1.5" stroke-dasharray="3 4" d="M44 86L128 14"/>
    <path class="stroke-accent" stroke-width="1.5" d="M44 86L56 30M128 14L111 14"/>
    <path class="stroke-accent" stroke-width="5" stroke-linecap="round" d="M44 86C56 30 111 14 128 14"/>
    <circle class="fill-surface stroke-accent" stroke-width="2" cx="56" cy="30" r="4"/>
    <circle class="fill-surface stroke-accent" stroke-width="2" cx="111" cy="14" r="4"/>
    <circle class="dot fill-ink" cx="128" cy="14" r="6"/>
  </svg>`,
  thumbAlt: 'A curve on a time-versus-progress graph that rises steeply then flattens, with two bezier handles bending it',

  controls: {
    curve: choice({ label: 'Curve', options: { linear: 'Linear', in: 'In', out: 'Out', inout: 'In-out' }, value: 'out' }),
    time: range({ label: 'Scrub time', min: 0, max: 100, step: 1, value: 40, unit: '%' }),
    replay: action({ label: 'Replay' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: 1fr; align-items: center; }
        @container (min-width: 600px) { .wrap { grid-template-columns: minmax(180px, 240px) 1fr; } }
        .graph { padding: var(--space-4) var(--space-4) var(--space-3) var(--space-5); justify-self: center; inline-size: min(100%, 240px); }
        .plot { position: relative; aspect-ratio: 1; }
        .plot svg { position: absolute; inset: 0; overflow: visible; }
        .plot .grid { stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; fill: none; }
        .plot .ghost { stroke: var(--line-strong); stroke-width: 1.5; vector-effect: non-scaling-stroke; fill: none; }
        .plot .live { stroke: var(--accent); stroke-width: 3.5; vector-effect: non-scaling-stroke; fill: none; stroke-linecap: round; }
        .plot .arm { stroke: var(--accent); stroke-width: 1; vector-effect: non-scaling-stroke; }
        .handle { position: absolute; inline-size: 10px; block-size: 10px; border-radius: 99px; translate: -50% 50%;
                  background: var(--surface); box-shadow: inset 0 0 0 2px var(--accent); }
        .tx, .ty { position: absolute; inset: 0; pointer-events: none; }
        .pen { position: absolute; left: 0; bottom: 0; inline-size: 14px; block-size: 14px; translate: -50% 50%;
               border-radius: 99px; background: var(--ink); box-shadow: 0 0 0 4px var(--surface); }
        .axis { display: flex; justify-content: space-between; margin-block-start: var(--space-2); font: var(--text-label); color: var(--ink-muted); }
        .yaxis { position: absolute; left: calc(-1 * var(--space-4)); top: 0; bottom: 0; writing-mode: vertical-rl; rotate: 180deg;
                 text-align: center; font: var(--text-label); color: var(--ink-muted); }
        .lanes { display: grid; gap: var(--space-3); }
        .lane { display: grid; grid-template-columns: 6.6em 1fr; gap: var(--space-3); align-items: center; }
        .lane b { font: 500 var(--step--1)/1.2 var(--font-mono); color: var(--ink-muted); transition: color var(--dur-2); }
        .track { position: relative; block-size: 32px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .track::after { content: ''; position: absolute; inset-block: 6px; inset-inline-end: 6px; inline-size: 2px; border-radius: 2px; background: var(--line-strong); }
        .run { position: absolute; inset-block: 0; left: 0; inline-size: calc(100% - 32px); }
        .ball { position: absolute; inset-block: 4px; left: 4px; aspect-ratio: 1; border-radius: 99px; background: var(--block); transition: background var(--dur-2); }
        .lane.on b { color: var(--accent-ink); font-weight: 700; }
        .lane.on .ball { background: var(--accent); box-shadow: 0 2px 8px color-mix(in oklch, var(--accent) 45%, transparent); }
        .code { font: 500 var(--step--1)/1.4 var(--font-mono); color: var(--ink-muted); }
        .code em { font-style: normal; color: var(--accent-ink); }
        p.cap { margin-block-start: var(--space-5); text-align: start; max-inline-size: 62ch; }
      </style>
      <div class="wrap">
        <div class="graph raised">
          <div class="plot">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="grid" d="M0 0H100V100H0Z M0 50H100 M50 0V100"/>
              <g class="ghosts"></g>
              <path class="arm a1"/><path class="arm a2"/>
              <path class="live"/>
            </svg>
            <i class="handle h1"></i><i class="handle h2"></i>
            <div class="tx" data-overflow-ok><div class="ty"><i class="pen"></i></div></div>
            <span class="yaxis">progress</span>
          </div>
          <div class="axis"><span>0</span><span>time →</span><span>1s</span></div>
        </div>
        <div class="stack">
          <div class="lanes"></div>
          <p class="code">transition-timing-function:<br><em class="fn"></em>;</p>
        </div>
      </div>
      <p class="caption cap"></p>`;
    const q = (s) => stage.querySelector(s);
    const lanes = q('.lanes');
    lanes.innerHTML = Object.entries(CURVES).map(([k, c]) =>
      `<div class="lane" data-k="${k}"><b>${c.name}</b><div class="track"><div class="run" data-overflow-ok><i class="ball"></i></div></div></div>`).join('');
    q('.ghosts').innerHTML = Object.values(CURVES).map((c) => `<path class="ghost" d="${path(c.p)}"/>`).join('');
    const cap = q('.cap');
    let anims = [];
    let curve = null;

    const build = (k) => {
      anims.forEach((a) => a.cancel());
      const opts = (easing) => ({ duration: DUR, easing, fill: 'both' });
      anims = [
        q('.tx').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], opts('linear')),
        q('.ty').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], opts(bez(CURVES[k].p))),
        ...[...lanes.children].map((l) => l.querySelector('.run')
          .animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], opts(bez(CURVES[l.dataset.k].p)))),
      ];
      anims.forEach((a) => a.pause());
    };
    const seek = (pct) => anims.forEach((a) => { a.pause(); a.currentTime = (DUR * pct) / 100; });

    return (s, changed) => {
      if (s.curve !== curve) {
        curve = s.curve;
        const c = CURVES[curve];
        const [x1, y1, x2, y2] = c.p;
        q('.live').setAttribute('d', path(c.p));
        q('.a1').setAttribute('d', `M0 100L${x1 * 100} ${100 - y1 * 100}`);
        q('.a2').setAttribute('d', `M100 0L${x2 * 100} ${100 - y2 * 100}`);
        Object.assign(q('.h1').style, { left: `${x1 * 100}%`, bottom: `${y1 * 100}%` });
        Object.assign(q('.h2').style, { left: `${x2 * 100}%`, bottom: `${y2 * 100}%` });
        for (const l of lanes.children) l.classList.toggle('on', l.dataset.k === curve);
        q('.fn').textContent = bez(c.p);
        build(curve);
      }
      if (changed === 'replay') {
        if (kit.reducedMotion) { seek(100); cap.textContent = 'Reduce motion is on, so this jumps to the end. Switch it off below to watch the race.'; return; }
        anims.forEach((a) => { a.currentTime = 0; a.play(); });
        cap.textContent = `${CURVES[curve].say} All four leave together and arrive together.`;
        return;
      }
      seek(s.time);
      cap.textContent = changed === 'time' || changed === 'curve'
        ? `At ${s.time}% of the time: ${CURVES[curve].say}`
        : `Frozen at ${s.time}% of the time: same start, same finish, very different journeys. Scrub, or press Replay.`;
    };
  },
});
