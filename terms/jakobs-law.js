import { term, choice, toggle } from '../kit/term.js';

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
  why: 'When a pattern breaks convention, people look where it usually is, find nothing, and feel lost, even if your version is cleverer. Shoppers who cannot find the cart in a second do not admire the design; they leave. That is why nearly every shop on the web puts the cart icon in the same corner.',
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
    eyes: toggle({ label: 'Show where eyes go', value: true }),
  },

  demo(stage) {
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

        .glow { position: absolute; pointer-events: none; inline-size: 120px; block-size: 76px; translate: -50% -50%; border-radius: 50%;
                background: radial-gradient(closest-side, color-mix(in oklch, var(--accent) 38%, transparent), transparent);
                display: grid; place-items: center; opacity: 0; transition: opacity var(--dur-3); }
        .glow span { font: 700 10px / 1 var(--font-ui); letter-spacing: .06em; text-transform: uppercase; color: var(--accent-ink);
                     translate: 0 26px; white-space: nowrap; }
        .eyes .glow { opacity: 1; }
        .g1 { left: 44px; top: 36px; } .g2 { left: calc(100% - 36px); top: 36px; } .g3 { left: calc(100% - 124px); top: 36px; }

        .drawer { position: absolute; inset-block: 0; inset-inline-end: 0; inline-size: min(86%, 260px); padding: var(--space-4);
                  display: grid; align-content: start; gap: var(--space-3); background: var(--surface-raised); box-shadow: var(--shadow-3);
                  translate: 105% 0; visibility: hidden; transition: translate var(--dur-3) var(--ease-out), visibility var(--dur-3); z-index: 2; }
        .drawer.open { translate: 0 0; visibility: visible; }
        .drawer h4 { font: 650 var(--step-0) / 1.2 var(--font-ui); display: flex; justify-content: space-between; align-items: center; }
        .drawer ul { list-style: none; padding: 0; display: grid; gap: var(--space-2); font-size: var(--step--1); }
        .drawer li { display: flex; justify-content: space-between; gap: var(--space-2); }
        .close { inline-size: 32px; block-size: 32px; border: 0; border-radius: var(--radius-1); background: var(--surface-2); cursor: pointer; }
        .note { max-inline-size: 56ch; margin-inline: auto; text-align: center; text-wrap: balance; font-size: var(--step--1); color: var(--ink-muted); }
        @container (max-width: 520px) {
          .nav { display: none; }
          .site { grid-template-areas: "logo . tools" "main main main"; }
          .site.novel { grid-template-areas: ". logo ." "main main main"; }
          .main { grid-template-columns: repeat(2, minmax(0, 130px)); }
          .prod:nth-child(3) { display: none; }
        }
        @container (max-width: 420px) {
          .g3 { display: none; }
        }
      </style>
      <div class="wrap">
        <div class="win surface">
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
            <div class="glow g1" aria-hidden="true" data-overflow-ok><span>home</span></div>
            <div class="glow g3" aria-hidden="true" data-overflow-ok><span>search</span></div>
            <div class="glow g2" aria-hidden="true" data-overflow-ok><span>cart</span></div>
            <aside class="drawer" aria-label="Cart" data-overflow-ok>
              <h4>Cart · 3 items <button class="close" type="button" aria-label="Close cart">✕</button></h4>
              <ul><li><span>Stoneware mug × 2</span><b>€48</b></li><li><span>Linen tea towel</span><b>€18</b></li></ul>
              <button class="btn" type="button">Checkout · €66</button>
            </aside>
          </div>
        </div>
        <p class="note" aria-live="polite"></p>
      </div>`;
    const site = stage.querySelector('.site');
    const drawer = stage.querySelector('.drawer');
    const note = stage.querySelector('.note');
    const cart = stage.querySelector('.cart');
    const toggleCart = (open) => { drawer.classList.toggle('open', open); if (open) drawer.querySelector('.close').focus({ preventScroll: true }); else cart.focus({ preventScroll: true }); };
    cart.addEventListener('click', () => toggleCart(true));
    drawer.querySelector('.close').addEventListener('click', () => toggleCart(false));

    return (s) => {
      site.className = `site ${s.layout}${s.eyes ? ' eyes' : ''}`;
      drawer.classList.remove('open');
      note.textContent = s.layout === 'usual'
        ? 'Logo top-left, search and cart top-right. Your eyes land on each one first try, because a thousand other shops trained them.'
        : 'Your eyes still go to the top-right, and find nothing. The cart sits in the bottom-left corner, next to a sparkle icon nobody asked for. Clever, and lost.';
    };
  },
});
