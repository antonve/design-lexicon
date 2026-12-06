import { term, choice, toggle, range } from '../kit/term.js';

const DATA = {
  typical: [
    { i: 'AR', name: 'Ana Ruiz', mail: 'ana@studio.io', role: 'Admin', n: 3 },
    { i: 'TP', name: 'Theo Park', mail: 'theo@studio.io', role: 'Editor', n: 12 },
    { i: 'ML', name: 'Mara Lind', mail: 'mara@studio.io', role: 'Viewer', n: 0 },
  ],
  long: [
    { i: 'MW', name: 'Maximiliane Alexandrovna Wolfeschlegelsteinhausen-Bergerdorff', mail: 'maximiliane.wolfeschlegelsteinhausen@studio.io', role: 'Regional operations lead', n: 1284 },
    { i: 'TP', name: 'Theo Park', mail: 'theo@studio.io', role: 'Editor', n: 12 },
    { i: 'SN', name: 'Siobhán Ní Mhaolagáin-Ó Súilleabháin', mail: 'siobhan.nimhaolagain@studio.io', role: 'Head of partnerships', n: 87 },
  ],
  unbroken: [
    { i: 'AP', name: 'accounts-payable.emea.reconciliation', mail: 'accounts-payable.emea.reconciliation@verylongcompanyname-holdings.example', role: 'Integration', n: 12480331 },
    { i: 'TP', name: 'Theo Park', mail: 'theo@studio.io', role: 'Editor', n: 12 },
    { i: 'DK', name: 'Donaudampfschifffahrtsgesellschaftskapitän', mail: 'kapitaen@donaudampfschifffahrt.example', role: 'Owner', n: 404 },
  ],
};
const short = (n) => n < 1000 ? String(n) : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)}k` : `${(n / 1e6).toFixed(1)}M`;

export default term({
  hook: 'Design for “Ana”, then test with “Maximiliane Wolfeschlegelsteinhausen”',
  explain: [
    'Overflow states are what a component does when its content is longer, bigger or stranger than the mockup: a 60-character name, an email with no spaces, a count of 12 million, a German job title.',
    'Every text slot needs a plan: wrap it, clamp it to 2 lines, truncate with an ellipsis, or abbreviate. And the controls that matter (buttons, icons) must never be the thing that gets pushed out.',
  ],
  why: 'Mockups use short, friendly sample data; real users do not. A card that looks perfect with “Ana Ruiz” breaks the day someone signs up with their full legal name, and the Remove button slides out of reach.',
  rules: [
    'Test every slot with the longest realistic value, an unbroken string and an empty one.',
    'Give flex and grid children `min-width: 0` so they are allowed to shrink.',
    'Truncate with an ellipsis and keep the full text in a tooltip or detail view.',
    'Pin actions with `flex: none`; let text, not buttons, absorb the squeeze.',
  ],
  related: ['truncation-line-clamp', 'text-expansion', 'avatars-fallbacks', 'responsive-tables', 'rtl-localization'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .run { transition: transform .5s var(--ease-out); }
      :host(:hover) .run, :host(:focus-within) .run { transform: translateX(-26px); }
    </style>
    <rect class="fill-surface stroke-muted" x="16.5" y="18.5" width="104" height="63" rx="8"/>
    <circle class="fill-accent-soft" cx="34" cy="38" r="9"/>
    <rect class="fill-ink run" x="50" y="33" width="104" height="7" rx="3.5"/>
    <rect class="fill-muted run" x="50" y="45" width="86" height="5" rx="2.5"/>
    <path class="stroke-accent" d="M120.5 10 v80" stroke-width="2" stroke-dasharray="4 3"/>
    <rect class="fill-muted" x="28" y="62" width="64" height="6" rx="3"/>
    <circle class="fill-accent" cx="98" cy="65" r="2"/><circle class="fill-accent" cx="104" cy="65" r="2"/><circle class="fill-accent" cx="110" cy="65" r="2"/>
  </svg>`,
  thumbAlt: 'A card whose top line of text runs straight through its right edge; below, a line stops neatly in three dots',

  controls: {
    data: choice({ label: 'Content', options: { typical: 'Mockup', long: 'Long', unbroken: 'No spaces' }, value: 'long' }),
    handled: toggle({ label: 'Plan for overflow', value: false }),
    width: range({ label: 'Card width', min: 40, max: 100, step: 5, value: 100, unit: '%' }),
  },

  spot: {
    scene: 'A team members card, filled with real customer data',
    broken: { data: 'long', handled: false },
    fixed: { data: 'long', handled: true },
    answer: 'Long names and emails refuse to shrink, so the text runs off the card and pushes the ⋯ action out of reach. Let text clamp or truncate and pin the action so it never moves.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        /* Width is a share of the space actually available (capped at 600px), so the whole slider is live on a phone too. */
        .card { inline-size: calc(min(100%, 600px) * var(--w) / 100); margin-inline: auto; transition: inline-size var(--dur-3) var(--ease-out); }
        .card h3 { font: 650 var(--step-1) / 1.2 var(--font-display); padding: var(--space-4) var(--space-4) var(--space-2); }
        .mem { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--line); flex-wrap: nowrap; }
        .avatar { display: grid; place-items: center; font: 700 var(--step--2) / 1 var(--font-ui); color: var(--accent-ink); }
        .who { display: grid; gap: 2px; }
        .name { font-weight: 650; } .mail { font-size: var(--step--1); color: var(--ink-muted); }
        .role { padding: 2px 8px; border-radius: 99px; background: var(--accent-soft); color: var(--accent-ink); font: var(--text-label); font-size: var(--step--2); }
        .count { min-inline-size: 22px; padding: 2px 6px; border-radius: 99px; background: var(--ink); color: var(--surface); font: 700 var(--step--2) / 1.4 var(--font-ui);
                 text-align: center; font-variant-numeric: tabular-nums; }
        .more { inline-size: 36px; block-size: 36px; border: 0; border-radius: var(--radius-2); background: var(--surface-2); color: var(--ink); cursor: pointer; font-weight: 700; }
        /* Unplanned: everything refuses to shrink, exactly like the default flex behaviour with nowrap text. */
        .card:not(.ok) .mem > * { flex: none; white-space: nowrap; }
        /* Planned: text shrinks and clamps; badges abbreviate; the action is pinned. */
        .ok .who { flex: 1; min-inline-size: 0; }
        .ok .name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; line-height: 1.3; }
        .ok .mail { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ok .role { flex: 0 1 auto; max-inline-size: 11ch; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ok .count, .ok .more, .ok .avatar { flex: none; }
        @container (max-width: 420px) { .ok .role { display: none; } }
        .caption { margin-block-start: var(--space-5); min-block-size: 2.6em; }
      </style>
      <div class="card surface" data-overflow-ok>
        <h3>Team members</h3>
        <div class="rows"></div>
      </div>
      <p class="caption"></p>`;
    const card = stage.querySelector('.card');
    const rows = stage.querySelector('.rows');
    const caption = stage.querySelector('.caption');

    return (s) => {
      card.style.setProperty('--w', s.width);
      card.classList.toggle('ok', s.handled);
      rows.innerHTML = DATA[s.data].map((p) => `
        <div class="mem">
          <span class="avatar">${p.i}</span>
          <span class="who"><span class="name" title="${p.name}">${p.name}</span><span class="mail" title="${p.mail}">${p.mail}</span></span>
          <span class="role" title="${p.role}">${p.role}</span>
          <span class="count" title="${p.n.toLocaleString('en')} files">${s.handled ? short(p.n) : p.n.toLocaleString('en')}</span>
          <button class="more" aria-label="Actions for ${p.name}">⋯</button>
        </div>`).join('');
      caption.textContent = s.data === 'typical'
        ? (s.handled ? 'Looks the same with short names: the plan only shows when it’s needed. Try Long.' : 'Built and reviewed with the mockup data. Looks perfect. Now try Long.')
        : s.handled
          ? `Names clamp to 2 lines, emails truncate, ${s.data === 'long' ? '1,284 becomes 1.3k' : '12,480,331 becomes 12.5M'}, and ⋯ stays put. Squeeze the card: on a narrow card the role drops out first.`
          : 'Real data: the text refuses to shrink, and the ⋯ action is pushed clean out of the card.';
    };
  },
});
