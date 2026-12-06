import { term, choice, toggle, action } from '../kit/term.js';

// Pages are drawn as boxes in % of a 3:2 frame: [x, y, w, h, kind]. Gaze paths are SVG in a 150×100 box (x = % × 1.5).
const PAGES = {
  f: {
    boxes: [
      [0, 0, 100, 10, 'bar'], [4, 3, 12, 4, 'ink'], [62, 2.5, 33, 5, 'pill'],
      [6, 15, 70, 6, 'ink'],
      ...[0, 1, 2, 3].flatMap((i) => {
        const y = 28 + i * 16;
        return [[6, y, 44 - i * 4, 3.5, 'acc'], [6, y + 5.5, 86, 2.2, 'muted'], [6, y + 9, 64, 2.2, 'muted']];
      }),
    ],
    path: 'M9 18H120M9 30H78M9 18V92M9 62H39', // sweeps, then the left-edge run; return saccades aren't drawn
    heat: [[10, 18, 22], [38, 18, 20], [70, 18, 14], [10, 30, 18], [36, 30, 13], [8, 46, 13], [9, 62, 14], [20, 62, 9], [7, 78, 10], [6, 90, 8]],
    note: 'Text-heavy page, F-shaped read: two sweeps across the top, then a scan down the left edge. Front-load headings with the words that matter.',
  },
  z: {
    boxes: [
      [5, 6, 12, 5, 'ink'], [56, 7.5, 8, 2.5, 'muted'], [67, 7.5, 8, 2.5, 'muted'], [80, 4.5, 15, 7, 'ghost'],
      [5, 24, 50, 7, 'ink'], [5, 33, 38, 7, 'ink'], [5, 45, 44, 2.6, 'muted'], [5, 50, 34, 2.6, 'muted'],
      [62, 22, 33, 38, 'soft'],
      [5, 78, 10, 5, 'muted'], [17, 78, 10, 5, 'muted'], [29, 78, 10, 5, 'muted'],
      [70, 73, 25, 12, 'cta'],
    ],
    path: 'M15 9H132L18 80H124.5',
    heat: [[11, 9, 18], [87, 9, 18], [50, 44, 10], [14, 80, 16], [83, 80, 24]],
    note: 'Sparse landing page, Z-shaped read: logo, top-right corner, a diagonal across the middle, then bottom-right. Put the main button where the Z ends.',
  },
};

