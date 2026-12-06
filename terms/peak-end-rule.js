import { term, choice, toggle } from '../kit/term.js';

// Mood 0 (awful) .. 100 (great) at five moments of an onboarding.
const MOMENTS = ['Sign up', 'Verify', 'Import', 'First result', 'Last step'];
const BASE = [62, 30, 48, 58, 18];
const HIGH = 92, WIN = 88;
const X = (i) => 6 + i * 22; // % across the plot

export default term({
  hook: 'People remember the peak and the ending; everything between fades to grey',
  explain: [
    'The peak-end rule says people judge an experience mostly by two moments: its most intense point (good or bad) and how it ended. They do not average every minute.',
    'So a long, mostly fine flow that ends on a chore is remembered as a chore, and a slightly bumpy one that ends on a win is remembered as a win. You do not need every step to be perfect; you need a high point and a good last step.',
  ],
  why: 'Good checkouts end on a warm confirmation, not a survey. Kahneman found patients rated a longer procedure with a gentler ending as less painful; memory, not the average, decides whether people come back.',
  rules: [
    'Find the worst moment in the flow and fix that before polishing the rest.',
    'Design one deliberate high point: the first real result, as early as you can.',
    'End on success and a clear next step, never on a form or a survey.',
    'Ask for ratings after a win, not after a chore.',
  ],
  related: ['success-states', 'onboarding-ftue', 'microinteractions', 'perceived-performance', 'goal-gradient-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ring { transform-box: fill-box; transform-origin: center; transition: transform .4s var(--ease-spring); }
      :host(:hover) .ring, :host(:focus-within) .ring { transform: scale(1.35); }
    </style>
    <path class="stroke-muted" d="M12 88 H148" stroke-width="2"/>
    <polyline class="stroke-muted" points="16,52 40,74 64,58 88,18 112,60 140,26" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="fill-muted"><circle cx="16" cy="52" r="5"/><circle cx="40" cy="74" r="5"/><circle cx="64" cy="58" r="5"/><circle cx="112" cy="60" r="5"/></g>
    <circle class="stroke-accent ring" cx="88" cy="18" r="10" stroke-width="2.5"/><circle class="fill-accent" cx="88" cy="18" r="6"/>
    <circle class="stroke-accent ring" cx="140" cy="26" r="10" stroke-width="2.5"/><circle class="fill-accent" cx="140" cy="26" r="6"/>
  </svg>`,
  thumbAlt: 'A wobbly line through grey points; only its highest point and its final point are highlighted with rings',

  controls: {
    end: choice({ label: 'The last step', options: { chore: 'A 12-question survey', win: 'A celebration' }, value: 'chore' }),
    peak: toggle({ label: 'Add a high point', value: false }),
  },

  spot: {
    scene: 'How each step of an app’s onboarding felt, from sign-up to the end',
    broken: { end: 'chore', peak: false },
    fixed: { end: 'win', peak: true },
    answer: 'The flow has no high point and ends on a 12-question survey, so a mostly fine experience is remembered by its worst moment and its chore. Add a win early and end on success.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 680px; margin-inline: auto; }
        .chart { position: relative; block-size: 200px; margin-block-start: var(--space-5); }
        .chart svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }
        .area { fill: var(--accent-soft); opacity: .55; }
        .line { fill: none; stroke: var(--ink-faint); stroke-width: 2.5; stroke-linejoin: round; }
        .mid { stroke: var(--line-strong); stroke-dasharray: 4 5; }
        .axis { position: absolute; inset-inline-start: 0; font-size: var(--step--2); color: var(--ink-faint); }
        .dot { position: absolute; inline-size: 14px; block-size: 14px; margin: -7px 0 0 -7px; border-radius: 99px; background: var(--surface);
               box-shadow: inset 0 0 0 3px var(--ink-faint); transition: top var(--dur-4) var(--ease-out), box-shadow var(--dur-3), background var(--dur-3); }
        .dot.hot { background: var(--accent); box-shadow: 0 0 0 5px color-mix(in oklch, var(--accent) 25%, transparent); }
        .dot b { position: absolute; inset-block-end: calc(100% + 8px); inset-inline-start: 50%; translate: -50% 0; padding: 1px 8px; border-radius: 99px;
                 background: var(--accent); color: var(--on-accent); font: var(--text-label); font-size: var(--step--2); white-space: nowrap;
                 opacity: 0; transition: opacity var(--dur-3); }
        .dot.hot b { opacity: 1; }
        .dot:last-of-type b { inset-inline-start: auto; inset-inline-end: -6px; translate: 0 0; }
        .quiz .dot b { display: none; }
        .xs { position: relative; block-size: 2.6em; }
        .xs span { position: absolute; translate: -50% 0; inline-size: 18%; text-align: center; font-size: var(--step--2); line-height: 1.25; color: var(--ink-muted); }
        .xs span:first-child { translate: 0 0; text-align: start; }
        .xs span:last-child { right: 0; inline-size: auto; white-space: nowrap; translate: 0 0; text-align: end; }
        .xs span.hot { color: var(--accent-ink); font-weight: 600; }
        .bars { display: grid; gap: var(--space-3); }
        .bar { display: grid; grid-template-columns: minmax(0, 1fr) 3ch; gap: var(--space-2) var(--space-3); align-items: center; }
        .bar span { grid-column: 1 / -1; font: var(--text-label); color: var(--ink-muted); }
        .track { block-size: 12px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); overflow: clip; }
        .track i { display: block; block-size: 100%; inline-size: var(--v); border-radius: inherit; background: var(--line-strong); transition: inline-size var(--dur-4) var(--ease-out); }
        .bar.mem .track i { background: var(--accent); }
        .bar b { font: 700 var(--step-1) / 1 var(--font-ui); font-variant-numeric: tabular-nums; text-align: end; }
        .bar.mem b { color: var(--accent-ink); }
        .note { margin: 0; }
      </style>
      <div class="wrap${kit.quiz ? ' quiz' : ''}">
        <div>
          <div class="chart" role="img" aria-label="How each moment of the flow felt">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="mid" d="M0 50 H100" vector-effect="non-scaling-stroke"/>
              <path class="area"/><path class="line" vector-effect="non-scaling-stroke"/>
            </svg>
            <span class="axis" style="top:-1.4em">Great</span><span class="axis" style="bottom:-.2em">Awful</span>
            ${MOMENTS.map((_, i) => `<span class="dot" style="left:${X(i)}%"><b></b></span>`).join('')}
          </div>
          <div class="xs">${MOMENTS.map((m, i) => `<span${i < MOMENTS.length - 1 ? ` style="left:${X(i)}%"` : ''}>${m}</span>`).join('')}</div>
        </div>
        <div class="bars">
          <div class="bar"><span>Average of every moment</span><div class="track"><i></i></div><b class="avg"></b></div>
          <div class="bar mem"><span class="memf"></span><div class="track"><i></i></div><b class="mem"></b></div>
        </div>
        <p class="note caption"></p>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const dots = [...stage.querySelectorAll('.dot')], xs = [...stage.querySelectorAll('.xs span')];
    const [avgBar, memBar] = stage.querySelectorAll('.track i');
    const note = $('.note'), line = $('.line'), area = $('.area');

    // The path is written as an attribute every frame (not the CSS `d` property, which Safari does not support),
    // so the line morphs the same way in every browser.
    const draw = (vals) => {
      const pts = vals.map((m, i) => `${X(i)} ${100 - m}`);
      line.setAttribute('d', `M${pts.join(' L')}`);
      area.setAttribute('d', `M${X(0)} 100 L${pts.join(' L')} L${X(4)} 100 Z`);
    };
    let cur = null;
    let tween = 0;
    const morph = (to) => {
      if (!cur || kit.reducedMotion) { cur = to.slice(); draw(cur); return; }
      const from = cur.slice(), me = ++tween;
      let t = 0;
      kit.frame((dt) => {
        if (me !== tween) return false;
        t = Math.min(1, t + dt / 500);
        const e = 1 - (1 - t) ** 3;
        cur = from.map((f, i) => f + (to[i] - f) * e);
        draw(cur);
        return t < 1 ? undefined : false;
      });
    };

    // Peak = the most intense moment before the last step, good or bad (farthest from neutral 50).
    // The last step is the "end", so the two are always different moments.
    const score = (v) => {
      const end = v.length - 1;
      const peak = v.slice(0, end).reduce((p, m, i) => (Math.abs(m - 50) > Math.abs(v[p] - 50) ? i : p), 0);
      return { peak, end, avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length), mem: Math.round((v[peak] + v[end]) / 2) };
    };
    const base = score(BASE);

    return (s) => {
      const v = BASE.slice();
      if (s.peak) v[3] = HIGH;
      if (s.end === 'win') v[4] = WIN;
      morph(v);
      const { peak, end, avg, mem } = score(v);
      dots.forEach((d, i) => {
        d.style.top = `${100 - v[i]}%`;
        d.classList.toggle('hot', i === peak || i === end);
        d.querySelector('b').textContent = i === peak ? 'Peak' : i === end ? 'End' : '';
      });
      xs.forEach((x, i) => x.classList.toggle('hot', i === peak || i === end));
      xs[end].textContent = s.end === 'win' ? 'Celebration' : 'Survey';
      xs[3].textContent = s.peak ? 'Instant result' : 'First result';
      avgBar.style.setProperty('--v', `${avg}%`);
      memBar.style.setProperty('--v', `${mem}%`);
      $('.avg').textContent = avg;
      $('b.mem').textContent = mem;
      $('.memf').textContent = kit.quiz ? 'What they remember' : `What they remember: (peak ${v[peak]} + end ${v[end]}) ÷ 2`;
      note.textContent = {
        'false chore': `Mostly fine on average (${avg}), but memory keeps the worst moment, ${MOMENTS[peak].toLowerCase()}, and a chore at the end: ${mem}.`,
        'true chore': `The high point lifts the memory to ${mem}, but the survey still drags it down. Now fix the ending.`,
        'false win': `Only the last step changed. The average rose ${avg - base.avg} points; the memory rose ${mem - base.mem}.`,
        'true win': `A high point and a happy ending: they remember ${mem}, bumps and all, though the average is only ${avg}.`,
      }[`${s.peak} ${s.end}`];
    };
  },
});
