import { term, toggle } from '../kit/term.js';

const STATES = ['rest', 'hover', 'focus', 'pressed', 'disabled'];
const NAMES = { rest: 'Rest', hover: 'Hover', focus: 'Focus', pressed: 'Pressed', disabled: 'Disabled' };
const SAY = {
  rest: 'Rest: how it looks when nothing is happening. Point at it.',
  hover: 'Hover: it lifts and brightens — “yes, I’m clickable”.',
  focus: 'Focus: a ring shows where the keyboard is. Press Space.',
  pressed: 'Pressed: it sinks for a moment — “got your click”.',
  disabled: 'Disabled: faded, no lift, no press — and the reason sits right next to it.',
};

export default term({
  hook: 'A button is five drawings, not one: rest, hover, focus, pressed and disabled',
  explain: [
    'Every interactive element needs a look for each thing that can happen to it: resting, pointed at (`:hover`), reached by keyboard (`:focus-visible`), being pressed (`:active`) and unavailable (`:disabled`).',
    'The changes are small — a shade lighter, a 1px lift, a ring, a slight sink — but each one answers a question the user is silently asking: can I click this, where am I, did it work, why can’t I?',
  ],
  why: 'Without states, an interface feels dead: buttons don’t acknowledge the cursor, clicks feel lost, keyboard users can’t see where they are, and a disabled button gets clicked over and over. Design systems ship every component as a row of states for exactly this reason.',
  rules: [
    'Design all five states before you ship a single component.',
    'Keep pressed feedback under 100ms so it feels instant.',
    'Never let hover be the only way to discover something; touch has no hover.',
    'Pair a disabled control with a visible reason, or keep it enabled and explain on click.',
  ],
  related: ['focus-rings', 'press-feedback-scale-on-tap', 'affordances-signifiers', 'hover-intent', 'component-variants'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .p { transition: transform .25s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .p, :host(:focus-within) .p { transform: scale(.9); }
    </style>
    <rect class="fill-accent" x="8" y="42" width="28" height="16" rx="5"/>
    <rect class="fill-muted" x="40" y="47" width="28" height="16" rx="5" opacity=".55"/>
    <rect class="fill-accent" x="40" y="39" width="28" height="16" rx="5" opacity=".75"/>
    <rect class="stroke-accent" x="69" y="37" width="34" height="24" rx="8" stroke-width="2"/>
    <rect class="fill-accent" x="72" y="41" width="28" height="16" rx="5"/>
    <rect class="fill-ink p" x="108" y="43" width="26" height="14" rx="5" opacity=".85"/>
    <rect class="fill-muted" x="138" y="42" width="18" height="16" rx="5"/>
    <path class="fill-ink" d="M50 52 l0 16 l4 -4 l3 7 l3 -1.4 l-3 -6.6 l5.5 0 z"/>
  </svg>`,
  thumbAlt: 'The same small pill drawn five ways in a row: plain, lifted under a cursor, ringed, pushed in, greyed out',

  controls: {
    styled: toggle({ label: 'Design the states', value: true }),
    off: toggle({ label: 'Sold out (disable)', value: false }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        .product { display: grid; grid-template-columns: auto 1fr; gap: var(--space-4); align-items: center; padding: var(--space-4); }
        .art { inline-size: 84px; block-size: 84px; border-radius: var(--radius-3); background:
               radial-gradient(circle at 35% 30%, var(--accent-soft) 0 30%, transparent 31%), linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 60%, var(--ink))); }
        .meta { display: grid; gap: var(--space-1); min-inline-size: 0; }
        .meta h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .meta .price { font-variant-numeric: tabular-nums; color: var(--ink-muted); }
        .buy { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
        .why { font-size: var(--step--1); color: var(--danger); }
        .cart { margin-inline-start: auto; font: var(--text-label); color: var(--ink-muted); font-variant-numeric: tabular-nums; }

        .live { min-block-size: 48px; padding-inline: var(--space-5); border: 0; border-radius: var(--radius-2); cursor: pointer;
                font-weight: 650; background: var(--accent); color: var(--on-accent);
                box-shadow: 0 1px 0 color-mix(in oklab, var(--ink) 25%, transparent);
                transition: background-color var(--dur-2), translate var(--dur-2) var(--ease-out), box-shadow var(--dur-2), scale 80ms; }
        .styled .live:hover:not(:disabled) { background: oklch(from var(--accent) calc(l + .06) c h); translate: 0 -1px;
                box-shadow: 0 6px 14px color-mix(in oklab, var(--accent) 35%, transparent); }
        .styled .live:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
        .styled .live:active:not(:disabled) { scale: .96; translate: 0 1px; background: oklch(from var(--accent) calc(l - .08) c h); box-shadow: none; }
        .styled .live:disabled { background: var(--block); color: var(--ink-faint); box-shadow: none; cursor: not-allowed; }
        .live:disabled { cursor: not-allowed; }

        .spec { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-2); }
        .cell { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-1); border-radius: var(--radius-2);
                transition: background-color var(--dur-2); }
        .cell.on { background: var(--accent-tint); box-shadow: inset 0 0 0 1px var(--accent); }
        .mini { inline-size: min(64px, 100%); block-size: 26px; border-radius: 6px; background: var(--accent); }
        .cell span { font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); }
        .cell.on span { color: var(--accent-ink); }
        .styled .s-hover .mini { background: oklch(from var(--accent) calc(l + .06) c h); translate: 0 -2px; box-shadow: 0 5px 10px color-mix(in oklab, var(--accent) 35%, transparent); }
        .styled .s-focus .mini { outline: 2px solid var(--focus); outline-offset: 2px; }
        .styled .s-pressed .mini { scale: .92; background: oklch(from var(--accent) calc(l - .08) c h); }
        .styled .s-disabled .mini { background: var(--block); }
        .caption { min-block-size: 2.6em; }
      </style>
      <div class="wrap styled">
        <div class="product surface">
          <div class="art" role="img" aria-label="Product photo: a green ceramic mug"></div>
          <div class="meta"><h3>Glazed mug, 350ml</h3><span class="price">€24.00</span></div>
          <div class="buy">
            <button class="live">Add to cart</button>
            <span class="why" hidden>Sold out — back on 12 Jan</span>
            <span class="cart">In cart: <b class="n">0</b></span>
          </div>
        </div>
        <div class="spec" aria-label="States">${STATES.map((k) => `<div class="cell s-${k}" data-k="${k}"><i class="mini"></i><span>${NAMES[k]}</span></div>`).join('')}</div>
        <p class="caption"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const btn = stage.querySelector('.live');
    const why = stage.querySelector('.why');
    const n = stage.querySelector('.n');
    const caption = stage.querySelector('.caption');
    const cells = Object.fromEntries([...stage.querySelectorAll('.cell')].map((c) => [c.dataset.k, c]));
    const live = { hover: false, focus: false, pressed: false };
    let styled = true;

    const paint = () => {
      const on = btn.disabled ? ['disabled'] : STATES.filter((k) => live[k]);
      if (!on.length) on.push('rest');
      for (const k of STATES) cells[k].classList.toggle('on', on.includes(k));
      const top = on.includes('pressed') ? 'pressed' : on.at(-1);
      caption.textContent = styled ? SAY[top]
        : top === 'disabled' ? 'Disabled, but it looks exactly the same. People will click it and wonder why nothing happens.'
        : `${NAMES[top]} — but nothing visibly changed. Did it notice you? Did the click land?`;
    };
    const set = (k, v) => { if (live[k] !== v) { live[k] = v; paint(); } };
    btn.addEventListener('pointerenter', () => set('hover', true));
    btn.addEventListener('pointerleave', () => { live.pressed = false; set('hover', false); });
    btn.addEventListener('focus', () => set('focus', btn.matches(':focus-visible')));
    btn.addEventListener('blur', () => set('focus', false));
    btn.addEventListener('pointerdown', () => set('pressed', true));
    btn.addEventListener('pointerup', () => set('pressed', false));
    btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') set('pressed', true); });
    btn.addEventListener('keyup', () => set('pressed', false));
    btn.addEventListener('click', () => { n.textContent = Number(n.textContent) + 1; });

    return (s) => {
      styled = s.styled;
      wrap.classList.toggle('styled', s.styled);
      btn.disabled = s.off;
      why.hidden = !(s.off && s.styled);
      if (s.off) Object.assign(live, { hover: false, focus: false, pressed: false });
      paint();
    };
  },
});