export default term({
  hook: 'Eyes skim text-heavy pages in an F and sparse pages in a Z. Put the payload on the path',
  explain: [
    'Eye-tracking studies show people rarely read a screen; they scan it. On text-heavy pages (articles, search results, settings) the gaze makes an F: a full sweep across the top, a shorter one below, then a quick run down the left edge.',
    'On sparse pages with few elements (landing pages, sign-up screens) the gaze makes a Z: top-left, across to top-right, diagonally down, and across the bottom.',
  ],
  why: 'Anything off the path gets missed: the key word buried at the end of a heading, the button floating in the top-left of a sparse page. Search results put the most telling words first and landing pages park the main button bottom-right because that is where scanning ends.',
  rules: [
    'Front-load headings and list items: the first 2–3 words carry the meaning.',
    'Start lines on a strong left edge so the vertical scan has something to catch.',
    'On sparse pages, put the logo top-left and the primary action at the end of the Z.',
    'Break up long text with subheadings every 3–4 paragraphs to interrupt the F.',
  ],
  related: ['front-loading', 'visual-hierarchy', 'alignment', 'information-scent', 'above-the-fold'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .p { stroke-dasharray: 260; stroke-dashoffset: 0; }
      @media (prefers-reduced-motion: no-preference) { :host(:hover) .p, :host(:focus-within) .p { animation: draw 1.4s var(--ease-out); } }
      @keyframes draw { from { stroke-dashoffset: 260; } }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="6" width="140" height="88" rx="5" stroke-width="1.5"/>
    <g class="fill-muted">
      <rect x="20" y="16" width="110" height="7" rx="2"/><rect x="20" y="32" width="70" height="5" rx="2"/><rect x="20" y="41" width="120" height="3" rx="1.5"/>
      <rect x="20" y="54" width="60" height="5" rx="2"/><rect x="20" y="63" width="120" height="3" rx="1.5"/><rect x="20" y="76" width="50" height="5" rx="2"/>
    </g>
    <path class="p stroke-accent" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85" d="M22 19H126M22 19V34H84M22 34V86"/>
  </svg>`,
  thumbAlt: 'A text page with a thick coloured stroke tracing a long line across the top, a shorter one below, and a run down the left edge',

  controls: {
    page: choice({ label: 'Page type', options: { f: 'Text-heavy', z: 'Sparse landing' }, value: 'f' }),
    gaze: toggle({ label: 'Show gaze', value: true }),
    replay: action({ label: 'Replay' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .frame { position: relative; inline-size: min(100%, 720px); margin-inline: auto; aspect-ratio: 3 / 2; overflow: hidden; }
        .frame > i { position: absolute; border-radius: 3px; transition: opacity var(--dur-2); }
        .bar { background: var(--surface-2); border-radius: 0; border-block-end: 1px solid var(--line); }
        .ink { background: var(--ink); opacity: .85; } .muted { background: var(--block); } .acc { background: var(--accent-ink); opacity: .8; }
        .pill { border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .ghost { border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--ink); } .soft { background: var(--accent-soft); border-radius: var(--radius-3); }
        .cta { background: var(--accent); border-radius: var(--radius-2); box-shadow: var(--shadow-2); }
        .heat { position: absolute; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; pointer-events: none; mix-blend-mode: normal;
                background: radial-gradient(closest-side, color-mix(in oklch, var(--danger) 62%, transparent), color-mix(in oklch, var(--warning) 32%, transparent) 55%, transparent);
                opacity: 0; scale: .4; transition: opacity var(--dur-3) var(--ease-out), scale var(--dur-4) var(--ease-out); transition-delay: var(--d); }
        svg.gz { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; overflow: visible; }
        .line { fill: none; stroke: var(--accent); stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1; stroke-dashoffset: 1;
                transition: stroke-dashoffset 1.6s var(--ease-in-out); }
        .start { fill: var(--accent); opacity: 0; transition: opacity var(--dur-2); }
        .play .line { stroke-dashoffset: 0; } .play .heat { opacity: 1; scale: 1; } .play .start { opacity: 1; }
        .hide .heat, .hide svg.gz { visibility: hidden; }
        .play:not(.hide) > i { opacity: .55; }
        .caption { margin-block-start: var(--space-4); max-inline-size: 62ch; margin-inline: auto; }
      </style>
      <div class="frame surface" role="img"></div>
      <p class="caption"></p>`;

    const frame = stage.querySelector('.frame');
    const caption = stage.querySelector('.caption');
    let shown = null;

    const draw = (key) => {
      const p = PAGES[key];
      frame.setAttribute('aria-label', key === 'f' ? 'A text-heavy page with a gaze path shaped like the letter F' : 'A sparse landing page with a gaze path shaped like the letter Z');
      const [sx, sy] = p.path.slice(1).split(/[HL]/)[0].split(' ');
      frame.innerHTML = p.boxes.map(([x, y, w, h, k]) => `<i class="${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>`).join('')
        + p.heat.map(([x, y, s], i) => `<span class="heat" style="left:${x}%;top:${y}%;width:${s}%;--d:${(i / p.heat.length) * 1.4}s"></span>`).join('')
        + `<svg class="gz" viewBox="0 0 150 100" aria-hidden="true"><path class="line" pathLength="1" d="${p.path}"/><circle class="start" cx="${sx}" cy="${sy}" r="1.8"/></svg>`;
      caption.textContent = p.note;
      shown = key;
    };
    const play = () => {
      frame.classList.remove('play');
      void frame.getBoundingClientRect(); // restart the transitions from zero
      frame.classList.add('play');
    };

    return (s, changed) => {
      if (shown !== s.page) draw(s.page);
      frame.classList.toggle('hide', !s.gaze);
      if (changed === null || changed === 'page' || changed === 'replay' || (changed === 'gaze' && s.gaze)) play();
    };
  },
});
