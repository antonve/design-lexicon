import { term, choice } from '../kit/term.js';

// ideal: where on the playful (0) → serious (100) dial this moment belongs.
const MOMENTS = [
  { ctx: 'Site published', kind: 'win', ideal: 12, text: {
    playful: 'Boom! You’re live. Go tell literally everyone.',
    fit: 'You’re live! Your site is up at northwind.site. Share it whenever you’re ready.',
    formal: 'The publishing operation has completed successfully.' } },
  { ctx: 'Inbox empty', kind: 'calm', ideal: 35, text: {
    playful: 'Inbox zero, baby! Go treat yourself to a donut.',
    fit: 'All caught up. New messages will land here.',
    formal: 'There are currently no items to display.' } },
  { ctx: 'Card declined', kind: 'warn', ideal: 70, text: {
    playful: 'Uh-oh, spaghetti-o! Your card said nope.',
    fit: 'Your card was declined. Try another card or check with your bank.',
    formal: 'Payment authorization failed. Transaction code 402.' } },
  { ctx: '3 files not saved', kind: 'loss', ideal: 92, text: {
    playful: 'Whoopsie! 3 files went poof. Our bad!',
    fit: 'We couldn’t save 3 files. Your last saved version is safe in History.',
    formal: 'A data persistence failure has occurred (code 0x5F).' } },
];
const DIAL = { playful: 6, formal: 96 };
const GLYPH = { win: '✓', calm: '○', warn: '!', loss: '✕' };

