import { term, choice } from '../kit/term.js';

const ART = {
  first: `<svg viewBox="0 0 120 84" aria-hidden="true"><rect x="14" y="22" width="92" height="56" rx="10" class="soft"/><path d="M14 32 a10 10 0 0 1 10-10 h22 l8 8 h42 a10 10 0 0 1 10 10" class="line"/><circle cx="60" cy="52" r="14" class="acc"/><path d="M60 45 v14 M53 52 h14" class="plus"/><path d="M96 8 l2 6 6 2 -6 2 -2 6 -2-6 -6-2 6-2z" class="acc"/></svg>`,
  search: `<svg viewBox="0 0 120 84" aria-hidden="true"><circle cx="52" cy="38" r="22" class="soft"/><circle cx="52" cy="38" r="22" class="line"/><path d="M68 54 l18 18" class="line thick"/><path d="M45 32 q7-8 14 0 q0 6-7 8 v4" class="line"/><circle cx="52" cy="50" r="2" class="dot"/></svg>`,
  done: `<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M18 50 h22 l6 10 h28 l6-10 h22 v18 a8 8 0 0 1 -8 8 h-68 a8 8 0 0 1 -8-8z" class="soft"/><path d="M18 50 l12-26 h60 l12 26" class="line"/><circle cx="60" cy="30" r="15" class="acc"/><path d="M53 30 l5 5 9-10" class="plus"/></svg>`,
};

const SCENES = {
  first: {
    title: 'Projects', search: false,
    bare: 'No data',
    head: 'Start your first project',
    body: 'Projects keep files, tasks and people in one place. Most teams start with one per client.',
    cta: 'Create a project', alt: 'Import a CSV',
    caption: { bare: 'A new user’s first screen, and it says “No data”. Is it broken? What now?', good: 'Explains what goes here, why you want it, and gives one button to get there.' },
  },
  search: {
    title: 'Projects', search: 'kubernets migration',
    bare: '0 results',
    head: 'Nothing matches “kubernets migration”',
    body: 'Did you mean “kubernetes”? Or search across all workspaces.',
    cta: 'Search “kubernetes”', alt: 'Clear search',
    caption: { bare: 'A dead end: no hint whether the typo, the filter or the data is to blame.', good: 'Names the query, suggests the likely fix, and offers a way back.' },
  },
  done: {
    title: 'Inbox', search: false,
    bare: 'No items',
    head: 'You’re all caught up',
    body: 'New mentions and review requests will land here. Enjoy the quiet.',
    cta: 'View archive', alt: null,
    caption: { bare: 'Is it empty because you’re done, or because sync failed? It can’t tell you.', good: 'Empty is good news here, so it says so, and celebrates a little.' },
  },
};
const ROWS = [['Brand refresh', 'Due Fri · 4 people'], ['Spring campaign', '12 tasks · 2 people'], ['Website v3', 'Kickoff Monday']];

