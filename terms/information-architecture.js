import { term, choice } from '../kit/term.js';

// The same 12 settings pages, organised three ways. Only the grouping and the labels change.
const STRUCTURES = {
  task: {
    note: 'grouped by what people came to do',
    groups: {
      Billing: ['Change plan', 'Payment card', 'Invoices'],
      People: ['Invite teammate', 'Remove member', 'Roles'],
      Account: ['Password', 'Email alerts', 'Delete account'],
      Integrations: ['Calendar sync', 'API keys', 'Export data'],
    },
  },
  team: {
    note: 'grouped by which department built it',
    groups: {
      Finance: ['Invoices', 'Payment card'],
      Growth: ['Change plan', 'Email alerts'],
      'Customer success': ['Invite teammate', 'Remove member'],
      Platform: ['API keys', 'Calendar sync', 'Export data'],
      'Trust & safety': ['Password', 'Roles'],
      Legal: ['Delete account'],
    },
  },
  flat: {
    note: 'no groups at all',
    groups: {
      Settings: ['API keys', 'Calendar sync', 'Change plan', 'Delete account', 'Email alerts', 'Export data',
        'Invite teammate', 'Invoices', 'Password', 'Payment card', 'Remove member', 'Roles'],
    },
  },
};

const TASKS = { card: 'Payment card', invite: 'Invite teammate', export: 'Export data' };

