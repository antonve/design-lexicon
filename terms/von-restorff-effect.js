import { term, choice } from '../kit/term.js';

const POOL = ['Anchor', 'Basket', 'Candle', 'Desert', 'Engine', 'Feather', 'Garden', 'Harbour', 'Island', 'Jacket', 'Kettle', 'Lantern',
  'Marble', 'Needle', 'Orchard', 'Pillow', 'Quarry', 'Ribbon', 'Saddle', 'Timber', 'Umbrella', 'Velvet', 'Walnut', 'Copper', 'Meadow', 'Bottle'];
const SHOWN = 12, LURES = 4, SHOW_MS = 3000;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export default term({
  hook: 'One red apple in a bowl of green ones is the only apple anyone remembers',
  explain: [
    'The Von Restorff effect, or isolation effect: when several similar things are shown together, the one that differs is the one people notice first and remember longest.',
    'It only works by contrast. One highlighted plan in a pricing table pulls the eye; three highlighted plans cancel each other out and you are back to a row of equals.',
  ],
  why: 'Pricing pages lift one plan and label it, and a page with a dozen “New!” badges feels like noise. Whatever stands out is what gets read, clicked and recalled, so make it the thing that matters most.',
  rules: [
    'Make exactly one thing different per view: the action or option that matters most.',
    'Change at least two properties (colour and size, or colour and position) so it reads without colour.',
    'Keep everything around it consistent, or the contrast disappears.',
    'If everything is highlighted, nothing is: remove emphasis before you add it.',
  ],
  related: ['visual-hierarchy', 'accent-colour-60-30-10-rule', 'button-hierarchy', 'chips-badges-tags', 'colour-never-the-only-signal'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .odd { transform-box: fill-box; transform-origin: center; transition: transform .45s var(--ease-spring); }
      :host(:hover) .odd, :host(:focus-within) .odd { transform: rotate(45deg) scale(1.1); }
    </style>
    <g class="fill-muted">
      <circle cx="28" cy="32" r="11"/><circle cx="56" cy="32" r="11"/><circle cx="104" cy="32" r="11"/><circle cx="132" cy="32" r="11"/>
      <circle cx="28" cy="68" r="11"/><circle cx="56" cy="68" r="11"/><circle cx="80" cy="68" r="11"/><circle cx="104" cy="68" r="11"/><circle cx="132" cy="68" r="11"/>
    </g>
    <rect class="fill-accent odd" x="68" y="20" width="24" height="24" rx="4"/>
  </svg>`,
  thumbAlt: 'Two rows of identical grey circles with a single highlighted square among them',

  controls: {
    emphasis: choice({ label: 'Highlighted', options: { none: 'None', one: 'One word', all: 'Every word' }, value: 'one' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, ol { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 600px; margin-inline: auto; }
        .board { position: relative; padding: var(--space-4); overflow: clip; }
        .grid { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-3) var(--space-2);
                align-items: center; transition: filter var(--dur-3); }
        .grid li { text-align: center; font: 500 var(--step-0) / 1.4 var(--font-ui); color: var(--ink); overflow-wrap: anywhere; }
        .grid li.odd { font: 700 var(--step-2) / 1 var(--font-display); color: var(--accent-ink); }
        @container (inline-size < 440px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .board.idle .grid { filter: blur(9px); }
        .cover { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: var(--space-3); padding: var(--space-4);
                 text-align: center; background: color-mix(in oklch, var(--surface) 45%, transparent); }
        .board:not(.idle) .cover { display: none; }
        .timer { block-size: 3px; margin-block-start: var(--space-4); border-radius: 99px; background: var(--accent); transform-origin: left; scale: 0 1; }
        .timer.run { animation: drain ${SHOW_MS}ms linear forwards; }
        @keyframes drain { from { scale: 1 1; } to { scale: 0 1; } }
        .recall { display: grid; gap: var(--space-3); justify-items: center; }
        .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }
        .w { min-block-size: 40px; padding: 0 var(--space-3); border: 0; border-radius: 99px; background: var(--surface); cursor: pointer;
             box-shadow: inset 0 0 0 1px var(--line-strong); font: 500 var(--step--1) / 1 var(--font-ui); }
        .w[aria-pressed="true"] { background: var(--ink); color: var(--surface); box-shadow: none; }
        .done .w { cursor: default; }
        .w.hit { background: color-mix(in oklch, var(--success) 22%, var(--surface)); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--success); }
        .w.miss { background: none; color: var(--ink-muted); box-shadow: inset 0 0 0 1.5px var(--line-strong); }
        .w.miss::before { content: 'missed · '; }
        .w.lure { background: none; color: var(--danger); text-decoration: line-through; box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 45%, transparent); }
        .w.odd { outline: 2px solid var(--accent); outline-offset: 2px; }
        .w.odd::after { content: ' ★'; color: var(--accent-ink); }
        .note { margin: 0; min-block-size: 2.6em; }
        [hidden] { display: none; }
      </style>
      <div class="wrap">
        <div class="board surface idle">
          <ol class="grid" aria-label="Words to remember"></ol>
          <div class="timer" aria-hidden="true"></div>
          <div class="cover"><p>${SHOWN} words for ${SHOW_MS / 1000} seconds. Then pick the ones you remember.</p>
            <button class="btn start" type="button">Show the words</button></div>
        </div>
        <div class="recall" hidden>
          <p>Which of these were on the board? Tap every one you remember.</p>
          <div class="chips" role="group" aria-label="Words"></div>
          <button class="btn check" type="button">Check</button>
        </div>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const board = $('.board'), grid = $('.grid'), timer = $('.timer'), recall = $('.recall'), chips = $('.chips'), check = $('.check'), note = $('.note');
    let mode = 'one', words = [], odd = -1, round = 0;

    const deal = () => {
      const pool = shuffle(POOL.slice());
      words = pool.slice(0, SHOWN);
      odd = mode === 'one' ? Math.floor(Math.random() * SHOWN) : -1;
      grid.innerHTML = words.map((w, i) => `<li class="${mode === 'all' || i === odd ? 'odd' : ''}">${w}</li>`).join('');
      chips.innerHTML = shuffle([...words, ...pool.slice(SHOWN, SHOWN + LURES)])
        .map((w) => `<button class="w" type="button" aria-pressed="false">${w}</button>`).join('');
      board.hidden = false;
      board.classList.add('idle');
      recall.hidden = true;
      recall.classList.remove('done');
      check.textContent = 'Check';
      timer.classList.remove('run');
      note.textContent = {
        none: 'Twelve words, all styled alike.',
        one: 'Twelve words; one looks different from the rest.',
        all: 'Twelve words, every one of them highlighted.',
      }[mode];
    };

    $('.start').addEventListener('click', () => {
      const me = ++round;
      board.classList.remove('idle');
      void timer.offsetWidth;
      timer.classList.add('run');
      note.textContent = 'Remember as many as you can.';
      kit.after(SHOW_MS, () => {
        if (me !== round) return;
        board.hidden = true;
        recall.hidden = false;
        chips.querySelector('.w').focus({ preventScroll: true });
        note.textContent = '';
      });
    });
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.w');
      if (!b || recall.classList.contains('done')) return;
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    });
    check.addEventListener('click', () => {
      if (recall.classList.contains('done')) { round += 1; deal(); return; }
      recall.classList.add('done');
      let hits = 0, oddHit = false, lures = 0;
      for (const b of chips.children) {
        const w = b.textContent, i = words.indexOf(w), picked = b.getAttribute('aria-pressed') === 'true';
        b.classList.add(i < 0 ? (picked ? 'lure' : 'gone') : picked ? 'hit' : 'miss');
        if (i < 0 && !picked) b.hidden = true;
        if (i === odd) b.classList.add('odd');
        if (i >= 0 && picked) { if (i === odd) oddHit = true; else hits += 1; }
        if (i < 0 && picked) lures += 1;
      }
      const wrong = lures ? ` You also picked ${lures} word${lures > 1 ? 's' : ''} that never appeared.` : '';
      const total = hits + (oddHit ? 1 : 0);
      const pct = (n, of) => Math.round((n / of) * 100);
      note.textContent = mode === 'one'
        ? `${oddHit ? 'You remembered the odd one out' : 'You missed the odd one out, which is rare'}, and ${hits} of the other ${SHOWN - 1} (${pct(hits, SHOWN - 1)}%).${wrong}`
        : mode === 'all'
          ? `You remembered ${total} of ${SHOWN} (${pct(total, SHOWN)}%). Every word was highlighted, so none got an advantage.${wrong}`
          : `You remembered ${total} of ${SHOWN} (${pct(total, SHOWN)}%). Nothing stood out, so every word had the same small chance.${wrong}`;
      check.textContent = 'New words';
      kit.announce(note.textContent);
    });

    return (st) => {
      mode = st.emphasis;
      round += 1;
      deal();
    };
  },
});
