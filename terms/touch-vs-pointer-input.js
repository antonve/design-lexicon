import { term, choice, toggle } from '../kit/term.js';

const ICON = {
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 12v8h12v-8"/>',
  rename: '<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>',
  remove: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const svg = (d, c = '') => `<svg viewBox="0 0 24 24"${c ? ` class="${c}"` : ''} aria-hidden="true">${d}</svg>`;
const FILES = [['Brief.pdf', '1.2 MB'], ['Moodboard.fig', '18 MB'], ['Budget.xlsx', '96 KB'], ['Notes.md', '4 KB']];

// What each input can do, and what the media query for it reports.
const INPUT = {
  mouse: { query: '(hover: hover) and (pointer: fine)', precision: '1 pixel', hover: 'Yes' },
  touch: { query: '(hover: none) and (pointer: coarse)', precision: 'A fingertip', hover: 'No' },
};
const NOTE = {
  mouse: 'A cursor is one pixel wide and can hover. Rows can be 36px tall, and the actions can wait out of sight until you point at a row.',
  touch: 'The actions only appear on hover, and a finger never hovers. A fingertip is also wider than a 36px row, so it lands on two at once.',
  adapted: 'Under `(pointer: coarse)` the list gets 56px rows and one always-visible 44px “more” button. The fingertip lands on exactly one thing.',
  wasted: 'The touch styles are written, but `(pointer: coarse)` doesn’t match a mouse, so the cursor keeps the compact list. That is the point.',
};
const FINGER = 44; // a fingertip's contact patch, roughly, in CSS px

export default term({
  hook: 'A cursor is a needle that can hover; a finger is a blunt stamp that can’t',
  explain: [
    'A mouse or trackpad points at a single pixel and can hover without clicking. A finger covers about 44px, hides what it touches and has no hover state at all. Many devices have both, like a laptop with a touchscreen or a tablet with a keyboard.',
    'CSS can ask which one is in use: `@media (pointer: coarse)` for fingers, `(hover: hover)` for devices that can hover. Use them to change sizes and reveal patterns, not to guess "phone or desktop".',
  ],
  why: 'Hover-only controls are invisible on touch screens, and targets that feel crisp under a cursor become a coin toss under a thumb. That is why file apps give touch taller rows and an always-visible “more” button.',
  rules: [
    'Never hide an action behind hover alone; give touch a visible way in.',
    'Under `(pointer: coarse)`, make targets at least 44×44px and rows 48–56px.',
    'Detect the input (`pointer`, `hover`), not the screen width.',
    'Use `any-pointer: coarse` when a device has both, and design for the clumsier one.',
  ],
  related: ['touch-targets-44pt', 'hover-intent', 'fittss-law', 'gestures', 'thumb-zone'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .c, .f { transition: transform .4s var(--ease-out); }
      :host(:hover) .c, :host(:focus-within) .c { transform: translate(-3px, -3px); }
      :host(:hover) .f, :host(:focus-within) .f { transform: translate(2px, 3px); }
    </style>
    <rect class="fill-surface" x="8" y="16" width="66" height="68" rx="8"/>
    <circle class="fill-accent" cx="36" cy="44" r="3.5"/>
    <g class="c"><path class="fill-ink" d="M38 46 v20 l5.5-5 4 9 3.5-1.6-4-8.6 7.5-.4z" stroke="var(--surface)" stroke-width="1.5" stroke-linejoin="round"/></g>
    <rect class="fill-surface" x="86" y="16" width="66" height="68" rx="8"/>
    <rect class="fill-accent-soft stroke-accent" x="97" y="27" width="44" height="44" rx="10" stroke-width="2"/>
    <g class="f">
      <ellipse class="fill-ink" cx="122" cy="54" rx="18" ry="22" opacity=".18"/>
      <path class="stroke-ink" d="M112 48 q10 -10 20 0 M110 55 q12 -12 24 0 M112 62 q10 -9 20 0" stroke-width="1.3" opacity=".5" stroke-linecap="round"/>
    </g>
  </svg>`,
  thumbAlt: 'Left: an arrow cursor aimed at a tiny dot. Right: a fingerprint pressing on a large rounded square',

  controls: {
    input: choice({ label: 'Input', options: { auto: 'Yours', mouse: 'Mouse', touch: 'Touch' }, value: 'auto' }),
    adapt: toggle({ label: 'Add touch styles', value: false }),
  },

  spot: {
    scene: 'A shared-drive file list, opened on a phone',
    broken: { input: 'touch', adapt: false },
    fixed: { input: 'touch', adapt: true },
    answer: 'The share, rename and delete actions only appear on hover, which a finger can’t do, and 36px rows sit under one fingertip two at a time. Coarse pointers need taller rows and a visible way in.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 700px) { .wrap { grid-template-columns: minmax(0, 420px) minmax(220px, 1fr); align-items: center; justify-items: stretch; } }
        .app { inline-size: min(100%, 420px); border-radius: var(--radius-4); background: var(--surface); box-shadow: var(--shadow-2); overflow: clip; }
        .top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .top h3 { font: 650 var(--step-0) / 1.2 var(--font-ui); }
        .top span { font: var(--text-label); color: var(--ink-muted); }
        .list { position: relative; display: grid; padding: var(--space-2); margin: 0; list-style: none; touch-action: manipulation;
                --cx: 50%; --cy: 50%; --tx: 50%; --ty: 50%; }
        .file { position: relative; display: flex; align-items: center; gap: var(--space-3); block-size: 36px; padding-inline: 8px; border-radius: var(--radius-2);
                transition: background-color var(--dur-2), box-shadow var(--dur-2), block-size var(--dur-3) var(--ease-out); }
        .file > .doc { inline-size: 18px; block-size: 18px; flex: none; fill: none; stroke: var(--ink-muted); stroke-width: 1.7; stroke-linejoin: round; }
        .file b { flex: 1; min-inline-size: 0; font-size: var(--step--1); font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .file small { font: 500 var(--step--2) / 1 var(--font-mono); color: var(--ink-faint); }
        .acts { display: flex; gap: 2px; }
        .acts button, .more { display: grid; place-items: center; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--ink-muted); cursor: pointer; }
        .acts button { inline-size: 28px; block-size: 28px; }
        .acts button:hover { background: var(--surface-2); color: var(--ink); }
        .acts svg, .more svg { inline-size: 16px; block-size: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .more { inline-size: 44px; block-size: 44px; margin-inline-end: -6px; border-radius: 99px; display: none; }
        .more svg { fill: currentColor; stroke: none; inline-size: 20px; block-size: 20px; }
        .more:hover { background: var(--surface-2); }

        /* mouse design: actions wait for hover (real hover, or the drawn cursor while your pointer is elsewhere) */
        .acts { opacity: 0; transition: opacity var(--dur-2); }
        .m-mouse .file:hover .acts, .m-mouse .file:focus-within .acts, .m-mouse .list:not(:hover) .file.pointed .acts { opacity: 1; }
        .m-mouse .file:hover, .m-mouse .list:not(:hover) .file.pointed { background: var(--surface-2); }
        .m-touch .acts { visibility: hidden; }
        /* touch design: taller rows, one visible way in */
        .m-adapted .file { block-size: 56px; }
        .m-adapted .acts { display: none; }
        .m-adapted .more { display: grid; }
        .m-adapted .file + .file { box-shadow: 0 -1px 0 var(--line); }

        .file.hit { background: color-mix(in oklab, var(--danger) 12%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--danger) 55%, transparent); }
        .m-adapted .file.pointed { background: var(--accent-tint); box-shadow: inset 0 0 0 1.5px var(--accent); }

        /* the drawn cursor and fingertip, positioned by the script */
        .cursor, .tip, .tooltip { position: absolute; pointer-events: none; transition: opacity var(--dur-2); opacity: 0; z-index: 2; }
        .cursor { inline-size: 16px; block-size: 22px; inset-inline-start: var(--cx); inset-block-start: var(--cy); }
        .cursor path { fill: var(--ink); stroke: var(--surface); stroke-width: 1.4; stroke-linejoin: round; }
        .tooltip { inset-inline-start: var(--cx); inset-block-start: var(--cy); translate: -30% calc(-100% - 6px); padding: 3px 8px; border-radius: 6px;
                   background: var(--ink); color: var(--surface); font: 600 11px / 1.3 var(--font-ui); white-space: nowrap; }
        .tip { inline-size: ${FINGER}px; block-size: 52px; inset-inline-start: var(--tx); inset-block-start: var(--ty); translate: -50% -50%; }
        .tip ellipse { fill: var(--ink); opacity: .2; } .tip path { fill: none; stroke: var(--ink); stroke-width: 1.2; opacity: .45; stroke-linecap: round; }
        .m-mouse .list:not(:hover) :is(.cursor, .tooltip) { opacity: 1; }
        .m-touch .tip, .m-adapted .tip { opacity: 1; }
        .probe { display: none; --coarse: 0; }
        @media (pointer: coarse) { .probe { --coarse: 1; } }

        .read { display: grid; gap: var(--space-4); inline-size: min(100%, 420px); }
        .specs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
        .spec { display: grid; gap: 2px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .spec span { font: var(--text-label); color: var(--ink-muted); }
        .spec strong { font: 650 var(--step-2) / 1.1 var(--font-display); letter-spacing: -.02em; }
        .mq { display: grid; gap: 4px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .mq code { font: 600 12px / 1.5 var(--font-mono); color: var(--accent-ink); overflow-wrap: anywhere; }
        .mq small { font-size: var(--step--1); font-weight: 600; }
        .mq small.ok { color: var(--success); } .mq small.no { color: var(--danger); }
        .src { text-align: start; font-weight: 600; color: var(--accent-ink); }
        .note { text-align: start; text-wrap: pretty; min-block-size: 4.5em; }
      </style>
      <div class="wrap">
        <div class="app">
          <div class="top"><h3>Shared drive</h3><span>4 files</span></div>
          <ul class="list">
            ${FILES.map(([n, s]) => `<li class="file">${svg(ICON.doc, 'doc')}<b>${n}</b><small>${s}</small>
              <span class="acts"><button aria-label="Share ${n}">${svg(ICON.share)}</button><button aria-label="Rename ${n}">${svg(ICON.rename)}</button><button aria-label="Delete ${n}">${svg(ICON.remove)}</button></span>
              <button class="more" aria-label="More actions for ${n}">${svg(ICON.more)}</button>
            </li>`).join('')}
            <span class="tooltip" aria-hidden="true">Rename</span>
            <svg class="cursor" viewBox="0 0 16 22" aria-hidden="true"><path d="M1 1v16l4.5-4 3.2 7 2.8-1.3-3.2-6.8 6.2-.3z"/></svg>
            <svg class="tip" viewBox="0 0 44 52" aria-hidden="true"><ellipse cx="22" cy="26" rx="22" ry="26"/><path d="M10 20 q12 -13 24 0 M7 28 q15 -15 30 0 M10 36 q12 -11 24 0 M15 43 q7 -6 14 0"/></svg>
          </ul>
        </div>
        <div class="read">
          <p class="src caption" aria-live="polite"></p>
          <div class="specs">
            <div class="spec"><span>Precision</span><strong class="prec"></strong></div>
            <div class="spec"><span>Can hover</span><strong class="hov"></strong></div>
          </div>
          <div class="mq"><code></code><small></small></div>
          <p class="note caption"></p>
        </div>
        <i class="probe"></i>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const app = $('.app'), list = $('.list'), rows = [...stage.querySelectorAll('.file')];
    const prec = $('.prec'), hov = $('.hov'), code = $('.mq code'), rules = $('.mq small'), note = $('.note'), src = $('.src');
    if (kit.quiz) $('.mq').style.display = 'none'; // the media query and its rule count would name the fault

    // Before you touch anything, guess from the device; after that, believe the pointer you actually used.
    const guess = getComputedStyle($('.probe')).getPropertyValue('--coarse').trim() === '1' ? 'touch' : 'mouse';
    let seen = null;
    let st = { input: 'auto', adapt: false };
    const input = () => (st.input === 'auto' ? seen ?? guess : st.input);
    const mode = () => (input() === 'touch' ? (st.adapt ? 'adapted' : 'touch') : 'mouse');
    const rowH = () => (mode() === 'adapted' ? 56 : 36);

    // Mark what a fingertip centred at y covers: two thin rows, or exactly one tall one.
    const press = (x, y) => {
      const m = mode(), h = rowH(), top = rows[0].offsetTop;
      list.style.setProperty('--tx', `${x}px`);
      list.style.setProperty('--ty', `${y}px`);
      rows.forEach((r, i) => {
        const a = top + i * h, b = a + h;
        r.classList.toggle('hit', m === 'touch' && b > y - FINGER / 2 && a < y + FINGER / 2);
        r.classList.toggle('pointed', m === 'adapted' && y >= a && y < b);
      });
    };
    const render = () => {
      const m = mode(), inp = INPUT[input()], top = rows[0].offsetTop, h = rowH(), w = list.clientWidth;
      app.className = `app m-${m}`;
      rows.forEach((r, i) => r.classList.toggle('pointed', m === 'mouse' && i === 1));
      list.style.setProperty('--cx', `${w - 52}px`);
      list.style.setProperty('--cy', `${top + 1.5 * h}px`);
      if (m === 'mouse') rows.forEach((r) => r.classList.remove('hit'));
      else press(m === 'touch' ? w - 64 : w - 24, m === 'touch' ? top + 2 * h : top + 1.5 * h);
      prec.textContent = inp.precision;
      hov.textContent = inp.hover;
      code.textContent = `@media ${inp.query}`;
      const good = m !== 'touch';
      rules.textContent = `matches · ${good ? 3 : 0} rules written for it`;
      rules.className = good ? 'ok' : 'no';
      src.textContent = st.input !== 'auto' ? `Forced to ${st.input} by the Input control.`
        : seen ? `Read from your own ${seen === 'touch' ? 'finger' : 'pointer'}. ${seen === 'touch' ? 'Now try a mouse.' : 'Now tap with a finger, if you can.'}`
        : 'Guessed from your device. Point at the list, or tap it with a finger.';
      note.textContent = m === 'mouse' && st.adapt && input() === 'mouse' ? NOTE.wasted : NOTE[m];
    };

    const onPointer = (e) => {
      const t = e.pointerType === 'touch' ? 'touch' : 'mouse';
      if (t !== seen) {
        seen = t;
        if (st.input === 'auto') { render(); kit.announce(`${t === 'touch' ? 'Touch' : 'Mouse'} detected. The list now uses the ${mode() === 'mouse' ? 'mouse' : 'touch'} design.`); }
      }
      if (e.type === 'pointerdown' && t === 'touch' && mode() !== 'mouse') {
        const r = list.getBoundingClientRect();
        press(e.clientX - r.left, e.clientY - r.top);
      }
    };
    list.addEventListener('pointerdown', onPointer);
    list.addEventListener('pointermove', onPointer);
    // Positions come from measured rows, so redo them when the list changes size.
    const ro = new ResizeObserver(() => render());
    ro.observe(list);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      st = s;
      render();
    };
  },
});
