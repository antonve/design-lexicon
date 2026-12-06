import { term, choice, toggle, action } from '../kit/term.js';

// Pages are laid out in % of a 3:2 frame: [x, y, w, h, kind, text]. Text is [on the gaze path, off it]; a plain
// string is all on the path. Gaze paths are SVG in a 150×100 box (x = % × 1.5).
const PAGES = {
  f: {
    boxes: [
      [0, 0, 100, 10, 'bar'], [4, 2.5, 24, 5, 'ink', 'Fieldnotes'], [62, 2.5, 33, 5, 'pill', ['', 'Search reviews']],
      [6, 14, 88, 6, 'ink', ['Choosing a laptop for travel:', ' what matters']],
      [6, 25, 88, 4.4, 'acc', ['Battery life beats', ' everything else on the road']],
      [6, 30.5, 88, 3, 'muted', ['Most', ' reviews test at a desk. Eight hours on a tray table is the real test.']],
      ...[['Weight', ': under 1.3 kg is the sweet spot', 'A', ' heavier machine stays at home, however fast it is.'],
        ['Ports', ' you will miss at the airport', 'One', ' USB-C port is not enough when the charger needs it.'],
        ['Screens', ' that survive a sunny window seat', 'Glossy', ' panels look great in the shop and terrible outdoors.']]
        .flatMap(([t1, t2, s1, s2], i) => [[6, 43 + i * 17, 88, 4.4, 'acc', [t1, t2]], [6, 48.5 + i * 17, 88, 3, 'muted', [s1, s2]]]),
    ],
    path: 'M9 17H120M9 27H78M9 17V95', // two sweeps, then the run down the left edge; return saccades aren't drawn
    note: 'Text-heavy page, F-shaped read: two sweeps across the top, then a run down the left edge. The faded words are the ones a scanner skips, so put the meaning in the first two or three words.',
  },
  z: {
    boxes: [
      [5, 5, 16, 6, 'ink', 'Pebble'], [52, 6, 11, 4, 'muted', 'Pricing'], [65, 6, 9, 4, 'muted', 'Docs'], [79, 4, 16, 7.5, 'ghost', 'Sign in'],
      [5, 22, 52, 9, 'ink big', 'Notes that'], [5, 31, 52, 9, 'ink big', 'tidy themselves'],
      [5, 44, 52, 3.4, 'muted', ['', 'Capture anything. Pebble files it, tags it']], [5, 49, 52, 3.4, 'muted', ['', 'and finds it again when you need it.']],
      [62, 22, 33, 38, 'soft'],
      [5, 77, 11, 5, 'chip', 'Free'], [18, 77, 13, 5, 'chip', 'Offline'], [33, 77, 11, 5, 'chip', 'Sync'],
      [70, 73, 25, 12, 'cta', 'Start free'],
    ],
    path: 'M15 8H132L18 80H124.5',
    note: 'Sparse landing page, Z-shaped read: logo, across to the top-right corner, a diagonal through the middle, then across the bottom. The body copy fades; the main button sits where the Z ends.',
  },
};

export default term({
  hook: 'Eyes skim text-heavy pages in an F and sparse pages in a Z. Put the payload on the path',
  explain: [
    'Eye-tracking studies show people rarely read a screen; they scan it. On text-heavy pages (articles, search results, settings) the gaze makes an F: a full sweep across the top, a shorter one below, then a quick run down the left edge.',
    'On sparse pages with few elements (landing pages, sign-up screens) the gaze makes a Z: top-left, across to top-right, diagonally down, and across the bottom.',
  ],
  why: 'Anything off the path gets missed: the key word at the end of a heading, the button floating top-left on a sparse page. That is why landing pages park the main button bottom-right, where scanning ends.',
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
        .frame { position: relative; inline-size: min(100%, 720px); margin-inline: auto; aspect-ratio: 3 / 2; overflow: hidden; container-type: inline-size; }
        .box { position: absolute; white-space: nowrap; overflow: hidden; border-radius: 3px; --fs: .5;
               font: 500 calc(var(--h) * var(--fs) * 1cqi) / calc(var(--h) * .6667cqi) var(--font-ui); }
        .box span { transition: opacity var(--dur-3) var(--ease-out); }
        .bar { background: var(--surface-2); border-radius: 0; border-block-end: 1px solid var(--line); }
        .ink { color: var(--ink); font-weight: 700; } .muted { color: var(--ink-muted); } .acc { color: var(--accent-ink); font-weight: 650; }
        .big { font-family: var(--font-display); font-weight: 650; letter-spacing: -0.02em; }
        .pill { border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); padding-inline: 1.5cqi; color: var(--ink-muted); --fs: .32; }
        .ghost { border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--ink); text-align: center; font-weight: 600; --fs: .3; }
        .soft { background: var(--accent-soft); border-radius: var(--radius-3); }
        .chip { border-radius: 99px; background: var(--surface-2); text-align: center; color: var(--ink-muted); font-weight: 600; --fs: .32; }
        .cta { background: var(--accent); color: var(--on-accent); border-radius: var(--radius-2); box-shadow: var(--shadow-2); text-align: center; font-weight: 650; --fs: .2; }
        svg.gz { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; overflow: visible; }
        /* The gaze is a highlighter stroke drawn behind the page, so the words it crosses stay readable. */
        .line { fill: none; stroke: var(--accent); stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: .28;
                transition: stroke-dashoffset 1.6s var(--ease-in-out); }
        .start { fill: var(--accent); opacity: 0; transition: opacity var(--dur-2); }
        .play .line { stroke-dashoffset: 0; } .play .start { opacity: .6; }
        .hide svg.gz { visibility: hidden; }
        /* Once the gaze has passed, everything it skipped fades: those are the words a scanner never reads. */
        .play:not(.hide) .off { opacity: .18; transition-delay: 1.4s; }
        .caption { margin-block-start: var(--space-4); max-inline-size: 62ch; margin-inline: auto; }
      </style>
      <div class="frame surface" role="img"></div>
      <p class="caption"></p>`;
    const frame = stage.querySelector('.frame');
    const caption = stage.querySelector('.caption');
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let shown = null;
    const draw = (key) => {
      const p = PAGES[key];
      frame.setAttribute('aria-label', key === 'f'
        ? 'A text-heavy review page with a gaze path shaped like the letter F; only the first words of each line are on it'
        : 'A sparse landing page with a gaze path shaped like the letter Z, ending on the Start free button');
      const [sx, sy] = p.path.slice(1).split(/[HLV]/)[0].split(' ');
      frame.innerHTML = `<svg class="gz" viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true"><path class="line" pathLength="1" d="${p.path}"/><circle class="start" cx="${sx}" cy="${sy}" r="2.4"/></svg>`
        + p.boxes.map(([x, y, w, h, k, text = '']) => {
        const [on, off] = typeof text === 'string' ? [text, ''] : text;
        return `<span class="box ${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--h:${h}"><span>${esc(on)}</span>${off ? `<span class="off">${esc(off)}</span>` : ''}</span>`;
      }).join('');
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
