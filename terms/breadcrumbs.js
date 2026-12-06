import { term, toggle, action } from '../kit/term.js';

// [name, children]; a string child is a product page.
const SHOP = ['Shop', [
  ['Outdoors', [
    ['Camping', [
      ['Tents', ['Trailhead 2P', 'Ridge 3P', 'Basecamp 6P']],
      ['Sleeping bags', ['Summit −5°', 'Breeze 10°', 'Cocoon kids']],
      ['Stoves', ['Pocket burner', 'Twin hob', 'Kettle kit']],
    ]],
    ['Climbing', ['Harness', 'Chalk bag', '60 m rope']],
    ['Cycling', ['Helmet', 'Bike lights', 'Pannier']],
  ]],
  ['Kitchen', ['Cast-iron pan', 'Chef knife', 'Espresso cups']],
  ['Garden', ['Hand trowel', 'Hose reel', 'Seed tray']],
]];
const DEEP = [0, 0, 0, 0]; // Shop › Outdoors › Camping › Tents › Trailhead 2P

const nodeAt = (path) => path.reduce((n, i) => n[1][i], SHOP);
const nameOf = (n) => (typeof n === 'string' ? n : n[0]);
const price = (s) => 19 + ((s.length * 37) % 280);

export default term({
  hook: 'A “you are here” trail: every level above you, one click away',
  explain: [
    'Breadcrumbs are the row of links at the top of a page that spell out where it sits in the hierarchy: Shop › Outdoors › Camping › Tents. Every step is a link except the last one, which is the page you are on.',
    'They show location, not history. The trail is the same whether you arrived by browsing, by search, or from a link a friend sent, which is exactly why they help people who landed deep.',
  ],
  why: 'Nearly every big shop and docs site has them, because most visits start deep, from a search engine or a shared link. Back takes those people out of your site; the trail takes them up into the category they wanted.',
  rules: [
    'Use them when content is 3 or more levels deep; skip them on flat sites.',
    'Show the hierarchy, not the click history.',
    'Make every crumb a link except the last, and mark it with `aria-current="page"`.',
    'Keep them small and above the title; they are a secondary aid, not the main nav.',
  ],
  related: ['wayfinding', 'information-architecture', 'back-behaviour', 'deep-linking', 'aria-roles-labels'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .c { transition: translate .3s var(--ease-out); }
      :host(:hover) .c2 { translate: 3px 0; } :host(:hover) .c3 { translate: 6px 0; } :host(:hover) .c4 { translate: 9px 0; }
    </style>
    <path class="c fill-muted" d="M8 38 H34 L44 50 L34 62 H8 Z"/>
    <path class="c c2 fill-muted" d="M38 38 H66 L76 50 L66 62 H38 L48 50 Z"/>
    <path class="c c3 fill-accent-soft" d="M70 38 H98 L108 50 L98 62 H70 L80 50 Z"/>
    <path class="c c4 fill-accent" d="M102 38 H142 Q148 38 148 44 V56 Q148 62 142 62 H102 L112 50 Z"/>
  </svg>`,
  thumbAlt: 'Four arrow-shaped segments in a row, each nested into the next, the last one filled and solid',

  controls: {
    crumbs: toggle({ label: 'Show the trail', value: true }),
    land: action({ label: 'Land from a search' }),
  },

  spot: {
    scene: 'A product page you reached straight from a search engine',
    broken: { crumbs: false },
    fixed: { crumbs: true },
    answer: 'You landed four levels deep with no way up: Back leaves the shop and nothing shows Tents or Camping. A trail of links (Shop › Outdoors › Camping › Tents) puts every level one click away.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, ol { margin: 0; }
        .shop { display: grid; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-4);
                background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); }
        .bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }
        .brand { font: 650 var(--step-0) / 1 var(--font-display); }
        .back { min-block-size: 32px; padding-inline: var(--space-3); border-radius: 99px; border: 1px solid var(--line-strong);
                background: var(--surface); font: var(--text-label); cursor: pointer; }
        .back:disabled { opacity: .45; cursor: not-allowed; }
        .trail { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-2); }
        .trail.on { grid-template-rows: 1fr; opacity: 1; }
        .trail > ol { overflow: hidden; min-block-size: 0; list-style: none; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 0; font-size: var(--step--1); }
        .trail li { display: flex; align-items: center; }
        .trail li + li::before { content: ''; inline-size: 6px; block-size: 6px; margin-inline: 8px 6px; border: solid var(--ink-faint);
                                 border-width: 1.5px 1.5px 0 0; rotate: 45deg; }
        .trail button { border: 0; background: none; padding: 4px 2px; color: var(--accent-ink); cursor: pointer;
                        text-decoration: underline; text-underline-offset: 3px; text-decoration-color: color-mix(in oklch, var(--accent) 45%, transparent); }
        .trail button:hover { text-decoration-color: currentColor; }
        .trail [aria-current] { padding: 4px 2px; color: var(--ink); font-weight: 600; }
        .trail li.pop { animation: pop var(--dur-3) var(--ease-out) backwards; }
        .title { font: 650 var(--step-2) / 1.1 var(--font-display); }
        .grid { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fill, minmax(min(100%, 130px), 1fr)); }
        .tile { display: grid; gap: 2px; text-align: start; padding: var(--space-3); border-radius: var(--radius-3); cursor: pointer;
                border: 1px solid var(--line); background: var(--surface-2); transition: border-color var(--dur-2), translate var(--dur-2) var(--ease-out); }
        .tile:hover { border-color: var(--accent); translate: 0 -1px; }
        .tile b { font-weight: 600; }
        .tile span { font-size: var(--step--1); color: var(--ink-muted); }
        .product { display: grid; grid-template-columns: minmax(96px, 160px) 1fr; gap: var(--space-4); align-items: center; }
        .pic { aspect-ratio: 1; border-radius: var(--radius-3); background: var(--accent-soft); display: grid; place-items: center;
               font: 600 var(--step-5) / 1 var(--font-display); color: var(--accent-ink); }
        .product p { color: var(--ink-muted); font-size: var(--step--1); }
        .product .price { font: 650 var(--step-1) / 1.2 var(--font-ui); color: var(--ink); font-variant-numeric: tabular-nums; }
        .say { margin: 0; text-align: start; max-inline-size: 62ch; }
        .say b { color: var(--ink); font-variant-numeric: tabular-nums; }
        .page { display: grid; gap: var(--space-3); animation: in var(--dur-3) var(--ease-out); }
        @keyframes in { from { opacity: 0; translate: 0 4px; } }
        @keyframes pop { from { opacity: 0; translate: -4px 0; } }
      </style>
      <div class="stack">
        <div class="shop">
          <div class="bar"><span class="brand">Field &amp; Co</span><button class="back" type="button">‹ Back</button></div>
          <nav class="trail" aria-label="Breadcrumb"><ol></ol></nav>
          <div class="page"></div>
        </div>
        <p class="say caption" aria-live="polite"></p>
      </div>`;
    const back = stage.querySelector('.back');
    const trail = stage.querySelector('.trail');
    const ol = trail.querySelector('ol');
    const page = stage.querySelector('.page');
    const say = stage.querySelector('.say');
    let path = DEEP;
    let history = []; // arrived from a search engine: nothing to go back to inside the shop
    let showTrail = true;

    const go = (next, push = true) => {
      if (push) history.push(path);
      path = next;
      render();
    };

    function render() {
      const node = nodeAt(path);
      const chain = path.map((_, i) => path.slice(0, i + 1));
      ol.replaceChildren(...[[], ...chain].map((p, i, all) => {
        const li = stage.ownerDocument.createElement('li');
        const label = nameOf(nodeAt(p));
        if (i === all.length - 1) li.innerHTML = `<span aria-current="page">${label}</span>`;
        else {
          const b = stage.ownerDocument.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.addEventListener('click', () => go(p));
          li.append(b);
        }
        li.className = 'pop';
        li.style.animationDelay = `${i * 40}ms`;
        return li;
      }));
      page.style.animation = 'none';
      page.offsetWidth; // restart the entrance animation
      page.style.animation = '';
      if (typeof node === 'string') {
        page.innerHTML = `<div class="product"><div class="pic" aria-hidden="true">${node[0]}</div>
          <div class="stack"><h3 class="title">${node}</h3><p class="price">$${price(node)}</p>
          <p>In ${nameOf(nodeAt(path.slice(0, -1)))} · ships in 2 days</p></div></div>`;
      } else {
        page.innerHTML = `<h3 class="title">${node[0]}</h3><div class="grid"></div>`;
        page.querySelector('.grid').append(...node[1].map((kid, i) => {
          const b = stage.ownerDocument.createElement('button');
          b.type = 'button';
          b.className = 'tile';
          b.innerHTML = typeof kid === 'string' ? `<b>${kid}</b><span>$${price(kid)}</span>` : `<b>${kid[0]}</b><span>${kid[1].length} ${typeof kid[1][0] === 'string' ? 'products' : 'categories'}</span>`;
          b.addEventListener('click', () => go([...path, i]));
          return b;
        }));
      }
      back.disabled = history.length === 0;
      caption();
    }

    function caption() {
      const depth = path.length;
      if (depth === 0) say.innerHTML = 'You are at the top. Browse down, then try getting back up.';
      else if (showTrail) say.innerHTML = `You are <b>${depth}</b> level${depth > 1 ? 's' : ''} deep. Every level above you is <b>1 click</b> away, however you got here.`;
      else if (history.length === 0) say.innerHTML = `You are <b>${depth}</b> levels deep and arrived from a search result. <b>Back</b> leaves the shop; nothing on the page shows the way up.`;
      else say.innerHTML = `You are <b>${depth}</b> levels deep. To reach ${nameOf(nodeAt(path.slice(0, 1)))} you’d press Back up to <b>${Math.max(history.length, 1)}</b> times, if you came that way at all.`;
    }

    back.addEventListener('click', () => { if (history.length) go(history.pop(), false); });

    return (s, changed) => {
      showTrail = s.crumbs;
      trail.classList.toggle('on', s.crumbs);
      trail.inert = !s.crumbs;
      if (changed === 'land' || changed === null) { history = []; path = DEEP; }
      render();
    };
  },
});
