import { term, choice, range, toggle } from '../kit/term.js';

const K = 1 - Math.SQRT1_2; // how far an arc of radius 1 sits from its corner, along the diagonal

export default term({
  hook: 'Inner radius = outer radius − padding, so the curves share one centre',
  explain: [
    'When a rounded thing sits inside another rounded thing, like an image in a card or a button in a toolbar, the inner corner needs a smaller radius than the outer one: exactly the outer radius minus the padding between them.',
    'Then both arcs are drawn around the same centre point, and the gap between them stays the same width all the way around the bend. Copy the outer radius onto the inner element instead and the gap swells at every corner.',
  ],
  why: 'Mismatched nested corners are a flaw people feel without naming: the card looks blobby and homemade. Look at how a phone screen\'s corners follow its case; the same care shows on a widget or an album card.',
  rules: [
    'Inner radius = outer radius − padding; clamp at 0.',
    'If the padding is larger than the outer radius, use a square inner corner.',
    'Store padding and radius as tokens so the subtraction stays true when one changes.',
    'Check the nested corner up close, at 400% zoom, before you ship.',
  ],
  related: ['corner-radius-scale', 'corner-smoothing-squircles', 'optical-alignment', 'design-tokens'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ring { transition: opacity .35s var(--ease-out); opacity: .55; }
      :host(:hover) .ring, :host(:focus-within) .ring { opacity: 1; }
    </style>
    <rect class="fill-surface" x="22" y="10" width="116" height="80" rx="30"/>
    <rect class="fill-accent" x="36" y="24" width="88" height="52" rx="16"/>
    <g class="ring stroke-ink" stroke-width="1.2" stroke-dasharray="3 3">
      <circle cx="52" cy="40" r="30"/><circle cx="52" cy="40" r="16"/>
    </g>
    <circle class="fill-ink" cx="52" cy="40" r="3"/>
  </svg>`,
  thumbAlt: 'A rounded card holding a smaller rounded panel; two dashed circles trace both corners around one shared dot',

  controls: {
    outer: range({ label: 'Outer radius', min: 8, max: 56, step: 2, value: 40, unit: 'px' }),
    pad: range({ label: 'Padding', min: 4, max: 40, step: 2, value: 16, unit: 'px' }),
    inner: choice({ label: 'Inner corner', options: { same: 'Same as outer', fit: 'Outer − padding' }, value: 'same' }),
    guides: toggle({ label: 'Show arc centres', value: true }),
  },

  spot: {
    scene: 'An album card with artwork inset from its rounded edge',
    broken: { inner: 'same', guides: false },
    fixed: { inner: 'fit', guides: true },
    answer: 'The artwork copies the card\'s 40px radius, so the frame around it fattens at every corner. Use outer radius minus padding (40 − 16 = 24) and both curves share one centre.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .scene { display: grid; place-items: center; padding-block: var(--space-4); }
        .card { --R: 32px; --P: 12px; --r: 20px; position: relative; inline-size: min(320px, 100%); padding: var(--P); border-radius: var(--R);
          background: var(--surface-raised); box-shadow: 0 0 0 1px var(--line), var(--shadow-2); display: grid; gap: var(--P);
          transition: padding var(--dur-3) var(--ease-out), border-radius var(--dur-3) var(--ease-out), gap var(--dur-3) var(--ease-out); }
        .art { aspect-ratio: 16 / 10; border-radius: var(--r); transition: border-radius var(--dur-3) var(--ease-out);
          background: radial-gradient(120% 90% at 20% 10%, oklch(80% 0.12 calc(var(--h) - 30)), transparent 60%),
                      radial-gradient(90% 90% at 90% 100%, oklch(45% 0.16 calc(var(--h) + 40)), transparent 70%), var(--accent); }
        .meta { display: flex; align-items: center; gap: var(--space-3); padding: 0 var(--space-1) var(--space-1); }
        .meta b { display: block; font: 600 var(--step-1)/1.15 var(--font-display); }
        .meta small { color: var(--ink-muted); font-size: var(--step--1); }
        .play { margin-inline-start: auto; inline-size: 44px; block-size: 44px; border-radius: 99px; border: 0; background: var(--ink); color: var(--surface);
          display: grid; place-items: center; font-size: 14px; cursor: pointer; flex: none; }
        .g { position: absolute; border-radius: 50%; pointer-events: none; border: 1.5px dashed var(--ink); opacity: .75;
          transition: all var(--dur-3) var(--ease-out); }
        .g.o { inset-block-start: 0; inset-inline-start: 0; inline-size: calc(2 * var(--R)); block-size: calc(2 * var(--R)); }
        .g.i { inset-block-start: var(--P); inset-inline-start: var(--P); inline-size: calc(2 * var(--r)); block-size: calc(2 * var(--r)); border-color: var(--surface); }
        .dot { position: absolute; inline-size: 11px; block-size: 11px; margin: -5.5px; border-radius: 99px; pointer-events: none; transition: all var(--dur-3) var(--ease-out); }
        .dot.o { inset-block-start: var(--R); inset-inline-start: var(--R); background: var(--ink); box-shadow: 0 0 0 2px var(--surface); }
        .dot.i { inset-block-start: calc(var(--P) + var(--r)); inset-inline-start: calc(var(--P) + var(--r)); background: var(--surface); box-shadow: 0 0 0 2px var(--ink); }
        .card:not(.guides) .g, .card:not(.guides) .dot { opacity: 0; }
        .math { display: flex; justify-content: center; flex-wrap: wrap; gap: var(--space-2); margin-block-start: var(--space-5);
          font: 600 var(--step--1)/1.5 var(--font-mono); column-gap: var(--space-4); }
        .math .ok { color: var(--success); } .math .no { color: var(--danger); }
        .note { margin-block-start: var(--space-2); }
      </style>
      <div class="scene"><article class="card">
        <div class="art"></div>
        <div class="meta"><div><b>Low tide</b><small>Saltwater Choir · 9 songs</small></div>
          <button class="play" type="button" aria-label="Play album">▶</button></div>
        <i class="g o"></i><i class="g i"></i><i class="dot o"></i><i class="dot i"></i>
      </article></div>
      <p class="math"></p>
      <p class="caption note"></p>`;
    const card = stage.querySelector('.card');
    const math = stage.querySelector('.math');
    const note = stage.querySelector('.note');
    // Quiz mode: the formula row would give the answer away.
    if (kit.quiz) math.style.display = 'none';

    return (s) => {
      const R = s.outer, P = s.pad;
      const r = s.inner === 'same' ? R : Math.max(0, R - P);
      card.style.setProperty('--R', `${R}px`);
      card.style.setProperty('--P', `${P}px`);
      card.style.setProperty('--r', `${r}px`);
      card.classList.toggle('guides', s.guides);
      // Gap between the two curves, measured along the corner diagonal.
      const gap = Math.SQRT2 * (P + (r - R) * K);
      const even = Math.abs(gap - P) < 0.75;
      math.innerHTML = s.inner === 'same'
        ? `<span>inner ${r} = outer ${R}</span><span class="no">✕ gap ${P}px swells to ${gap.toFixed(0)}px</span>`
        : `<span>${R} − ${P} = ${r}</span><span class="${even ? 'ok' : 'no'}">${even ? '✓' : '✕'} gap ${P}px all the way round</span>`;
      if (s.inner === 'fit' && R < P) math.innerHTML = `<span>${R} − ${P} < 0 → 0</span><span class="ok">✓ square inner corner</span>`;
      note.textContent = s.inner === 'same'
        ? 'Two centres, two different bends: the frame gets fat at every corner and the card looks blobby.'
        : R < P
          ? 'Padding is bigger than the radius, so the inner corner goes square (0px). That is the right call, not a bug.'
          : 'One shared centre: the inner curve runs parallel to the outer one, like the lanes of a running track.';
    };
  },
});
