import { term, range, toggle } from '../kit/term.js';

const ICONS = [
  ['Camera', '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'],
  ['Photo library', '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.3"/>'],
  ['Voice message', '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5"/>'],
  ['Emoji', '<circle cx="12" cy="12" r="8"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9.5 9.5v.5M14.5 9.5v.5"/>'],
  ['Send', '<path d="M4 12l16-7-6 15-3-6z"/><path d="M11 14l9-9"/>'],
];
const FINGER = 44; // a fingertip's contact patch, in CSS px; the reason Apple settled on 44pt

export default term({
  hook: 'Fingers are not cursors: anything you tap needs about 44×44 points of hit area',
  explain: [
    'A touch target is the area that responds to a tap, which can be much larger than the icon you see. Apple asks for at least 44×44pt, Material for 48×48dp, and WCAG 2.2 sets a minimum of 24×24 CSS px (with exceptions for spacing and inline links).',
    'The trick is that the visible icon can stay small. Padding, or an invisible larger hit area, does the work, so the toolbar still looks neat while each button is easy to hit.',
  ],
  why: 'A fingertip covers roughly 44px of screen; smaller targets and taps land on the neighbour: you meant “send”, you got “emoji”. That’s why mobile keyboards give every key the full cell, not just the letter.',
  rules: [
    'Give every tap target at least 44×44pt (iOS) or 48×48dp (Android).',
    'Never go below 24×24px; that’s the WCAG 2.2 AA minimum.',
    'Grow the hit area with padding, not the icon.',
    'Keep 8px between small targets so a near miss hits nothing, not the wrong thing.',
  ],
  related: ['fittss-law', 'thumb-zone', 'touch-vs-pointer-input', 'gestures', 'press-feedback-scale-on-tap'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tip { transition: transform .4s var(--ease-out); }
      :host(:hover) .tip, :host(:focus-within) .tip { transform: translate(2px, 4px); }
    </style>
    <rect class="fill-accent-soft stroke-accent" x="52" y="22" width="56" height="56" rx="10" stroke-width="1.5" stroke-dasharray="4 3"/>
    <rect class="fill-accent" x="70" y="40" width="20" height="20" rx="5"/>
    <g class="tip">
      <ellipse class="fill-ink" cx="96" cy="66" rx="20" ry="24" opacity=".14"/>
      <path class="stroke-ink" d="M86 58 q10 -10 20 0 M84 64 q12 -12 24 0 M86 71 q10 -9 20 0" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>
    </g>
    <path class="stroke-ink" d="M52 88 h56 M52 85 v6 M108 85 v6" stroke-width="1.5"/>
  </svg>`,
  thumbAlt: 'A small solid square inside a much larger dashed square, with a fingerprint resting on it and a measuring bracket below',

  controls: {
    size: range({ label: 'Hit area', min: 20, max: 56, step: 2, value: 28, unit: 'px' }),
    areas: toggle({ label: 'Show hit areas', value: true }),
    finger: toggle({ label: 'Show fingertip', value: true }),
  },

  spot: {
    scene: 'The attachment bar of a chat app on a phone',
    broken: { size: 22, areas: false, finger: true },
    fixed: { size: 44, areas: true, finger: true },
    answer: 'Each icon only responds to a 22px square, smaller than a fingertip, so one tap lands on two or three buttons. Pad each hit area to 44×44 while the icons stay 20px.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 700px) { .wrap { grid-template-columns: auto 1fr; align-items: center; justify-items: start; } }
        .phone { inline-size: min(100%, 330px); padding: var(--space-4) var(--space-3) var(--space-3); border-radius: var(--radius-5); display: grid; gap: var(--space-3); }
        .msg { justify-self: start; max-inline-size: 80%; padding: var(--space-2) var(--space-3); border-radius: 16px 16px 16px 4px; background: var(--surface-2); font-size: var(--step--1); }
        .msg.me { justify-self: end; border-radius: 16px 16px 4px 16px; background: var(--accent); color: var(--on-accent); }
        .bar { position: relative; display: flex; justify-content: center; padding-block: var(--space-3); border-block-start: 1px solid var(--line); margin-block-start: var(--space-2); }
        .t { position: relative; isolation: isolate; display: grid; place-items: center; inline-size: var(--t); block-size: var(--t); padding: 0; border: 0; background: none; color: var(--ink); cursor: pointer;
             transition: inline-size var(--dur-2) var(--ease-out), block-size var(--dur-2) var(--ease-out); }
        .t svg { inline-size: 20px; block-size: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
        .t:last-child { color: var(--accent-ink); }
        .t::before { content: ''; position: absolute; inset: 1px; border-radius: 6px; border: 1.5px dashed var(--accent); background: color-mix(in oklab, var(--accent-soft) 60%, transparent);
                     opacity: 0; transition: opacity var(--dur-2), background-color var(--dur-2), border-color var(--dur-2); z-index: -1; }
        .areas .t::before { opacity: 1; }
        .t.hit::before { opacity: 1; border-color: var(--danger); background: color-mix(in oklab, var(--danger) 18%, transparent); }
        .t.tapped svg { scale: .85; transition: scale 80ms; }
        .tip { position: absolute; inset-inline-start: 50%; inset-block-start: 50%; inline-size: ${FINGER}px; block-size: 52px; translate: -50% -38%; pointer-events: none; transition: opacity var(--dur-2); }
        .tip ellipse { fill: var(--ink); opacity: .16; } .tip path { fill: none; stroke: var(--ink); stroke-width: 1.2; opacity: .4; stroke-linecap: round; }
        .nofinger .tip { opacity: 0; }

        .read { display: grid; gap: var(--space-3); justify-items: center; text-align: center; }
        @container (min-width: 700px) { .read { justify-items: start; text-align: start; } }
        .num { font: 650 var(--step-4) / 1 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .num small { font: 500 var(--step-0) / 1 var(--font-ui); color: var(--ink-muted); }
        .verdict { font-weight: 650; text-wrap: balance; }
        .verdict.bad { color: var(--danger); } .verdict.good { color: var(--success); }
        .verdict.meh::before { content: ''; display: inline-block; inline-size: 9px; block-size: 9px; border-radius: 99px; background: var(--warning); margin-inline-end: 8px; }
        .specs { display: flex; flex-wrap: wrap; gap: var(--space-2); justify-content: inherit; }
        .specs span { padding: 3px 10px; border-radius: 99px; font: var(--text-label); background: var(--surface-2); color: var(--ink-muted); transition: background-color var(--dur-2), color var(--dur-2); }
        .specs span.pass { background: var(--accent-soft); color: var(--accent-ink); }
        .note { font-size: var(--step--1); color: var(--ink-muted); max-inline-size: 38ch; }
      </style>
      <div class="wrap">
        <div class="phone surface">
          <div class="msg">Are we still on for 7?</div>
          <div class="msg me">Yes! Booking the table now</div>
          <div class="msg">Perfect, see you there</div>
          <div class="bar">
            ${ICONS.map(([n, d]) => `<button class="t" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></button>`).join('')}
            <svg class="tip" viewBox="0 0 44 52" aria-hidden="true"><ellipse cx="22" cy="26" rx="22" ry="26"/><path d="M10 20 q12 -13 24 0 M7 28 q15 -15 30 0 M10 36 q12 -11 24 0 M15 43 q7 -6 14 0"/></svg>
          </div>
        </div>
        <div class="read" aria-live="polite">
          <div class="num"><span class="v"></span> <small>px</small></div>
          <div class="verdict"></div>
          <div class="specs"><span data-min="24">WCAG AA 24</span><span data-min="44">Apple 44pt</span><span data-min="48">Material 48dp</span></div>
          <p class="note">The icon is 20px the whole time. Only the invisible hit area changes.</p>
        </div>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const btns = [...stage.querySelectorAll('.t')];
    const v = stage.querySelector('.v');
    const verdict = stage.querySelector('.verdict');
    const specs = [...stage.querySelectorAll('.specs span')];
    // Quiz mode: the verdict and the spec chips would name the answer.
    if (kit.quiz) stage.querySelector('.read').style.display = 'none';
    btns.forEach((b) => b.addEventListener('click', () => { b.classList.add('tapped'); b.addEventListener('transitionend', () => b.classList.remove('tapped'), { once: true }); }));

    return (s) => {
      wrap.style.setProperty('--t', `${s.size}px`);
      wrap.classList.toggle('areas', s.areas);
      wrap.classList.toggle('nofinger', !s.finger);
      const spill = s.finger && s.size < FINGER;
      btns.forEach((b, i) => b.classList.toggle('hit', spill && (i === 1 || i === 3)));
      v.textContent = `${s.size} × ${s.size}`;
      specs.forEach((sp) => sp.classList.toggle('pass', s.size >= Number(sp.dataset.min)));
      verdict.className = `verdict ${s.size < 24 ? 'bad' : s.size < FINGER ? 'meh' : 'good'}`;
      verdict.textContent = s.size < 24 ? 'Fails even the WCAG minimum. The fingertip covers three buttons.'
        : s.size < FINGER ? 'Legal, but cramped: one fingertip touches the photo, voice and emoji buttons at once.'
        : 'Comfortable. The whole fingertip lands on one button, with room to spare.';
    };
  },
});
