import { term, toggle, choice } from '../kit/term.js';

const ROWS = [
  ['api-gateway', 'eu-west', 12480, 84, 0.12],
  ['auth', 'us-east', 3912, 142, 0.48],
  ['billing', 'eu-west', 871, 311, 1.9],
  ['search', 'ap-south', 9204, 67, 0.05],
  ['media', 'us-west', 1150, 920, 2.7],
  ['notifications', 'eu-central', 26733, 38, 0.01],
  ['reports', 'us-east', 64, 1480, 0],
  ['users', 'ap-south', 5327, 95, 0.31],
  ['webhooks', 'us-west', 2208, 203, 0.88],
];
const COLS = [
  { key: 0, label: 'Service', num: false },
  { key: 1, label: 'Region', num: false, wide: true },
  { key: 2, label: 'Req / min', num: true, fmt: (v) => v.toLocaleString('en-US') },
  { key: 3, label: 'p95 ms', num: true, fmt: (v) => v.toLocaleString('en-US'), bad: (v) => v >= 500 },
  { key: 4, label: 'Errors', num: true, fmt: (v) => `${v.toFixed(2)}%`, bad: (v) => v >= 1 },
];
const DENSITY = { compact: 32, regular: 44, relaxed: 56 };

export default term({
  hook: 'A table is a comparison machine: line the numbers up and the eye does the maths',
  explain: [
    'A data table lets people scan, compare and sort many records with the same fields. Its design job is to make columns easy to compare and rows easy to follow.',
    'Most of that comes down to alignment. Text reads left to right, so it aligns left. Numbers compare by place value, so they align right and use tabular figures (`font-variant-numeric: tabular-nums`), where every digit has the same width. Headers align with their column\'s content.',
  ],
  why: 'In a monitoring dashboard a right-aligned column shows 26,733 dwarfing 3,912 by length alone, before you read a digit. Left-aligned numbers make you read every one, row by row.',
  rules: [
    'Left-align text, right-align numbers, and align each header with its column.',
    'Use tabular figures and the same decimal places down a column.',
    'Offer densities around 32, 44 and 56px per row.',
    'Make headers sortable, show the sort direction, and keep the header visible while scrolling.',
  ],
  related: ['tabular-numerals', 'responsive-tables', 'density', 'alignment', 'sticky-elements'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .row { transition: opacity .3s; } :host(:hover) .row.r2 { opacity: 1; }
      .r2 { opacity: 0; }
    </style>
    <rect class="fill-surface" x="12" y="10" width="136" height="82" rx="6"/>
    <rect class="fill-ink" x="22" y="18" width="30" height="5" rx="2.5"/>
    <rect class="fill-ink" x="104" y="18" width="34" height="5" rx="2.5"/>
    <path class="stroke-accent" d="m97 18 2.5 4 2.5-4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="transform: translate(-6px, 0.5px)"/>
    <rect class="fill-muted" x="12" y="28" width="136" height="1"/>
    <rect class="fill-accent-soft row r2" x="14" y="46" width="132" height="14"/>
    <rect class="fill-muted" x="22" y="35" width="40" height="5" rx="2.5"/><rect class="fill-accent" x="108" y="35" width="30" height="5" rx="2.5"/>
    <rect class="fill-muted" x="22" y="50" width="28" height="5" rx="2.5"/><rect class="fill-accent" x="124" y="50" width="14" height="5" rx="2.5"/>
    <rect class="fill-muted" x="22" y="65" width="48" height="5" rx="2.5"/><rect class="fill-accent" x="100" y="65" width="38" height="5" rx="2.5"/>
    <rect class="fill-muted" x="22" y="80" width="34" height="5" rx="2.5"/><rect class="fill-accent" x="118" y="80" width="20" height="5" rx="2.5"/>
    <rect class="fill-muted" x="137.5" y="32" width="1" height="56" opacity=".9"/>
  </svg>`,
  thumbAlt: 'Rows with grey labels on the left and bright bars of different lengths all ending on one right-hand edge, a small sort arrow above',

  controls: {
    align: toggle({ label: 'Right-align numbers', value: true }),
    density: choice({ label: 'Density', options: { compact: 'Compact', regular: 'Regular', relaxed: 'Relaxed' }, value: 'regular' }),
    zebra: toggle({ label: 'Zebra stripes', value: false }),
  },

  spot: {
    scene: 'An on-call dashboard listing services by traffic',
    broken: { align: false },
    answer: 'The numbers are left-aligned in proportional digits, so 26,733 and 3,912 start at one edge and you must read each. Right-align numbers with tabular figures and length shows size.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 680px; margin-inline: auto; overflow: clip; }
        .bar { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .bar b { font: 600 var(--step-1)/1.2 var(--font-display); }
        .wrap { max-block-size: 300px; overflow: auto; }
        table { inline-size: 100%; border-collapse: separate; border-spacing: 0; font-size: var(--step--1); }
        th, td { padding-inline: var(--space-3); block-size: var(--row); white-space: nowrap; border-block-end: 1px solid var(--line); transition: block-size var(--dur-3) var(--ease-out); }
        th { position: sticky; inset-block-start: 0; z-index: 1; block-size: 40px; background: var(--surface-2); font: var(--text-label); color: var(--ink-muted); text-align: start; }
        th button { all: unset; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; border-radius: var(--radius-1); padding-block: 4px; }
        th button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
        th button:hover { color: var(--ink); }
        th svg { inline-size: 12px; block-size: 12px; opacity: 0; transition: rotate var(--dur-2), opacity var(--dur-2); }
        th[aria-sort] svg { opacity: 1; color: var(--accent); }
        th[aria-sort=descending] svg { rotate: 180deg; }
        td:first-child { font-weight: 600; }
        td.reg { color: var(--ink-muted); }
        tbody tr { transition: background var(--dur-1); }
        tbody tr:hover { background: var(--accent-tint); }
        .zebra tbody tr:nth-child(even) { background: var(--surface-2); }
        .zebra tbody tr:nth-child(even):hover { background: var(--accent-tint); }
        .bad { color: var(--danger); font-weight: 600; }
        .bad::before { content: '● '; font-size: .7em; vertical-align: .15em; }
        .aligned .n { text-align: end; font-variant-numeric: tabular-nums; }
        .aligned th.n button { flex-direction: row-reverse; }
        .n { font-variant-numeric: proportional-nums; text-align: start; }
        @container (inline-size < 520px) { .wide { display: none; } th, td { padding-inline: 6px; } table { font-size: 12px; } th { font-size: 11px; } }
        @container (inline-size < 440px) { .bar .n-svc { display: none; } }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
      </style>
      <div class="card surface">
        <div class="bar"><b>Services</b><span class="muted"><span class="n-svc">${ROWS.length} services · </span><span class="count"></span></span></div>
        <div class="wrap" data-overflow-ok tabindex="0" role="region" aria-label="Services table, scrollable">
          <table>
            <thead><tr>${COLS.map((c, i) => `<th scope="col" class="${c.num ? 'n' : ''} ${c.wide ? 'wide' : ''}" data-i="${i}"><button>${c.label}<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5"/></svg></button></th>`).join('')}</tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const card = $('.card'), tbody = $('tbody'), wrap = $('.wrap'), caption = $('.caption');
    const ths = [...stage.querySelectorAll('th')];
    let sort = { i: 2, dir: -1 }, s = { align: true, density: 'regular', zebra: false };

    const say = () => {
      const row = DENSITY[s.density];
      const visible = Math.min(ROWS.length, Math.floor((300 - 40) / (row + 1)));
      const dens = `${row}px rows: ${visible} of ${ROWS.length} fit without scrolling.`;
      caption.textContent = s.align
        ? `${dens} Numbers sit right-aligned in equal-width digits, so 26,733 towers over 3,912 before you read either.`
        : `${dens} Left-aligned, proportional digits: 26,733 and 3,912 start at the same edge, so you have to read every number to compare.`;
    };
    const render = () => {
      const sorted = [...ROWS].sort((a, b) => {
        const x = a[sort.i], y = b[sort.i];
        return (typeof x === 'number' ? x - y : x.localeCompare(y)) * sort.dir;
      });
      tbody.innerHTML = sorted.map((r) => `<tr>${COLS.map((c) => {
        const v = r[c.key];
        return `<td class="${c.num ? 'n' : c.key === 1 ? 'reg' : ''} ${c.wide ? 'wide' : ''}"><span class="${c.bad?.(v) ? 'bad' : ''}">${c.fmt ? c.fmt(v) : v}</span></td>`;
      }).join('')}</tr>`).join('');
      ths.forEach((th, i) => {
        if (i === sort.i) th.setAttribute('aria-sort', sort.dir > 0 ? 'ascending' : 'descending');
        else th.removeAttribute('aria-sort');
      });
      $('.count').textContent = `sorted by ${COLS[sort.i].label.toLowerCase()}`;
    };
    ths.forEach((th, i) => th.querySelector('button').addEventListener('click', () => {
      sort = { i, dir: sort.i === i ? -sort.dir : COLS[i].num ? -1 : 1 };
      render();
      caption.textContent = `Sorted by ${COLS[i].label}, ${sort.dir > 0 ? 'ascending' : 'descending'}. The arrow says which way, so nobody has to guess.`;
    }));

    render();
    return (state) => {
      s = state;
      card.classList.toggle('aligned', s.align);
      card.classList.toggle('zebra', s.zebra);
      card.style.setProperty('--row', `${DENSITY[s.density]}px`);
      wrap.scrollTop = 0;
      say();
    };
  },
});
