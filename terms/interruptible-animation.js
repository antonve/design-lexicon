import { term, choice } from '../kit/term.js';

const DUR = 900; // slowed down on purpose so you can click mid-flight
const WINDOW = 2000;
const E = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3; // ease-out, close to the drawer's cubic-bezier
const MODES = {
  interrupt: 'Reverses',
  lock: 'Ignored',
  restart: 'Restarts',
};
// What happens if you open, then click again 350ms later. Drawn faintly as the expected shape.
const CLICK = 350;
const ghost = (mode, t) => {
  const p1 = E(CLICK / DUR);
  if (t < CLICK) return E(t / DUR);
  if (mode === 'lock') return t < DUR ? E(t / DUR) : 1;
  if (mode === 'interrupt') return p1 * (1 - E((t - CLICK) / (DUR * p1)));
  return 1 - E((t - CLICK) / DUR);
};

export default term({
  hook: 'Change your mind mid-animation and the UI should change with you, from right where it is',
  explain: [
    'An interruptible animation can be redirected while it is still running. Click the menu button again halfway through opening, and the drawer turns around from its current position instead of finishing first or jumping.',
    'CSS transitions already retarget from the current value, and springs keep their velocity. The usual culprits are `isAnimating` flags that swallow input and keyframe animations that restart from a fixed start.',
  ],
  why: 'People act faster than animations. A click ignored because something is still moving feels broken; a jump back to the start flickers. That is why iOS lets you grab a closing sheet or flick an app back mid-launch.',
  rules: [
    'Never block input while something animates.',
    'Retarget from the current position and velocity, never from the start.',
    'Prefer transitions or springs over fixed keyframes for UI state changes.',
    'Test every animation by clicking twice, fast.',
  ],
  related: ['spring-physics', 'easing-curves', 'direct-manipulation', 'doherty-threshold'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <path class="stroke-muted" stroke-width="1.5" d="M14 86H148"/>
    <path class="stroke-muted" stroke-width="1.5" stroke-dasharray="3 4" d="M64 14V86"/>
    <path class="stroke-muted" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round" d="M64 34C76 22 90 16 120 15"/>
    <path class="stroke-accent" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M14 86C30 50 46 38 64 34C80 31 92 60 104 86"/>
    <circle class="fill-ink" cx="64" cy="34" r="6"/>
    <path class="stroke-ink" stroke-width="2.5" stroke-linecap="round" d="M64 20v-8M56 16l-4-4M72 16l4-4"/>
  </svg>`,
  thumbAlt: 'A rising curve that turns around smoothly at a clicked point instead of continuing along its dotted planned path',

  controls: {
    mode: choice({ label: 'Second click', options: MODES, value: 'interrupt' }),
  },

  spot: {
    scene: 'You tap Menu, then change your mind straight away',
    broken: { mode: 'lock' },
    answer: 'The second tap is swallowed because the drawer is still moving, so it opens anyway. Let input retarget the motion from where it is, and the drawer turns straight back.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(240px, 300px) 1fr; align-items: center; } }
        .app { position: relative; block-size: 260px; overflow: clip; }
        .top { display: flex; justify-content: space-between; align-items: center; padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .top b { font: 650 var(--step-0)/1 var(--font-display); }
        .menu-btn { display: inline-flex; gap: 6px; align-items: center; min-block-size: 40px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-2);
                    background: var(--accent); color: var(--on-accent); font-weight: 600; cursor: pointer; }
        .menu-btn svg { inline-size: 16px; }
        .body { padding: var(--space-2) var(--space-4); }
        .mail { display: grid; padding-block: var(--space-2); border-block-end: 1px solid var(--line); font-size: var(--step--1); line-height: 1.3; }
        .mail span { color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .scrim { position: absolute; inset: 0; background: oklch(18% 0.02 275 / .35); opacity: calc(var(--p, 0) * 1); pointer-events: none; }
        .drawer { position: absolute; inset-block: 0; left: 0; inline-size: 66%; padding: var(--space-4); display: grid; gap: var(--space-3); align-content: start;
                  background: var(--surface-raised); box-shadow: var(--shadow-3); transform: translateX(-130%); }
        .app.css .drawer { transition: transform ${DUR}ms cubic-bezier(.2,.8,.2,1); }
        .app.open .drawer { transform: none; }
        .drawer .nav { display: flex; gap: var(--space-2); align-items: center; }
        .drawer .nav i { inline-size: 18px; block-size: 18px; border-radius: 5px; background: var(--accent-soft); }
        .drawer .nav span { block-size: 8px; border-radius: 9px; background: var(--block); flex: 1; }
        .plot { padding: var(--space-3) var(--space-4); }
        .plot svg { block-size: 130px; overflow: visible; }
        .plot .axis { stroke: var(--line-strong); vector-effect: non-scaling-stroke; }
        .plot .ghost { stroke: var(--ink-faint); stroke-width: 2; stroke-dasharray: 3 5; fill: none; vector-effect: non-scaling-stroke; }
        .plot .live { stroke: var(--accent); stroke-width: 3; fill: none; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
        .plot .mark { stroke: var(--ink); stroke-width: 1.5; stroke-dasharray: 2 3; vector-effect: non-scaling-stroke; }
        .legend { display: flex; justify-content: space-between; font: var(--text-label); color: var(--ink-muted); }
        .log { min-block-size: 1.6em; font-weight: 600; }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="app surface" data-overflow-ok>
          <div class="top"><b>Inbox</b>
            <button class="menu-btn" type="button" aria-expanded="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Menu</button>
          </div>
          <div class="body" aria-hidden="true">${[['Northwind Air', 'Your boarding pass for Friday'], ['Priya (Design)', 'Updated mocks for onboarding'], ['Bank alerts', 'Statement ready for November'], ['Kai', 'Climbing on Saturday?']].map(([f, t]) => `<div class="mail"><b>${f}</b><span>${t}</span></div>`).join('')}</div>
          <i class="scrim" aria-hidden="true"></i>
          <nav class="drawer" aria-label="Menu">${['', '80%', '65%', '72%'].map((w) => `<div class="nav"><i></i><span style="flex:0 0 ${w || '90%'}"></span></div>`).join('')}</nav>
        </div>
        <div class="stack">
          <div class="plot surface">
            <div class="legend"><span>drawer open ↑</span><span>time →</span></div>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="axis" d="M0 100H300M0 0H300" stroke-dasharray="2 4"/>
              <path class="ghost"/><path class="mark"/><path class="live"/>
            </svg>
          </div>
          <p class="log" aria-live="polite"></p>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const app = q('.app'), drawer = q('.drawer'), btn = q('.menu-btn'), log = q('.log');
    let mode = 'interrupt', open = false, busyUntil = 0, rec = null;

    const progress = () => {
      const m = getComputedStyle(drawer).transform;
      const tx = m === 'none' ? 0 : Number(m.split(',')[4]);
      return Math.max(0, Math.min(1, 1 + tx / (drawer.offsetWidth * 1.3)));
    };
    const X = (t) => (t / WINDOW) * 300, Y = (p) => 100 - p * 100;
    const record = (t0) => {
      if (rec && t0 - rec.t0 < WINDOW) { rec.clicks.push(t0 - rec.t0); return; }
      rec = { t0, pts: [], clicks: [0] };
      const mine = rec;
      kit.frame((dt, t) => {
        if (rec !== mine) return false;
        const el = t - mine.t0;
        const p = progress();
        if (el <= WINDOW) mine.pts.push(`${X(el)} ${Y(p)}`);
        q('.scrim').style.setProperty('--p', p.toFixed(3));
        q('.live').setAttribute('d', `M${mine.pts.join('L')}`);
        q('.mark').setAttribute('d', mine.clicks.slice(1).map((c) => `M${X(c)} 0V100`).join(''));
        if (el > WINDOW && t > busyUntil + 50) return false; // keep the scrim live until the last click's motion ends
      });
    };

    btn.addEventListener('click', (e) => {
      const t = e.timeStamp;
      const moving = t < busyUntil;
      if (mode === 'lock' && moving) { log.textContent = 'Click ignored: the drawer is still busy.'; record(t); return; }
      const from = progress();
      open = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (mode === 'restart' && !kit.reducedMotion) {
        app.classList.remove('css');
        app.classList.toggle('open', open);
        drawer.getAnimations().forEach((a) => a.cancel());
        const a = open ? 'translateX(-130%)' : 'none', b = open ? 'none' : 'translateX(-130%)';
        drawer.animate([{ transform: a }, { transform: b }], { duration: DUR, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        drawer.getAnimations().forEach((a) => a.cancel());
        app.classList.add('css');
        app.classList.toggle('open', open);
      }
      busyUntil = t + DUR;
      log.textContent = !moving ? (open ? 'Opening…' : 'Closing…')
        : mode === 'interrupt' ? `Turned around at ${Math.round(from * 100)}% open, no jump.`
        : `Jumped to ${open ? '0' : '100'}% and started over: a visible flicker.`;
      record(t);
    });

    return (s, changed) => {
      mode = s.mode;
      // Spot the problem has no hands: tap Menu, then tap again 350ms later, mid-flight.
      if (kit.quiz && (changed === null || changed === 'mode')) { kit.after(700, () => btn.click()); kit.after(700 + CLICK, () => btn.click()); }
      const pts = [];
      for (let t = 0; t <= WINDOW; t += 20) pts.push(`${X(t)} ${Y(ghost(mode, t))}`);
      q('.ghost').setAttribute('d', `M${pts.join('L')}`);
      if (!rec) q('.mark').setAttribute('d', `M${X(CLICK)} 0V100`);
      q('.cap').textContent = {
        interrupt: 'Open the menu, then click again before it finishes. It turns around from wherever it is. The dotted line shows the shape to expect.',
        lock: 'Open the menu, then click again before it finishes. Your click is swallowed until the animation ends: the classic "isAnimating" bug.',
        restart: 'Open the menu, then click again before it finishes. It snaps to the far end and replays the whole way: a jump you can see.',
      }[mode] + ' The drawer is slowed to 0.9s so you can catch it; a real one takes about 300ms.';
    };
  },
});
