import { term, range, toggle } from '../kit/term.js';

export default term({
  hook: 'Empty space is not wasted space. It is what tells the eye where to look',
  explain: [
    'Whitespace (or negative space) is the empty area between and around elements. It does not have to be white; it is any space with nothing in it.',
    'It does real work: it separates groups, frames the important thing, and slows the reader down enough to take it in. The same content can feel cramped and cheap or calm and expensive with nothing changed but the space.',
  ],
  why: 'Pack everything tight and every element competes, so people skim past all of it. Premium product pages lean on huge margins for exactly this reason: space signals that what is left is worth attention.',
  rules: [
    'Give the most important element the most space around it.',
    'Add space before you add a divider, box or background.',
    'Pad containers generously: 24–48px on cards and panels is normal, not wasteful.',
    'Cut content before you cut space when things do not fit.',
  ],
  related: ['proximity-grouping', 'density', 'visual-hierarchy', 'dividers-vs-spacing', '8pt-spacing-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .grp { transition: transform .5s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .grp, :host(:focus-within) .grp { transform: scale(.86); }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="8" width="140" height="84" rx="6" stroke-width="1.5"/>
    <g class="grp">
      <rect class="fill-accent" x="54" y="38" width="52" height="9" rx="3"/>
      <rect class="fill-muted" x="62" y="52" width="36" height="4" rx="2"/>
      <rect class="fill-ink" x="70" y="62" width="20" height="6" rx="3"/>
    </g>
  </svg>`,
  thumbAlt: 'A large empty frame with a small headline, line and button floating alone in its centre',

  controls: {
    room: range({ label: 'Breathing room', min: 0, max: 100, step: 5, value: 10, unit: '%' }),
    reveal: toggle({ label: 'Reveal empty space', value: false }),
  },

  spot: {
    scene: 'A feature announcement card on a product page',
    broken: { room: 0, reveal: false },
    fixed: { room: 60, reveal: false },
    answer: 'Headline, copy and button are jammed against each other and the card edge, so nothing leads. Generous padding and gaps let the headline breathe and the button stand out.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .frame { display: grid; place-items: center; min-block-size: 300px; }
        .panel { --k: 0; inline-size: fit-content; max-inline-size: 100%; display: grid; gap: 0; justify-items: start; position: relative;
                 padding: calc(6px + var(--k) * 42px) calc(8px + var(--k) * 48px);
                 transition: padding var(--dur-3) var(--ease-out), background-color var(--dur-2); }
        .panel > * { margin: 0; transition: margin var(--dur-3) var(--ease-out), background-color var(--dur-2), box-shadow var(--dur-2); }
        .over { margin-block-end: calc(2px + var(--k) * 14px); }
        h3 { font: 650 var(--step-3) / 1.05 var(--font-display); letter-spacing: -0.025em; margin-block-end: calc(2px + var(--k) * 14px); inline-size: fit-content; }
        .panel p { font-size: var(--step--1); max-inline-size: 40ch; line-height: calc(1.25 + var(--k) * .35); margin-block-end: calc(4px + var(--k) * 28px); }
        .cta { display: flex; flex-wrap: wrap; align-items: center; gap: calc(4px + var(--k) * 16px); }
        .fake { display: inline-flex; align-items: center; min-block-size: 40px; font-size: var(--step--1); }
        .price { font: 500 var(--step--1) / 1.2 var(--font-ui); color: var(--ink-muted); }
        .reveal .panel { background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--accent) 38%, transparent) 0 1px, transparent 1px 7px), var(--accent-tint); }
        .reveal .panel > * { background: var(--surface-raised); box-shadow: 0 0 0 1px var(--line-strong); border-radius: var(--radius-1); }
        .reveal .cta .fake { box-shadow: none; }
        .meter { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); font: 600 var(--step--2) / 1 var(--font-mono);
                 padding: 4px 8px; border-radius: 99px; background: var(--accent); color: var(--on-accent); opacity: 0; transition: opacity var(--dur-2); }
        .reveal .meter { opacity: 1; }
        .reveal .panel > .meter { background: var(--accent); box-shadow: none; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="frame">
        <section class="panel raised">
          <span class="meter" aria-hidden="true"></span>
          <span class="label over">New in Notebook</span>
          <h3>Quiet mode</h3>
          <p class="muted">Notifications wait until you finish a thought. Mentions from your team still get through, everything else lands in one tidy digest.</p>
          <div class="cta"><span class="btn fake">Turn on quiet mode</span><span class="price">Free on every plan</span></div>
        </section>
      </div>
      <p class="caption"></p>`;

    const frame = stage.querySelector('.frame');
    const panel = stage.querySelector('.panel');
    const meter = stage.querySelector('.meter');
    const caption = stage.querySelector('.caption');
    const kids = [...panel.children].filter((c) => c !== meter);
    let k = 0;

    const measure = () => {
      const r = panel.getBoundingClientRect();
      if (!r.width) return;
      // Count only padding and gaps as empty: each content row is treated as solid across the content width,
      // so the number tracks the breathing room you add, not the ragged ends of lines.
      const cs = getComputedStyle(panel);
      const w = panel.clientWidth - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd);
      const inked = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height * w, 0);
      const empty = Math.round(100 - (inked / (r.width * r.height)) * 100);
      meter.textContent = `${empty}% space`;
      const mood = k < 0.3 ? 'Cramped: every element fights for attention, so none of them wins.'
        : k < 0.7 ? 'Balanced: the headline leads, the button is easy to find, nothing feels squeezed.'
        : 'Generous: calm and expensive-looking. The space itself says "this matters".';
      caption.textContent = `${empty}% of the card is padding and gaps. ${mood}`;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      k = s.room / 100;
      panel.style.setProperty('--k', k);
      frame.classList.toggle('reveal', s.reveal);
      measure();
      kit.after(360, measure);
    };
  },
});