export default term({
  hook: 'Voice is who you are. Tone is how you speak at a party versus a funeral',
  explain: [
    'Voice is the product’s personality, and it stays the same everywhere: for example plain, warm and direct. Tone is how that voice adjusts to the moment, the way you sound different congratulating a friend and telling them bad news, while still sounding like you.',
    'The trick is to set tone by the reader’s state, not yours. A celebration can be playful. A declined card or lost work calls for calm, serious and useful.',
  ],
  why: 'A joke during someone’s worst moment reads as mockery, and a stiff, formal reply at a happy moment feels cold. Both break trust. That’s why well-run products keep a voice guide plus a tone map: chirpy for “you shipped it”, sober for “we lost your data”.',
  rules: [
    'Write down 3 voice traits and keep them in every message.',
    'Dial tone toward serious as the stakes for the reader rise.',
    'No jokes in errors, payments, security or data loss.',
    'Read it aloud as if to the person in that exact moment.',
  ],
  related: ['microcopy', 'error-messages', 'success-states', 'peak-end-rule', 'empty-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .w { stroke: var(--ink); fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
      .k { transition: translate .45s var(--ease-spring); }
      :host(:hover) .k1, :host(:focus-within) .k1 { translate: 8px 0; }
      :host(:hover) .k3, :host(:focus-within) .k3 { translate: -8px 0; }
    </style>
    <g class="fill-accent-soft stroke-accent" stroke-width="2">
      <path d="M14 18h36a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H26l-8 8v-8h-4a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/>
      <path d="M66 18h36a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H78l-8 8v-8h-4a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/>
      <path d="M118 18h28a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-16l-8 8v-8h-4a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/>
    </g>
    <path class="w" d="M15 34q3.5-14 7 0t7 0t7 0t7 0t7 0"/>
    <path class="w" d="M67 34q3.5-6 7 0t7 0t7 0t7 0t7 0"/>
    <path class="w" d="M119 34h32"/>
    <g class="stroke-muted" stroke-width="3" stroke-linecap="round"><path d="M10 80h44M62 80h44M114 80h40"/></g>
    <circle class="fill-accent k k1" cx="12" cy="80" r="5"/>
    <circle class="fill-accent k" cx="84" cy="80" r="5"/>
    <circle class="fill-accent k k3" cx="152" cy="80" r="5"/>
  </svg>`,
  thumbAlt: 'Three identical speech bubbles: a bouncy wave, a gentle wave and a flat line, each above a slider set further right',

  controls: {
    tone: choice({ label: 'Tone', options: { playful: 'Playful', fit: 'Fits the moment', formal: 'Formal' }, value: 'playful' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, ol, h3 { margin: 0; padding: 0; }
        .wrap { inline-size: min(100%, 640px); margin-inline: auto; display: grid; gap: var(--space-4); }
        .voice { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--step--1); color: var(--ink-muted); }
        .voice b { color: var(--ink); font-weight: 600; margin-inline-end: var(--space-1); }
        .voice .chip { font-size: var(--step--1); }
        .feed { list-style: none; display: grid; gap: var(--space-3); }
        .msg { display: grid; grid-template-columns: auto 1fr; gap: var(--space-1) var(--space-3); align-items: start;
               padding: var(--space-3) var(--space-4); background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-3);
               transition: border-color var(--dur-3), box-shadow var(--dur-3); }
        .msg.off { border-color: color-mix(in oklch, var(--danger) 55%, var(--line));
                   box-shadow: 0 0 0 3px color-mix(in oklch, var(--danger) 12%, transparent); }
        .ico { grid-row: span 3; inline-size: 28px; block-size: 28px; border-radius: 99px; display: grid; place-items: center;
               font: 800 13px / 1 var(--font-ui); color: var(--surface); }
        .win .ico { background: var(--success); } .calm .ico { background: var(--ink-faint); }
        .warn .ico { background: var(--warning); } .loss .ico { background: var(--danger); }
        .ctx { display: flex; justify-content: space-between; gap: var(--space-2); font: var(--text-label); color: var(--ink-muted); }
        .flag { color: var(--danger); opacity: 0; transition: opacity var(--dur-3); white-space: nowrap; }
        .off .flag { opacity: 1; }
        .txt { display: grid; }
        .txt > span { grid-area: 1 / 1; transition: opacity var(--dur-3) var(--ease-out), visibility var(--dur-3); }
        .txt > span:not(.on) { opacity: 0; visibility: hidden; }
        .dial { position: relative; block-size: 14px; margin-block-start: var(--space-1); max-inline-size: 260px; }
        .dial::before { content: ''; position: absolute; inset: 6px 0 auto; block-size: 2px; border-radius: 2px;
                        background: linear-gradient(to right, var(--accent-soft), var(--line-strong)); }
        .ring, .dot { position: absolute; inset-block-start: 0; inline-size: 14px; block-size: 14px; border-radius: 99px; translate: -50% 0; }
        .ring { border: 2px dashed var(--ink-faint); }
        .dot { background: var(--accent); box-shadow: 0 0 0 3px var(--surface); transition: left var(--dur-4) var(--ease-spring); }
        .off .dot { background: var(--danger); }
        .legend { display: flex; justify-content: space-between; max-inline-size: 260px; font-size: var(--step--2); color: var(--ink-faint);
                  margin-inline-start: calc(28px + var(--space-3) + var(--space-4) + 1px); }
        .sum { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; }
        .sum b { color: var(--ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="wrap">
        <p class="voice"><b>Our voice, always:</b><span class="chip">Plain</span><span class="chip">Warm</span><span class="chip">Direct</span></p>
        <p class="legend" aria-hidden="true"><span>Playful</span><span>Serious</span></p>
        <ol class="feed">
          ${MOMENTS.map((m) => `
            <li class="msg ${m.kind}">
              <span class="ico" aria-hidden="true">${GLYPH[m.kind]}</span>
              <p class="ctx"><span>${m.ctx}</span><span class="flag">✕ Wrong tone</span></p>
              <p class="txt">${Object.entries(m.text).map(([k, t]) => `<span data-k="${k}">${t}</span>`).join('')}</p>
              <div class="dial" aria-hidden="true"><i class="ring" style="left:${m.ideal}%"></i><i class="dot"></i></div>
            </li>`).join('')}
        </ol>
        <p class="sum"></p>
      </div>`;
    const rows = [...stage.querySelectorAll('.msg')];
    const sum = stage.querySelector('.sum');

    return (s) => {
      let fits = 0;
      rows.forEach((row, i) => {
        const m = MOMENTS[i];
        const at = DIAL[s.tone] ?? m.ideal;
        const off = Math.abs(at - m.ideal) > 35;
        fits += off ? 0 : 1;
        row.classList.toggle('off', off);
        row.querySelector('.dot').style.left = `${at}%`;
        for (const sp of row.querySelectorAll('.txt > span')) sp.classList.toggle('on', sp.dataset.k === s.tone);
      });
      const tail = {
        playful: 'Fun when you ship; mocking when your card bounces or your work is gone.',
        fit: 'Same voice in every line, but the dial slides toward serious as the stakes rise.',
        formal: 'Never wrong, never kind. Good news lands like a receipt.',
      }[s.tone];
      sum.innerHTML = `Tone fits <b>${fits} of 4</b> moments. ${tail}`;
    };
  },
});
