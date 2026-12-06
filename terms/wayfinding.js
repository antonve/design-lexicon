import { term, toggle } from '../kit/term.js';

const ICON = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  folder: 'M3 6h6l2 2h10v11H3z',
  inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5',
  gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
};
const NAV = [['home', 'Home'], ['folder', 'Projects'], ['inbox', 'Inbox'], ['doc', 'Docs'], ['gear', 'Settings']];
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export default term({
  hook: 'Every screen answers three questions: where am I, where can I go, how do I get back?',
  explain: [
    'Wayfinding is how people orient themselves inside a product, the same way signs, maps and room numbers work in an airport. Nobody reads the whole map; they glance for a "you are here" marker and the next sign.',
    'In an interface the signs are small: a highlighted item in the navigation, a page title that matches the link you clicked, visible labels on the exits, and a trail or back link that shows how you got here.',
  ],
  why: 'In an airport the gate sign matters more than the terminal map. People land deep in a product from a search result or a shared link, and decide in seconds whether they are in the right place; without cues they leave.',
  rules: [
    'Highlight the current section in the navigation, always, in every state.',
    'Make the page title repeat the words of the link that led here.',
    'Label icons in primary navigation; icon-only rails make people guess.',
    'Show a route upward: breadcrumbs, a parent link, or a clear back button.',
  ],
  related: ['breadcrumbs', 'information-architecture', 'tab-bar-sidebar-top-nav', 'information-scent', 'back-behaviour'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .pin { transform-origin: 104px 52px; transition: translate .35s var(--ease-spring); }
      :host(:hover) .pin { translate: 0 -4px; }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="10" width="140" height="80" rx="8" stroke-width="1.5"/>
    <g class="fill-muted"><rect x="20" y="20" width="34" height="24" rx="3"/><rect x="62" y="20" width="22" height="24" rx="3"/>
      <rect x="20" y="52" width="22" height="28" rx="3"/><rect x="118" y="20" width="22" height="60" rx="3"/><rect x="50" y="60" width="44" height="20" rx="3"/></g>
    <path class="stroke-accent" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round" d="M30 92 V50 H58 V52 H104"/>
    <ellipse class="fill-accent-soft" cx="104" cy="54" rx="9" ry="3.5"/>
    <g class="pin"><path class="fill-accent" d="M104 54 C96 44 93 39 93 34 a11 11 0 0 1 22 0 C115 39 112 44 104 54z"/>
      <circle class="fill-surface" cx="104" cy="34" r="4.5"/></g>
  </svg>`,
  thumbAlt: 'A floor plan with a dotted route ending at a large map pin marking the current spot',

  controls: {
    here: toggle({ label: 'Mark the current page', value: false }),
    exits: toggle({ label: 'Label the exits', value: false }),
    trail: toggle({ label: 'Show the way back', value: false }),
  },

  spot: {
    scene: 'You open a shared link and land deep inside a project tool',
    broken: { here: false, exits: false, trail: true },
    fixed: { here: true, exits: true, trail: true },
    answer: 'Nothing marks the current page and the sidebar is five unlabelled icons, so you cannot tell where you are or where you could go. Highlight the current section, title the page and label the exits.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, ol, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); align-items: center; }
        .app { display: grid; grid-template-columns: auto 1fr; min-block-size: 280px; border-radius: var(--radius-4);
               background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: hidden; }
        .rail { display: grid; align-content: start; gap: 2px; padding: var(--space-3) var(--space-2); background: var(--surface-2); border-inline-end: 1px solid var(--line); }
        .rail span { display: flex; align-items: center; gap: 0; padding: var(--space-2); border-radius: var(--radius-2); color: var(--ink-muted); position: relative;
                     transition: background var(--dur-3) var(--ease-out), color var(--dur-3), gap var(--dur-3) var(--ease-out); }
        .rail svg { inline-size: 20px; block-size: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
        .rail em { font: 500 var(--step--1) / 1 var(--font-ui); font-style: normal; white-space: nowrap; overflow: hidden;
                   max-inline-size: 0; opacity: 0; transition: max-inline-size var(--dur-4) var(--ease-out), opacity var(--dur-3); }
        .exits .rail span { gap: var(--space-2); }
        .exits .rail em { max-inline-size: 9ch; opacity: 1; }
        .here .rail .cur { background: var(--accent-soft); color: var(--accent-ink); }
        .here .rail .cur::before { content: ''; position: absolute; inset-inline-start: calc(-1 * var(--space-2)); inset-block: 6px; inline-size: 3px; border-radius: 0 3px 3px 0; background: var(--accent); }
        .main { padding: var(--space-4); display: grid; align-content: start; gap: var(--space-3); min-inline-size: 0; }
        .fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows var(--dur-4) var(--ease-out), opacity var(--dur-3); }
        .fold > * { overflow: hidden; min-block-size: 0; }
        .trail .fold.crumbs, .here .fold.head { grid-template-rows: 1fr; opacity: 1; }
        .crumbs ol { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 4px; font-size: var(--step--1); color: var(--ink-muted); }
        .crumbs li + li::before { content: '›'; margin-inline-end: 4px; color: var(--ink-faint); }
        .crumbs li:not(:last-child) { color: var(--accent-ink); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: color-mix(in oklch, var(--accent) 40%, transparent); }
        .crumbs li:last-child { color: var(--ink); }
        .head h3 { font: 650 var(--step-2) / 1.1 var(--font-display); }
        .head p { font-size: var(--step--1); color: var(--ink-muted); }
        .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
        .cards i { display: block; block-size: 48px; border-radius: var(--radius-2); background: var(--block); }
        .score { display: grid; gap: var(--space-3); }
        .q { display: grid; grid-template-columns: auto 1fr; gap: 2px var(--space-3); align-items: center; }
        .q b { grid-row: span 2; inline-size: 36px; block-size: 36px; border-radius: 99px; display: grid; place-items: center;
               font: 700 var(--step-1) / 1 var(--font-ui); color: var(--danger); background: color-mix(in oklch, var(--danger) 14%, transparent);
               transition: background var(--dur-3), color var(--dur-3), scale var(--dur-3) var(--ease-spring); }
        .q.yes b { color: var(--success); background: color-mix(in oklch, var(--success) 16%, transparent); scale: 1.08; }
        .q strong { font: 600 var(--step-0) / 1.2 var(--font-ui); }
        .q span { font-size: var(--step--1); color: var(--ink-muted); }
        .tally { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .tally small { font: var(--text-label); color: var(--ink-muted); margin-inline-start: var(--space-2); }
      </style>
      <div class="wrap">
        <div class="app" aria-label="A page deep inside a project tool" role="img">
          <nav class="rail">${NAV.map(([i, l], k) => `<span class="${k === 1 ? 'cur' : ''}">${svg(ICON[i])}<em>${l}</em></span>`).join('')}</nav>
          <div class="main">
            <div class="fold crumbs"><ol><li>Projects</li><li>Apollo</li><li>Q3 roadmap</li></ol></div>
            <div class="fold head"><div><h3>Q3 roadmap</h3><p>Apollo · updated 2 days ago</p></div></div>
            <div class="lines"><i></i><i></i><i style="--w:72%"></i></div>
            <div class="cards"><i></i><i></i><i></i></div>
            <div class="lines"><i></i><i style="--w:55%"></i></div>
          </div>
        </div>
        <div class="score"${kit.quiz ? ' hidden' : ''}>
          <p class="tally"><span class="n">0</span>/3<small>questions answered at a glance</small></p>
          <div class="q" data-k="here"><b aria-hidden="true">?</b><strong>Where am I?</strong><span class="why"></span></div>
          <div class="q" data-k="exits"><b aria-hidden="true">?</b><strong>Where can I go?</strong><span class="why"></span></div>
          <div class="q" data-k="trail"><b aria-hidden="true">?</b><strong>How do I get back?</strong><span class="why"></span></div>
        </div>
      </div>`;
    const app = stage.querySelector('.app');
    const n = stage.querySelector('.n');
    const WHY = {
      here: ['Nothing is lit up and there is no title.', 'Projects is lit; the title says Q3 roadmap.'],
      exits: ['Five mystery icons. You would have to hover each one.', 'Every exit is labelled.'],
      trail: ['No route upward; only the browser’s Back.', 'Projects › Apollo, one click each.'],
    };

    return (s) => {
      let yes = 0;
      for (const q of stage.querySelectorAll('.q')) {
        const on = s[q.dataset.k];
        yes += on ? 1 : 0;
        app.classList.toggle(q.dataset.k, on);
        q.classList.toggle('yes', on);
        q.querySelector('b').textContent = on ? '✓' : '?';
        q.querySelector('.why').textContent = WHY[q.dataset.k][on ? 1 : 0];
      }
      n.textContent = String(yes);
    };
  },
});
