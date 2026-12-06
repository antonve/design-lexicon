import { term, toggle } from '../kit/term.js';

const COLOURS = {
  moss: ['Moss', 'oklch(58% 0.1 140)'],
  rust: ['Rust', 'oklch(60% 0.15 45)'],
  slate: ['Slate', 'oklch(52% 0.04 250)'],
};
const SIZES = [40, 41, 42, 43, 44];
const TABS = { details: 'Details', reviews: 'Reviews (128)' };
const START = { colour: 'rust', size: 42, tab: 'reviews' };

const shoe = (c) => `<svg class="shoe" viewBox="0 0 120 60" aria-hidden="true"><path fill="${c}" d="M8 44 C8 30 14 18 22 14 L40 22 C52 28 66 30 82 32 C100 34 112 40 112 48 L112 52 H8 Z"/>
  <path fill="none" stroke="var(--surface)" stroke-width="2.5" stroke-linecap="round" d="M38 26 L46 20 M48 29 L56 23 M58 31 L66 25"/>
  <rect x="6" y="50" width="108" height="6" rx="3" fill="var(--ink)" opacity=".85"/></svg>`;

export default term({
  hook: 'If you can see it, you can send it: the link opens this exact view',
  explain: [
    'A deep link is a URL that opens a specific place inside an app, not just its front door. The product, the colour you picked, the open tab, the search and its filters: everything that defines the view lives in the address.',
    'The trick is to treat the URL as the source of truth. When the view changes, update the URL (`history.replaceState` for small tweaks, `pushState` for real moves). When the page loads, read the URL and rebuild the view from it.',
  ],
  why: 'Messages like "go to the shop, click shoes, pick rust, scroll to reviews" are what a missing deep link looks like. If the address never changes, every share, bookmark and reload lands on the home page.',
  rules: [
    'Put every choice that changes what is on screen into the path or the query string.',
    'Use `replaceState` for small tweaks so Back is not flooded with every click.',
    'Restore the full view from the URL on reload; test by pasting the link in a fresh tab.',
    'On mobile, make shared web links open the app at the same place.',
  ],
  related: ['back-behaviour', 'search-filters-facets', 'breadcrumbs', 'wayfinding', 'pagination-infinite-scroll'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .dive { stroke-dasharray: 90; stroke-dashoffset: 0; transition: stroke-dashoffset .6s var(--ease-out); }
      :host(:hover) .dive { stroke-dashoffset: 90; animation: draw .6s var(--ease-out) .05s forwards; }
      @keyframes draw { to { stroke-dashoffset: 0; } }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="8" width="140" height="18" rx="9" stroke-width="1.5"/>
    <rect class="fill-accent" x="20" y="14" width="22" height="6" rx="3"/><rect class="fill-muted" x="46" y="14" width="18" height="6" rx="3"/>
    <rect class="fill-muted" x="68" y="14" width="14" height="6" rx="3"/><rect class="fill-accent" x="86" y="14" width="26" height="6" rx="3"/>
    <rect class="stroke-muted" x="26" y="34" width="108" height="58" rx="6" stroke-width="1.5"/>
    <rect class="stroke-muted" x="44" y="44" width="80" height="42" rx="5" stroke-width="1.5"/>
    <rect class="stroke-muted" x="62" y="54" width="54" height="28" rx="4" stroke-width="1.5"/>
    <rect class="fill-accent" x="88" y="62" width="20" height="14" rx="3"/>
    <path class="stroke-accent dive" stroke-width="2.5" stroke-linecap="round" fill="none" d="M99 21 C99 34 100 46 98 60"/>
    <path class="fill-accent" d="M92 56 L98 64 L104 56 Z"/>
  </svg>`,
  thumbAlt: 'An address bar with an arrow plunging from it straight into the innermost of several nested boxes',

  controls: {
    inUrl: toggle({ label: 'Keep the view in the URL', value: true }),
  },

  spot: {
    scene: 'You pick a colour and size of a shoe, then send the link to a friend',
    broken: { inUrl: false },
    fixed: { inUrl: true },
    answer: 'The address stays shop.test/ whatever you choose, so the link only knows the home page. Put product, colour, size and tab in the URL and the friend lands on the same view.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, h3 { margin: 0; }
        .wrap { container-type: inline-size; display: grid; gap: var(--space-4); }
        .pair { display: grid; gap: var(--space-3); align-items: start; }
        @container (inline-size > 640px) { .pair { grid-template-columns: 1fr auto 1fr; } .arrow { align-self: center; } .arrow svg { rotate: -90deg; } }
        .win { border-radius: var(--radius-3); border: 1px solid var(--line-strong); background: var(--surface); box-shadow: var(--shadow-2); overflow: hidden; min-inline-size: 0; }
        .chrome { display: grid; gap: 6px; padding: var(--space-2) var(--space-3); background: var(--surface-2); border-block-end: 1px solid var(--line); }
        .who { font: var(--text-label); color: var(--ink-muted); }
        .url { font: 500 var(--step--2) / 1.5 var(--font-mono); padding: 4px 10px; border-radius: 99px; background: var(--surface);
               border: 1px solid var(--line); overflow-wrap: anywhere; min-block-size: 26px; }
        .url .k { color: var(--ink-faint); } .url .v { color: var(--accent-ink); font-weight: 700; }
        .url .flash { animation: flash var(--dur-4) var(--ease-out); border-radius: 3px; }
        .page { padding: var(--space-3); display: grid; gap: var(--space-2); }
        .top { display: flex; gap: var(--space-3); align-items: center; }
        .shoe { inline-size: 96px; block-size: auto; flex: none; transition: scale var(--dur-3) var(--ease-spring); }
        .page h3 { font: 650 var(--step-1) / 1.1 var(--font-display); }
        .page .price { font-size: var(--step--1); color: var(--ink-muted); }
        .opts { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .sw { inline-size: 28px; block-size: 28px; border-radius: 99px; border: 2px solid var(--surface); box-shadow: 0 0 0 1px var(--line-strong); padding: 0; cursor: pointer; }
        .sw[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--ink); }
        .sz { min-inline-size: 34px; min-block-size: 28px; border-radius: var(--radius-1); border: 1px solid var(--line-strong); background: var(--surface);
              font: 600 var(--step--2) / 1 var(--font-ui); font-variant-numeric: tabular-nums; cursor: pointer; }
        .sz[aria-pressed="true"] { background: var(--ink); color: var(--surface); border-color: var(--ink); }
        .tabs { display: flex; gap: var(--space-3); border-block-end: 1px solid var(--line); }
        .tb { border: 0; background: none; padding: 6px 0; font: 600 var(--step--1) / 1 var(--font-ui); color: var(--ink-muted); cursor: pointer; border-block-end: 2px solid transparent; }
        .tb[aria-pressed="true"], .tb[data-on="true"] { color: var(--ink); border-color: var(--accent); }
        .pane { font-size: var(--step--1); color: var(--ink-muted); min-block-size: 2.6em; }
        .friend .sw, .friend .sz, .friend .tb { pointer-events: none; }
        .home { padding: var(--space-3); display: grid; gap: var(--space-2); }
        .home h3 { font: 650 var(--step-1) / 1.1 var(--font-display); }
        .home .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
        .home .tiles i { block-size: 52px; border-radius: var(--radius-2); background: var(--block); }
        .arrow { justify-self: center; display: grid; justify-items: center; gap: 2px; font: var(--text-label); color: var(--ink-muted); }
        .arrow svg { inline-size: 22px; block-size: 22px; fill: none; stroke: var(--accent); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .friend { transition: box-shadow var(--dur-3); }
        .friend.arrive { animation: arrive var(--dur-4) var(--ease-out); }
        .verdict { display: flex; gap: var(--space-2); align-items: baseline; margin: 0; text-align: start; text-wrap: pretty; }
        .verdict b { font-weight: 700; white-space: nowrap; }
        .verdict.ok b { color: var(--success); } .verdict.no b { color: var(--danger); }
        @keyframes flash { from { background: var(--accent-soft); } }
        @keyframes arrive { from { box-shadow: 0 0 0 3px var(--accent), var(--shadow-2); } }
      </style>
      <div class="wrap">
        <div class="pair">
          <section class="win" aria-label="Your screen">
            <div class="chrome"><span class="who">Your screen</span><div class="url mine"></div></div>
            <div class="page">
              <div class="top"><span class="pic"></span><div><h3>Trail runner</h3><p class="price">$128 · free returns</p></div></div>
              <div class="opts" role="group" aria-label="Colour">${Object.entries(COLOURS).map(([k, [l, c]]) => `<button class="sw" type="button" data-colour="${k}" aria-label="${l}" style="background:${c}"></button>`).join('')}</div>
              <div class="opts" role="group" aria-label="Size">${SIZES.map((n) => `<button class="sz" type="button" data-size="${n}" aria-label="Size ${n}">${n}</button>`).join('')}</div>
              <div class="tabs">${Object.entries(TABS).map(([k, l]) => `<button class="tb" type="button" data-tab="${k}">${l}</button>`).join('')}</div>
              <p class="pane"></p>
            </div>
          </section>
          <div class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v16M6 14l6 6 6-6"/></svg>link</div>
          <section class="win friend" aria-label="What your friend sees when they open the link">
            <div class="chrome"><span class="who">Friend opens the link</span><div class="url theirs"></div></div>
            <div class="view"></div>
          </section>
        </div>
        <p class="verdict caption" aria-live="polite"><b></b><span></span></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const view = { ...START };
    let inUrl = true;
    let lastUrl = '';

    const pane = (tab) => (tab === 'reviews' ? '★★★★☆ “Grippy on wet rock, runs half a size small.”' : 'Recycled mesh upper · 8 mm drop · 260 g');
    const product = (v) => `
      <div class="page">
        <div class="top">${shoe(COLOURS[v.colour][1])}<div><h3>Trail runner</h3><p class="price">${COLOURS[v.colour][0]} · size ${v.size}</p></div></div>
        <div class="tabs">${Object.entries(TABS).map(([k, l]) => `<span class="tb" data-on="${k === v.tab}">${l}</span>`).join('')}</div>
        <p class="pane">${pane(v.tab)}</p>
      </div>`;
    const urlHtml = (v, prev) => {
      if (!inUrl) return `shop.test<span class="k">/</span>`;
      const part = (k, val, sep) => `<span class="k">${sep}${k}=</span><span class="v${prev && prev[k] !== v[k] ? ' flash' : ''}">${val}</span>`;
      return `shop.test/shoes/trail-runner${part('colour', v.colour, '?')}${part('size', v.size, '&amp;')}<span class="k">#</span><span class="v${prev && prev.tab !== v.tab ? ' flash' : ''}">${v.tab}</span>`;
    };

    let prev = null;
    function render() {
      $('.pic').innerHTML = shoe(COLOURS[view.colour][1]);
      for (const b of stage.querySelectorAll('.page .sw')) b.setAttribute('aria-pressed', String(b.dataset.colour === view.colour));
      for (const b of stage.querySelectorAll('.page .sz')) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === view.size));
      for (const b of stage.querySelectorAll('.page .tb[data-tab]')) b.setAttribute('aria-pressed', String(b.dataset.tab === view.tab));
      $('.pane').textContent = pane(view.tab);
      const html = urlHtml(view, prev);
      $('.mine').innerHTML = html;
      $('.theirs').innerHTML = html;
      $('.view').innerHTML = inUrl ? product(view)
        : `<div class="home"><h3>Welcome to the shop</h3><div class="lines"><i style="--w:80%"></i></div><div class="tiles"><i></i><i></i><i></i></div></div>`;
      if (html !== lastUrl) {
        const f = $('.friend');
        f.classList.remove('arrive'); f.offsetWidth; f.classList.add('arrive');
        lastUrl = html;
      }
      const verdict = $('.verdict');
      verdict.className = `verdict caption ${inUrl ? 'ok' : 'no'}`;
      verdict.querySelector('b').textContent = inUrl ? '✓ Same view.' : '✕ Front door.';
      verdict.querySelector('span').textContent = inUrl
        ? 'Product, colour, size and tab all travel in the address. Change any of them and watch the link update.'
        : 'The address never changed, so the link only knows the home page. Your friend has to redo 4 choices: product, colour, size, tab.';
      prev = { ...view };
    }

    stage.querySelector('.page').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.colour) view.colour = b.dataset.colour;
      if (b.dataset.size) view.size = Number(b.dataset.size);
      if (b.dataset.tab) view.tab = b.dataset.tab;
      render();
    });

    return (s) => {
      inUrl = s.inUrl;
      prev = null;
      render();
    };
  },
});
