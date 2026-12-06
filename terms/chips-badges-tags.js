import { term, choice } from '../kit/term.js';

const TAGS = ['bug', 'design', 'docs', 'perf'];
const ISSUES = [
  ['Checkout button overlaps footer on small phones', ['bug', 'design'], 'Ana Ruiz'],
  ['Write the migration guide for v3', ['docs'], 'Ben Okafor'],
  ['Dark mode chart colours are too saturated', ['design'], 'Ana Ruiz'],
  ['Search returns stale results after editing', ['bug', 'perf'], 'Dev Patel'],
  ['Empty state for brand-new projects', ['design'], 'Chloé Martin'],
  ['API reference is missing pagination params', ['docs', 'bug'], 'Ana Ruiz'],
];
const CHECK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const NOTES = {
  all: 'Three pill-shaped look-alikes, three different jobs. Press a filter and watch which ones react.',
  chips: 'Chips are controls. Press one to filter, press × to remove it. They are the only pills here that do anything.',
  badges: 'Badges count or flag. They change when the data changes, never because you clicked them.',
  tags: 'Tags classify. Read-only labels on each issue: the same words as the chips, but nothing happens when you touch them.',
};

export default term({
  hook: 'Badges count, tags describe, chips do something when you press them',
  explain: [
    'Three small rounded labels that look alike but mean different things. A badge sits on something else to count or flag it: 12 unread, New. A tag labels a piece of content with a category: bug, design. A chip is a compact control: a filter you toggle or a value you remove with its ×.',
    'Because they look so similar, the styling has to carry the difference. Chips get a border, a hover state and a 32px+ hit area; tags are flat and quiet; badges are tiny, bold and attached to their host.',
  ],
  why: 'When tags look pressable, people tap them and nothing happens; when chips look static, nobody finds the filters. Gmail\'s counts, GitHub\'s labels and Airbnb\'s filter pills do three jobs, each styled only like itself.',
  rules: [
    'Make chips at least 32px tall, bordered, with a visible on state (a tick, not only colour).',
    'Keep badges to a number or one word; cap counts at 99+.',
    'Style tags flat and non-interactive unless clicking one really filters.',
    'Never reuse the exact same style for a chip and a tag on one screen.',
  ],
  related: ['component-variants', 'affordances-signifiers', 'search-filters-facets', 'colour-never-the-only-signal', 'touch-targets-44pt'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .b { transform-origin: 50px 26px; transition: transform .4s var(--ease-spring); }
      :host(:hover) .b { transform: scale(1.25); }
    </style>
    <rect class="fill-surface" x="18" y="22" width="34" height="34" rx="9"/>
    <rect class="fill-muted" x="27" y="33" width="16" height="12" rx="3"/>
    <g class="b"><circle class="fill-accent" cx="50" cy="24" r="9"/><rect x="48.5" y="19.5" width="3" height="9" rx="1.5" style="fill: var(--on-accent)"/></g>
    <rect class="fill-surface" x="66" y="26" width="76" height="26" rx="13"/>
    <rect class="stroke-accent" x="66.75" y="26.75" width="74.5" height="24.5" rx="12.25" stroke-width="1.5"/>
    <rect class="fill-accent" x="78" y="36" width="34" height="6" rx="3"/>
    <path class="stroke-accent" d="m124 34 8 8m0-8-8 8" stroke-width="2.5" stroke-linecap="round"/>
    <path class="fill-accent-soft" d="M22 70h44l8 9-8 9H22a3 3 0 0 1-3-3V73a3 3 0 0 1 3-3z"/>
    <circle class="fill-surface" cx="66" cy="79" r="2.5"/>
    <rect class="fill-accent" x="27" y="76.5" width="28" height="5" rx="2.5" opacity=".7"/>
    <rect class="fill-muted" x="86" y="72" width="56" height="5" rx="2.5"/><rect class="fill-muted" x="86" y="82" width="38" height="5" rx="2.5"/>
  </svg>`,
  thumbAlt: 'A square with a small numbered dot on its corner, a bordered pill with a close cross, and a flat luggage-label shape',

  controls: {
    spot: choice({ label: 'Spotlight', options: { all: 'All', chips: 'Chips', badges: 'Badges', tags: 'Tags' }, value: 'all' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .app { max-inline-size: 620px; margin-inline: auto; overflow: clip; }
        .nav { display: flex; flex-wrap: wrap; gap: var(--space-4); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); font-weight: 600; font-size: var(--step--1); }
        .nav span { display: inline-flex; align-items: center; gap: 6px; }
        .nav span.on { color: var(--accent-ink); }
        .badge { display: inline-grid; place-items: center; min-inline-size: 20px; block-size: 20px; padding-inline: 6px; border-radius: 99px;
                 background: var(--accent); color: var(--on-accent); font: 700 11px/1 var(--font-ui); font-variant-numeric: tabular-nums; transition: transform var(--dur-2) var(--ease-spring); }
        .badge.soft { background: var(--surface-2); color: var(--ink-muted); box-shadow: inset 0 0 0 1px var(--line-strong); }
        .badge.bump { transform: scale(1.3); }
        .filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); background: var(--surface-2); border-block-end: 1px solid var(--line); }
        .chip-btn { display: inline-flex; align-items: center; gap: 6px; min-block-size: 34px; padding-inline: 12px; border-radius: 99px; cursor: pointer;
                    border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); font: 500 var(--step--1)/1 var(--font-ui);
                    transition: background var(--dur-1), border-color var(--dur-1); }
        .chip-btn:hover { border-color: var(--ink-faint); }
        .chip-btn[aria-pressed=true] { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-ink); }
        .chip-btn svg { display: none; inline-size: 14px; block-size: 14px; } .chip-btn[aria-pressed=true] svg { display: block; }
        .chip-btn.input { padding-inline-end: 4px; gap: 4px; }
        .chip-btn.input .av { inline-size: 22px; block-size: 22px; margin-inline-start: -8px; border-radius: 99px; background: var(--accent); color: var(--on-accent); display: grid; place-items: center; font: 700 10px/1 var(--font-ui); }
        .x { display: grid; place-items: center; inline-size: 26px; block-size: 26px; border-radius: 99px; color: var(--ink-muted); font-size: 16px; line-height: 1; }
        .chip-btn.input:hover .x { background: var(--surface-2); color: var(--ink); }
        .sep { inline-size: 1px; block-size: 20px; background: var(--line-strong); margin-inline: 2px; }
        ul { list-style: none; margin: 0; padding: 0; }
        li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        li:last-child { border: 0; }
        li .t { flex: 1; min-inline-size: 0; display: grid; gap: 6px; }
        li .t b { font-weight: 550; font-size: var(--step--1); line-height: 1.3; }
        .tags { display: flex; flex-wrap: wrap; gap: 4px; }
        .tag { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: var(--radius-1); font: 600 11px/1.5 var(--font-mono); background: var(--tag-bg); color: var(--tag-ink); }
        .tag::before { content: ''; inline-size: 6px; block-size: 6px; border-radius: 99px; background: currentColor; }
        .tag.bug { --tag-bg: color-mix(in oklch, var(--danger) 13%, transparent); --tag-ink: var(--danger); }
        .tag.design { --tag-bg: var(--accent-soft); --tag-ink: var(--accent-ink); }
        .tag.docs { --tag-bg: color-mix(in oklch, var(--focus) 13%, transparent); --tag-ink: var(--focus); }
        .tag.perf { --tag-bg: color-mix(in oklch, var(--warning) 16%, transparent); --tag-ink: light-dark(oklch(50% 0.12 70), var(--warning)); }
        .who { flex: none; inline-size: 28px; block-size: 28px; border-radius: 99px; background: var(--block); display: grid; place-items: center; font: 700 11px/1 var(--font-ui); color: var(--ink-muted); }
        .none { padding: var(--space-5) var(--space-4); text-align: center; color: var(--ink-muted); }
        /* Spotlight: dim everything, then lift the chosen kind */
        .app[data-spot]:not([data-spot=all]) :is(.nav span, .filters > *, li .t b, .tag, .who) { transition: opacity var(--dur-2); }
        .app[data-spot]:not([data-spot=all]) :is(.nav span > :not(.badge), .chip-btn, .sep, .flabel, li .t b, .tag, .who) { opacity: .28; }
        .app[data-spot=chips] .chip-btn, .app[data-spot=tags] .tag { opacity: 1; box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--accent); }
        .app[data-spot=badges] .badge { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--accent); }
        .app[data-spot]:not([data-spot=badges]):not([data-spot=all]) .badge { opacity: .28; }
        .flabel { font: var(--text-label); color: var(--ink-muted); margin-inline-end: 2px; }
        @container (inline-size < 440px) { .sep { display: none; } }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
      </style>
      <div class="app surface">
        <div class="nav"><span class="on">Issues <i class="badge b-all"></i></span><span>Assigned to you <i class="badge soft">3</i></span><span>Releases <i class="badge">New</i></span></div>
        <div class="filters">
          <span class="flabel">Filter</span>
          ${TAGS.slice(0, 3).map((t) => `<button class="chip-btn" data-t="${t}" aria-pressed="false">${CHECK}${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}
          <span class="sep"></span>
          <button class="chip-btn input" aria-label="Remove filter: author Ana"><span class="av">AR</span>Ana<span class="x" aria-hidden="true">×</span></button>
        </div>
        <ul></ul>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const app = $('.app'), list = $('ul'), caption = $('.caption'), author = $('.chip-btn.input');
    const on = new Set();
    let byAna = true, spot = 'all';

    const bump = (el, text) => {
      if (el.textContent !== text) { el.classList.add('bump'); el.addEventListener('transitionend', () => el.classList.remove('bump'), { once: true }); }
      el.textContent = text;
    };
    const render = (why) => {
      const shown = ISSUES.filter(([, tags, who]) => (!on.size || tags.some((t) => on.has(t))) && (!byAna || who.startsWith('Ana ')));
      list.innerHTML = shown.length ? shown.map(([title, tags, who]) => `<li><div class="t"><b>${title}</b><span class="tags">${tags.map((t) => `<span class="tag ${t}">${t}</span>`).join('')}</span></div><span class="who" aria-label="${who}">${who.split(' ').map((w) => w[0]).join('')}</span></li>`).join('')
        : '<li class="none">No issues match these filters.</li>';
      bump($('.b-all'), String(shown.length));
      author.innerHTML = byAna ? '<span class="av">AR</span>Ana<span class="x" aria-hidden="true">×</span>' : '+ Author: Ana';
      author.setAttribute('aria-label', byAna ? 'Remove filter: author Ana' : 'Add filter: author Ana');
      author.classList.toggle('input', byAna);
      if (why) caption.textContent = `${why} The badge now reads ${shown.length}: badges follow the data. The tags on each issue never changed.`;
    };
    stage.querySelectorAll('.chip-btn[data-t]').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.t, pressed = !on.has(t);
      pressed ? on.add(t) : on.delete(t);
      b.setAttribute('aria-pressed', String(pressed));
      render(`Filter chip “${t}” ${pressed ? 'on' : 'off'}.`);
    }));
    author.addEventListener('click', () => { byAna = !byAna; render(byAna ? 'Input chip added: Ana.' : 'Input chip removed with its ×.'); });

    render();
    return (s) => { spot = s.spot; app.dataset.spot = spot; caption.textContent = NOTES[spot]; };
  },
});
