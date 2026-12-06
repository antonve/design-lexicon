import { term, choice, toggle } from '../kit/term.js';

const WORD = 'LAVA';
const EYE = [-0.11, -0.13, -0.13]; // hand kerning per pair, in em: L·A, A·V, V·A

export default term({
  hook: 'Spacing fixed one pair at a time, so AV stops looking like A V',
  explain: [
    'Every letter sits on an invisible box, and boxes sit side by side. For most pairs that looks even, but diagonal and overhanging shapes such as `AV`, `To` or `LA` leave a hole between them that reads like a space.',
    'Kerning moves specific pairs closer so the gaps look even, not measure even. Fonts ship a table of these pairs and browsers apply it (`font-kerning: normal`). For a logo or a giant headline, designers still kern by eye.',
  ],
  why: 'At body size a bad pair is a blur, but on a logo, a hero headline or a shop sign the hole reads as a space: "LAVA" becomes "L AVA". That is where the "keming" joke comes from. The bigger the type, the bigger the hole, so the largest words on the page deserve a manual pass.',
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
    boxes: toggle({ label: 'Show letter boxes', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .sign { position: relative; display: grid; place-items: center; padding: var(--space-6) var(--space-3) var(--space-7); }
        .w { position: relative; z-index: 1; font: 700 clamp(72px, 25cqi, 190px)/1 var(--font-display); white-space: nowrap;
             font-variation-settings: 'SOFT' 0, 'WONK' 0, 'opsz' 144; }
        .layer { position: absolute; inset: 0; pointer-events: none; }
        .w span { transition: background-color var(--dur-2), box-shadow var(--dur-2); }
        .w.boxes span { background: color-mix(in oklch, var(--accent) 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--accent) 55%, transparent); }
        .m { position: absolute; translate: -50% 0; display: grid; justify-items: center; gap: 3px; font: 600 12px/1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .m::before { content: ''; inline-size: 2px; block-size: 10px; background: var(--accent); border-radius: 1px; }
        .gap { position: absolute; border-radius: 2px; background: color-mix(in oklch, var(--danger) 30%, transparent); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="sign surface"><span class="w" role="img" aria-label="${WORD}"></span><div class="layer" aria-hidden="true"></div></div>
      <p class="caption" aria-live="polite"></p>`;
    const sign = stage.querySelector('.sign');
    const w = stage.querySelector('.w');
    const layer = stage.querySelector('.layer');
    const cap = stage.querySelector('.caption');
    let s = { mode: 'none', boxes: true };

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
      layer.innerHTML = html;
      w.classList.toggle('boxes', s.boxes);
      cap.textContent = {
        none: `Off: every letter keeps its own box, so the diagonals of A and V leave holes about ${Math.round(fs * 0.12)}px wide. Glance at it: "L AVA".`,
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
