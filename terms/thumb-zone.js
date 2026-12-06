import { term, choice, toggle } from '../kit/term.js';

// Screen geometry in CSS px. The thumb pivots just outside the bottom corner on the holding side.
const SW = 224, SH = 464;
const PIVOT = { right: [SW + 14, SH + 6], left: [-14, SH + 6] };
const R = { under: 40, easy: 190, stretch: 290 }; // radii from the pivot
const zoneOf = (d) => (d < R.under ? 'stretch' : d < R.easy ? 'easy' : d < R.stretch ? 'stretch' : 'hard');
const COMPOSE = { top: [188, 52], bottom: [SW / 2, SH - 52] }; // fallback compose centres, used only before layout
const MAIL = [['Maya Chen', 'Trip photos are up'], ['Leo Park', 'Re: Friday dinner'], ['Studio Nine', 'Invoice 2041 is due'], ['Ana Ruiz', 'Draft for review'], ['Tom Ellis', 'Quick question'], ['Bookshop', 'Your order shipped']];
const ICON = {
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  mail: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  user: '<circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.8-4.9 2.8 1.1-5.3-4-3.7 5.4-.6z"/>',
};
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

export default term({
  hook: 'Your thumb swings an arc from the bottom corner; put the important taps inside it',
  explain: [
    'Much phone use is one-handed: the thumb pivots from the bottom corner of the screen and sweeps an arc. Inside that arc taps are effortless; the far top corner needs a stretch or a second hand.',
    'Thumb-friendly layouts put frequent and primary actions low and towards the middle (tab bars, bottom sheets, a central compose button) and leave the top for things you read, not tap. People shift grip often, so treat the map as a tendency, not a fence.',
  ],
  why: 'In Steven Hoober’s 2013 study 49% of people held their phone in one hand, and on a big phone the top corner is out of their reach. That is why phone browsers and mail apps moved their key controls to the bottom.',
  rules: [
    'Put the primary action in the bottom third of the screen.',
    'Keep the top corners for status and rarely used or destructive actions.',
    'Prefer the bottom centre: it suits left and right hands alike.',
    'Use bottom sheets instead of top dropdowns for menus on phones.',
  ],
  related: ['touch-targets-44pt', 'adaptive-navigation', 'fittss-law', 'tab-bar-sidebar-top-nav', 'modals-sheets-drawers-popovers'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .t { transition: rotate .5s var(--ease-out); transform-origin: 122px 104px; }
      :host(:hover) .t, :host(:focus-within) .t { rotate: -14deg; }
    </style>
    <rect class="fill-surface stroke-ink" x="50" y="4" width="60" height="92" rx="10" stroke-width="2.5"/>
    <path class="fill-accent-soft" d="M108.75 94.75 V36 A58.75 58.75 0 0 0 51.25 94.75 Z"/>
    <path class="stroke-accent" d="M108.75 36 A58.75 58.75 0 0 0 51.25 94.75" stroke-width="2.5" stroke-dasharray="5 4"/>
    <circle class="fill-accent" cx="80" cy="82" r="6"/>
    <circle class="stroke-muted" cx="98" cy="16" r="5" stroke-width="2"/>
    <g class="t">
      <path class="fill-surface stroke-ink" d="M150 110 L104 62 a10 10 0 0 1 14 -14 L160 92 Z" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse class="stroke-ink" cx="111" cy="55" rx="5" ry="6.5" transform="rotate(-45 111 55)" stroke-width="1.6"/>
    </g>
  </svg>`,
  thumbAlt: 'A phone with a dashed arc sweeping up from its bottom corner, a finger reaching into the arc, and a round control sitting low inside it',

  controls: {
    place: choice({ label: 'Compose button', options: { top: 'Top corner', bottom: 'Bottom centre' }, value: 'top' }),
    hand: choice({ label: 'Held in', options: { right: 'Right hand', left: 'Left hand' }, value: 'right' }),
    zones: toggle({ label: 'Show reach', value: true }),
  },

  spot: {
    scene: 'A mail app, held in one hand on the bus',
    broken: { place: 'top', hand: 'right' },
    fixed: { place: 'bottom', hand: 'right' },
    answer: 'The most-used button sits in the far top corner, outside the arc a one-handed thumb can sweep. Moving compose to the bottom centre puts it in easy reach for either hand.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 640px) { .wrap { grid-template-columns: auto minmax(0, 340px); justify-content: center; align-items: center; gap: var(--space-7); } }
        .phone { padding: 8px; border-radius: 38px; background: oklch(17% 0.01 275); box-shadow: var(--shadow-3), inset 0 0 0 1px oklch(40% 0.01 275); flex: none; }
        .screen { position: relative; inline-size: ${SW}px; block-size: ${SH}px; border-radius: 30px; overflow: clip; background: var(--surface); display: grid; grid-template-rows: auto 1fr auto; font-size: 12px; line-height: 1.3; }
        .head { display: flex; align-items: center; gap: 8px; padding: 30px 14px 10px; }
        .head h3 { flex: 1; font: 700 22px / 1 var(--font-display); letter-spacing: -.01em; }
        .ib { display: grid; place-items: center; inline-size: 34px; block-size: 34px; border-radius: 99px; color: var(--ink-muted); flex: none; }
        .screen svg { inline-size: 18px; block-size: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .mail { display: grid; align-content: start; padding: 0 6px; margin: 0; list-style: none; overflow: clip; }
        .mail li { display: flex; gap: 10px; align-items: center; padding: 8px; border-block-end: 1px solid var(--line); }
        .mail .avatar { inline-size: 30px; block-size: 30px; }
        .mail li:nth-child(odd) .avatar { background: var(--block); }
        .mail b { display: block; font-weight: 650; font-size: 12.5px; }
        .mail span { color: var(--ink-muted); }
        .tabs { display: flex; justify-content: space-around; align-items: center; padding: 8px 6px 20px; border-block-start: 1px solid var(--line); background: var(--surface); color: var(--ink-faint); }
        .tabs .on { color: var(--accent-ink); }
        .compose { display: grid; place-items: center; inline-size: 44px; block-size: 44px; border: 0; padding: 0; border-radius: 99px; background: var(--accent); color: var(--on-accent); cursor: pointer;
                   box-shadow: 0 4px 12px color-mix(in oklab, var(--accent) 40%, transparent); flex: none; }
        .compose svg { inline-size: 20px; block-size: 20px; }
        .slot-bottom { display: contents; }
        .p-top .slot-bottom .compose, .p-bottom .slot-top .compose { display: none; }
        .p-bottom .tabs .compose { margin-block-start: -18px; }

        /* reach map */
        .reach { position: absolute; inset: 0; pointer-events: none; transition: opacity var(--dur-3); z-index: 2;
                 background: radial-gradient(circle at var(--px) var(--py),
                   var(--z-stretch) 0 ${R.under - 6}px, var(--z-easy) ${R.under + 6}px ${R.easy - 8}px,
                   var(--z-stretch) ${R.easy + 8}px ${R.stretch - 8}px, var(--z-hard) ${R.stretch + 8}px);
                 --z-easy: light-dark(color-mix(in oklab, var(--success) 30%, transparent), color-mix(in oklab, var(--success) 22%, transparent));
                 --z-stretch: light-dark(color-mix(in oklab, var(--warning) 24%, transparent), color-mix(in oklab, var(--warning) 16%, transparent));
                 --z-hard: light-dark(color-mix(in oklab, var(--danger) 16%, transparent), color-mix(in oklab, var(--danger) 13%, transparent)); }
        .reach svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
        .left .reach svg { scale: -1 1; }
        .arc { fill: none; stroke: var(--ink); stroke-width: 1.5; stroke-dasharray: 4 5; opacity: .5; }
        .thumbshape { fill: var(--ink); opacity: .16; }
        .legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); font-size: var(--step--1); color: var(--ink-muted); transition: opacity var(--dur-2); }
        .legend span { display: inline-flex; align-items: center; gap: 6px; }
        .legend span::before { content: ''; inline-size: 12px; block-size: 12px; border-radius: 4px; background: var(--c); }
        .nozones + .read .legend { opacity: .35; }
        .nozones .reach { opacity: 0; }
        .target { position: absolute; inline-size: 56px; block-size: 56px; translate: -50% -50%; border-radius: 99px; border: 2px solid var(--ink); z-index: 3; pointer-events: none;
                  transition: inset-inline-start var(--dur-3) var(--ease-out), inset-block-start var(--dur-3) var(--ease-out); }

        .read { display: grid; gap: var(--space-4); inline-size: min(100%, 340px); }
        .verdict { display: flex; align-items: center; gap: var(--space-3); }
        .verdict strong { font: 650 var(--step-3) / 1.05 var(--font-display); letter-spacing: -.02em; transition: color var(--dur-2); }
        .verdict.easy strong { color: var(--success); } .verdict.stretch strong { color: var(--warning); } .verdict.hard strong { color: var(--danger); }
        .note { text-align: start; text-wrap: pretty; min-block-size: 4.5em; }
        .stat { display: grid; grid-template-columns: auto 1fr; gap: var(--space-3); align-items: center; padding-block-start: var(--space-4); border-block-start: 1px solid var(--line); }
        .stat strong { font: 650 var(--step-4) / 1 var(--font-display); letter-spacing: -.03em; color: var(--accent-ink); }
        .stat span { font-size: var(--step--1); color: var(--ink-muted); }
      </style>
      <div class="wrap">
        <div class="phone">
          <div class="screen">
            <div class="head"><h3>Inbox</h3><span class="ib">${ic(ICON.search)}</span><span class="slot-top"><button class="compose" aria-label="Compose">${ic(ICON.pen)}</button></span></div>
            <ul class="mail">${MAIL.map(([n, s]) => `<li><span class="avatar"></span><span><b>${n}</b><span>${s}</span></span></li>`).join('')}</ul>
            <nav class="tabs"><span class="on">${ic(ICON.mail)}</span><span>${ic(ICON.star)}</span><span class="slot-bottom"><button class="compose" aria-label="Compose">${ic(ICON.pen)}</button></span><span>${ic(ICON.cal)}</span><span>${ic(ICON.user)}</span></nav>
            <div class="reach" aria-hidden="true">
              <svg viewBox="0 0 ${SW} ${SH}"><path class="thumbshape" d="M${SW + 30} ${SH + 40} L${SW - 110} ${SH - 150} a22 22 0 0 1 30 -26 L${SW + 60} ${SH - 20}z"/>
                <path class="arc" d="M${SW + 14 - R.easy} ${SH + 6} A${R.easy} ${R.easy} 0 0 1 ${SW + 14} ${SH + 6 - R.easy}"/></svg>
            </div>
            <span class="target" aria-hidden="true"></span>
          </div>
        </div>
        <div class="read">
          <div class="legend" aria-hidden="true"><span style="--c: color-mix(in oklab, var(--success) 55%, transparent)">Natural</span><span style="--c: color-mix(in oklab, var(--warning) 50%, transparent)">Stretch</span><span style="--c: color-mix(in oklab, var(--danger) 40%, transparent)">Hard</span></div>
          <div class="verdict" aria-live="polite"><strong></strong></div>
          <p class="note caption"></p>
          <div class="stat"><strong>49%</strong><span>of people held their phone in one hand in Hoober’s 2013 study of 1,333 users.</span></div>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const phone = $('.phone'), screen = $('.screen'), reach = $('.reach'), target = $('.target');
    const verdict = $('.verdict'), strong = $('.verdict strong'), note = $('.note');
    if (kit.quiz) verdict.style.display = 'none'; // "Out of reach" would give the answer away
    // Ring the button that is really there, measured, rather than a guessed coordinate.
    const centre = (place) => {
      const b = screen.querySelector(place === 'top' ? '.slot-top .compose' : '.slot-bottom .compose').getBoundingClientRect();
      const r = screen.getBoundingClientRect();
      return b.width ? [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] : COMPOSE[place];
    };

    let cur = null;
    const aim = () => {
      if (!cur) return;
      const [px, py] = PIVOT[cur.hand];
      const [x, cy] = centre(cur.place); // the button stays put; the pivot moves with the hand
      target.style.insetInlineStart = `${x}px`;
      target.style.insetBlockStart = `${cy}px`;
      const z = zoneOf(Math.hypot(x - px, cy - py));
      verdict.className = `verdict ${z}`;
      strong.textContent = { easy: 'Easy reach', stretch: 'A stretch', hard: 'Out of reach' }[z];
    };
    const ro = new ResizeObserver(aim);
    ro.observe(screen);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      cur = s;
      const [px, py] = PIVOT[s.hand];
      reach.style.setProperty('--px', `${px}px`);
      reach.style.setProperty('--py', `${py}px`);
      phone.classList.toggle('left', s.hand === 'left');
      phone.classList.toggle('nozones', !s.zones);
      screen.classList.toggle('p-top', s.place === 'top');
      screen.classList.toggle('p-bottom', s.place === 'bottom');
      aim();
      note.textContent = s.place === 'top'
        ? `Compose sits in the far top corner, beyond the arc the ${s.hand} thumb can sweep. One-handed, you have to shuffle the phone down your palm to tap it.`
        : `Compose sits low and centred: inside the natural arc of the ${s.hand} thumb, and of the other hand too.`;
    };
  },
});
