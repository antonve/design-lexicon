import { term, choice, action } from '../kit/term.js';

const STOPS = ['email field', 'password field', '“Remember me” checkbox', '“Sign in” button', '“Forgot password?” link'];

export default term({
  hook: 'The focus ring is the keyboard’s mouse cursor. Remove it and people are typing blind',
  explain: [
    'When you move through a page with Tab, one element at a time has focus. The focus ring is the outline that shows which one, so you know where Enter or Space will land.',
    'Browsers draw a default ring, and designers often remove it because it “looks ugly” on mouse click. The fix is to style it with `:focus-visible`, which shows the ring for keyboard users and hides it for mouse clicks, instead of deleting it.',
  ],
  why: 'Keyboard users include power users, people with motor impairments and anyone whose trackpad just died. Without a visible ring they guess which field they are typing into, and WCAG 2.2 requires one.',
  rules: [
    'Never delete the browser outline without drawing a visible replacement.',
    'Use `:focus-visible` so the ring appears for keyboards, not mouse clicks.',
    'Make it at least 2px thick with 3:1 contrast against its surroundings.',
    'Add a 2px gap (outline-offset) so the ring reads on any background.',
  ],
  related: ['keyboard-navigation-tab-order', 'focus-management-focus-trap', 'interaction-states-hover-focus-active-disabled', 'contrast-ratio-wcag-aa', 'skip-links'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .rg { transition: transform .35s var(--ease-out); }
      :host(:hover) .rg, :host(:focus-within) .rg { transform: translateY(26px); }
    </style>
    <rect class="fill-muted" x="30" y="18" width="100" height="16" rx="6"/>
    <rect class="fill-muted" x="30" y="44" width="100" height="16" rx="6"/>
    <rect class="fill-accent" x="30" y="70" width="100" height="16" rx="6" opacity=".55"/>
    <g class="rg"><rect class="stroke-accent" x="24.5" y="12.5" width="111" height="27" rx="11" stroke-width="3"/></g>
    <rect class="fill-surface stroke-muted" x="136" y="4" width="20" height="13" rx="3" stroke-width="1"/>
    <path class="stroke-ink" d="M140 10.5 h11 M148 7.5 l3 3 -3 3 M152.5 7 v7" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`,
  thumbAlt: 'Three stacked form rows; a thick bright outline with a small gap hugs the top one, next to a little Tab key',

  controls: {
    ring: choice({ label: 'Indicator', options: { none: 'Removed', faint: 'Faint', good: 'Designed' }, value: 'good' }),
    next: action({ label: 'Press Tab' }),
    prev: action({ label: 'Press Shift+Tab' }),
  },

  spot: {
    scene: 'A sign-in form, two presses of Tab in',
    broken: { ring: 'none' },
    answer: 'Focus is on the password field, but nothing on screen shows it, so keyboard users type blind. Draw a 2px ring with a 2px gap and 3:1 contrast on :focus-visible.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .card { max-inline-size: 380px; margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-3); }
        .card h3 { font: 650 var(--step-2) / 1.15 var(--font-display); margin-block-end: var(--space-1); }
        .f { display: grid; gap: 4px; font: var(--text-label); color: var(--ink-muted); }
        .in { min-block-size: 42px; display: flex; align-items: center; padding-inline: var(--space-3); border: 1px solid var(--line-strong); border-radius: var(--radius-2);
              background: var(--surface); color: var(--ink); font: var(--text-body); font-size: var(--step--1); }
        .chk { display: flex; align-items: center; gap: var(--space-2); justify-self: start; padding: 4px 6px 4px 4px; border-radius: var(--radius-1); font-size: var(--step--1); }
        .chk i { inline-size: 18px; block-size: 18px; border-radius: 4px; border: 1.5px solid var(--line-strong); }
        .go { min-block-size: 44px; display: grid; place-items: center; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; }
        .lnk { justify-self: center; padding: 2px 6px; border-radius: var(--radius-1); color: var(--accent-ink); font-size: var(--step--1); text-decoration: underline; text-underline-offset: 3px; }
        .stop { transition: box-shadow var(--dur-2) var(--ease-out); }
        .ring-faint .stop.on { box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 10%, transparent); }
        .ring-good .stop.on { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
        .keys { display: flex; justify-content: center; align-items: center; gap: var(--space-3); margin-block-start: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); }
        kbd { display: inline-grid; place-items: center; min-inline-size: 3.2em; block-size: 2em; padding-inline: .5em; border: 1px solid var(--line-strong); border-block-end-width: 3px;
              border-radius: var(--radius-1); background: var(--surface); font: 600 var(--step--1) / 1 var(--font-mono); color: var(--ink); transition: translate 80ms, border-block-end-width 80ms; }
        kbd.down { translate: 0 2px; border-block-end-width: 1px; }
        .dots { display: flex; gap: 6px; }
        .dots i { inline-size: 8px; block-size: 8px; border-radius: 99px; background: var(--block); transition: background-color var(--dur-2); }
        .dots i.on { background: var(--ink-muted); }
        .caption { margin-block-start: var(--space-3); min-block-size: 2.6em; }
      </style>
      <div class="card surface ring-good" aria-hidden="true">
        <h3>Welcome back</h3>
        <div class="f">Email<div class="in stop">ana@studio.io</div></div>
        <div class="f">Password<div class="in stop">••••••••••</div></div>
        <div class="chk stop"><i></i>Remember me</div>
        <div class="go stop">Sign in</div>
        <div class="lnk stop">Forgot password?</div>
      </div>
      <div class="keys"><kbd>Tab</kbd><span class="dots">${STOPS.map(() => '<i></i>').join('')}</span></div>
      <p class="caption" aria-live="polite"></p>`;
    const card = stage.querySelector('.card');
    const stops = [...stage.querySelectorAll('.stop')];
    const dots = [...stage.querySelectorAll('.dots i')];
    const kbd = stage.querySelector('kbd');
    const caption = stage.querySelector('.caption');
    let at = 1;

    return (s, changed) => {
      if (changed === 'next') at = (at + 1) % stops.length;
      if (changed === 'prev') at = (at - 1 + stops.length) % stops.length;
      if (changed === 'next' || changed === 'prev') {
        kbd.textContent = changed === 'next' ? 'Tab' : '⇧ Tab';
        kbd.classList.add('down');
        kbd.addEventListener('transitionend', () => kbd.classList.remove('down'), { once: true });
      }
      card.className = `card surface ring-${s.ring}`;
      stops.forEach((el, i) => el.classList.toggle('on', i === at));
      dots.forEach((d, i) => d.classList.toggle('on', i === at));
      const where = `stop ${at + 1} of ${stops.length}`;
      caption.textContent = s.ring === 'none'
        ? `Focus is on ${where}. Can you see which? (It’s the ${STOPS[at]}. Nothing on screen told you.)`
        : s.ring === 'faint'
          ? `A 1px ring at about 1.2:1 contrast: technically there, practically invisible. WCAG asks for 3:1.`
          : `Focus: the ${STOPS[at]}. A 2px ring, a 2px gap, following the corner radius: visible at a glance.`;
    };
  },
});
