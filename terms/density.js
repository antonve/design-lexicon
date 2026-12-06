import { term, choice } from '../kit/term.js';

const PEOPLE = [
  ['Ada Okafor', 'Engineering', 'Active', '2m'], ['Ben Liu', 'Design', 'Away', '1h'], ['Chiara Rossi', 'Product', 'Active', 'now'],
  ['Dev Patel', 'Engineering', 'Active', '5m'], ['Elif Kaya', 'Support', 'Off', '1d'], ['Femi Ade', 'Sales', 'Active', '12m'],
  ['Grace Ho', 'Design', 'Away', '3h'], ['Hugo Berg', 'Finance', 'Active', 'now'], ['Isla Grant', 'Engineering', 'Off', '2d'],
  ['Jun Sato', 'Product', 'Active', '8m'], ['Kofi Mensah', 'Support', 'Active', '1m'], ['Lena Vogel', 'Sales', 'Away', '40m'],
  ['Mo Haddad', 'Engineering', 'Active', 'now'], ['Nina Petrov', 'Design', 'Off', '4d'], ['Omar Said', 'Finance', 'Active', '20m'],
  ['Priya Nair', 'Product', 'Active', '3m'],
];
const MODES = {
  comfy: { row: 56, font: 15, av: 32, note: 'calm and touch-friendly, but you see little at once' },
  normal: { row: 44, font: 14, av: 26, note: 'a sensible middle: exactly the 44px touch minimum' },
  compact: { row: 32, font: 13, av: 20, note: 'great for scanning with a mouse, too tight for a thumb' },
};

