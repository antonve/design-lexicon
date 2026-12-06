import { term, range, toggle } from '../kit/term.js';

const ICONS = [
  ['Home', 'M3 10.5 12 3l9 7.5M5 9v11h14V9M10 20v-6h4v6'],
  ['Search', 'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM20 20l-4-4'],
  ['Alerts', 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4'],
  ['Profile', 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0'],
  ['Saved', 'M12 20s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.4 12 20 12 20z'],
  ['Calendar', 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4'],
];
// What a set looks like when six icons come from six different places.
const MIXED = [
  { w: 1, k: 1.1, cap: 'round', join: 'round' },
  { w: 2.75, k: 0.72, cap: 'butt', join: 'miter' },
  { w: 1.5, k: 1, cap: 'square', join: 'round' },
  { w: 3, k: 0.84, cap: 'round', join: 'bevel' },
  { w: 1.25, k: 1.12, cap: 'butt', join: 'miter' },
  { w: 2.25, k: 0.7, cap: 'round', join: 'round' },
];
const GRID = Array.from({ length: 25 }, (_, i) => `M${i} 0v24M0 ${i}h24`).join('');

export default term({
  hook: 'Same canvas, same padding, same pen: that is what makes icons look like one family',
  explain: [
    'Icons in a set are drawn on a shared grid, usually 24 × 24 units with 2 units of padding, and with one stroke width for every line, often 1.5 or 2. Keyline shapes (a circle, a square, upright and wide rectangles) tell the designer how big each basic shape should be so that a round icon and a square one look the same size.',
    'Stroke weight should also match the text beside it: thin strokes next to regular text, heavier strokes next to bold labels. Mix sources and you get the "ransom note" effect, where every icon seems to shout at a different volume.',
  ],
  why: 'Tab bars put icons shoulder to shoulder, so differences invisible alone become obvious in a row. That is why Material Symbols, SF Symbols and Lucide publish strict grid and stroke specs, and a borrowed icon always shows.',
  rules: [
    'Draw on a 24 × 24 grid with 2px padding; keep the live area at 20 × 20.',
    'Use one stroke width per set (1.5 or 2px at 24px) with the same caps and joins.',
    'Size by keylines: circles slightly larger than squares so they look equal.',
    'Match icon weight to the label weight next to it.',
  ],
  related: ['optical-alignment', 'pixel-snapping', 'design-tokens', 'weight-contrast', 'visual-rhythm'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { opacity: .55; transition: opacity .3s; } :host(:hover) .g { opacity: 1; }
    </style>
    <rect class="fill-surface" x="34" y="4" width="92" height="92" rx="4"/>
    <path class="fill-accent-soft" fill-rule="evenodd" d="M34 4h92v92H34zM41.7 11.7v76.6h76.6V11.7z"/>
    <g class="g">${Array.from({ length: 11 }, (_, i) => `<path class="stroke-muted" stroke-width=".6" d="M${34 + i * 9.2} 4v92M34 ${4 + i * 9.2}h92"/>`).join('')}</g>
    <circle class="stroke-accent" cx="80" cy="50" r="38" stroke-width="1" stroke-dasharray="3 3"/>
    <path class="stroke-ink" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M80 81s-30-17-30-39a16.5 16.5 0 0 1 30-9.8 16.5 16.5 0 0 1 30 9.8C110 64 80 81 80 81z"/>
  </svg>`,
  thumbAlt: 'A heart outline drawn on graph paper, inside a tinted margin band, with a dashed guide circle around it',

  controls: {
    same: toggle({ label: 'One consistent set', value: true }),
    stroke: range({ label: 'Stroke', min: 1, max: 3, step: 0.25, value: 2, unit: ' px' }),
    grid: toggle({ label: 'Show grid', value: true }),
  },

  spot: {
    scene: 'The tab bar of a new mobile app',
    broken: { same: false, grid: false },
    fixed: { same: true, grid: false },
    answer: 'The six icons come from six sources: strokes from 1 to 3px and sizes from 70% to 112%. One grid, one stroke width and shared caps make them read as one family.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, auto) minmax(0, 1fr); align-items: center; max-inline-size: 760px; margin-inline: auto; }
        @container (inline-size < 600px) { .wrap { grid-template-columns: minmax(0, 1fr); justify-items: center; } }
        .spec { position: relative; inline-size: min(240px, 72cqi); aspect-ratio: 1; border-radius: var(--radius-2); background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
        .spec svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }
        .over { transition: opacity var(--dur-3); }
        .off .over { opacity: 0; }
        .pad { fill: var(--accent-soft); opacity: .7; }
        .gl { stroke: var(--line-strong); stroke-width: .04; fill: none; }
        .key { fill: none; stroke: var(--accent); stroke-width: .06; stroke-dasharray: .3 .25; opacity: .8; }
        .glyph { fill: none; stroke: var(--ink); transition: stroke-width var(--dur-3) var(--ease-out), transform var(--dur-3) var(--ease-out); transform-origin: 12px 12px; }
        .dim { position: absolute; font: 600 var(--step--2)/1 var(--font-mono); color: var(--accent-ink); }
        .dim.w { inset-block-start: calc(100% + 6px); inset-inline: 0; text-align: center; }
        .dim.p { top: 0; left: calc(100% + 6px); white-space: nowrap; writing-mode: vertical-rl; }
        .side { display: grid; gap: var(--space-4); min-inline-size: 0; inline-size: 100%; }
        .set { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-2); max-inline-size: 380px; }
        .set button { aspect-ratio: 1; min-block-size: 44px; display: grid; place-items: center; border: 0; border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); cursor: pointer; color: var(--ink); }
        .set button[aria-pressed=true] { box-shadow: inset 0 0 0 2px var(--accent); background: var(--accent-tint); }
        .set svg, .tabs svg { overflow: visible; }
        .set svg { inline-size: 28px; block-size: 28px; }
        .tabs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); padding: var(--space-2) var(--space-1); border-radius: var(--radius-3); background: var(--surface); box-shadow: var(--shadow-1), 0 0 0 1px var(--line); }
        .tabs span { display: grid; justify-items: center; gap: 4px; font-size: 11px; color: var(--ink-muted); font-weight: var(--lw); transition: font-weight var(--dur-3); min-inline-size: 0; }
        .tabs span:first-child { color: var(--accent-ink); }
        .tabs svg { inline-size: 22px; block-size: 22px; }
        .caption { margin-block-start: var(--space-6); min-block-size: 2.6em; }
        .side .label { margin-block-end: calc(var(--space-2) * -1); }
      </style>
      <div class="wrap">
        <div class="spec" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <g class="over">
              <path class="pad" fill-rule="evenodd" d="M0 0h24v24H0zM2 2v20h20V2z"/>
              <path class="gl" d="${GRID}"/>
              <circle class="key" cx="12" cy="12" r="10"/><rect class="key" x="3" y="3" width="18" height="18" rx="1"/>
              <rect class="key" x="4" y="2" width="16" height="20" rx="1"/><rect class="key" x="2" y="4" width="20" height="16" rx="1"/>
            </g>
            <path class="glyph big" d=""/>
          </svg>
          <span class="dim w over">24 × 24</span><span class="dim p over">2 px padding</span>
        </div>
        <div class="side">
          <span class="label">The set · pick one to inspect</span>
          <div class="set">${ICONS.map(([n, d], i) => `<button aria-label="Inspect ${n}" aria-pressed="${i === 4}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="glyph" data-i="${i}" d="${d}"/></svg></button>`).join('')}</div>
          <span class="label">In a tab bar</span>
          <div class="tabs" aria-hidden="true">${ICONS.map(([n, d], i) => `<span><svg viewBox="0 0 24 24"><path class="glyph" data-i="${i}" d="${d}"/></svg>${n}</span>`).join('')}</div>
        </div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const big = $('.glyph.big'), spec = $('.spec'), caption = $('.caption');
    const btns = [...stage.querySelectorAll('.set button')];
    let sel = 4, s = { same: true, stroke: 2, grid: true };

    const style = (path, i) => {
      const m = s.same ? { w: s.stroke, k: 1, cap: 'round', join: 'round' } : MIXED[i];
      path.style.strokeWidth = String(m.w);
      path.style.transform = `scale(${m.k})`;
      path.setAttribute('stroke-linecap', m.cap);
      path.setAttribute('stroke-linejoin', m.join);
      // keep small sizes visually comparable: stroke is in grid units, so it scales with the icon
    };
    const paint = () => {
      big.setAttribute('d', ICONS[sel][1]);
      style(big, sel);
      stage.querySelectorAll('.glyph[data-i]').forEach((p) => style(p, Number(p.dataset.i)));
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === sel)));
      spec.classList.toggle('off', !s.grid);
      const lw = Math.round(300 + (s.stroke - 1) * 200);
      $('.tabs').style.setProperty('--lw', s.same ? String(lw) : '500');
      const name = ICONS[sel][0];
      caption.textContent = s.same
        ? `${s.stroke} px stroke, round caps, 20 × 20 live area, for all six. The labels follow at weight ${lw}, so icon and word share one voice.${s.stroke >= 2.75 ? ' Heavy: icons start to blot at small sizes.' : s.stroke <= 1.25 ? ' Hairline: elegant big, fragile at 16 px.' : ''}`
        : `${name}: ${MIXED[sel].w} px stroke at ${Math.round(MIXED[sel].k * 100)}% size. Strokes from 1 to 3 px, sizes from 70% to 112%: six icons, six different families. The Stroke slider is ignored: each icon keeps its source\'s weight.`;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { sel = i; paint(); }));

    return (state) => { s = state; paint(); };
  },
});