export default term({
  hook: 'Decide where everything lives and what it is called before you draw a single screen',
  explain: [
    'Information architecture (IA) is the structure behind the screens: which things exist, how they are grouped, and what each group is called. It is the sitemap, the menu labels and the hierarchy, before any visual design.',
    'Good IA groups content the way users think about it, not the way the company is organised. Card sorting (asking people to group items themselves) and tree testing (asking them to find things in a bare outline) are the two cheap ways to check it.',
  ],
  why: 'When settings mirror the org chart, people open Finance, then Platform, then give up and email support. Every page that hides "Change plan" under a department name pays for it in tickets.',
  rules: [
    'Group by user task, never by internal team or database table.',
    'Keep top-level groups to about 4–7 so each label can be read in one glance.',
    'Name groups with words users would type, then test them with a tree test.',
    'Put each item in exactly one obvious place; cross-link instead of duplicating.',
  ],
  related: ['wayfinding', 'mental-models', 'information-scent', 'millers-law', 'tab-bar-sidebar-top-nav'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .branch { transition: stroke-width .3s var(--ease-out); }
      :host(:hover) .branch { stroke-width: 3.5; }
    </style>
    <g class="stroke-muted" stroke-width="2" stroke-linecap="round">
      <path d="M80 26 V36 M30 36 H130 M30 36 V48 M130 36 V48 M80 36 V48"/>
      <path d="M30 60 V68 M18 68 H42 M18 68 V76 M42 68 V76 M130 60 V68 M118 68 H142 M118 68 V76 M142 68 V76"/>
    </g>
    <path class="stroke-accent branch" stroke-width="2.5" stroke-linecap="round" d="M80 26 V36 M80 36 V48 M80 60 V68 M68 68 H92 M68 68 V76 M92 68 V76"/>
    <rect class="fill-ink" x="62" y="10" width="36" height="16" rx="4"/>
    <rect class="fill-muted" x="14" y="48" width="32" height="12" rx="3"/>
    <rect class="fill-accent" x="64" y="48" width="32" height="12" rx="3"/>
    <rect class="fill-muted" x="114" y="48" width="32" height="12" rx="3"/>
    <g class="fill-muted"><rect x="10" y="76" width="16" height="12" rx="3"/><rect x="34" y="76" width="16" height="12" rx="3"/>
      <rect x="110" y="76" width="16" height="12" rx="3"/><rect x="134" y="76" width="16" height="12" rx="3"/></g>
    <g class="fill-accent-soft"><rect x="60" y="76" width="16" height="12" rx="3"/></g>
    <rect class="fill-accent" x="84" y="76" width="16" height="12" rx="3"/>
  </svg>`,
  thumbAlt: 'A tree diagram: one root splits into three groups, each with two leaves; one path from root to leaf is highlighted',

  controls: {
    structure: choice({ label: 'Organise by', options: { task: 'User task', team: 'Org chart', flat: 'Nothing' }, value: 'team' }),
    find: choice({ label: 'Find', options: { card: 'Payment card', invite: 'Invite', export: 'Export data' }, value: 'invite' }),
  },

  spot: {
    scene: 'A workspace settings page; you want to invite a teammate',
    broken: { structure: 'team', find: 'invite' },
    fixed: { structure: 'task', find: 'invite' },
    answer: 'The settings are grouped by the department that built them, so “Invite teammate” hides under Customer success. Group by what people came to do: Billing, People, Account.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2) var(--space-4); }
        .title { font: 600 var(--step-1) / 1.2 var(--font-display); }
        .quest { font: var(--text-label); line-height: 1.8; color: var(--ink-muted); }
        .quest b { color: var(--accent-ink); padding: 2px 10px; margin-inline: 2px; border-radius: 99px; background: var(--accent-soft); white-space: nowrap; }
        .groups { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr)); }
        .group { padding: var(--space-2); border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line);
                 display: grid; gap: var(--space-1); align-content: start;
                 animation: drop var(--dur-4) var(--ease-out) both; animation-delay: calc(var(--i) * 45ms); }
        .gh { inline-size: 100%; min-block-size: 40px; display: flex; justify-content: space-between; align-items: center; gap: var(--space-2);
              padding: 0 var(--space-2); border: 0; border-radius: var(--radius-2); background: none; cursor: pointer; text-align: start;
              font: 600 var(--step--1) / 1.2 var(--font-ui); color: var(--ink); }
        .gh:hover { background: var(--surface-2); }
        .gh span:last-child { font-weight: 500; color: var(--ink-faint); }
        .group:not(.open) ul { display: none; }
        .group.miss { opacity: .6; }
        .group.miss .gh span:first-child { text-decoration: line-through; text-decoration-color: var(--ink-faint); }
        .item { inline-size: 100%; border: 0; background: none; text-align: start; font: inherit; color: inherit; cursor: pointer; }
        .group.flat { grid-column: 1 / -1; }
        .group.flat ul { columns: 2 140px; column-gap: var(--space-3); }
        .group.flat li { break-inside: avoid; margin-block-end: 2px; }
        .group.hit { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent), var(--shadow-1); }
        .group.hit .gh { color: var(--accent-ink); }
        ul { list-style: none; padding: 0; display: grid; gap: 2px; }
        li { padding: 5px var(--space-2); border-radius: var(--radius-1); font-size: var(--step--1); color: var(--ink-muted); }
        li.hit { background: var(--accent); color: var(--on-accent); font-weight: 600; }
        li.miss { color: var(--ink-faint); text-decoration: line-through; }
        .say { margin: 0; max-inline-size: 60ch; text-align: start; min-block-size: 2.6em; }
        .say b { color: var(--ink); }
        .meter { display: flex; gap: var(--space-5); flex-wrap: wrap; }
        .meter div { display: grid; gap: 2px; }
        .meter dt, .meter dd { margin: 0; }
        .meter dd { font: 650 var(--step-2) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .meter dd.bad { color: var(--danger); } .meter dd.ok { color: var(--success); }
        .meter dd.clicks { color: var(--accent-ink); }
        .meter dt { font: var(--text-label); color: var(--ink-muted); }
        @keyframes drop { from { opacity: 0; translate: 0 6px; } }
      </style>
      <div class="wrap">
        <div class="top">
          <p class="title">Workspace settings</p>
          <p class="quest">Where would you look for <b class="target"></b>?</p>
        </div>
        <div class="groups"></div>
        <dl class="meter">
          <div><dt>Top-level choices</dt><dd class="n"></dd></div>
          <div><dt>Label predicts the answer</dt><dd class="pred"></dd></div>
          <div><dt>Your clicks</dt><dd class="clicks">0</dd></div>
        </dl>
        <p class="say caption" aria-live="polite"></p>
      </div>`;
    const groupsEl = stage.querySelector('.groups');
    const target = stage.querySelector('.target');
    const n = stage.querySelector('.n');
    const pred = stage.querySelector('.pred');
    const say = stage.querySelector('.say');
    const clicksEl = stage.querySelector('.clicks');
    let structure = 'team', want = '', clicks = 0, found = false;

    // A tree test: only the group labels show. The reader opens the group they would try, and we count the clicks.
    groupsEl.addEventListener('click', (e) => {
      if (found) return;
      const { groups, note } = STRUCTURES[structure];
      const item = e.target.closest('.item');
      if (structure === 'flat') {
        if (!item) return;
        clicks += 1;
        clicksEl.textContent = clicks;
        if (item.textContent !== want) { item.parentElement.classList.add('miss'); say.textContent = `Not ${item.textContent}. Keep reading.`; return; }
        found = true;
        item.parentElement.classList.add('hit');
        const pos = groups.Settings.indexOf(want) + 1;
        say.innerHTML = `Same 12 pages, ${note}. <b>${want}</b> is item ${pos} of 12: you read the list until you hit it.`;
        return;
      }
      const head = e.target.closest('.gh');
      if (!head) return;
      const g = head.closest('.group');
      if (g.classList.contains('open')) return;
      clicks += 1;
      clicksEl.textContent = clicks;
      g.classList.add('open');
      head.setAttribute('aria-expanded', 'true');
      const label = head.firstElementChild.textContent;
      if (!groups[label].includes(want)) { g.classList.add('miss'); say.innerHTML = `Not under <b>${label}</b>. Where next?`; return; }
      found = true;
      g.classList.add('hit');
      g.querySelector(`[data-it="${want}"]`).parentElement.classList.add('hit');
      const tries = `${clicks} click${clicks > 1 ? 's' : ''}`;
      say.innerHTML = structure === 'task'
        ? `Found <b>${want}</b> under <b>${label}</b> in ${tries}. Same 12 pages, ${note}: the label tells you before you click.`
        : `Found <b>${want}</b> under <b>${label}</b> in ${tries}. Same 12 pages, ${note}. Customers don't know your org chart.`;
    });

    return (s) => {
      structure = s.structure;
      want = TASKS[s.find];
      clicks = 0; found = false;
      clicksEl.textContent = '0';
      const { groups } = STRUCTURES[s.structure];
      const flat = s.structure === 'flat';
      target.textContent = want;
      groupsEl.replaceChildren(...Object.entries(groups).map(([label, items], i) => {
        const g = make(stage, 'section', `group${flat ? ' flat open' : ''}`);
        g.style.setProperty('--i', i);
        const list = `<ul>${items.map((it) => `<li>${flat ? `<button class="item" type="button">${it}</button>` : `<span data-it="${it}">${it}</span>`}</li>`).join('')}</ul>`;
        g.innerHTML = flat ? list
          : `<button class="gh" type="button" aria-expanded="false"><span>${label}</span><span aria-hidden="true">${items.length}</span></button>${list}`;
        return g;
      }));
      const count = flat ? groups.Settings.length : Object.keys(groups).length;
      n.textContent = String(count);
      n.className = `n${count > 7 ? ' bad' : ''}`;
      pred.textContent = s.structure === 'task' ? 'Yes' : s.structure === 'team' ? 'Guess' : 'No labels';
      pred.className = `pred ${s.structure === 'task' ? 'ok' : 'bad'}`;
      say.textContent = flat ? 'No groups to guess from. Click the item when you find it.' : 'Click the group where you would look first.';
    };
  },
});

/** Create through the stage's own document: the lint forbids the global. */
function make(stage, tag, className) {
  const el = stage.ownerDocument.createElement(tag);
  el.className = className;
  return el;
}
