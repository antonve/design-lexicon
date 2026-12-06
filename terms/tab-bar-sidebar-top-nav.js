import { term, choice, range } from '../kit/term.js';

const ITEMS = [
  ['Home', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  ['Search', 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16 16l5 5'],
  ['Inbox', 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5'],
  ['Calendar', 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5'],
  ['Files', 'M3 6h6l2 2h10v11H3z'],
  ['People', 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 .7 3 2.8 3 6'],
  ['Reports', 'M5 20V12M10 20V6M15 20v-9M20 20V4'],
  ['Settings', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'],
  ['Help', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01'],
];
const MORE = 'M5 12h.01M12 12h.01M19 12h.01';
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

// How many destinations each pattern shows before the rest fall into "More".
const CAP = { tab: (n) => (n > 5 ? 4 : n), side: (n) => n, top: (n) => (n > 6 ? 5 : n) };

const VERDICT = {
  tab: (n, shown) => n <= 5
    ? [true, `${n} tabs, all one thumb-tap away. Tab bars are for phones and 3–5 top destinations.`]
    : [false, `${n - shown} of ${n} destinations are buried under More, and most people never open it. Cut to 5.`],
  // A sidebar is only a fit when the screen can spare its width: under ~480px it eats a third of the content.
  side: (n, shown, w) => w.frame >= 480
    ? [true, `${n} destinations, still calm. A sidebar scales to dozens with groups, but costs ${w.nav}px of width.`]
    : [false, `On a screen this narrow the sidebar takes ${w.nav} of ${w.frame}px, leaving a sliver for content. Use a tab bar here.`],
  top: (n, shown) => shown === n
    ? [true, `${n} short links across the top leave the full width for content. Best for a handful of sections.`]
    : [false, `At this width the bar fits ${shown} links; ${n - shown} spill into More, where few people look. Group them or switch to a sidebar.`],
};

export default term({
  hook: 'Phones get a tab bar, big apps get a sidebar, simple sites get a top nav',
  explain: [
    'These are the three common homes for primary navigation, the handful of destinations someone needs from anywhere. A tab bar sits at the bottom of a phone screen within reach of the thumb. A sidebar runs down the left of a wide screen. A top nav runs across the top.',
    'The choice mostly follows two numbers: how many destinations you have and how wide the screen is. Tab bars hold 3–5. Top navs hold roughly 5–7 short labels. Sidebars hold many, and can be grouped and collapsed.',
  ],
  why: 'Most phone apps put their main sections in a bottom bar, and most dense web apps grow a sidebar. A hamburger on a phone hides features behind a tap people skip; a top nav runs out of room by its eighth section.',
  rules: [
    'Use a tab bar on phones for 3–5 destinations; never more than 5.',
    'Switch to a sidebar once you pass about 7 destinations or need groups.',
    'Use a top nav only for a few short labels on a content-first site.',
    'Show the current destination in every pattern, with more than colour alone.',
  ],
  related: ['adaptive-navigation', 'thumb-zone', 'wayfinding', 'information-architecture', 'hicks-law'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .bar { transition: opacity .3s var(--ease-out); }
      :host(:hover) .bar { opacity: .7; }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="16" width="30" height="62" rx="6" stroke-width="1.5"/>
    <rect class="fill-accent bar" x="13" y="64" width="24" height="11" rx="3"/>
    <rect class="fill-muted" x="15" y="24" width="20" height="4" rx="2"/><rect class="fill-muted" x="15" y="32" width="14" height="4" rx="2"/>
    <rect class="fill-surface stroke-muted" x="50" y="22" width="48" height="50" rx="5" stroke-width="1.5"/>
    <rect class="fill-accent bar" x="53" y="25" width="12" height="44" rx="3"/>
    <rect class="fill-muted" x="70" y="30" width="22" height="4" rx="2"/><rect class="fill-muted" x="70" y="38" width="16" height="4" rx="2"/>
    <rect class="fill-surface stroke-muted" x="106" y="22" width="48" height="50" rx="5" stroke-width="1.5"/>
    <rect class="fill-accent bar" x="109" y="25" width="42" height="9" rx="3"/>
    <rect class="fill-muted" x="113" y="42" width="30" height="4" rx="2"/><rect class="fill-muted" x="113" y="50" width="22" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'Three tiny screens: a phone with a bar along its bottom, a window with a strip down its left edge, a window with a strip across its top',

  controls: {
    pattern: choice({ label: 'Pattern', options: { tab: 'Tab bar', side: 'Sidebar', top: 'Top nav' }, value: 'tab' }),
    count: range({ label: 'Destinations', min: 3, max: 9, value: 5 }),
  },

  spot: {
    scene: 'A phone app with nine main sections',
    broken: { pattern: 'tab', count: 9 },
    fixed: { pattern: 'tab', count: 5 },
    answer: 'Nine destinations squeezed into a phone tab bar: five fall under More, where few people look. Keep the tab bar to 3–5 top destinations and move the rest into a screen of their own.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); justify-items: center; }
        .frame { container: frame / inline-size; inline-size: 100%; max-inline-size: 640px; block-size: 320px;
                 display: grid; border-radius: var(--radius-4); background: var(--surface); border: 1px solid var(--line-strong);
                 box-shadow: var(--shadow-2); overflow: hidden;
                 transition: max-inline-size var(--dur-4) var(--ease-out); }
        .frame.p-tabnav { max-inline-size: 260px; block-size: 380px; grid-template: "content" 1fr "nav" auto / 1fr; border-radius: var(--radius-5); }
        .frame.p-sidenav { block-size: 340px; grid-template: "nav content" 1fr / auto 1fr; }
        .frame.p-topnav { grid-template: "nav" auto "content" 1fr / 1fr; }
        .content { grid-area: content; padding: var(--space-4); display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; }
        .content h3 { margin: 0; font: 650 var(--step-1) / 1.1 var(--font-display); }
        .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
        .tiles i { block-size: 44px; border-radius: var(--radius-2); background: var(--block); }
        nav { grid-area: nav; display: flex; gap: 2px; background: var(--surface-2); min-inline-size: 0; }
        .logo { display: none; align-items: center; gap: var(--space-2); font: 700 var(--step--1) / 1 var(--font-ui); padding: var(--space-2); flex: none; }
        .logo::before { content: ''; inline-size: 16px; block-size: 16px; border-radius: 5px; background: var(--accent); }
        .it { display: flex; align-items: center; gap: var(--space-2); color: var(--ink-muted); border-radius: var(--radius-2);
              font: 500 var(--step--1) / 1 var(--font-ui); white-space: nowrap; min-inline-size: 0; }
        .it svg { inline-size: 20px; block-size: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .it.cur { color: var(--accent-ink); }
        .it.over { display: none; }
        .it.more { display: none; }
        .has-more .it.more { display: flex; }

        .p-tabnav nav { border-block-start: 1px solid var(--line); padding: 6px 6px 14px; justify-content: space-around; }
        .p-tabnav .it { flex: 1; flex-direction: column; gap: 3px; padding-block: 6px; font-size: var(--step--2); }
        .p-tabnav .it.cur svg { stroke-width: 2.4; }
        .p-sidenav nav { flex-direction: column; padding: var(--space-2); border-inline-end: 1px solid var(--line); inline-size: clamp(116px, 30cqi, 168px); overflow: hidden auto; }
        .p-sidenav .logo, .p-topnav .logo { display: flex; }
        .p-sidenav .it { padding: 4px var(--space-2); flex: none; }
        .p-sidenav .it.cur, .p-topnav .it.cur { background: var(--accent-soft); }
        .p-topnav nav { align-items: center; padding: var(--space-2) var(--space-3); border-block-end: 1px solid var(--line); gap: var(--space-1); }
        .p-topnav .logo { margin-inline-end: var(--space-2); }
        .p-topnav .it { padding: 7px 10px; }
        .p-topnav .it svg { display: none; }
        .p-topnav .it.more svg { display: block; }
        @container frame (inline-size < 520px) {
          .p-topnav .it.late { display: none; }
          .p-topnav.many-narrow .it.more { display: flex; }
        }
        .verdict { display: flex; gap: var(--space-3); align-items: start; max-inline-size: 58ch; margin: 0; text-align: start; text-wrap: pretty; }
        .verdict b { flex: none; inline-size: 28px; block-size: 28px; border-radius: 99px; display: grid; place-items: center; font-size: var(--step-0); }
        .verdict.ok b { color: var(--success); background: color-mix(in oklch, var(--success) 15%, transparent); }
        .verdict.no b { color: var(--danger); background: color-mix(in oklch, var(--danger) 15%, transparent); }
        .verdict strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="frame" role="img" aria-label="Mock app showing its navigation">
          <nav><span class="logo">Atlas</span>${ITEMS.map(([l, d], k) => `<span class="it${k === 0 ? ' cur' : ''}${k >= 3 ? ' late' : ''}">${icon(d)}${l}</span>`).join('')}<span class="it more">${icon(MORE)}More</span></nav>
          <div class="content"><h3>Home</h3><div class="lines"><i></i><i style="--w:70%"></i></div><div class="tiles"><i></i><i></i><i></i></div><div class="lines"><i></i><i style="--w:45%"></i></div></div>
        </div>
        <p class="verdict caption"><b aria-hidden="true"></b><span></span></p>
      </div>`;
    const frame = stage.querySelector('.frame');
    const items = [...stage.querySelectorAll('.it:not(.more)')];
    const verdict = stage.querySelector('.verdict');
    const nav = stage.querySelector('nav');
    let last = null;
    // The verdict depends on the rendered width too, so recompute it when the stage resizes.
    const ro = new ResizeObserver(() => { if (last) render(last); });
    ro.observe(frame);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    const render = (s) => {
      last = s;
      const n = s.count;
      const shown = CAP[s.pattern](n);
      frame.className = `frame p-${s.pattern}nav${shown < n ? ' has-more' : ''}${n > 3 ? ' many-narrow' : ''}`;
      items.forEach((el, k) => el.classList.toggle('over', k >= shown));
      // Count what is really on screen: the top nav also drops links when its container is narrow.
      const visible = items.filter((el) => el.offsetParent !== null).length;
      const w = { frame: Math.round(frame.clientWidth), nav: Math.round(nav.offsetWidth) };
      const [ok, text] = VERDICT[s.pattern](n, s.pattern === 'top' && visible ? visible : shown, w);
      verdict.className = `verdict caption ${ok ? 'ok' : 'no'}`;
      verdict.querySelector('b').textContent = ok ? '✓' : '✕';
      verdict.querySelector('span').innerHTML = `<strong>${ok ? 'Fits.' : s.pattern === 'side' && n <= 9 && w.frame < 480 ? 'Too wide for this screen.' : 'Overloaded.'}</strong> ${text}`;
    };
    return render;
  },
});