export default term({
  hook: 'Density trades breathing room for information per screen. Choose on purpose',
  explain: [
    'Density is how much information fits in a given area: row heights, padding, font size and gaps all move together. Comfortable layouts show less but feel calm; compact layouts show more but demand focus.',
    'Neither is right on its own. A trading desk or a log viewer wants compact; a phone app for occasional use wants comfortable. Many tools let users choose.',
  ],
  why: 'Pick the wrong density and either experts scroll endlessly through padding, or casual users squint at a wall of data and mis-tap rows. Email clients, spreadsheets and admin tables offer a "compact / comfortable" switch because both audiences are real.',
  rules: [
    'Change density as a set: row height, padding, type size and icon size together.',
    'Keep touch rows at 44px or more; go compact only where a mouse is likely.',
    'Use 3 named levels at most, built from your spacing scale (e.g. 32 / 44 / 56px rows).',
    'Default to comfortable for new users and let experts opt into compact.',
  ],
  related: ['whitespace-negative-space', 'touch-targets-44pt', 'data-tables', 'cognitive-load', 'touch-vs-pointer-input'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <g class="fill-muted">
      <rect x="12" y="14" width="38" height="20" rx="3"/><rect x="12" y="40" width="38" height="20" rx="3"/><rect x="12" y="66" width="38" height="20" rx="3"/>
      <rect x="61" y="14" width="38" height="11" rx="2"/><rect x="61" y="29" width="38" height="11" rx="2"/><rect x="61" y="44" width="38" height="11" rx="2"/>
      <rect x="61" y="59" width="38" height="11" rx="2"/><rect x="61" y="74" width="38" height="11" rx="2"/>
    </g>
    <g class="fill-accent">
      <rect x="110" y="14" width="38" height="5" rx="1.5"/><rect x="110" y="22" width="38" height="5" rx="1.5"/><rect x="110" y="30" width="38" height="5" rx="1.5"/>
      <rect x="110" y="38" width="38" height="5" rx="1.5"/><rect x="110" y="46" width="38" height="5" rx="1.5"/><rect x="110" y="54" width="38" height="5" rx="1.5"/>
      <rect x="110" y="62" width="38" height="5" rx="1.5"/><rect x="110" y="70" width="38" height="5" rx="1.5"/><rect x="110" y="78" width="38" height="5" rx="1.5"/>
    </g>
  </svg>`,
  thumbAlt: 'Three lists of the same height holding three, five and nine rows as the rows get thinner',

  controls: {
    mode: choice({ label: 'Density', options: { comfy: 'Comfortable', normal: 'Default', compact: 'Compact' }, value: 'comfy' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .layout { display: grid; gap: var(--space-5); align-items: center; grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .layout { grid-template-columns: minmax(0, 1fr) 180px; } }
        .table { --row: 56px; --fs: 15px; --av: 32px; block-size: 280px; overflow: auto; overscroll-behavior: contain; padding: 0; }
        .head, .r { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1.3fr) 76px 44px; align-items: center; gap: var(--space-3); padding-inline: var(--space-4); }
        @container (max-width: 520px) { .head, .r { grid-template-columns: minmax(0, 1fr) 76px 40px; } .dept { display: none; } }
        .head { position: sticky; inset-block-start: 0; z-index: 1; block-size: 36px; background: var(--surface-2); border-block-end: 1px solid var(--line); font: var(--text-label); color: var(--ink-muted); }
        .r { block-size: var(--row); font-size: var(--fs); border-block-end: 1px solid var(--line); transition: block-size var(--dur-3) var(--ease-out), font-size var(--dur-3) var(--ease-out); }
        .name { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-weight: 550; white-space: nowrap; }
        .name span:last-child { overflow: hidden; text-overflow: ellipsis; }
        .avatar { inline-size: var(--av); block-size: var(--av); display: grid; place-items: center; font: 700 calc(var(--av) * .38) / 1 var(--font-ui); color: var(--accent-ink);
                  transition: inline-size var(--dur-3) var(--ease-out), block-size var(--dur-3) var(--ease-out); }
        .dept, .ago { color: var(--ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ago { text-align: end; font-family: var(--font-mono); font-size: .85em; }
        .st { display: inline-flex; align-items: center; gap: 6px; font-size: .9em; }
        .st::before { content: ''; inline-size: 7px; block-size: 7px; border-radius: 99px; background: var(--ink-faint); }
        .st[data-s="Active"]::before { background: var(--success); } .st[data-s="Away"]::before { background: var(--warning); }
        .stat { display: grid; gap: var(--space-2); justify-items: start; }
        .big { font: 650 var(--step-5) / .9 var(--font-display); letter-spacing: -0.04em; color: var(--accent-ink); font-variant-numeric: tabular-nums; }
        .rowpx { font: 600 var(--step--1) / 1.2 var(--font-mono); }
        .rowpx.bad { color: var(--danger); } .rowpx.ok { color: var(--success); }
        @container (max-width: 639px) { .stat { grid-auto-flow: column; align-items: baseline; justify-content: start; gap: var(--space-3); } .big { font-size: var(--step-4); } }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="layout">
        <div class="table surface" tabindex="0" role="region" aria-label="Team members table">
          <div class="head"><span>Name</span><span class="dept">Team</span><span>Status</span><span class="ago">Seen</span></div>
          ${PEOPLE.map(([n, d, st, a]) => `<div class="r"><span class="name"><span class="avatar">${n[0]}${n.split(' ')[1][0]}</span><span>${n}</span></span><span class="dept">${d}</span><span class="st" data-s="${st}">${st}</span><span class="ago">${a}</span></div>`).join('')}
        </div>
        <div class="stat" aria-hidden="true">
          <span class="big"></span>
          <span class="label">rows in view</span>
          <span class="rowpx"></span>
        </div>
      </div>
      <p class="caption"></p>`;

    const table = stage.querySelector('.table');
    const big = stage.querySelector('.big');
    const rowpx = stage.querySelector('.rowpx');
    const caption = stage.querySelector('.caption');

    return (s) => {
      const m = MODES[s.mode];
      table.style.setProperty('--row', `${m.row}px`);
      table.style.setProperty('--fs', `${m.font}px`);
      table.style.setProperty('--av', `${m.av}px`);
      const visible = Math.floor((280 - 36) / (m.row + 1));
      big.textContent = visible;
      rowpx.textContent = `${m.row}px rows`;
      rowpx.className = `rowpx ${m.row < 44 ? 'bad' : 'ok'}`;
      caption.textContent = `${m.row}px rows show ${visible} of ${PEOPLE.length} people at once: ${m.note}.`;
    };
  },
});
