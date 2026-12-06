import { term, range, toggle } from '../kit/term.js';

const COLS = 20;
const ROWS = 14;
const overlap = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
const cover = (r, cx, cy) => overlap(r[0], r[2], cx, cx + 1) * overlap(r[1], r[3], cy, cy + 1);

// A tiny card in screen pixels: 1px border, a title line and a shorter text line. o = sub-pixel offset.
function coverage(o, cx, cy) {
  const outer = [2 + o, 2 + o, 18 + o, 12 + o];
  const inner = [3 + o, 3 + o, 17 + o, 11 + o];
  const title = [5 + o, 5 + o, 15 + o, 6 + o];
  const rule = [5 + o, 8 + o, 11 + o, 9 + o];
  return Math.min(1, cover(outer, cx, cy) - cover(inner, cx, cy) + cover(title, cx, cy) + cover(rule, cx, cy));
}

export default term({
  hook: 'Lines live on whole pixels. Put an edge at 0.5px and it smears into grey fuzz',
  explain: [
    'A screen is a grid of square pixels. A 1px line that starts exactly on a pixel boundary fills one column of pixels with full ink. Start it at 2.5px and it straddles two columns, so the browser paints both at half strength: a 2px grey blur instead of a 1px line.',
    'Fractional positions sneak in from `translate(-50%)` centring, odd widths divided by two, `0.5rem` at unusual font sizes and scaled SVG icons. Pixel snapping means rounding those positions so edges land on the grid.',
  ],
  why: 'Half-pixel edges are why a hairline border looks thick and muddy, why an icon looks slightly out of focus next to crisp text, and why a modal centred with `translate(-50%, -50%)` can look soft on a 1x office monitor. Crisp edges read as care.',
  rules: [
    'Position borders, dividers and icons on whole pixels; round computed offsets.',
    'Draw icons on their own pixel grid (16, 20, 24) and export at 1x, not scaled to 17px.',
    'Centre with flex or grid instead of translate(-50%) when the box has an odd size.',
    'Check 1px details on a 1x screen too, not only on a retina laptop.',
  ],
  related: ['hairline-borders', 'icon-stroke-weight-icon-grid', 'optical-alignment', 'reference-matching'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .soft { opacity: .42; transition: opacity .4s var(--ease-out); }
      :host(:hover) .soft { opacity: .2; }
    </style>
    <g class="fill-surface stroke-muted" stroke-width="1">
      ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${14 + c * 12}" y="${20 + r * 12}" width="12" height="12"/><rect x="${92 + c * 12}" y="${20 + r * 12}" width="12" height="12"/>`).join('')).join('')}
    </g>
    <g class="fill-accent">
      ${Array.from({ length: 5 }, (_, r) => `<rect x="${38.5}" y="${20.5 + r * 12}" width="11" height="11"/>`).join('')}
    </g>
    <g class="fill-accent soft">
      ${Array.from({ length: 5 }, (_, r) => `<rect x="116.5" y="${20.5 + r * 12}" width="11" height="11"/><rect x="128.5" y="${20.5 + r * 12}" width="11" height="11"/>`).join('')}
    </g>
  </svg>`,
  thumbAlt: 'Two magnified grids: a line fills one column of squares solidly, and beside it the same line spreads over two columns at half strength',

  controls: {
    offset: range({ label: 'Position offset', min: 0, max: 1, step: 0.1, value: 0.5, unit: 'px' }),
    snap: toggle({ label: 'Round to whole pixels', value: false }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 620px; margin-inline: auto; }
        .head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
        .grid { display: grid; grid-template-columns: repeat(${COLS}, 1fr); gap: 1px; padding: 1px;
                background: var(--line); border-radius: var(--radius-2); overflow: hidden; }
        .grid > i { aspect-ratio: 1; background: color-mix(in oklch, var(--ink) calc(var(--c) * 100%), var(--surface));
                    transition: background-color var(--dur-2) var(--ease-out); }
        .grid > i.part { box-shadow: inset 0 0 0 1.5px color-mix(in oklch, var(--danger) 55%, transparent); }
        .stats { display: flex; gap: var(--space-5); flex-wrap: wrap; }
        .stat b { display: block; font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .stat span { font-size: var(--step--1); color: var(--ink-muted); }
        .stat.warn b { color: var(--danger); }
        .stat.ok b { color: var(--success); }
        .cap { color: var(--ink-muted); font-size: var(--step--1); min-block-size: 3lh; max-inline-size: 60ch; }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="head">
          <span class="label">A small card, magnified</span>
          <span class="muted mono" style="font-size: var(--step--1)">1 square = 1 screen pixel</span>
        </div>
        <div class="grid" role="img" aria-label="Magnified pixel grid of a small card outline">${'<i></i>'.repeat(COLS * ROWS)}</div>
        <div class="stats">
          <div class="stat" data-k="x"><b></b><span>left edge at</span></div>
          <div class="stat" data-k="soft"><b></b><span>half-lit pixels</span></div>
          <div class="stat" data-k="ink"><b></b><span>darkest pixel</span></div>
        </div>
        <p class="cap" aria-live="polite"></p>
      </div>`;
    const cells = [...stage.querySelectorAll('.grid > i')];
    const stat = (k) => stage.querySelector(`[data-k="${k}"]`);
    const cap = stage.querySelector('.cap');

    return (s) => {
      const o = s.snap ? Math.round(s.offset) : s.offset;
      let soft = 0;
      let max = 0;
      cells.forEach((el, i) => {
        const c = coverage(o, i % COLS, Math.floor(i / COLS));
        const partial = c > 0.02 && c < 0.98;
        if (partial) soft++;
        max = Math.max(max, c);
        el.style.setProperty('--c', c.toFixed(3));
        el.classList.toggle('part', partial);
      });
      const crisp = soft === 0;
      stat('x').querySelector('b').textContent = `${(2 + o).toFixed(1)}px`;
      stat('soft').querySelector('b').textContent = soft;
      stat('ink').querySelector('b').textContent = `${Math.round(max * 100)}%`;
      stat('soft').className = `stat ${crisp ? 'ok' : 'warn'}`;
      stat('ink').className = `stat ${max > 0.98 ? 'ok' : 'warn'}`;
      cap.innerHTML = crisp
        ? '<strong>Crisp.</strong> Every edge starts on a pixel boundary, so each 1px line fills exactly one row or column at full ink.'
        : `<strong>Soft.</strong> Edges sit ${o.toFixed(1)}px into a pixel, so each line is split across two pixels. The outlined squares are pixels the browser had to shade grey to fake the in-between position.`;
    };
  },
});
