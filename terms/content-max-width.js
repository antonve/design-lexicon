import { term, range, toggle } from '../kit/term.js';

const COPY = [
  'Most of what we call "reading on a screen" is really the eye doing a long jump at the end of every line. The wider the column, the longer that jump, and the easier it is to land on the wrong line.',
  'A good layout caps how wide the text column can grow. Past that point extra screen becomes margin, which is fine: a big monitor is an invitation to centre the content, not to stretch it.',
  'Images and tables can break out wider when they need to. The paragraphs stay put.',
];

export default term({
  hook: 'Wide screens get wider margins, not wider paragraphs',
  explain: [
    'A content max-width is a cap on how wide the main column may grow, usually set on a centred container (`max-inline-size: 50ch; margin-inline: auto`). Below the cap the column fills the screen; above it, the extra space turns into side margins.',
    'For reading, the sweet spot is roughly 45–75 characters per line. Careful with `ch`: it is the width of the digit 0, wider than an average letter, so in a typical sans `65ch` holds about 90 characters. About 45–50ch gives 65.',
  ],
  why: 'Without a cap, a blog post on a 27-inch monitor runs 200 characters per line and readers lose their place on every return sweep. That is why docs sites and news articles keep a narrow centred column.',
  rules: [
    'Cap body text at about 45–50ch (about 65 characters); cap whole-app content around 1200–1440px.',
    'Centre the capped column with `margin-inline: auto` and let the rest be margin.',
    'Let media and tables break out wider than the text when they need to.',
    'Use `ch` or `rem` for text containers so the cap scales with the font.',
  ],
  related: ['measure-line-length', 'gutters-margins', 'whitespace-negative-space', 'container-queries'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-surface stroke-muted" x="6" y="8" width="148" height="86" rx="5" stroke-width="1.5"/>
    <path class="stroke-muted" stroke-width="1.5" d="M6 20H154"/>
    <g class="fill-muted">
      <rect x="50" y="34" width="60" height="4" rx="2"/><rect x="50" y="42" width="60" height="4" rx="2"/><rect x="50" y="50" width="52" height="4" rx="2"/>
      <rect x="50" y="62" width="60" height="4" rx="2"/><rect x="50" y="70" width="60" height="4" rx="2"/><rect x="50" y="78" width="40" height="4" rx="2"/>
    </g>
    <path class="stroke-accent" stroke-width="1.5" stroke-dasharray="3 2" d="M48 24V90M112 24V90"/>
    <path class="stroke-accent" stroke-width="2" stroke-linecap="round" d="M14 56H42M38 52l4 4-4 4M146 56H118M122 52l-4 4 4 4"/>
  </svg>`,
  thumbAlt: 'A wide browser window with a narrow centred column of text lines; arrows push in from both sides toward dashed limits',

  controls: {
    cap: range({ label: 'Max width', min: 25, max: 140, step: 5, value: 120, unit: 'ch' }),
    guides: toggle({ label: 'Show limits', value: true }),
  },

  spot: {
    scene: 'A blog article on a large desktop monitor',
    broken: { cap: 140, guides: false },
    fixed: { cap: 50, guides: true },
    answer: 'The paragraphs stretch across the whole window, so every line runs well past 75 characters and the eye loses its place. Capping the column near 50ch and centring it turns the extra width into margin.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h2, h3, h4, p, blockquote, figure { margin: 0; }
        .win { overflow: hidden; }
        /* Narrow stage: shrink the whole window instead of reflowing it, so it still simulates a wide monitor. */
        @container (max-width: 560px) { .win { zoom: .5; } .bar .url { block-size: 28px; } }
        .bar { display: flex; align-items: center; gap: 6px; padding: 10px var(--space-3); border-block-end: 1px solid var(--line); background: var(--surface-2); }
        .bar i { inline-size: 9px; block-size: 9px; border-radius: 99px; background: var(--line-strong); }
        .bar .url { flex: 1; max-inline-size: 260px; margin-inline: auto; block-size: 20px; border-radius: 99px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .nav { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .logo { inline-size: 64px; block-size: 12px; border-radius: 99px; background: var(--ink); }
        .links { display: flex; gap: var(--space-3); } .links i { inline-size: 36px; block-size: 8px; border-radius: 99px; background: var(--block); }
        .page { padding: var(--space-5) var(--space-4) var(--space-6); }
        .col { --mw: 120; position: relative; max-inline-size: calc(var(--mw) * 1ch); margin-inline: auto; font-size: 14px; line-height: 1.6;
               transition: max-inline-size var(--dur-3) var(--ease-out); }
        .col h3 { font: 650 var(--step-2) / 1.15 var(--font-display); letter-spacing: -0.02em; margin: 0 0 var(--space-3); }
        .col p + p { margin-block-start: var(--space-3); }
        .col::before, .col::after { content: ''; position: absolute; inset-block: calc(-1 * var(--space-4)) calc(-1 * var(--space-4)); border-inline-start: 1.5px dashed var(--accent);
                                    opacity: 0; transition: opacity var(--dur-2); }
        .col::before { inset-inline-start: -6px; } .col::after { inset-inline-end: -6px; }
        .dim { display: flex; align-items: center; gap: var(--space-2); margin-block-end: var(--space-4); color: var(--accent-ink); font: 600 var(--step--2) / 1 var(--font-mono); opacity: 0; transition: opacity var(--dur-2); }
        .dim::before, .dim::after { content: ''; flex: 1; block-size: 0; border-block-start: 1.5px solid currentColor; }
        .dim b { white-space: nowrap; font-weight: 600; }
        .show .col::before, .show .col::after, .show .dim { opacity: 1; }
        .probe { position: absolute; visibility: hidden; white-space: nowrap; font-size: 14px; }
        .caption { margin-block-start: var(--space-4); }
        .caption strong { color: var(--accent-ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="win surface">
        <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url"></span></div>
        <div class="nav" aria-hidden="true"><span class="logo"></span><span class="links"><i></i><i></i><i></i></span></div>
        <div class="page">
          <article class="col">
            <div class="dim" aria-hidden="true"><b></b></div>
            <h3>The long jump at the end of every line</h3>
            ${COPY.map((p) => `<p>${p}</p>`).join('')}
            <span class="probe" aria-hidden="true" data-overflow-ok>${COPY[0]}</span>
          </article>
        </div>
      </div>
      <p class="caption"></p>`;

    const win = stage.querySelector('.win');
    const col = stage.querySelector('.col');
    const dim = stage.querySelector('.dim b');
    const probe = stage.querySelector('.probe');
    const caption = stage.querySelector('.caption');
    let cap = 120;

    const measure = () => {
      const w = col.getBoundingClientRect().width;
      if (!w) return;
      const perChar = probe.getBoundingClientRect().width / COPY[0].length; // real average glyph width of this text
      const chars = Math.round(w / perChar);
      const limited = w < col.parentElement.getBoundingClientRect().width - 40;
      dim.textContent = `${cap}ch cap · ~${chars} characters per line`;
      const verdict = chars < 45 ? 'Too narrow: lines break every few words and the eye jumps more than it reads.'
        : chars <= 75 ? 'Comfortable. Everything beyond the column is margin, and that is fine.'
        : 'Too wide: finding the start of the next line takes effort, and readers slip a line.';
      caption.innerHTML = `<strong>${limited ? `${cap}ch holds ~${chars}` : `~${chars}`} characters per line.</strong> ${verdict}${limited ? '' : ' (The window is the limit here, not the cap.)'}`;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(col);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      cap = s.cap;
      col.style.setProperty('--mw', s.cap);
      win.classList.toggle('show', s.guides);
      measure();
      kit.after(360, measure);
    };
  },
});
