import { term, choice, toggle } from '../kit/term.js';

const LABELS = {
  math: ['Centred by its box', 'Same height, on paper', 'Quote mark on the edge'],
  optical: ['Centred by its weight', 'Round and pointy shapes overshoot', 'Quote mark hangs outside'],
};

export default term({
  hook: 'Trust your eye over the ruler: centred on paper can look wrong on screen',
  explain: [
    'Optical alignment means nudging elements so they look aligned, even when the numbers say they are slightly off. Shapes have visual weight that does not match their bounding box.',
    'A play triangle centred by its box looks shifted left, because most of its mass sits on the flat side. A circle drawn the same height as a square looks smaller. A quotation mark at the text edge makes the whole quote look indented. Each needs a small, deliberate correction.',
  ],
  why: 'Few-pixel errors like these make an interface feel "slightly cheap" without anyone knowing why. That is why every polished media player nudges its play icon right, and type designers draw O taller than H.',
  rules: [
    'Shift play and arrow icons toward their point by about 5–10% of the container.',
    'Draw round shapes 5–10% larger than square ones to look the same size.',
    'Hang quotation marks and bullets outside the text edge.',
    'Check alignment at real size, zoomed out; the eye decides, not the inspector.',
  ],
  related: ['alignment', 'icon-stroke-weight-icon-grid', 'pixel-snapping', 'concentric-radii'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tri { transition: transform .45s var(--ease-spring); }
      :host(:hover) .tri, :host(:focus-within) .tri { transform: translateX(-5px); }
    </style>
    <circle class="fill-accent-soft" cx="80" cy="50" r="38"/>
    <path class="stroke-accent" stroke-width="1.5" stroke-dasharray="3 3" d="M80 6V94M36 50H124"/>
    <path class="tri fill-accent" d="M72 30 72 70 102 50Z" transform="translate(-2 0)"/>
    <circle class="fill-ink" cx="80" cy="50" r="2.5"/>
  </svg>`,
  thumbAlt: 'A play triangle inside a circle, shifted slightly right of the dashed centre line so its weight sits on the centre dot',

  controls: {
    mode: choice({ label: 'Alignment', options: { math: 'Mathematical', optical: 'Optical' }, value: 'math' }),
    guides: toggle({ label: 'Show guides', value: true }),
  },

  spot: {
    scene: 'A play button, three icon shapes and a pull quote from one design system',
    broken: { mode: 'math', guides: true },
    fixed: { mode: 'optical', guides: true },
    answer: 'Everything is centred and sized by its box, so the triangle drifts left, the circle looks small and the quote looks indented. Nudging each by eye (play icon right, round shapes larger, quote mark hung) fixes it.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
        figure { margin: 0; padding: var(--space-5) var(--space-4) var(--space-4); display: grid; gap: var(--space-4); justify-items: center; align-content: space-between; }
        figcaption { font: var(--text-label); color: var(--ink-muted); transition: color var(--dur-2); }
        .optical figcaption { color: var(--success); }
        .art { inline-size: 100%; max-inline-size: 240px; block-size: 132px; display: grid; place-items: center; }
        svg { overflow: visible; }
        .play { inline-size: 120px; }
        .play .bg { fill: var(--accent); }
        .play .tri { fill: var(--on-accent); transition: transform var(--dur-3) var(--ease-out); }
        .optical .play .tri { transform: translateX(5.5px); }
        .guide { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 3 3; fill: none; opacity: 0; transition: opacity var(--dur-2); }
        .mass { fill: var(--danger); opacity: 0; transition: opacity var(--dur-2), transform var(--dur-3) var(--ease-out); }
        .optical .mass { fill: var(--success); transform: translateX(5.5px); }
        .show .guide { opacity: .45; } .show .mass { opacity: 1; }

        .shapes { inline-size: 100%; }
        .shapes .s { fill: var(--accent); transition: r var(--dur-3) var(--ease-out), transform var(--dur-3) var(--ease-out); }
        .shapes .t { transform-box: fill-box; transform-origin: 50% 85%; }
        .optical .shapes circle.s { r: 30.5px; }
        .optical .shapes .t { transform: scale(1.13); }
        .show .shapes .guide { opacity: .6; stroke: var(--accent-ink); }

        .quote { inline-size: 100%; max-inline-size: 220px; justify-self: center; position: relative; padding-inline-start: 2px; }
        .quote blockquote { margin: 0; font: 600 var(--step-3) / 1.05 var(--font-display); letter-spacing: -0.02em; text-indent: 0; transition: text-indent var(--dur-3) var(--ease-out); }
        .optical .quote blockquote { text-indent: -0.42em; }
        .quote .lines { margin-block-start: var(--space-3); }
        .quote .who { margin-block-start: var(--space-2); font-size: var(--step--1); color: var(--ink-muted); }
        .quote::before { content: ''; position: absolute; inset-block: -8px; inset-inline-start: 2px; border-inline-start: 1px dashed var(--ink); opacity: 0; transition: opacity var(--dur-2); }
        .show .quote::before { opacity: .45; }
        .caption { margin-block-start: var(--space-5); }
        :host([data-quiz]) figcaption { visibility: hidden; } /* the ✕ chips name the fault */
      </style>
      <div class="grid">
        <figure class="surface">
          <div class="art"><svg class="play" viewBox="0 0 100 100" aria-hidden="true">
            <circle class="bg" cx="50" cy="50" r="48"/>
            <path class="tri" d="M31 28 31 72 69 50Z"/>
            <path class="guide" d="M50 -6V106M-6 50H106"/>
            <circle class="mass" cx="43.67" cy="50" r="3.5"/>
          </svg></div>
          <figcaption></figcaption>
        </figure>
        <figure class="surface">
          <div class="art"><svg class="shapes" viewBox="0 0 240 100" aria-hidden="true">
            <path class="guide" d="M0 22H240M0 78H240"/>
            <rect class="s" x="22" y="22" width="56" height="56" rx="2"/>
            <circle class="s" cx="120" cy="50" r="28"/>
            <path class="s t" d="M162 78 218 78 190 22Z"/>
          </svg></div>
          <figcaption></figcaption>
        </figure>
        <figure class="surface">
          <div class="art"><div class="quote">
            <blockquote>“Less, but better.”</blockquote>
            <div class="lines"><i></i><i style="--w:80%"></i></div>
            <p class="who">A design maxim</p>
          </div></div>
          <figcaption></figcaption>
        </figure>
      </div>
      <p class="caption"></p>`;

    const grid = stage.querySelector('.grid');
    const caps = [...stage.querySelectorAll('figcaption')];
    const caption = stage.querySelector('.caption');

    return (s) => {
      grid.classList.toggle('optical', s.mode === 'optical');
      grid.classList.toggle('show', s.guides);
      caps.forEach((c, i) => { c.textContent = `${s.mode === 'optical' ? '✓' : '✕'} ${LABELS[s.mode][i]}`; });
      caption.textContent = s.mode === 'optical'
        ? 'Nudged by eye: the triangle moves right ~6% of the button, the circle and triangle grow past the lines, the quote mark hangs out.'
        : 'Mathematically perfect, optically off: the triangle drifts left, the circle looks small, the quote looks indented.';
    };
  },
});
