import { term, toggle, action } from '../kit/term.js';

const NAV = ['New in', 'Women', 'Men', 'Kids', 'Home', 'Beauty', 'Sale', 'Stores'];
// Every Tab stop between the top of the page and the first thing in <main>.
const WITHOUT = ['logo', ...NAV.map((_, i) => `nav${i}`), 'search', 'account', 'bag', 'main'];
const WITH = ['skip', 'main'];

export default term({
  hook: 'An express lane past the navigation, for people who can’t scroll past it',
  explain: [
    'A skip link is the first focusable thing on a page: a link that says “Skip to content” and jumps to `<main>`. It stays hidden until it receives keyboard focus, so mouse users never see it.',
    'Without it, a keyboard user has to Tab through every logo, menu item, search box and icon in the header on every single page load before they reach what they came for.',
  ],
  why: 'A shop with a mega menu can put 40 or more links before the content. Pressing Tab 40 times per page is the keyboard equivalent of a long, slow corridor you walk down each time you click a link. That’s why GOV.UK, GitHub and most big sites put a skip link first; press Tab on them and watch it appear.',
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
    skip: toggle({ label: 'Skip link', value: true }),
    run: action({ label: 'Tab to the article' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); align-items: start; }
        .site { position: relative; overflow: clip; padding-block-start: 0; }
        .skip { position: absolute; z-index: 3; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: var(--space-2) var(--space-4);
                border-radius: var(--radius-2); background: var(--ink); color: var(--bg); font-weight: 650; font-size: var(--step--1);
                translate: 0 -160%; transition: translate var(--dur-3) var(--ease-out); }
        .skip.f { translate: 0 0; }
        .hd { padding: var(--space-3) var(--space-4); display: grid; gap: var(--space-3); border-block-end: 1px solid var(--line); }
        .hd .r1 { display: flex; align-items: center; gap: var(--space-2); }
        .logo { font: 700 var(--step-1) / 1 var(--font-display); letter-spacing: -0.02em; margin-inline-end: auto; padding: 2px 4px; border-radius: 4px; }
        .search { flex: 0 1 140px; min-inline-size: 60px; block-size: 30px; border-radius: 99px; background: var(--surface-2); border: 1px solid var(--line); }
        .ico { inline-size: 30px; block-size: 30px; border-radius: 99px; background: var(--surface-2); flex: none; }
        .nav { display: flex; flex-wrap: wrap; gap: 2px var(--space-1); font-size: var(--step--1); }
        .nav span { padding: 2px 6px; border-radius: 4px; }
        .main { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .main h3 { font: 650 var(--step-2) / 1.1 var(--font-display); justify-self: start; padding: 0 4px; margin-inline-start: -4px; border-radius: 4px; }
        .prod { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
        .prod i { aspect-ratio: 3 / 4; border-radius: var(--radius-2); background: var(--block); }
        .prod i:first-child { background: var(--accent-soft); }
        .f { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
        .skip.f { box-shadow: 0 0 0 2px var(--ink), 0 0 0 4px var(--focus); }
        .board { display: grid; gap: var(--space-4); }
        .big { display: flex; align-items: baseline; gap: var(--space-3); }
        .big b { font: 650 var(--step-5) / .9 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; color: var(--accent-ink); }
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
        <div class="site surface" aria-hidden="true">
          <span class="skip" data-s="skip">Skip to content</span>
          <div class="hd">
            <div class="r1"><span class="logo" data-s="logo">Nord&amp;Co</span><span class="search" data-s="search"></span><span class="ico" data-s="account"></span><span class="ico" data-s="bag"></span></div>
            <div class="nav">${NAV.map((n, i) => `<span data-s="nav${i}">${n}</span>`).join('')}</div>
          </div>
          <div class="main"><h3 data-s="main">Autumn coats</h3><div class="prod"><i></i><i></i><i></i></div></div>
        </div>
        <div class="board">
          <div class="big"><b>0</b><span>key presses to reach the article</span></div>
          <div class="keys" aria-hidden="true"></div>
          <div class="bars">
            <div class="bar" data-b="without"><span>No skip link</span><i style="inline-size: 100%"></i><b>${WITHOUT.length}</b></div>
            <div class="bar" data-b="with"><span>With a skip link</span><i style="inline-size: ${(WITH.length / WITHOUT.length) * 100}%"></i><b>${WITH.length}</b></div>
          </div>
          <p class="caption" aria-live="polite"></p>
        </div>
      </div>`;
    const stops = Object.fromEntries([...stage.querySelectorAll('[data-s]')].map((el) => [el.dataset.s, el]));
    const big = stage.querySelector('.big b');
    const keys = stage.querySelector('.keys');
    const caption = stage.querySelector('.caption');
    let run = 0;
    let skip = true;

    const focus = (k) => { for (const el of Object.values(stops)) el.classList.toggle('f', el === stops[k]); };
    const reset = () => {
      run++;
      focus(null);
      big.textContent = '0';
      keys.innerHTML = '';
      stage.querySelector('[data-b="with"]').classList.toggle('on', skip);
      stage.querySelector('[data-b="without"]').classList.toggle('on', !skip);
      caption.textContent = skip
        ? 'The skip link is hidden at the top. Press “Tab to the article” to see it appear.'
        : 'No skip link: every header link stands between you and the article.';
    };
    const step = (path, i) => {
      const k = path[i];
      const isEnter = skip && k === 'main';
      focus(k);
      big.textContent = String(i + 1);
      keys.insertAdjacentHTML('beforeend', isEnter ? '<kbd class="enter">Enter</kbd>' : '<kbd>Tab</kbd>');
    };
    const finish = () => {
      caption.textContent = skip
        ? 'Tab, Enter: two keys and you’re reading. The link slides away again once focus moves on.'
        : `${WITHOUT.length} presses, on every page, before a single product. A mega menu can make it 40.`;
    };

    return (s, changed) => {
      skip = s.skip;
      reset();
      if (changed !== 'run') return;
      const path = skip ? WITH : WITHOUT;
      if (kit.reducedMotion) { path.forEach((_, i) => step(path, i)); finish(); return; }
      const me = run;
      path.forEach((_, i) => kit.after(220 + i * (skip ? 650 : 200), () => {
        if (me !== run) return;
        step(path, i);
        if (i === path.length - 1) finish();
      }));
    };
  },
});
