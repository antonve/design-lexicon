import { term, choice } from '../kit/term.js';

const T = {
  en: { name: 'Layla', status: 'Online now', m1: 'Morning! Are we still on for Sunday?', m2: 'Yes! 10:30 at the café', ph: 'Write a message…' },
  ar: { name: 'ليلى', status: 'متصلة الآن', m1: 'صباح الخير! هل ما زلنا على موعد الأحد؟', m2: 'نعم! الساعة 10:30 عند المقهى', ph: 'اكتب رسالة…' },
};
const WAVE = [6, 10, 16, 9, 14, 20, 12, 8, 15, 18, 11, 7, 13, 9, 6, 10, 14, 8];

export default term({
  hook: 'Right-to-left isn’t translated text. It’s the whole interface seen in a mirror',
  explain: [
    'Arabic, Hebrew, Persian and Urdu read right to left, so the layout flips with them: navigation starts on the right, the back arrow points right, the other person’s chat bubbles sit on the right and progress moves leftwards.',
    'Some things never flip: the play button and media timelines (they follow tape, not text), clocks, numbers, phone numbers and logos. Set `dir="rtl"` on the page, write layout with logical properties like `margin-inline-start` instead of `margin-left`, and most of the mirroring happens for free.',
  ],
  why: 'More than 500 million people use right-to-left languages. Translate the strings without flipping the layout and every arrow lies and everything hugs the wrong edge: readable, but tiring, like a sign printed backwards.',
  rules: [
    'Set `dir` and `lang` on the root, and never hard-code text alignment to left.',
    'Use logical CSS: `inline-start` and `inline-end` instead of left and right.',
    'Mirror directional icons (back, forward, send); keep play, clocks and logos as they are.',
    'Test with real RTL strings, including numbers and English words mixed in.',
  ],
  related: ['text-expansion', 'alignment', 'f-pattern-z-pattern-scanning', 'icon-stroke-weight-icon-grid', 'back-behaviour'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .m { transition: opacity .4s var(--ease-out); opacity: .55; }
      :host(:hover) .m, :host(:focus-within) .m { opacity: 1; }
    </style>
    <path class="stroke-muted" d="M80 8 V92" stroke-width="1.5" stroke-dasharray="4 4"/>
    <rect class="fill-muted" x="12" y="20" width="50" height="14" rx="7"/>
    <rect class="fill-accent" x="26" y="42" width="44" height="14" rx="7"/>
    <path class="stroke-ink" d="M24 74 h26 m-9 -7 -8 7 8 7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 0)"/>
    <g class="m">
      <rect class="fill-muted" x="98" y="20" width="50" height="14" rx="7"/>
      <rect class="fill-accent" x="90" y="42" width="44" height="14" rx="7"/>
      <path class="stroke-ink" d="M136 74 h-26 m9 -7 8 7 -8 7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`,
  thumbAlt: 'A dashed vertical line with message bubbles and an arrow on one side, and their mirror image on the other',

  controls: {
    lang: choice({ label: 'Interface', options: { en: 'English', naive: 'Arabic', ar: 'Arabic + RTL' }, value: 'naive' }),
  },

  spot: {
    scene: 'A chat app, just launched in Arabic',
    broken: { lang: 'naive' },
    fixed: { lang: 'ar' },
    answer: 'The words are Arabic but the layout still runs left to right, so the back and send arrows point the wrong way and bubbles sit on the wrong sides. dir="rtl" plus logical CSS mirrors it.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, ul { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); align-items: start; }
        .phone { max-inline-size: 360px; inline-size: 100%; justify-self: center; overflow: clip; display: grid; }
        .phone :lang(ar) { font-family: var(--font-ui); }
        .bar { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-3); border-block-end: 1px solid var(--line); }
        .who { flex: 1; min-inline-size: 0; display: grid; }
        .who b { font-weight: 650; } .who small { font-size: var(--step--2); color: var(--success); }
        .ic { inline-size: 32px; block-size: 32px; display: grid; place-items: center; color: var(--ink); flex: none; }
        .ic svg, .send svg, .play svg { inline-size: 20px; block-size: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
                 transition: scale var(--dur-3) var(--ease-out); }
        [dir="rtl"] .flip { scale: -1 1; }
        .msgs { display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-4) var(--space-3); background: var(--surface-2); min-block-size: 210px; }
        .stamp { align-self: center; font-size: var(--step--2); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .bub { max-inline-size: 80%; padding: 8px 12px; border-radius: 16px; font-size: var(--step--1); line-height: 1.4; }
        .in { align-self: flex-start; background: var(--surface-raised); border-end-start-radius: 4px; box-shadow: var(--shadow-1); }
        .out { align-self: flex-end; background: var(--accent); color: var(--on-accent); border-end-end-radius: 4px; }
        .voice > div { display: flex; align-items: center; gap: var(--space-2); }
        .play { inline-size: 28px; block-size: 28px; border-radius: 99px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent-ink); flex: none; }
        .play svg { inline-size: 14px; block-size: 14px; fill: currentColor; stroke: none; }
        .wave { display: flex; align-items: center; gap: 2px; block-size: 22px; }
        .wave i { inline-size: 3px; border-radius: 2px; background: var(--line-strong); }
        .wave i.p { background: var(--accent); }
        .dur { font-size: var(--step--2); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .comp { display: flex; gap: var(--space-2); align-items: center; padding: var(--space-3); border-block-start: 1px solid var(--line); }
        .field { flex: 1; min-inline-size: 0; padding: 8px 14px; border-radius: 99px; background: var(--surface-2); color: var(--ink-faint); font-size: var(--step--1); }
        .send { inline-size: 38px; block-size: 38px; border-radius: 99px; display: grid; place-items: center; background: var(--accent); color: var(--on-accent); flex: none; }
        .notes { display: grid; gap: var(--space-4); align-content: start; }
        .notes h4 { margin: 0 0 var(--space-2); font: var(--text-label); color: var(--ink-muted); }
        .notes ul { display: flex; flex-wrap: wrap; gap: 6px; }
        .notes li { padding: 3px 10px; border-radius: 99px; font: 600 var(--step--1) / 1.4 var(--font-ui); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .notes .flips li { background: var(--accent-soft); color: var(--accent-ink); box-shadow: none; }
        .notes .bad li { color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 40%, transparent); background: transparent; }
        .caption { text-align: start; }
        [hidden] { display: none; } /* beats this sheet's own display rules, which would otherwise un-hide */
      </style>
      <div class="wrap">
        <div class="phone surface" aria-hidden="true">
          <div class="bar">
            <span class="ic"><svg class="flip" viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></span>
            <span class="avatar"></span>
            <span class="who"><b data-t="name"></b><small data-t="status"></small></span>
            <span class="ic"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></span>
          </div>
          <div class="msgs">
            <span class="stamp">9:41</span>
            <p class="bub in" data-t="m1"></p>
            <p class="bub out" data-t="m2"></p>
            <div class="bub in voice"><div dir="ltr">
              <span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
              <span class="wave">${WAVE.map((h, i) => `<i class="${i < 7 ? 'p' : ''}" style="block-size: ${h}px"></i>`).join('')}</span>
              <span class="dur">0:42</span>
            </div></div>
          </div>
          <div class="comp"><span class="field" data-t="ph"></span><span class="send"><svg class="flip" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span></div>
        </div>
        <div class="notes">
          <div class="a"${kit.quiz ? ' hidden' : ''}><h4></h4><ul></ul></div>
          <div class="b"${kit.quiz ? ' hidden' : ''}><h4></h4><ul></ul></div>
          <p class="caption"></p>
        </div>
      </div>`;
    const phone = stage.querySelector('.phone');
    const strings = [...stage.querySelectorAll('[data-t]')];
    const [a, b] = ['.a', '.b'].map((c) => stage.querySelector(c));
    const caption = stage.querySelector('.caption');
    const fill = (box, cls, title, items) => {
      box.className = `${box.className.split(' ')[0]} ${cls}`;
      box.querySelector('h4').textContent = title;
      box.querySelector('ul').innerHTML = items.map((t) => `<li>${t}</li>`).join('');
    };

    return (s) => {
      const ar = s.lang !== 'en';
      const mirrored = s.lang === 'ar';
      phone.setAttribute('dir', mirrored ? 'rtl' : 'ltr');
      phone.setAttribute('lang', ar ? 'ar' : 'en');
      for (const el of strings) el.textContent = T[ar ? 'ar' : 'en'][el.dataset.t];
      if (s.lang === 'en') {
        fill(a, 'flips', 'Reads', ['Left to right']);
        fill(b, '', 'Points forward', ['Send →', 'Play ▶']);
        caption.textContent = 'Back arrow on the left, your messages on the right. Now switch to Arabic.';
      } else if (!mirrored) {
        fill(a, 'bad', 'Wrong in Arabic', ['Back arrow side and direction', 'Bubbles on the wrong sides', 'Send points backwards', 'Text hugs the left edge']);
        fill(b, '', 'Right by accident', ['Play ▶', '9:41', '10:30']);
        caption.textContent = 'Translated, not localised. Every word is Arabic, but the layout still reads left to right, so every arrow lies.';
      } else {
        fill(a, 'flips', 'Flipped', ['Layout and alignment', 'Back arrow', 'Send arrow', 'Bubble sides and tails']);
        fill(b, '', 'Kept as is', ['Play ▶ and the voice timeline', '9:41', '10:30']);
        caption.textContent = 'One dir="rtl" plus logical CSS flipped the layout. The play button and the times stay put: they follow tape and clocks, not reading direction.';
      }
    };
  },
});
