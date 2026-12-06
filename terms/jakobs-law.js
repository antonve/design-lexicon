import { term, choice } from '../kit/term.js';

const ICON = {
  cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1.5" fill="currentColor"/><circle cx="17" cy="19" r="1.5" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  orb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 6.2L20.5 12l-6.3 2.8L12 21l-2.2-6.2L3.5 12l6.3-2.8z" fill="currentColor"/></svg>',
};
const PRODUCTS = [['Stoneware mug', '€24', 'a'], ['Linen tea towel', '€18', 'b'], ['Oak serving board', '€42', 'c']];

export default term({
  hook: 'People spend most of their time on other sites, so make yours work like those',
  explain: [
    'Jakob\'s law, named after usability researcher Jakob Nielsen, says users carry expectations from every other product they use. They expect the logo to go home, the cart in the top-right, search behind a magnifying glass and links to look like links.',
    'Meeting those expectations is not a lack of imagination. It frees attention for what is actually new about your product, the content and the task.',
  ],
  why: 'Nearly every shop on the web puts the cart in the top-right corner. Move it and shoppers look there, find nothing and feel lost, however clever your version is. They do not admire it; they leave.',
  rules: [
    'Put common things where most products put them: logo top-left, cart and account top-right.',
    'Reuse familiar icons and words: a magnifier for search, "Sign in", "Checkout".',
    'Innovate in the content and the core task, not in navigation and controls.',
    'If you must change a convention, add a label and keep the old shortcut working.',
  ],
  related: ['mental-models', 'affordances-signifiers', 'tab-bar-sidebar-top-nav', 'wayfinding', 'f-pattern-z-pattern-scanning'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .w { transition: transform .45s var(--ease-out); }
      :host(:hover) .w1, :host(:focus-within) .w1 { transform: translate(-6px, -5px); }
      :host(:hover) .w2, :host(:focus-within) .w2 { transform: translate(-3px, -2.5px); }
    </style>
    <g class="w w1" opacity=".45">
      <rect class="fill-surface stroke-muted" x="18" y="8" width="104" height="66" rx="6" stroke-width="1.5"/>
      <rect class="fill-muted" x="26" y="16" width="20" height="7" rx="2"/><circle class="fill-muted" cx="112" cy="19.5" r="4.5"/>
    </g>
    <g class="w w2" opacity=".7">
      <rect class="fill-surface stroke-muted" x="28" y="17" width="104" height="66" rx="6" stroke-width="1.5"/>
      <rect class="fill-muted" x="36" y="25" width="20" height="7" rx="2"/><circle class="fill-muted" cx="122" cy="28.5" r="4.5"/>
    </g>
    <rect class="fill-surface stroke-muted" x="38" y="26" width="104" height="66" rx="6" stroke-width="1.5"/>
    <rect class="fill-ink" x="46" y="34" width="20" height="7" rx="2"/>
    <circle class="fill-accent" cx="132" cy="37.5" r="5.5"/>
    <rect class="fill-muted" x="46" y="50" width="88" height="16" rx="3"/>
    <rect class="fill-muted" x="46" y="70" width="40" height="14" rx="3"/><rect class="fill-muted" x="94" y="70" width="40" height="14" rx="3"/>
  </svg>`,
  thumbAlt: 'Three stacked browser windows with identical layouts; the front one has its top-right dot highlighted',

  controls: {
    layout: choice({ label: 'Layout', options: { usual: 'Familiar', novel: 'Inventive' }, value: 'novel' }),
  },

  spot: {
    scene: 'A small online homewares shop with three items in the cart',
    broken: { layout: 'novel' },
    fixed: { layout: 'usual' },
    answer: 'The cart hides bottom-left beside a sparkle icon, and the logo floats mid-bar. Shoppers look top-right because every other shop put it there. Put it there too.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .win { position: relative; inline-size: min(100%, 680px); margin-inline: auto; overflow: hidden; }
        .chrome { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-block-end: 1px solid var(--line); background: var(--surface-2); }
        .chrome i { inline-size: 9px; block-size: 9px; border-radius: 99px; background: var(--line-strong); }
        .chrome span { margin-inline-start: var(--space-2); flex: 1; max-inline-size: 260px; block-size: 18px; border-radius: 99px; background: var(--surface); }
        .site { position: relative; display: grid; grid-template-areas: "logo nav tools" "main main main"; grid-template-columns: auto 1fr auto;
                align-items: center; gap: var(--space-4) var(--space-4); padding: var(--space-4); min-block-size: 300px; }
        .logo { grid-area: logo; font: 700 var(--step-1) / 1 var(--font-display); letter-spacing: -0.02em; }
        .nav { grid-area: nav; display: flex; gap: var(--space-4); font-size: var(--step--1); color: var(--ink-muted); list-style: none; padding: 0; }
        .tools { grid-area: tools; display: flex; align-items: center; gap: var(--space-1); }
        .icon { position: relative; display: inline-grid; place-items: center; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-2);
                background: none; color: var(--ink); cursor: pointer; }
        .icon:hover { background: var(--surface-2); }
        .icon svg { inline-size: 22px; block-size: 22px; }
        .badge { position: absolute; inset: 3px 2px auto auto; min-inline-size: 16px; block-size: 16px; border-radius: 99px; padding-inline: 4px;
                 background: var(--accent); color: var(--on-accent); font: 700 10px/16px var(--font-ui); }
        .main { grid-area: main; display: grid; gap: var(--space-3); grid-template-columns: repeat(3, minmax(0, 150px)); justify-content: center; }
        .prod { display: grid; gap: 4px; font-size: var(--step--1); }
        .prod .art { aspect-ratio: 1; border-radius: var(--radius-2); background: var(--surface-2); position: relative; overflow: hidden; }
        .prod .art::after { content: ''; position: absolute; inset: 26% 26%; border-radius: 40% 40% 30% 30%; background: var(--accent-soft); }
        .prod .art.b::after { inset: 20% 30%; border-radius: var(--radius-1); }
        .prod .art.c::after { inset: 38% 14%; border-radius: 99px; }
        .prod span { color: var(--ink-muted); }
        .prod .name { color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* Inventive: the same parts, rearranged by someone who wanted to be different. */
        .site.novel { grid-template-areas: "nav logo ." "main main main"; }
        .novel .logo { justify-self: center; font-style: italic; }
        .novel .tools { grid-area: auto; position: absolute; inset: auto auto var(--space-4) var(--space-4); flex-direction: column-reverse; }
        .novel .main { margin-block-end: 0; padding-inline-start: 56px; }
        .novel .usual-only { display: none; }
        .usual .novel-only { display: none; }

        /* Before the hunt the page is blurred, so nobody can find the cart before the clock starts. */
        .site { transition: filter var(--dur-3); }
        .win.wait .site { filter: blur(7px); pointer-events: none; }
        .cover { position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; align-content: center; gap: var(--space-2);
                 background: color-mix(in oklch, var(--surface) 35%, transparent); }
        .win:not(.wait) .cover { display: none; }
        .times { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-5); font-size: var(--step--1);
                 color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .times b { color: var(--ink); font-weight: 650; }

        .drawer { position: absolute; inset-block: 0; inset-inline-end: 0; inline-size: min(86%, 260px); padding: var(--space-4);
                  display: grid; align-content: start; gap: var(--space-3); background: var(--surface-raised); box-shadow: var(--shadow-3);
                  translate: 105% 0; visibility: hidden; transition: translate var(--dur-3) var(--ease-out), visibility var(--dur-3); z-index: 2; }
        .drawer.open { translate: 0 0; visibility: visible; }
        .drawer h4 { font: 650 var(--step-0) / 1.2 var(--font-ui); display: flex; justify-content: space-between; align-items: center; }
        .drawer ul { list-style: none; padding: 0; display: grid; gap: var(--space-2); font-size: var(--step--1); }
        .drawer li { display: flex; justify-content: space-between; gap: var(--space-2); }
        .close { inline-size: 32px; block-size: 32px; border: 0; border-radius: var(--radius-1); background: var(--surface-2); cursor: pointer; }
        .note { max-inline-size: 56ch; margin-inline: auto; }
        @container (max-width: 520px) {
          .nav { display: none; }
          .site { grid-template-areas: "logo . tools" "main main main"; }
          .site.novel { grid-template-areas: ". logo ." "main main main"; }
          .main { grid-template-columns: repeat(2, minmax(0, 130px)); }
          .prod:nth-child(3) { display: none; }
        }
      </style>
      <div class="wrap">
        <div class="win surface wait">
          <div class="cover"><button class="btn start" type="button">Find the cart</button></div>
          <div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
          <div class="site usual">
            <div class="logo">Loam</div>
            <ul class="nav"><li>Shop</li><li>Journal</li><li>About</li></ul>
            <div class="tools">
              <button class="icon usual-only" type="button" aria-label="Search">${ICON.search}</button>
              <button class="icon usual-only" type="button" aria-label="Account">${ICON.user}</button>
              <button class="icon novel-only" type="button" aria-label="Discover">${ICON.orb}</button>
              <button class="icon cart" type="button" aria-label="Cart, 3 items">${ICON.cart}<span class="badge">3</span></button>
            </div>
            <div class="main">${PRODUCTS.map(([n, p, k]) => `<div class="prod"><div class="art ${k}"></div><span class="name">${n}</span><span>${p}</span></div>`).join('')}</div>
            <aside class="drawer" aria-label="Cart" data-overflow-ok>
              <h4>Cart · 3 items <button class="close" type="button" aria-label="Close cart">✕</button></h4>
              <ul><li><span>Stoneware mug × 2</span><b>€48</b></li><li><span>Linen tea towel</span><b>€18</b></li></ul>
              <button class="btn" type="button">Checkout · €66</button>
            </aside>
          </div>
        </div>
        <p class="times"${kit.quiz ? ' hidden' : ''}><span>Inventive: <b class="t-novel">–</b></span><span>Familiar: <b class="t-usual">–</b></span></p>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const site = stage.querySelector('.site');
    const drawer = stage.querySelector('.drawer');
    const note = stage.querySelector('.note');
    const cart = stage.querySelector('.cart');
    const win = stage.querySelector('.win');
    const start = stage.querySelector('.start');
    let layout = 'novel';
    let t0 = 0;
    let misses = 0;
    const secs = () => ((performance.now() - t0) / 1000).toFixed(1);
    const slot = (k) => stage.querySelector(`.t-${k}`);

    const toggleCart = (open) => { drawer.classList.toggle('open', open); if (open) drawer.querySelector('.close').focus({ preventScroll: true }); else cart.focus({ preventScroll: true }); };
    start.addEventListener('click', () => {
      win.classList.remove('wait');
      t0 = performance.now(); misses = 0;
      note.textContent = 'Go: click the cart.';
    });
    kit.every(100, () => { if (t0) slot(layout).textContent = `${secs()} s`; });
    site.addEventListener('click', (e) => { if (t0 && !e.target.closest('.cart, .drawer')) misses += 1; });
    cart.addEventListener('click', () => {
      toggleCart(true);
      if (!t0) return;
      const took = secs();
      t0 = 0;
      slot(layout).textContent = `${took} s`;
      const extra = misses ? ` and ${misses} wrong click${misses > 1 ? 's' : ''}` : '';
      note.textContent = layout === 'usual'
        ? `${took} s${extra}. Your eyes went top-right and the cart was there, because a thousand other shops trained them.`
        : `${took} s${extra}. Your eyes went top-right first and found nothing. Now switch to Familiar and hunt again.`;
    });
    drawer.querySelector('.close').addEventListener('click', () => toggleCart(false));
    stage.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) toggleCart(false); });

    return (s) => {
      layout = s.layout;
      site.className = `site ${s.layout}`;
      drawer.classList.remove('open');
      t0 = 0;
      win.classList.toggle('wait', !kit.quiz); // a quiz shows the page as it is; the hunt is for the lesson
      note.textContent = 'Press the button, then click the cart as fast as you can.';
    };
  },
});
