import { term, range } from '../kit/term.js';

const MIN = -0.08, MAX = 0.2;
// Each specimen's comfortable band, in em. The point of the demo: the bands don't overlap.
const SPECIMENS = [
  { key: 'head', name: 'Display · 64px', lo: -0.04, hi: -0.01 },
  { key: 'body', name: 'Body · 16px', lo: -0.01, hi: 0.015 },
  { key: 'caps', name: 'Caps label · 12px', lo: 0.06, hi: 0.14 },
];
const pct = (v) => `${((v - MIN) / (MAX - MIN)) * 100}%`;

export default term({
  hook: 'Big type wants to huddle; small caps need elbow room',
  explain: [
    'Tracking adjusts the space between every letter in a run of text by the same amount. In CSS it is `letter-spacing`, best written in `em` so it scales with the font size.',
    'Fonts are spaced for reading sizes. Blown up to headline size those same gaps look loose, so headlines get a little negative tracking. Shrunk down and set in capitals, letters crowd together, so small uppercase labels get positive tracking.',
  ],
  why: 'Untracked headlines look like body text that was merely zoomed in, and untracked caps labels turn into a dense, hard-to-read smudge. Nearly every polished landing page tightens its hero headline by 1–3% and opens up its small uppercase labels by 5–15%; that one tweak is a big part of why they look expensive.',
  rules: [
    'Display sizes (40px+): −0.01em to −0.04em.',
    'Body text: leave it at 0; the type designer already spaced it.',
    'Small uppercase labels: +0.06em to +0.14em.',
    'Use em, never px, so tracking scales with the font size.',
  ],
  related: ['kerning', 'overline-labels-small-caps', 'type-scale', 'optical-sizing'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .w { font-family: var(--font-ui); font-weight: 700; }
      .wide { transition: letter-spacing .45s var(--ease-out); }
      :host(:hover) .wide, :host(:focus-within) .wide { letter-spacing: 9px; }
    </style>
    <text class="fill-ink w" x="80" y="44" font-size="34" text-anchor="middle" letter-spacing="-1">Hello</text>
    <text class="fill-accent w wide" x="82" y="80" font-size="13" text-anchor="middle" letter-spacing="7">HELLO</text>
  </svg>`,
  thumbAlt: 'A big word set snug, and below it the same word in tiny capitals spread out with wide, even gaps between every character',

  controls: {
    t: range({ label: 'Tracking', min: MIN, max: MAX, step: 0.01, value: 0, unit: 'em' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .list { display: grid; gap: var(--space-3); }
        .spec { display: grid; gap: var(--space-3) var(--space-5); padding: var(--space-4) var(--space-5); align-items: center; }
        @container (min-width: 640px) { .spec { grid-template-columns: minmax(0, 1fr) 13rem; } }
        .sample { margin: 0; letter-spacing: var(--t); transition: letter-spacing var(--dur-3) var(--ease-out); overflow-wrap: anywhere; }
        .head .sample { font: 640 clamp(2.25rem, 9cqi, 4rem)/1.02 var(--font-display); font-variation-settings: 'SOFT' 30; }
        .body .sample { font-size: 16px; line-height: 1.5; color: var(--ink-muted); max-inline-size: 46ch; }
        .caps .sample { font: 650 12px/1.3 var(--font-ui); text-transform: uppercase; color: var(--accent-ink); }
        .gauge { display: grid; gap: 6px; }
        .gauge .top { display: flex; justify-content: space-between; gap: var(--space-2); font: var(--text-label); }
        .gauge .name { color: var(--ink-muted); font-weight: 500; }
        .track { position: relative; block-size: 10px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .zone { position: absolute; inset-block: 0; border-radius: 99px; background: color-mix(in oklch, var(--success) 35%, transparent); }
        .needle { position: absolute; inset-block: -4px; inline-size: 3px; margin-inline-start: -1.5px; border-radius: 2px; background: var(--ink);
                  transition: inset-inline-start var(--dur-3) var(--ease-out); }
        .zero { position: absolute; inset-block: -2px; inline-size: 1px; background: var(--line-strong); }
        .ok { color: var(--success); } .no { color: var(--danger); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="list">
        ${SPECIMENS.map((x) => `
          <section class="spec surface ${x.key}" aria-label="${x.name}">
            <p class="sample">${{ head: 'Wool, warmly made', body: 'Every sweater is knitted to order in small batches, then posted to you in recycled paper.', caps: 'New season · Autumn drop' }[x.key]}</p>
            <div class="gauge">
              <div class="top"><span class="name">${x.name}</span><span class="verdict"></span></div>
              <div class="track" aria-hidden="true">
                <i class="zone" style="inset-inline-start:${pct(x.lo)};inline-size:calc(${pct(x.hi)} - ${pct(x.lo)})"></i>
                <i class="zero" style="inset-inline-start:${pct(0)}"></i>
                <i class="needle"></i>
              </div>
            </div>
          </section>`).join('')}
      </div>
      <p class="caption" aria-live="polite"></p>`;
    const list = stage.querySelector('.list');
    const rows = SPECIMENS.map((x) => ({ ...x, el: stage.querySelector(`.spec.${x.key}`) }));
    const cap = stage.querySelector('.caption');

    return (s) => {
      list.style.setProperty('--t', `${s.t}em`);
      let good = 0;
      for (const r of rows) {
        r.el.querySelector('.needle').style.insetInlineStart = pct(s.t);
        const v = r.el.querySelector('.verdict');
        const ok = s.t >= r.lo - 1e-9 && s.t <= r.hi + 1e-9;
        good += ok;
        v.className = `verdict ${ok ? 'ok' : 'no'}`;
        v.textContent = ok ? '✓ Just right' : s.t < r.lo ? '✕ Too tight' : '✕ Too loose';
      }
      const val = `${s.t > 0 ? '+' : ''}${s.t.toFixed(2)}em`;
      cap.textContent = `${val}: ${good} of 3 look right. No single value fixes all three, so set tracking per size: tighten display, leave body, open up caps.`;
    };
  },
});
