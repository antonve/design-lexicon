import { term, choice } from '../kit/term.js';

const PAIRS = {
  contrast: { good: true, head: 'Fraunces 600', body: 'Inter 400', say: 'Contrast: a warm serif sets the mood, a quiet sans does the reading. Different jobs, different voices.' },
  family: { good: true, head: 'Inter 750', body: 'Inter 400', say: 'One family, two weights. Hard to get wrong: hierarchy comes from size and weight alone.' },
  twins: { good: false, head: 'Fraunces 600', body: 'Georgia 400', say: 'Near-twins: two serifs that almost match. The difference looks like a mistake, not a decision.' },
  clash: { good: false, head: 'JetBrains Mono 600', body: 'Fraunces, wonky', say: 'Two loud voices: both fonts have strong personalities, so they fight for attention.' },
};

export default term({
  hook: 'Pair fonts like a duet: one voice leads, one supports, and they never sing the same note',
  explain: [
    'Font pairing is choosing which typefaces share a page, usually one for headings and one for body text.',
    'Good pairs either contrast clearly (a characterful serif with a neutral sans) or come from the same family. Bad pairs are too similar, which looks accidental, or both too expressive, which looks noisy.',
  ],
  why: 'Typefaces carry tone before anyone reads a word: a recipe site, a bank and a dev tool all sound different. A clear pair sets that tone in the headline and stays out of the way in the paragraphs.',
  rules: [
    'Use two families at most; one is often enough.',
    'Make the pair contrast on at least one axis: serif vs sans, or very different weights.',
    'Give the expressive face the big, short text; give the neutral face the long text.',
    'Avoid two similar serifs or two similar sans faces side by side.',
  ],
  related: ['weight-contrast', 'type-scale', 'optical-sizing', 'variable-fonts'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .a { font-family: var(--font-display); font-weight: 600; } .b { font-family: var(--font-ui); font-weight: 400; }
      .plus { transition: rotate .45s var(--ease-out); transform-box: fill-box; transform-origin: center; }
      :host(:hover) .plus, :host(:focus-within) .plus { rotate: 90deg; }
    </style>
    <text class="fill-accent a" x="10" y="72" font-size="56">Aa</text>
    <path class="stroke-muted plus" stroke-width="3" stroke-linecap="round" d="M86 38 V54 M78 46 H94"/>
    <text class="fill-ink b" x="102" y="72" font-size="40">Aa</text>
  </svg>`,
  thumbAlt: 'A large curvy serif pair of letters plus a smaller plain sans-serif pair, joined by a plus sign',

  controls: {
    pair: choice({ label: 'Pair', options: { contrast: 'Contrast', family: 'Family', twins: 'Twins', clash: 'Clash' }, value: 'contrast' }),
  },

  spot: {
    scene: 'A recipe card in a cooking app',
    broken: { pair: 'clash' },
    fixed: { pair: 'contrast' },
    answer: 'A code font for the headline and a wobbly italic serif for the body pull in two directions, so the card has no voice. A display serif for headings over a quiet sans body gives contrast without a fight.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 44rem; margin-inline: auto; }
        .spec { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
        .face { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); }
        .face .aa { grid-row: span 2; font-size: 34px; line-height: 1; }
        .face .role { font: var(--text-label); color: var(--ink-muted); }
        .face .nm { font: 500 12px/1.3 var(--font-mono); color: var(--accent-ink); }
        .card { overflow: hidden; }
        .photo { block-size: clamp(110px, 24cqi, 160px); background-color: var(--accent-tint);
                 background-image: radial-gradient(circle at 50% 50%, var(--accent) 0 26px, var(--accent-soft) 27px 34px, var(--surface) 35px 52px, var(--line-strong) 53px 54px, transparent 55px),
                   radial-gradient(circle at 78% 30%, var(--accent-soft) 0 10px, transparent 11px), radial-gradient(circle at 22% 70%, var(--block) 0 7px, transparent 8px); }
        .body { padding: var(--space-5); display: grid; gap: var(--space-3); }
        .ov { font: 650 13px/1.2 var(--font-ui); color: var(--accent-ink); }
        h3 { margin: 0; font-size: clamp(1.6rem, 5.4cqi, 2.4rem); line-height: 1.08; text-wrap: balance; }
        .copy { margin: 0; font-size: 16px; line-height: 1.6; color: var(--ink-muted); }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .time { font: var(--text-label); color: var(--ink-faint); }
        .h, .aa.h { transition: opacity var(--dur-2); }
        .contrast .h { font-family: var(--font-display); font-weight: 600; font-variation-settings: 'SOFT' 50, 'WONK' 0; letter-spacing: -.02em; }
        .contrast .t { font-family: var(--font-ui); }
        .family .h { font-family: var(--font-ui); font-weight: 750; letter-spacing: -.03em; }
        .family .t { font-family: var(--font-ui); }
        .twins .h { font-family: var(--font-display); font-weight: 600; font-variation-settings: 'SOFT' 0, 'WONK' 0; letter-spacing: -.01em; }
        .twins .t { font-family: Georgia, 'Times New Roman', serif; }
        .clash .h { font-family: var(--font-mono); font-weight: 600; letter-spacing: -.04em; }
        .clash .t { font-family: var(--font-display); font-style: italic; font-variation-settings: 'SOFT' 100, 'WONK' 1; font-weight: 500; }
        .say { margin: 0; }
        .say .cap { color: inherit; }
        .say .chip { margin-inline-end: var(--space-2); }
      </style>
      <div class="wrap">
        <div class="spec">
          <div class="face surface"><span class="aa h">Aa</span><span class="role">Headings</span><span class="nm nh"></span></div>
          <div class="face surface"><span class="aa t">Aa</span><span class="role">Body</span><span class="nm nb"></span></div>
        </div>
        <article class="card raised">
          <div class="photo" role="img" aria-label="Illustration: a tart on a plate, seen from above"></div>
          <div class="body">
            <span class="ov">Weeknight cooking</span>
            <h3 class="h">Lemon and fig tart, no oven required</h3>
            <p class="copy t">A biscuit base pressed into a tin, a set lemon cream and a pile of ripe figs. Twenty minutes of work, then the fridge does the rest while you clear the table.</p>
            <div class="foot t"><span class="time">25 min · Serves 6</span><button class="btn" type="button">Save recipe</button></div>
          </div>
        </article>
        <p class="say caption" aria-live="polite"><span class="chip"></span> <span class="muted cap"></span></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const nh = stage.querySelector('.nh');
    const nb = stage.querySelector('.nb');
    const chip = stage.querySelector('.chip');
    const cap = stage.querySelector('.cap');
    const btn = stage.querySelector('.btn');
    btn.addEventListener('click', () => { btn.textContent = btn.textContent === 'Saved ✓' ? 'Save recipe' : 'Saved ✓'; });

    return (s) => {
      const p = PAIRS[s.pair];
      wrap.className = `wrap ${s.pair}`;
      nh.textContent = p.head;
      nb.textContent = p.body;
      chip.textContent = p.good ? '✓ Works' : '✕ Fights';
      chip.style.cssText = p.good
        ? 'background: color-mix(in oklch, var(--success) 16%, transparent); color: var(--success)'
        : 'background: color-mix(in oklch, var(--danger) 16%, transparent); color: var(--danger)';
      cap.textContent = p.say;
    };
  },
});
