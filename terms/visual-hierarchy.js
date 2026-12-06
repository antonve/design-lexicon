import { term, choice, toggle } from '../kit/term.js';

const CAPTIONS = {
  flat: 'Everything is the same size and weight, so nothing goes first. You have to read every word to find the price.',
  loud: 'Everything is big, bold and coloured. When everything shouts, nothing is heard, and the page feels anxious.',
  ranked: 'Title, then price, then the button, then the details. Size, weight and colour give your eye a path.',
};

export default term({
  hook: 'If everything is important, nothing is: rank the page so the eye knows where to go',
  explain: [
    'Visual hierarchy is the order in which the eye visits things on a screen. You set that order with contrast: size, weight, colour, position and space around an element.',
    'A good hierarchy has one clear first stop, a short second tier and a quiet background. Emphasis is relative: making one thing louder works only if the things around it stay quiet.',
  ],
  why: 'People scan before they read. Squint at any big store\'s product page: the photo, the price and the buy button survive the blur. When the first glance lands on noise instead, people leave.',
  rules: [
    'Pick one primary element per view and make it unmistakably the loudest.',
    'Use 3 tiers at most: primary, secondary, everything else.',
    'Demote before you promote: shrink and grey the details instead of enlarging the hero.',
    'Squint or blur the screen; what survives should be what matters.',
  ],
  related: ['squint-test', 'weight-contrast', 'type-scale', 'button-hierarchy', 'von-restorff-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .big { transform-box: fill-box; transform-origin: left center; transition: transform .4s var(--ease-out); }
      :host(:hover) .big, :host(:focus-within) .big { transform: scaleX(1.08); }
    </style>
    <rect class="fill-surface" x="22" y="10" width="116" height="80" rx="8"/>
    <rect class="fill-accent big" x="34" y="22" width="80" height="18" rx="4"/>
    <rect class="fill-ink" x="34" y="48" width="52" height="8" rx="3"/>
    <rect class="fill-muted" x="34" y="64" width="92" height="4" rx="2"/>
    <rect class="fill-muted" x="34" y="72" width="78" height="4" rx="2"/>
    <rect class="fill-muted" x="34" y="80" width="60" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'A card with one big coloured bar, a smaller dark bar beneath it, then three thin grey lines',

  controls: {
    mode: choice({ label: 'Emphasis', options: { flat: 'All equal', loud: 'All loud', ranked: 'Ranked' }, value: 'ranked' }),
    squint: toggle({ label: 'Squint', value: false }),
  },

  spot: {
    scene: 'A workshop listing card in a booking app',
    broken: { mode: 'flat', squint: false },
    fixed: { mode: 'ranked', squint: false },
    answer: 'Title, date, price and button all share one size and weight, so the eye has no first stop. Make the title and price big and quiet the details.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        .card { inline-size: min(100%, 420px); padding: var(--space-5); display: grid; gap: var(--space-3);
                transition: filter var(--dur-3) var(--ease-out); }
        .art { block-size: 120px; border-radius: var(--radius-2); position: relative; overflow: hidden;
               background: linear-gradient(135deg, var(--accent-soft), var(--accent-tint)); }
        .art::before, .art::after { content: ''; position: absolute; border-radius: 50% 50% 42% 42%; background: var(--surface); }
        .art::before { inline-size: 64px; block-size: 72px; inset: 30px auto auto 34%; box-shadow: 0 0 0 6px var(--accent-soft); }
        .art::after { inline-size: 40px; block-size: 46px; inset: 54px auto auto 56%; opacity: .7; }
        .el { transition: font-size var(--dur-3) var(--ease-out), color var(--dur-3), background-color var(--dur-3),
              font-weight var(--dur-3), letter-spacing var(--dur-3); }
        .tag { justify-self: start; border-radius: 99px; padding: 2px 10px; }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .cta { min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--radius-2); border: 0; cursor: pointer;
               transition: background-color var(--dur-3), color var(--dur-3), box-shadow var(--dur-3); }
        .meta { display: flex; flex-wrap: wrap; gap: 2px var(--space-3); }

        /* All equal: one size, one weight, one colour. */
        .flat .el { font-size: var(--step-0); font-weight: 400; color: var(--ink); letter-spacing: 0; }
        .flat .tag { padding: 0; background: none; }
        .flat .cta { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); font-weight: 400; }

        /* All loud: every element competes. */
        .loud .el { font-weight: 800; color: var(--accent-ink); }
        .loud .title { font-size: var(--step-2); }
        .loud .price { font-size: var(--step-2); color: var(--danger); }
        .loud .when, .loud .where { font-size: var(--step-1); }
        .loud .desc { font-size: var(--step-1); color: var(--ink); }
        .loud .tag { background: var(--warning); color: var(--on-accent); font-size: var(--step-0); }
        .loud .cta { background: var(--accent); color: var(--on-accent); font-size: var(--step-1); box-shadow: 0 0 0 4px var(--accent-soft); }

        /* Ranked: one first stop, a short second tier, a quiet rest. */
        .ranked .title { font: 650 var(--step-3) / 1.1 var(--font-display); letter-spacing: -0.01em; color: var(--ink); }
        .ranked .price { font-size: var(--step-2); font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
        .ranked .when, .ranked .where { font-size: var(--step--1); color: var(--ink-muted); }
        .ranked .desc { font-size: var(--step--1); color: var(--ink-muted); }
        .ranked .tag { background: var(--accent-soft); color: var(--accent-ink); font: var(--text-label); }
        .ranked .cta { background: var(--accent); color: var(--on-accent); font-weight: 600; }

        .squint .card { filter: blur(5px); }
        .note { max-inline-size: 52ch; margin: 0; }
      </style>
      <div class="wrap ranked">
        <article class="card raised" aria-label="Workshop listing">
          <div class="art" aria-hidden="true"></div>
          <span class="el tag">6 seats left</span>
          <h3 class="el title">Wheel-throwing for beginners</h3>
          <p class="meta"><span class="el when">Sat 14 June · 10:00–13:00</span><span class="el where">Studio Oko, 2nd floor</span></p>
          <p class="el desc">Clay, glazes and two firings included. Take home two bowls.</p>
          <div class="foot">
            <span class="el price">€45</span>
            <button class="el cta" type="button">Book a seat</button>
          </div>
        </article>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const note = stage.querySelector('.note');

    return (s) => {
      wrap.className = `wrap ${s.mode}${s.squint ? ' squint' : ''}`;
      note.textContent = s.squint
        ? { flat: 'Blurred: a grey smear. No shape survives, so nothing tells you where to start.',
            loud: 'Blurred: five blobs fighting. You can still not tell which one matters.',
            ranked: 'Blurred: the title, the price and the button survive. That is the hierarchy working.' }[s.mode]
        : CAPTIONS[s.mode];
    };
  },
});
