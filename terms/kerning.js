import { term, choice, toggle } from '../kit/term.js';

const WORD = 'TAVERN';
const EYE = [-0.07, -0.07, -0.03, 0, 0]; // hand kerning per pair, in em: T·A, A·V, V·E, E·R, R·N. Enough to even the gaps, never to touch

export default term({
  hook: 'Spacing fixed one pair at a time, so AV stops looking like A V',
  explain: [
    'Every letter sits on an invisible box, and boxes sit side by side. For most pairs that looks even, but diagonal and overhanging shapes such as `AV`, `To` or `LT` leave a hole between them that reads like a space.',
    'Kerning moves specific pairs closer so the gaps look even, not measure even. Fonts ship a table of these pairs and browsers apply it (`font-kerning: normal`). For a logo or a giant headline, designers still kern by eye.',
  ],
  why: 'On a logo, a hero headline or a shop sign the hole reads as a space, so "TAVERN" falls apart into "T A V ERN". That is the "keming" joke, and the bigger the type, the bigger the hole.',
  rules: [
    'Keep `font-kerning: normal`; never turn it off to save a millisecond.',
    'Hand-check pairs in anything set above 48px: logos, heroes, posters.',
    'Judge the gaps by the area of white between letters, not the distance.',
    'Kerning is per pair; to space a whole word, adjust tracking instead.',
  ],
  related: ['tracking-letter-spacing', 'optical-alignment', 'optical-sizing', 'type-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .v { transition: translate .5s var(--ease-out); }
      :host(:hover) .v, :host(:focus-within) .v { translate: -14px 0; }
    </style>
    <path class="fill-ink" d="M22 84 L48 14 H60 L86 84 H72 L66 66 H42 L36 84 Z M46 54 H62 L54 30 Z"/>
    <path class="fill-accent v" d="M80 14 H95 L112 66 L129 14 H144 L119 84 H105 Z"/>
    <rect class="fill-accent-soft" x="70" y="88" width="24" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'Two bold capitals, the slanted right one standing apart from its neighbour with a gap marked under them',

  controls: {
    mode: choice({ label: 'Kerning', options: { none: 'Off', font: "Font's pairs", eye: 'By eye' }, value: 'none' }),
    boxes: toggle({ label: 'Show boxes and gaps', value: true }),
  },

  spot: {
    scene: 'The name on a pub\'s shop sign',
    broken: { mode: 'none', boxes: false },
    fixed: { mode: 'eye', boxes: true },
    answer: 'T, A and V leave big holes beside each other while E, R and N sit tight, so the word falls apart. Moving just those pairs closer (kerning) evens out the white and makes it one word.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .sign { position: relative; display: grid; place-items: center; padding: var(--space-6) var(--space-3) var(--space-7); }
        .w { position: relative; z-index: 1; font: 700 clamp(48px, 18cqi, 170px)/1 var(--font-ui); white-space: nowrap; font-variation-settings: 'opsz' 32; }
        .layer { position: absolute; inset: 0; pointer-events: none; }
        .w span { transition: background-color var(--dur-2), box-shadow var(--dur-2); }
        .w.boxes span { background: color-mix(in oklch, var(--accent) 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--accent) 55%, transparent); }
        .m { position: absolute; translate: -50% 0; display: grid; justify-items: center; gap: 3px; font: 600 12px/1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .m::before { content: ''; inline-size: 2px; block-size: 10px; background: var(--accent); border-radius: 1px; }
        .holes { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; overflow: visible; }
        .holes polygon { fill: color-mix(in oklch, var(--danger) 30%, transparent); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="sign surface"><span class="w" role="img" aria-label="${WORD}"></span><div class="layer" aria-hidden="true"></div></div>
      <p class="caption" aria-live="polite"></p>`;
    const sign = stage.querySelector('.sign');
    const w = stage.querySelector('.w');
    const layer = stage.querySelector('.layer');
    const cap = stage.querySelector('.caption');
    let s = { mode: 'none', boxes: true };
    // Ink extents per pixel row of one glyph, drawn alone on a canvas: [left, right] of the ink, or null.
    const cv = stage.ownerDocument.createElement('canvas');
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const inkOf = (ch, font, fs) => {
      cv.width = Math.ceil(fs * 1.2); cv.height = Math.ceil(fs * 1.4);
      ctx.font = font;
      ctx.fillText(ch, 0, fs);
      const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
      return Array.from({ length: cv.height }, (_, y) => {
        let l = -1, r = -1;
        for (let x = 0; x < cv.width; x++) if (data[(y * cv.width + x) * 4 + 3] > 128) { if (l < 0) l = x; r = x; }
        return l < 0 ? null : [l, r];
      });
    };
    // The white between two neighbours, row by row, as one polygon: what the eye actually weighs.
    const holes = (now, o) => {
      const cs = getComputedStyle(w);
      const fs = parseFloat(cs.fontSize);
      const font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      ctx.font = font;
      const asc = ctx.measureText(WORD).fontBoundingBoxAscent;
      const ink = [...WORD].map((c) => inkOf(c, font, fs));
      let svg = '';
      for (let i = 1; i < now.length; i++) {
        const left = [], right = [];
        for (let y = 0; y < ink[i].length; y += 2) {
          const a = ink[i - 1][y], b = ink[i][y];
          if (!a || !b) continue;
          const py = now[i].top + asc - fs + y - o.top;
          const xa = now[i - 1].left + a[1] + 1 - o.left, xb = now[i].left + b[0] - o.left;
          if (xb <= xa) continue;
          left.push(`${xa.toFixed(1)},${py.toFixed(1)}`); right.unshift(`${xb.toFixed(1)},${py.toFixed(1)}`);
        }
        if (left.length > 1) svg += `<polygon points="${[...left, ...right].join(' ')}"/>`;
      }
      return `<svg class="holes">${svg}</svg>`;
    };

    const render = (mode) => {
      w.innerHTML = [...WORD].map((c, i) => `<span style="margin-inline-start:${mode === 'eye' && i ? EYE[i - 1] : 0}em">${c}</span>`).join('');
      w.style.fontKerning = mode === 'font' ? 'normal' : 'none';
    };
    // One Range per character: works whether the letters share a text node or not.
    const rects = () => {
      const r = new Range();
      return [...w.querySelectorAll('span')].map((sp) => { r.selectNodeContents(sp); return r.getBoundingClientRect(); });
    };
    const measure = () => {
      if (!w.isConnected) return;
      render('none');
      const off = rects();
      render(s.mode);
      const now = s.mode === 'none' ? off : rects();
      const o = sign.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(w).fontSize);
      let html = '';
      let total = 0, biggest = 0, pairs = 0;
      for (let i = 1; i < now.length; i++) {
        const d = (now[i].left - now[0].left) - (off[i].left - off[0].left) - ((now[i - 1].left - now[0].left) - (off[i - 1].left - off[0].left));
        const x = (now[i - 1].right + now[i].left) / 2 - o.left;
        const y = now[i].bottom - o.top + 6;
        if (Math.abs(d) >= 0.75) {
          pairs++; total += -d; biggest = Math.max(biggest, -d);
          html += `<span class="m" style="left:${x}px;top:${y}px">−${Math.round(-d)}px</span>`;
        }
      }
      layer.innerHTML = (s.boxes ? holes(now, o) : '') + html;
      w.classList.toggle('boxes', s.boxes);
      cap.textContent = {
        none: `Off: every letter keeps its own box, so T, A and V leave holes about ${Math.round(fs * 0.12)}px wide next to a tight "ERN". Glance at it: "T A V ERN".`,
        font: pairs
          ? `Font's pairs: the type designer's table pulls ${pairs} pair${pairs > 1 ? 's' : ''} in, by up to ${Math.round(biggest)}px. Better, but cautious at this size.`
          : 'Font’s pairs: this font adds nothing for these letters at this size, which is why big words get a manual pass.',
        eye: `By eye: the boxes now overlap by ${Math.round(total)}px in total, and the white between letters finally looks even. One word again.`,
      }[s.mode];
    };
    const ro = new ResizeObserver(() => measure());
    ro.observe(sign);
    ro.observe(w);
    kit.signal.addEventListener('abort', () => ro.disconnect());
    // Fraunces may still be loading on first paint; measure again once it has settled.
    kit.after(400, measure);
    kit.after(1500, measure);

    return (next) => {
      s = next;
      measure();
    };
  },
});
