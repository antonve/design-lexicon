import { term, range, toggle } from '../kit/term.js';

export default term({
  hook: 'One pixel of light on the top edge turns a flat rectangle into an object',
  explain: [
    'An inset highlight is a 1px light line drawn inside the top edge of a surface, usually `box-shadow: inset 0 1px 0` with white at low opacity. Often a faint dark line sits inside the bottom edge too.',
    'It mimics light from above catching the lip of a physical object. You rarely notice it directly; you notice that buttons and panels look solid and pressable when it is there, and like flat stickers when it is not.',
  ],
  why: 'In dark interfaces, drop shadows barely show, so the top highlight does the work of separating layers. That is why so many dark-mode apps give their buttons, keycaps and cards a hairline of light along the top: it is depth that survives on a black background.',
  rules: [
    'Highlight the top edge only: inset 0 1px 0, white at 8–25%.',
    'Add a fainter inset shade along the bottom for pressable controls.',
    'Use more strength on dark or saturated surfaces, less on white.',
    'Drop the highlight on the pressed state: light no longer catches the edge.',
  ],
  related: ['layered-shadows', 'dark-mode-elevation', 'press-feedback-scale-on-tap', 'hairline-borders'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .glint { transition: opacity .35s var(--ease-out); opacity: .85; }
      :host(:hover) .glint, :host(:focus-within) .glint { opacity: 1; }
    </style>
    <rect class="fill-ink" x="14" y="40" width="80" height="34" rx="10" opacity=".14"/>
    <rect class="fill-accent" x="14" y="36" width="80" height="34" rx="10"/>
    <path class="stroke-ink glint" d="M24 37.5 H84" stroke-width="2.4" stroke-linecap="round" style="stroke: var(--surface)"/>
    <circle class="fill-surface" cx="118" cy="40" r="30"/>
    <circle class="stroke-ink" cx="118" cy="40" r="30" stroke-width="3"/>
    <path class="stroke-ink" d="M139 61 L152 74" stroke-width="6" stroke-linecap="round"/>
    <rect class="fill-accent" x="91" y="34" width="54" height="34" rx="2" opacity=".95" style="clip-path: circle(28px at 27px 6px)"/>
    <rect class="fill-surface" x="91" y="34" width="54" height="5" style="clip-path: circle(28px at 27px 6px)"/>
  </svg>`,
  thumbAlt: 'A pill button with a thin bright line along its upper lip, and a magnifying glass showing that line enlarged',

  controls: {
    on: toggle({ label: 'Highlight', value: true }),
    strength: range({ label: 'Strength', min: 5, max: 60, step: 5, value: 25, unit: '%' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); align-items: center; grid-template-columns: 1fr; }
        @container (min-width: 640px) { .wrap { grid-template-columns: 1fr 1fr; } }
        .deck { --hi: 0; display: grid; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-4);
          background: light-dark(oklch(93% 0.012 var(--hue)), oklch(17% 0.014 var(--hue))); box-shadow: inset 0 0 0 1px var(--line); }
        .lit { transition: box-shadow var(--dur-3) var(--ease-out); }
        .btn.lit { box-shadow: inset 0 1px 0 oklch(100% 0 0 / var(--hi)), inset 0 -1px 0 oklch(0% 0 0 / calc(var(--hi) * .5)), 0 1px 2px oklch(20% 0.03 var(--hue) / .25); }
        .btn.secondary.lit { background: light-dark(var(--surface), oklch(27% 0.016 var(--hue)));
          box-shadow: inset 0 1px 0 oklch(100% 0 0 / calc(var(--hi) * .7)), inset 0 0 0 1px var(--line-strong), 0 1px 2px oklch(20% 0.03 var(--hue) / .15); }
        .deck .row { flex-wrap: nowrap; }
        .row .btn { flex: 1; min-inline-size: 0; }
        .panel2 { padding: var(--space-4); border-radius: var(--radius-3); display: grid; gap: var(--space-3);
          background: light-dark(var(--surface), oklch(23% 0.016 var(--hue)));
          box-shadow: inset 0 1px 0 oklch(100% 0 0 / calc(var(--hi) * .6)), 0 0 0 1px var(--line), 0 4px 12px oklch(20% 0.03 var(--hue) / .08); }
        .keys { display: flex; gap: var(--space-2); align-items: center; color: var(--ink-muted); font-size: var(--step--1); }
        .key { min-inline-size: 34px; block-size: 34px; display: grid; place-items: center; padding-inline: var(--space-2); border-radius: var(--radius-2);
          font: 600 var(--step--1)/1 var(--font-ui); color: var(--ink); background: light-dark(oklch(97% 0.006 var(--hue)), oklch(30% 0.018 var(--hue)));
          box-shadow: inset 0 1px 0 oklch(100% 0 0 / var(--hi)), inset 0 -2px 0 oklch(0% 0 0 / calc(var(--hi) * .5)), 0 0 0 1px var(--line-strong); }
        .lens { position: relative; block-size: 200px; border-radius: var(--radius-4); overflow: hidden; background: var(--surface-2);
          box-shadow: inset 0 0 0 1px var(--line-strong); }
        .zoom { position: absolute; inset-block-start: 84px; inset-inline-start: 28px; inline-size: 180px; transform: scale(8); transform-origin: 0 0; pointer-events: none; }
        .zoom .btn { inline-size: 100%; }
        .tag { position: absolute; inset-block-start: 44px; inset-inline-end: var(--space-4); padding: 2px 10px; border-radius: 99px;
          background: var(--surface); box-shadow: 0 0 0 1px var(--line); font: var(--text-label); transition: opacity var(--dur-2); }
        .lens-cap { position: absolute; inset-block-start: var(--space-3); inset-inline-start: var(--space-4); }
        .note { margin-block-start: var(--space-5); }
      </style>
      <div class="wrap">
        <div class="deck lit-root">
          <div class="row"><button class="btn lit" type="button">Upgrade</button><button class="btn secondary lit" type="button">Not now</button></div>
          <div class="panel2">
            <div class="row" style="justify-content: space-between"><b>Search</b><span class="keys"><span class="key">⌘</span><span class="key">K</span></span></div>
            <div class="lines"><i style="--w:90%"></i><i style="--w:60%"></i></div>
          </div>
        </div>
        <div class="lens lit-root" aria-hidden="true">
          <div class="zoom" data-overflow-ok><span class="btn lit" style="display:block"></span></div>
          <span class="tag">1px of light ↓</span>
          <span class="label lens-cap">Top edge, magnified 8×</span>
        </div>
      </div>
      <p class="caption note"></p>`;
    const roots = [...stage.querySelectorAll('.lit-root')];
    const tag = stage.querySelector('.tag');
    const note = stage.querySelector('.note');

    return (s) => {
      const hi = s.on ? s.strength / 100 : 0;
      for (const r of roots) r.style.setProperty('--hi', hi);
      tag.style.opacity = s.on ? 1 : 0.35;
      note.textContent = !s.on
        ? 'Off: the same colours, but every control reads as a flat sticker, especially in dark mode.'
        : s.strength > 35
          ? `${s.strength}% white: now you can see it as a line. Pull it back until it disappears and the shape stays solid.`
          : `${s.strength}% white, 1px tall: you can't point at it, but the buttons look like you could press them.`;
    };
  },
});
