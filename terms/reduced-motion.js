import { term, choice, action } from '../kit/term.js';

const SCREENS = [
  ['Plan trips together', 'Everyone adds ideas to one shared board.', 40],
  ['Split costs fairly', 'Log a bill once; the app works out who owes what.', 150],
  ['Keep the memories', 'Photos from every phone land in one album.', 280],
];
const MODES = {
  full: { label: 'Full motion', css: '.screen { animation: slide 500ms; }' },
  reduced: { label: 'Reduced', css: '@media (prefers-reduced-motion: reduce) {\n  .screen { animation: fade 200ms; }\n}' },
  none: { label: 'Removed', css: '@media (prefers-reduced-motion: reduce) {\n  * { animation: none; }\n}' },
};

export default term({
  hook: 'Reduce the movement, keep the meaning: swap slides and zooms for fades, not for nothing',
  explain: [
    'Reduced motion is an operating-system setting, read in CSS as `prefers-reduced-motion: reduce`. People turn it on because large movement, zooming and parallax can cause dizziness and nausea, or simply distract.',
    'Respecting it does not mean deleting every animation. Replace motion that travels across the screen with a short crossfade, so changes are still noticeable and understood, just without the trip.',
  ],
  why: 'For people with vestibular disorders, a full-screen slide or a parallax background can trigger real physical symptoms, and over a third of adults past 40 have had some vestibular dysfunction. But removing all transitions makes interfaces harder to follow: content just swaps and nobody notices it changed. iOS gets this right: with Reduce Motion on, app launches become dissolves rather than zooms.',
  rules: [
    'Swap slides, zooms, parallax and spins for opacity fades of 150–250ms.',
    'Keep feedback: hover, press and focus states still change.',
    'Stop autoplaying and looping motion entirely.',
    'Read the setting in JS too (`matchMedia`) for anything animated from script.',
  ],
  related: ['scroll-linked-animation', 'enter-exit-choreography', 'duration-scale', 'semantic-html'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="10" y="30" width="30" height="40" rx="5" opacity=".3"/>
    <rect class="fill-muted" x="24" y="30" width="30" height="40" rx="5" opacity=".55"/>
    <rect class="fill-ink" x="38" y="30" width="30" height="40" rx="5"/>
    <path class="stroke-ink" stroke-width="2.5" stroke-linecap="round" d="M8 20h62M64 15l6 5-6 5"/>
    <path class="stroke-muted" stroke-width="2" d="M80 14v72"/>
    <rect class="fill-accent-soft" x="100" y="30" width="38" height="40" rx="5"/>
    <rect class="fill-accent" x="104" y="34" width="38" height="40" rx="5" opacity=".7"/>
    <circle class="stroke-accent" stroke-width="2.5" cx="121" cy="18" r="7"/>
    <path class="stroke-accent" stroke-width="2.5" stroke-linecap="round" d="M118 15v6M124 15v6"/>
  </svg>`,
  thumbAlt: 'On the left a card streaks across with ghost copies behind it; on the right two cards dissolve into each other in place under a pause sign',

  controls: {
    mode: choice({ label: 'Motion', options: Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, v.label])), value: 'reduced' }),
    next: action({ label: 'Next screen' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 300px) minmax(0, 1fr); align-items: center; } }
        .phone { position: relative; block-size: 330px; inline-size: min(100%, 300px); justify-self: center; overflow: clip; border-radius: var(--radius-5); }
        .bg { position: absolute; inset: -20px -80px; background-image: radial-gradient(circle, var(--line-strong) 1.2px, transparent 1.5px); background-size: 18px 18px; opacity: .6; }
        .screen { position: absolute; inset: 0 0 64px; display: grid; align-content: center; justify-items: center; gap: var(--space-3); padding: var(--space-5); text-align: center; }
        .art { inline-size: 120px; block-size: 120px; border-radius: 36px; display: grid; place-items: center; }
        .art i { inline-size: 46px; block-size: 46px; border-radius: 99px; background: oklch(95% 0.04 90 / .9); box-shadow: 30px 20px 0 -10px oklch(95% 0.04 90 / .55); }
        .screen b { font: 650 var(--step-1)/1.15 var(--font-display); }
        .screen p { font-size: var(--step--1); color: var(--ink-muted); max-inline-size: 26ch; }
        .foot { position: absolute; inset: auto var(--space-4) var(--space-4); display: flex; justify-content: space-between; align-items: center; }
        .dots { display: flex; gap: 6px; }
        .dots i { inline-size: 8px; block-size: 8px; border-radius: 99px; background: var(--line-strong); transition: inline-size var(--dur-2), background var(--dur-2); }
        .dots i.on { inline-size: 22px; background: var(--accent); }
        .foot .btn { min-block-size: 40px; }
        .meter { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-6); }
        .meter b { display: block; font: 650 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        .meter span { font: var(--text-label); color: var(--ink-muted); }
        pre { margin: 0; padding: var(--space-3); border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line);
              font: 500 var(--step--2)/1.5 var(--font-mono); color: var(--accent-ink); white-space: pre-wrap; }
        .you { font-size: var(--step--1); }
        .you b { color: var(--accent-ink); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="phone surface" data-overflow-ok>
          <i class="bg" aria-hidden="true"></i>
          <div class="screen a"></div><div class="screen b" aria-hidden="true"></div>
          <div class="foot"><div class="dots" aria-hidden="true">${SCREENS.map(() => '<i></i>').join('')}</div><button class="btn go" type="button">Next</button></div>
        </div>
        <div class="stack">
          <div class="meter"><div><b class="dist">0px</b><span>travel per step</span></div><div><b class="dur">0ms</b><span>of visible change</span></div></div>
          <pre class="code"></pre>
          <p class="you"></p>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const phone = q('.phone'), bg = q('.bg'), cap = q('.cap');
    let cur = q('.screen.a'), other = q('.screen.b'), i = 0, mode = 'reduced';
    const fill = (el, n) => {
      const [t, d, h] = SCREENS[n];
      el.innerHTML = `<div class="art" style="background:linear-gradient(150deg, oklch(72% 0.14 ${h}), oklch(50% 0.14 ${h + 40}))" aria-hidden="true"><i></i></div><b>${t}</b><p>${d}</p>`;
    };
    const dots = () => stage.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    fill(cur, 0); dots();

    const effective = () => (kit.reducedMotion && mode === 'full' ? 'reduced' : mode);
    const next = () => {
      i = (i + 1) % SCREENS.length;
      fill(other, i);
      [cur, other] = [other, cur];
      cur.removeAttribute('aria-hidden'); other.setAttribute('aria-hidden', 'true');
      [cur, other].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      dots();
      const m = effective(), w = phone.offsetWidth;
      if (m === 'full') {
        const ease = 'cubic-bezier(.34,1.3,.64,1)';
        cur.animate([{ transform: `translateX(${w}px)` }, { transform: 'none' }], { duration: 560, easing: ease });
        cur.querySelector('.art').animate([{ transform: 'scale(.5) rotate(-12deg)' }, { transform: 'none' }], { duration: 640, easing: ease });
        other.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-w}px)`, opacity: 1 }], { duration: 560, easing: ease, fill: 'forwards' });
        bg.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-60px)' }], { duration: 700, easing: ease });
      } else if (m === 'reduced') {
        cur.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
        other.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
      } else {
        other.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });
      }
      kit.announce(`${SCREENS[i][0]}, step ${i + 1} of ${SCREENS.length}`);
    };
    q('.go').addEventListener('click', next);
    other.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });

    return (s, changed) => {
      mode = s.mode;
      const m = effective();
      q('.dist').textContent = m === 'full' ? `${phone.offsetWidth || 300}px` : '0px';
      q('.dur').textContent = m === 'full' ? '560ms' : m === 'reduced' ? '200ms' : '0ms';
      q('.code').textContent = MODES[mode].css;
      q('.you').innerHTML = `Your setting right now: <b>${kit.reducedMotion ? 'reduce' : 'no preference'}</b>${kit.reducedMotion && mode === 'full' ? ', so this demo plays the reduced version even here.' : '.'}`;
      cap.textContent = {
        full: 'Press Next. The screen flies sideways, the art spins and zooms, the dotted background drifts: exciting for some, nauseating for others.',
        reduced: 'Press Next. Nothing travels, but a 200ms crossfade still tells you the screen changed. This is what reduced motion should feel like.',
        none: 'Press Next. The content just swaps. Calm, but easy to miss that anything happened: removing motion also removed the feedback.',
      }[mode];
      if (changed === 'next') next();
    };
  },
});