export default term({
  hook: 'An empty screen is a first impression: say what goes here and how to fill it',
  explain: [
    'An empty state is what a screen shows when there is nothing to show yet: a brand-new account, a search with no matches, an inbox you’ve cleared.',
    'A good one does three jobs: says what would normally be here, why it’s empty right now, and offers the one action that fills it.',
  ],
  why: '“No data” on a new account reads as broken, and people leave before they ever see the product work. That’s why tools like project trackers and mail apps put a friendly illustration and a single bold button where your content will be.',
  rules: [
    'Write a headline, one sentence and one primary action.',
    'Tell apart first use, no results and all done; each needs its own message.',
    'On no results, show the query and a way to widen it.',
    'Keep the page layout, so the empty state sits where content will appear.',
  ],
  related: ['onboarding-ftue', 'microcopy', 'action-led-button-labels', 'search-filters-facets', 'loading-states-skeleton-screens'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .spark { transform-box: fill-box; transform-origin: center; transition: transform .5s var(--ease-spring); }
      :host(:hover) .spark, :host(:focus-within) .spark { transform: rotate(90deg) scale(1.3); }
    </style>
    <rect class="fill-surface stroke-muted" x="20.5" y="8.5" width="119" height="83" rx="8"/>
    <rect class="stroke-muted" x="56" y="22" width="48" height="32" rx="6" stroke-width="1.5" stroke-dasharray="4 3"/>
    <path class="stroke-accent" d="M80 31 v14 M73 38 h14" stroke-width="2.5" stroke-linecap="round"/>
    <path class="fill-accent spark" d="M112 16 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z"/>
    <rect class="fill-muted" x="52" y="62" width="56" height="5" rx="2.5"/>
    <rect class="fill-accent" x="60" y="73" width="40" height="11" rx="5.5"/>
  </svg>`,
  thumbAlt: 'A blank panel holding only a dashed outline with a plus, one line of text and a single bright button',

  controls: {
    scene: choice({ label: 'Situation', options: { first: 'First use', search: 'No results', done: 'All done' }, value: 'first' }),
    style: choice({ label: 'Design', options: { bare: 'Bare', good: 'Designed' }, value: 'good' }),
  },

  spot: {
    scene: 'The projects page of a brand-new account',
    broken: { scene: 'first', style: 'bare' },
    fixed: { scene: 'first', style: 'good' },
    answer: 'A new user sees “No data”, which reads as broken and offers no way forward. Say what will live here, why it is empty, and give one button that fills it.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .app { display: grid; grid-template-rows: auto auto 1fr; min-block-size: 300px; overflow: hidden; }
        .bar { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .bar h3 { font: 650 var(--step-1) / 1.2 var(--font-display); flex: 1; }
        .new { min-block-size: 36px; font-size: var(--step--1); }
        .q { margin: var(--space-3) var(--space-4) 0; display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-3); min-block-size: 38px;
             border-radius: var(--radius-2); background: var(--surface-2); font-size: var(--step--1); }
        .q[hidden] { display: none; }
        .q svg { inline-size: 16px; flex: none; }
        .q span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .x { border: 0; background: none; color: var(--ink-muted); cursor: pointer; min-block-size: 32px; min-inline-size: 32px; border-radius: 99px; }
        .body { display: grid; place-items: center; padding: var(--space-5) var(--space-4); }
        .bare { color: var(--ink-faint); font-size: var(--step--1); }
        .empty { display: grid; justify-items: center; text-align: center; gap: var(--space-2); max-inline-size: 34ch; animation: in var(--dur-4) var(--ease-out); }
        @keyframes in { from { opacity: 0; translate: 0 8px; } }
        .empty svg { inline-size: 120px; margin-block-end: var(--space-2); }
        .empty .soft { fill: var(--accent-soft); } .empty .acc { fill: var(--accent); }
        .empty .line { fill: none; stroke: var(--accent-ink); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .empty .thick { stroke-width: 6; } .empty .dot { fill: var(--accent-ink); }
        .empty .plus { fill: none; stroke: var(--on-accent); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
        .empty h4 { font: 650 var(--step-1) / 1.25 var(--font-display); text-wrap: balance; }
        .empty p { color: var(--ink-muted); font-size: var(--step--1); text-wrap: balance; }
        .acts { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); margin-block-start: var(--space-3); }
        .link { border: 0; background: none; color: var(--accent-ink); font-weight: 600; cursor: pointer; min-block-size: 44px; text-decoration: underline; text-underline-offset: 3px; }
        .list { align-self: start; display: grid; padding: var(--space-2) var(--space-4); }
        .list > div { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) 0; border-block-end: 1px solid var(--line);
                      animation: in var(--dur-3) var(--ease-out) backwards; }
        .list > div:nth-child(2) { animation-delay: 60ms; } .list > div:nth-child(3) { animation-delay: 120ms; }
        .list .avatar { border-radius: var(--radius-2); }
        .list b { display: block; font-weight: 600; } .list small { color: var(--ink-muted); font-size: var(--step--1); }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="app surface">
        <div class="bar"><h3></h3><button class="btn secondary new">+ New</button></div>
        <div class="q" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3 3" stroke="currentColor" stroke-width="1.6"/></svg><span></span><button class="x" aria-label="Clear search">✕</button></div>
        <div class="body"></div>
      </div>
      <p class="caption"></p>`;
    const [title, q, qText, body, caption] = ['.bar h3', '.q', '.q span', '.body', '.caption'].map((x) => stage.querySelector(x));
    let state = null;

    const fill = (rows, query = '') => {
      body.innerHTML = `<div class="list">${rows.map(([n, m]) => `<div><span class="avatar"></span><span><b>${n}</b><small>${m}</small></span></div>`).join('')}</div>`;
      q.hidden = !query;
      qText.textContent = query;
      caption.textContent = 'That’s the empty state doing its job: it got you out of it. Change a control to see it again.';
    };
    const render = () => {
      const sc = SCENES[state.scene];
      title.textContent = sc.title;
      q.hidden = !sc.search;
      qText.textContent = sc.search || '';
      if (state.style === 'bare') {
        body.innerHTML = `<p class="bare">${sc.bare}</p>`;
      } else {
        body.innerHTML = `<div class="empty">${ART[state.scene]}<h4></h4><p></p>
          <div class="acts"><button class="btn go"></button>${sc.alt ? '<button class="link alt"></button>' : ''}</div></div>`;
        body.querySelector('h4').textContent = sc.head;
        body.querySelector('p').textContent = sc.body;
        body.querySelector('.go').textContent = sc.cta;
        body.querySelector('.go').addEventListener('click', () => (state.scene === 'search'
          ? fill([['Kubernetes migration', 'In progress · 3 people'], ['Kubernetes cost review', 'Done in March']], 'kubernetes')
          : fill(state.scene === 'done' ? [['Re: launch copy', 'Archived yesterday'], ['Review request: header', 'Archived Tue']] : ROWS)));
        // Secondary actions: "Import a CSV" fills the list; "Clear search" does what the ✕ does.
        const alt = body.querySelector('.alt');
        if (alt) { alt.textContent = sc.alt; alt.addEventListener('click', () => fill(ROWS)); }
      }
      caption.textContent = sc.caption[state.style];
    };
    stage.querySelector('.new').addEventListener('click', () => fill(ROWS));
    stage.querySelector('.x').addEventListener('click', () => fill(ROWS));

    return (s) => { state = s; render(); };
  },
});
