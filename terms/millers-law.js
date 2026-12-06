import { term, choice, range, action } from '../kit/term.js';

const CAP = 7;
const showMs = (len) => len * 400; // about 400 ms per digit: long enough to read once, too short to rehearse
// Chunks of 3 or 4, larger ones last, the way phone numbers are printed: 10 digits read 3-3-4.
const sizes = (len) => {
  const g = Math.ceil(len / 4);
  return Array.from({ length: g }, (_, i) => Math.floor(len / g) + (i >= g - (len % g) ? 1 : 0));
};
const chunk = (code) => {
  let i = 0;
  return sizes(code.length).map((n) => code.slice(i, (i += n)));
};
const fresh = (len) => Array.from({ length: len }, (_, i) => (i ? Math.floor(Math.random() * 10) : 1 + Math.floor(Math.random() * 9))).join('');

export default term({
  hook: 'Memory holds a handful of things, so hand it chunks, not crumbs',
  explain: [
    'Miller\'s law comes from a 1956 paper that put the span of short-term memory at "seven, plus or minus two" items. Later research puts it closer to 4. Either way, the number is small.',
    'The trick is that an item can be a chunk: `4155550134` is ten digits to hold, but `415 555 0134` is three groups. Same information, far easier to hold and to check.',
  ],
  why: 'Phone numbers, card numbers and two-factor codes are printed in groups for a reason. Anything people carry from one screen to the next is a memory test, and unchunked strings cause typos and checking back.',
  rules: [
    'Group digits and characters in chunks of 3 or 4.',
    'Never make people carry more than 4 items between screens; let them copy or autofill instead.',
    'Group long menus and settings into labelled sections of about 5 to 7.',
    'Treat 7 as a ceiling for memory, not a quota for every menu.',
  ],
  related: ['cognitive-load', 'recognition-over-recall', 'input-masks', 'forgiving-formats', 'hicks-law'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .g { transition: transform .45s var(--ease-out); }
      :host(:hover) .g1, :host(:focus-within) .g1 { transform: translateX(-6px); }
      :host(:hover) .g3, :host(:focus-within) .g3 { transform: translateX(6px); }
    </style>
    <g class="g g1"><rect class="fill-accent-soft" x="12" y="30" width="40" height="40" rx="8"/>
      <circle class="fill-accent" cx="22" cy="50" r="4.5"/><circle class="fill-accent" cx="32" cy="50" r="4.5"/><circle class="fill-accent" cx="42" cy="50" r="4.5"/></g>
    <g class="g"><rect class="fill-accent-soft" x="60" y="30" width="40" height="40" rx="8"/>
      <circle class="fill-accent" cx="70" cy="50" r="4.5"/><circle class="fill-accent" cx="80" cy="50" r="4.5"/><circle class="fill-accent" cx="90" cy="50" r="4.5"/></g>
    <g class="g g3"><rect class="fill-accent-soft" x="108" y="30" width="44" height="40" rx="8"/>
      <circle class="fill-accent" cx="116" cy="50" r="4"/><circle class="fill-accent" cx="126" cy="50" r="4"/><circle class="fill-accent" cx="136" cy="50" r="4"/><circle class="fill-accent" cx="145" cy="50" r="4"/></g>
  </svg>`,
  thumbAlt: 'Ten dots packed into three rounded boxes of three, three and four',

  controls: {
    fmt: choice({ label: 'Format', options: { raw: 'One long string', chunked: 'Chunked' }, value: 'raw' }),
    len: range({ label: 'Length', min: 6, max: 16, step: 1, value: 9, unit: ' digits' }),
    test: action({ label: 'Test my memory' }),
  },

  spot: {
    scene: 'A bank texts a one-time code to type into the app',
    broken: { fmt: 'raw', len: 12 },
    fixed: { fmt: 'chunked', len: 12 },
    answer: 'Twelve loose digits are twelve things to hold, well past what short-term memory keeps. Print them as 3 chunks of 4 and people carry three things instead.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3 { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; inline-size: min(100%, 620px); margin-inline: auto; }
        .sms { inline-size: min(100%, 460px); padding: var(--space-4); display: grid; gap: var(--space-2); }
        .from { font: var(--text-label); color: var(--ink-muted); }
        .code { font: 600 clamp(1.5rem, 1rem + 4cqi, 2.4rem) / 1.2 var(--font-mono); letter-spacing: .02em; display: flex; flex-wrap: wrap; gap: 0 .2em;
                font-variant-numeric: tabular-nums; min-block-size: 1.2em; transition: filter var(--dur-3); }
        .code.chunked { gap: 0 .65em; }
        .code.hidden { filter: blur(10px); user-select: none; }
        .timer { block-size: 3px; border-radius: 99px; background: var(--accent); transform-origin: left; scale: 0 1; }
        .timer.run { scale: 1 1; animation: drain var(--show, 3600ms) linear forwards; }
        @keyframes drain { to { scale: 0 1; } }
        .meter { inline-size: 100%; display: grid; gap: var(--space-2); }
        .meter .head { display: flex; align-items: baseline; gap: var(--space-2); margin-block-end: var(--space-4); }
        .meter b { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .cells { position: relative; display: grid; grid-template-columns: repeat(16, 1fr); gap: 4px; }
        .cells i { block-size: 22px; border-radius: var(--radius-1); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line);
                   transition: background-color var(--dur-2); }
        .cells i.on { background: var(--accent); box-shadow: none; }
        .cells i.over { background: var(--danger); box-shadow: none; }
        .cap { position: absolute; inset-block: -6px; inline-size: 2px; background: var(--ink); border-radius: 2px;
               left: calc(${CAP} * (100% + 4px) / 16 - 3px); }
        .cap span { position: absolute; inset-block-end: calc(100% + 2px); inset-inline-start: 50%; translate: -50% 0; white-space: nowrap;
                    font: var(--text-label); font-size: var(--step--2); }
        .meter .sub { font-size: var(--step--1); color: var(--ink-muted); }
        .quiz { inline-size: min(100%, 380px); display: flex; gap: var(--space-2); }
        .quiz input { flex: 1; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-3); border-radius: var(--radius-2);
                      border: 1px solid var(--line-strong); background: var(--surface); font-family: var(--font-mono); }
        .quiz[hidden] { display: none; }
        .note { max-inline-size: 52ch; min-block-size: 2.6em; }
        .note.good { color: var(--success); } .note.bad { color: var(--danger); }
      </style>
      <div class="wrap">
        <div class="sms raised" aria-label="Text message">
          <span class="from">Bank · your one-time code</span>
          <div class="code" aria-live="off"></div>
          <div class="timer" aria-hidden="true"></div>
        </div>
        <div class="meter">
          <div class="head"><b class="count"></b> <span class="what"></span></div>
          <div class="cells" aria-hidden="true">${'<i></i>'.repeat(16)}<div class="cap"><span>≈ ${CAP}</span></div></div>
          <span class="sub">Short-term memory holds about 4 to ${CAP} things at once.</span>
        </div>
        <form class="quiz" hidden aria-label="Type the code back">
          <input inputmode="numeric" autocomplete="off" aria-label="The code you remember" placeholder="Type the code">
          <button class="btn" type="submit">Check</button>
        </form>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const codeEl = stage.querySelector('.code');
    const timer = stage.querySelector('.timer');
    const cells = [...stage.querySelectorAll('.cells i')];
    const count = stage.querySelector('.count');
    const what = stage.querySelector('.what');
    const quiz = stage.querySelector('.quiz');
    const input = quiz.querySelector('input');
    const note = stage.querySelector('.note');
    let code = '730418295';
    let fmt = 'raw';
    let round = 0;

    const draw = () => {
      const parts = fmt === 'chunked' ? chunk(code) : [code];
      codeEl.className = `code ${fmt}`;
      codeEl.innerHTML = parts.map((p) => `<span>${p}</span>`).join('');
      codeEl.setAttribute('aria-label', parts.join(' '));
      const n = fmt === 'chunked' ? parts.length : code.length;
      cells.forEach((c, i) => { c.className = i < n ? (i < CAP ? 'on' : 'over') : ''; });
      count.textContent = n;
      what.textContent = n === 1 ? 'thing to hold' : 'things to hold';
    };

    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      const got = input.value.replace(/\D/g, '');
      const right = [...code].filter((d, i) => got[i] === d).length;
      const ok = got === code;
      note.className = `note caption ${ok ? 'good' : 'bad'}`;
      note.textContent = ok
        ? `All ${code.length} digits right. ${fmt === 'raw' ? 'Impressive. Now try a longer one.' : 'Chunks did the heavy lifting.'}`
        : `${right} of ${code.length} digits in place. The code was ${chunk(code).join(' ')}. ${fmt === 'raw' ? 'Try the chunked format.' : ''}`;
      codeEl.classList.remove('hidden');
      quiz.hidden = true;
    });

    return (s, changed) => {
      fmt = s.fmt;
      if (changed === 'len' || (changed === null && s.len !== code.length)) code = fresh(s.len);
      draw();
      if (changed === 'test') {
        const me = ++round;
        code = fresh(s.len);
        draw();
        quiz.hidden = true;
        input.value = '';
        const ms = showMs(code.length);
        timer.style.setProperty('--show', `${ms}ms`);
        timer.classList.remove('run');
        void timer.offsetWidth;
        timer.classList.add('run');
        note.className = 'note caption';
        note.textContent = `Memorise it. You have ${(ms / 1000).toFixed(1)} seconds.`;
        kit.after(ms, () => {
          if (me !== round) return;
          codeEl.classList.add('hidden');
          timer.classList.remove('run');
          quiz.hidden = false;
          input.focus({ preventScroll: true });
          note.textContent = 'Now type it back, from memory.';
        });
      } else if (changed) {
        round += 1;
        quiz.hidden = true;
        codeEl.classList.remove('hidden');
        timer.classList.remove('run');
        note.className = 'note caption';
        note.textContent = fmt === 'raw'
          ? `${code.length} separate digits. Past ${CAP}, the bar turns red: that is where people start rereading and mistyping.`
          : `The same ${code.length} digits as ${chunk(code).length} chunks. Comfortably under the limit.`;
      } else {
        note.textContent = fmt === 'raw'
          ? `${code.length} separate digits: past ${CAP}, people start rereading and mistyping. Press "Test my memory", then try it chunked.`
          : `${code.length} digits as ${chunk(code).length} chunks. Press "Test my memory" and see how much easier it is.`;
      }
    };
  },
});
