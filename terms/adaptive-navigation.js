import { term, range } from '../kit/term.js';

const FORMS = [
  { id: 'bar', name: 'Bottom bar', range: 'under 600px', min: 0,
    note: 'On a phone the destinations sit in a bottom bar: always visible, inside thumb reach, and costing no width.' },
  { id: 'rail', name: 'Rail', range: '600–1023px', min: 600,
    note: 'With width to spare, the bar turns into a slim rail on the side. The content gains height, and the icons stay in the same order.' },
  { id: 'side', name: 'Sidebar', range: '1024px and up', min: 1024,
    note: 'On a desktop the rail opens into a sidebar with room for full labels and your playlists. Same destinations, same icons, one place to look.' },
];
const formAt = (w) => [...FORMS].reverse().find((f) => w >= f.min);
const DEST = [
  ['Home', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ['Search', '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'],
  ['Library', '<path d="M5 4v16M10 4v16M15 4l4 16"/>'],
  ['Profile', '<circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'],
];
const ALBUMS = ['Night drive', 'Low tide', 'Paper moons', 'Static bloom', 'Glass city', 'Slow fire', 'Northbound', 'Soft focus'];
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

export default term({
  hook: 'Same rooms, different furniture: a bar on phones, a rail on tablets, a sidebar on desktops',
  explain: [
    'Adaptive navigation keeps the same set of destinations but changes the container to suit the space: a bottom bar on narrow screens, a vertical rail of icons at medium widths, and a full sidebar with labels on wide ones.',
    'The order, icons and names never change, so people who move between phone and laptop do not have to relearn where things are. Only the form follows the width.',
  ],
  why: 'A desktop sidebar squeezed onto a phone eats half the screen or hides behind a hamburger, where engagement drops. A phone tab bar stretched across a 27″ monitor leaves the icons stranded far from each other. Material Design formalizes the switch at 600px and 840px, and most large apps (mail, music, maps) follow the same bar → rail → sidebar progression.',
  rules: [
    'Use a bottom bar for 3–5 destinations under 600px wide.',
    'Switch to a rail from about 600px, and a labelled sidebar from about 1024px.',
    'Keep the order, icons and labels identical across all three forms.',
    'Keep the current destination highlighted through every change of form.',
  ],
  related: ['tab-bar-sidebar-top-nav', 'breakpoints', 'thumb-zone', 'wayfinding', 'mobile-first'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .n { transition: opacity .3s var(--ease-out); }
      :host(:hover) .c, :host(:focus-within) .c { opacity: .25; }
      .c { transition: opacity .3s var(--ease-out); }
    </style>
    <rect class="fill-surface stroke-muted" x="6" y="22" width="30" height="56" rx="5" stroke-width="1.5"/>
    <rect class="fill-muted c" x="10" y="28" width="22" height="30" rx="2"/>
    <rect class="fill-accent n" x="9" y="65" width="24" height="10" rx="2"/>
    <rect class="fill-surface stroke-muted" x="44" y="18" width="46" height="64" rx="5" stroke-width="1.5"/>
    <rect class="fill-accent n" x="47" y="21" width="9" height="58" rx="2"/>
    <rect class="fill-muted c" x="60" y="24" width="26" height="24" rx="2"/><rect class="fill-muted c" x="60" y="52" width="26" height="24" rx="2"/>
    <rect class="fill-surface stroke-muted" x="98" y="14" width="56" height="72" rx="5" stroke-width="1.5"/>
    <rect class="fill-accent n" x="101" y="17" width="18" height="66" rx="2"/>
    <rect class="fill-muted c" x="123" y="20" width="27" height="28" rx="2"/><rect class="fill-muted c" x="123" y="52" width="27" height="28" rx="2"/>
  </svg>`,
  thumbAlt: 'Three screens of growing size: a phone with a strip along the bottom, a tablet with a slim strip at the left, a desktop with a wide one',

  controls: {
    width: range({ label: 'Window width', min: 320, max: 1280, step: 10, value: 760, unit: 'px' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .fit { min-inline-size: 0; }
        .win { margin-inline: auto; border-radius: var(--radius-4); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: clip;
               transition: inline-size var(--dur-2) var(--ease-out); }
        .vp { position: relative; block-size: clamp(300px, 44cqi, 420px); overflow: clip; }
        .screen { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; background: var(--surface); font-size: 16px; line-height: 1.3;
                  transition: inline-size var(--dur-2) var(--ease-out), block-size var(--dur-2) var(--ease-out), scale var(--dur-2) var(--ease-out); }

        .app { display: grid; block-size: 100%; }
        .f-bar .app { grid-template: 'main' minmax(0, 1fr) 'nav' auto / minmax(0, 1fr); }
        .f-rail .app { grid-template: 'nav main' minmax(0, 1fr) / 88px minmax(0, 1fr); }
        .f-side .app { grid-template: 'nav main' minmax(0, 1fr) / 248px minmax(0, 1fr); }
        main { grid-area: main; display: grid; align-content: start; gap: 16px; padding: 22px; overflow: clip; }
        main h3 { font: 650 26px / 1.1 var(--font-display); letter-spacing: -.01em; }
        .albums { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); }
        .alb { display: grid; gap: 6px; font-size: 14px; font-weight: 600; }
        .alb i { aspect-ratio: 1; border-radius: 12px; background: linear-gradient(var(--a, 150deg), var(--accent), color-mix(in oklab, var(--accent) 35%, var(--accent-soft))); }
        .alb:nth-child(3n+2) i { --a: 20deg; background: linear-gradient(20deg, var(--block), var(--surface-2)); }
        .alb:nth-child(4n+3) i { --a: 300deg; background: radial-gradient(circle at 30% 30%, var(--accent-soft), var(--accent) 80%); }

        nav { grid-area: nav; display: flex; background: var(--surface-2); }
        nav .brand, nav .lists, nav .fab { display: none; }
        .item { display: grid; justify-items: center; gap: 4px; border: 0; padding: 0; background: none; color: var(--ink-muted); font: 600 12px / 1 var(--font-ui); cursor: pointer; }
        .item .pill { display: grid; place-items: center; inline-size: 60px; block-size: 32px; border-radius: 99px; transition: background-color var(--dur-2); }
        .item svg { inline-size: 22px; block-size: 22px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        .item[aria-current] { color: var(--ink); }
        .item[aria-current] .pill { background: var(--accent-soft); color: var(--accent-ink); }
        .item:hover .pill { background: var(--block); }
        .item[aria-current]:hover .pill { background: var(--accent-soft); }

        .f-bar nav { justify-content: space-around; padding: 10px 8px 16px; border-block-start: 1px solid var(--line); }
        .f-rail nav { flex-direction: column; align-items: center; gap: 18px; padding: 18px 0; border-inline-end: 1px solid var(--line); }
        .f-rail .fab, .f-side .fab { display: grid; place-items: center; inline-size: 54px; block-size: 54px; border-radius: 16px; background: var(--accent); color: var(--on-accent); margin-block-end: 10px; }
        .fab svg { inline-size: 24px; block-size: 24px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; }
        .f-side nav { flex-direction: column; gap: 4px; padding: 20px 14px; border-inline-end: 1px solid var(--line); }
        .f-side .brand { display: flex; align-items: center; gap: 10px; padding: 0 12px 14px; font: 700 22px / 1 var(--font-display); }
        .f-side .brand::before { content: ''; inline-size: 22px; block-size: 22px; border-radius: 99px; background: conic-gradient(var(--accent) 0 75%, var(--accent-soft) 0); }
        .f-side .fab { inline-size: auto; block-size: 48px; grid-auto-flow: column; gap: 8px; justify-content: start; padding-inline: 16px; font: 650 15px / 1 var(--font-ui); }
        .fab span { display: none; } .f-side .fab span { display: inline; }
        .f-side .item { grid-auto-flow: column; justify-content: start; gap: 0; font-size: 15px; border-radius: 99px; }
        .f-side .item .pill { inline-size: 48px; }
        .f-side .item[aria-current] { background: var(--accent-soft); color: var(--accent-ink); }
        .f-side .item[aria-current] .pill { background: none; }
        .f-side .lists { display: grid; gap: 10px; margin-block-start: 18px; padding: 16px 12px 0; border-block-start: 1px solid var(--line); font-size: 14px; color: var(--ink-muted); }
        .lists b { font: 700 11px / 1 var(--font-ui); letter-spacing: .1em; text-transform: uppercase; color: var(--ink-faint); }

        nav.enter { animation: enter var(--dur-3) var(--ease-out); }
        @keyframes enter { from { opacity: 0; translate: var(--from); } }
        .f-bar nav { --from: 0 24px; } .f-rail nav { --from: -24px 0; } .f-side nav { --from: -48px 0; }

        .forms { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
        .forms li { display: grid; gap: 6px; justify-items: start; padding: var(--space-3); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line);
                    transition: box-shadow var(--dur-2), background-color var(--dur-2); }
        .forms li.on { box-shadow: inset 0 0 0 2px var(--accent); background: var(--accent-tint); }
        .forms b { font-size: var(--step--1); font-weight: 650; }
        .forms small { font: 500 var(--step--2) / 1.2 var(--font-mono); color: var(--ink-muted); }
        .mini { position: relative; inline-size: 34px; block-size: 24px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--line-strong); overflow: clip; }
        .mini::after { content: ''; position: absolute; background: var(--ink-faint); transition: background-color var(--dur-2); }
        .on .mini::after { background: var(--accent); }
        .mini.bar::after { inset: auto 0 0; block-size: 6px; } .mini.rail::after { inset: 0 auto 0 0; inline-size: 6px; } .mini.side::after { inset: 0 auto 0 0; inline-size: 13px; }
        .note { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; min-block-size: 3em; }
        .note b { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="fit">
          <div class="win">
            <div class="vp" data-overflow-ok>
              <div class="screen">
                <div class="app">
                  <main aria-hidden="true"><h3>Good evening</h3><div class="albums">${ALBUMS.map((a) => `<div class="alb"><i></i>${a}</div>`).join('')}</div></main>
                  <nav aria-label="App sections in the preview">
                    <span class="brand">Tidal pool</span>
                    <span class="fab" aria-hidden="true">${ic('<path d="M12 5v14M5 12h14"/>')}<span>New mix</span></span>
                    ${DEST.map(([n, d], i) => `<button class="item"${i === 0 ? ' aria-current="page"' : ''}><span class="pill">${ic(d)}</span>${n}</button>`).join('')}
                    <div class="lists" aria-hidden="true"><b>Playlists</b><span>Morning run</span><span>Deep work</span><span>Sunday</span></div>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ul class="forms">${FORMS.map((f) => `<li data-f="${f.id}"><span class="mini ${f.id}" aria-hidden="true"></span><b>${f.name}</b><small>${f.range}</small></li>`).join('')}</ul>
        <p class="note" aria-live="polite"></p>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const fit = $('.fit'), win = $('.win'), vp = $('.vp'), screen = $('.screen'), nav = $('nav');
    const items = [...stage.querySelectorAll('.item')], chips = [...stage.querySelectorAll('.forms li')], note = $('.note');
    items.forEach((b) => b.addEventListener('click', () => {
      items.forEach((x) => x.toggleAttribute('aria-current', x === b));
      b.setAttribute('aria-current', 'page');
    }));

    let W = 760;
    const layout = () => {
      const s = Math.min(1, fit.clientWidth / W);
      win.style.inlineSize = `${W * s}px`;
      screen.style.inlineSize = `${W}px`;
      screen.style.blockSize = `${vp.clientHeight / s}px`;
      screen.style.scale = String(s);
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    let current = '';
    return (s) => {
      W = s.width;
      const f = formAt(W);
      if (f.id !== current) {
        const first = !current;
        current = f.id;
        screen.className = `screen f-${f.id}`;
        chips.forEach((c) => c.classList.toggle('on', c.dataset.f === f.id));
        if (!first && !kit.reducedMotion) { nav.classList.remove('enter'); void nav.offsetWidth; nav.classList.add('enter'); }
      }
      layout();
      note.innerHTML = `<b>${W}px · ${f.name}.</b> ${f.note}`;
    };
  },
});
