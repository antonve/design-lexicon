import { term, toggle, action } from '../kit/term.js';

const NAV = ['New in', 'Women', 'Men', 'Kids', 'Home', 'Beauty', 'Sale', 'Stores'];
const COATS = ['Wool overcoat', 'Rain mac', 'Puffer jacket'];
// Every Tab stop between the top of the page and the first thing in <main> (used by "Play it for me").
const WITHOUT = ['logo', ...NAV.map((_, i) => `nav${i}`), 'search', 'account', 'bag', 'coat0'];
const WITH = ['skip', 'main'];

export default term({
  hook: 'An express lane past the navigation, for people who can’t scroll past it',
  explain: [
    'A skip link is the first focusable thing on a page: a link that says “Skip to content” and jumps to `<main>`. It stays hidden until it receives keyboard focus, so mouse users never see it.',
    'Without it, a keyboard user has to Tab through every logo, menu item, search box and icon in the header on every single page load before they reach what they came for.',
  ],
  why: 'A shop with a mega menu can put 40 links before the content, and a keyboard user Tabs through all of them on every page. That’s why GOV.UK and GitHub put a skip link first: press Tab there and watch it appear.',
  rules: [
    'Make it the very first focusable element in the page.',
    'Point it at `<main>` (give main `id="main"` and `tabindex="-1"`).',
    'Hide it off-screen, never with `display: none`, and show it on `:focus`.',
    'When visible, make it big and high contrast; it’s a real control.',
  ],
  related: ['keyboard-navigation-tab-order', 'semantic-html', 'focus-rings', 'tab-bar-sidebar-top-nav', 'wayfinding'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .arc { stroke-dasharray: 170; stroke-dashoffset: 0; transition: stroke-dashoffset .7s var(--ease-out); }
      :host(:hover) .arc, :host(:focus-within) .arc { stroke-dashoffset: 170; }
    </style>
    <g class="fill-muted">
      <rect x="34" y="62" width="9" height="9" rx="2"/><rect x="47" y="62" width="9" height="9" rx="2"/><rect x="60" y="62" width="9" height="9" rx="2"/>
      <rect x="73" y="62" width="9" height="9" rx="2"/><rect x="86" y="62" width="9" height="9" rx="2"/><rect x="99" y="62" width="9" height="9" rx="2"/>
    </g>
    <rect class="fill-accent" x="10" y="58" width="16" height="17" rx="4"/>
    <rect class="fill-ink" x="118" y="48" width="32" height="38" rx="5"/>
    <rect class="fill-surface" x="124" y="56" width="20" height="4" rx="2"/><rect class="fill-surface" x="124" y="64" width="14" height="3" rx="1.5" opacity=".7"/>
    <path class="arc stroke-accent" d="M18 54 C 40 6, 110 6, 132 42" stroke-width="3.5" stroke-linecap="round"/>
    <path class="fill-accent" d="M126 40 l9 7 1-11 Z"/>
  </svg>`,
  thumbAlt: 'An arc arrow leaps from a small first square over a row of little squares and lands on a big content block',

  controls: {
    skip: toggle({ label: 'Skip link', value: false }),
    run: action({ label: 'Play it for me' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); align-items: start; }
        .site { position: relative; overflow: clip; padding-block-start: 0; }
        .site a { color: inherit; text-decoration: none; }
        .skip { position: absolute; z-index: 3; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: var(--space-2) var(--space-4);
                border-radius: var(--radius-2); background: var(--ink); color: var(--bg); font-weight: 650; font-size: var(--step--1);
                translate: 0 -160%; transition: translate var(--dur-3) var(--ease-out); }
        .site .skip { color: var(--bg); }
        .skip:focus, .skip.f { translate: 0 0; }
        .hd { padding: var(--space-3) var(--space-4); display: grid; gap: var(--space-3); border-block-end: 1px solid var(--line); }
        .hd .r1 { display: flex; align-items: center; gap: var(--space-2); }
        .logo { font: 700 var(--step-1) / 1 var(--font-display); letter-spacing: -0.02em; margin-inline-end: auto; padding: 2px 4px; border-radius: 4px; }
        .search { flex: 0 1 140px; min-inline-size: 60px; block-size: 30px; padding-inline: var(--space-3); border-radius: 99px; background: var(--surface-2);
                  border: 1px solid var(--line); font-size: var(--step--1); }
        .ico { inline-size: 30px; block-size: 30px; padding: 0; border: 0; border-radius: 99px; background: var(--surface-2); flex: none; cursor: pointer; }
        .nav { display: flex; flex-wrap: wrap; gap: 2px var(--space-1); font-size: var(--step--1); }
        .nav a { padding: 2px 6px; border-radius: 4px; }
        .main { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .main h3 { font: 650 var(--step-2) / 1.1 var(--font-display); justify-self: start; padding: 0 4px; margin-inline-start: -4px; border-radius: 4px; }
        .prod { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
        .prod a { aspect-ratio: 3 / 4; border-radius: var(--radius-2); background: var(--block); }
        .prod a:first-child { background: var(--accent-soft); }
        .f { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
        .skip.f { box-shadow: 0 0 0 2px var(--ink), 0 0 0 4px var(--focus); }
        .board { display: grid; gap: var(--space-4); }
        .big { display: flex; align-items: baseline; gap: var(--space-3); }
        .big b { font: 650 var(--step-5) / .9 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; color: var(--accent-ink); }
        .big b.done { color: var(--success); }
        .big span { color: var(--ink-muted); font-size: var(--step--1); }
        .keys { display: flex; flex-wrap: wrap; gap: 4px; min-block-size: 26px; }
        kbd { font: 600 11px / 1 var(--font-mono); padding: 5px 6px; border: 1px solid var(--line-strong); border-block-end-width: 2px; border-radius: 4px;
              background: var(--surface); color: var(--ink-muted); animation: pop var(--dur-2) var(--ease-out); }
        kbd.enter { color: var(--accent-ink); border-color: var(--accent); }
        @keyframes pop { from { scale: .6; opacity: 0; } }
        .bars { display: grid; gap: var(--space-2); font-size: var(--step--1); }
        .bar { display: grid; grid-template-columns: 9.5em 1fr 2em; gap: var(--space-2); align-items: center; color: var(--ink-muted); }
        .bar i { block-size: 10px; border-radius: 99px; background: var(--block); }
        .bar.on i { background: var(--accent); }
        .bar b { color: var(--ink); text-align: end; font-variant-numeric: tabular-nums; }
        .caption { text-align: start; }
      </style>
      <div class="wrap">
        <section class="site surface" aria-label="Practice shop page">
          <a class="skip" href="#coats" data-s="skip">Skip to content</a>
          <div class="hd">
            <div class="r1"><a class="logo" href="#" data-s="logo">Nord&amp;Co</a><input class="search" type="search" aria-label="Search the shop" data-s="search" autocomplete="off"><button type="button" class="ico" aria-label="Account" data-s="account"></button><button type="button" class="ico" aria-label="Bag" data-s="bag"></button></div>
            <nav class="nav" aria-label="Shop departments">${NAV.map((n, i) => `<a href="#" data-s="nav${i}">${n}</a>`).join('')}</nav>
          </div>
          <div class="main"><h3 tabindex="-1" data-s="main">Autumn coats</h3><div class="prod">${COATS.map((c, i) => `<a href="#" aria-label="${c}" data-s="coat${i}"></a>`).join('')}</div></div>
        </section>
        <div class="board">
          <div class="big"><b>0</b><span>key presses to reach the coats</span></div>
          <div class="keys" aria-hidden="true"></div>
          <div class="bars">
            <div class="bar" data-b="without"><span>No skip link</span><i style="inline-size: 100%"></i><b>${WITHOUT.length}</b></div>
            <div class="bar" data-b="with"><span>With a skip link</span><i style="inline-size: ${(WITH.length / WITHOUT.length) * 100}%"></i><b>${WITH.length}</b></div>
          </div>
          <p class="caption" aria-live="polite"></p>
        </div>
      </div>`;
    const site = stage.querySelector('.site');
    const skipEl = stage.querySelector('.skip');
    const main = stage.querySelector('.main');
    const stops = Object.fromEntries([...stage.querySelectorAll('[data-s]')].map((el) => [el.dataset.s, el]));
    const big = stage.querySelector('.big b');
    const keys = stage.querySelector('.keys');
    const caption = stage.querySelector('.caption');
    let run = 0;
    let skip = false;
    let presses = 0;
    let done = false;
    let pointer = false;

    const focus = (k) => { for (const el of Object.values(stops)) el.classList.toggle('f', el === stops[k]); };
    const press = (enter) => {
      presses++;
      big.textContent = String(presses);
      keys.insertAdjacentHTML('beforeend', enter ? '<kbd class="enter">Enter</kbd>' : '<kbd>Tab</kbd>');
    };
    const clear = () => { presses = 0; done = false; big.textContent = '0'; big.classList.remove('done'); keys.innerHTML = ''; };
    const intro = () => {
      caption.textContent = skip
        ? 'Press Tab once to step into the page: a hidden link appears. Press Enter on it. No keyboard? Press “Play it for me”.'
        : 'Press Tab to step into the page and keep pressing until you reach a coat. No keyboard? Press “Play it for me”.';
    };
    const finish = () => {
      done = true;
      big.classList.add('done');
      caption.textContent = presses <= WITH.length
        ? `${presses} key presses and you’re at the coats. The link slides away again once focus moves on.`
        : `${presses} presses, on every page, before a single coat. A mega menu can make it 40.`;
    };

    // The reader's own keyboard does the counting.
    site.addEventListener('pointerdown', () => { pointer = true; });
    site.addEventListener('focusin', (e) => {
      focus(null);
      if (!site.contains(e.relatedTarget)) { run++; clear(); if (!pointer) press(false); }
      pointer = false;
      if (!done && presses && main.contains(e.target)) finish();
    });
    site.addEventListener('keydown', (e) => {
      if (done) return;
      if (e.key === 'Tab') press(false);
      else if (e.key === 'Enter' && e.target === skipEl) press(true);
    });
    site.addEventListener('click', (e) => {
      if (!e.target.closest('a')) return;
      e.preventDefault();
      if (e.target === skipEl) stops.main.focus();
    });

    return (s, changed) => {
      skip = s.skip;
      skipEl.hidden = !skip;
      run++;
      focus(null);
      clear();
      stage.querySelector('[data-b="with"]').classList.toggle('on', skip);
      stage.querySelector('[data-b="without"]').classList.toggle('on', !skip);
      intro();
      if (changed !== 'run') return;
      const path = skip ? WITH : WITHOUT;
      const step = (i) => { focus(path[i]); press(skip && path[i] === 'main'); };
      if (kit.reducedMotion) { path.forEach((_, i) => step(i)); finish(); return; }
      const me = run;
      path.forEach((_, i) => kit.after(220 + i * (skip ? 650 : 200), () => {
        if (me !== run) return;
        step(i);
        if (i === path.length - 1) finish();
      }));
    };
  },
});
