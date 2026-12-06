import { term, choice } from '../kit/term.js';

const COLS = [['order', 'Order', 'hi'], ['customer', 'Customer', 'lo'], ['date', 'Date', 'lo'], ['items', 'Items', 'lo'], ['status', 'Status', 'hi'], ['total', 'Total', 'hi num']];
const ROWS = [
  { order: '1042', customer: 'Amara Patel', date: '12 Mar', items: '3', status: 'Shipped', total: '$84.00' },
  { order: '1043', customer: 'Jonas Weber', date: '12 Mar', items: '1', status: 'Pending', total: '$19.50' },
  { order: '1044', customer: 'Li Wei', date: '13 Mar', items: '5', status: 'Delivered', total: '$212.40' },
  { order: '1045', customer: 'Sofia Rossi', date: '14 Mar', items: '2', status: 'Refunded', total: '$46.00' },
];
const MODES = {
  squash: { good: false, head: 'Unreadable', stat: '6 of 6 columns, none legible',
    note: 'Forcing six columns into 320px leaves about 50px each. Names break mid-word and the totals wrap. Every value is technically on screen and none of them can be read.' },
  scroll: { good: true, head: 'All six, one swipe away', stat: '6 of 6 columns, order number pinned',
    note: 'The table keeps its real width inside a sideways scroller. The order number stays pinned on the left, and the fade on the right tells you there is more.' },
  stack: { good: true, head: 'Every value, labelled', stat: '6 of 6 columns, as cards',
    note: 'Each row becomes a card and each cell carries its column name. Great for reading one record at a time, worse for comparing values down a column.' },
  priority: { good: true, head: 'What matters first', stat: '3 of 6 columns, rest on tap',
    note: 'Keep the three columns people scan for (order, status, total) and tuck the rest behind a details button. Try opening a row.' },
};

export default term({
  hook: 'A table on a phone can scroll, stack or shed columns, but never squash',
  explain: [
    'Data tables are wide by nature, and a phone is 320–430px across. There are three honest answers: let the table scroll sideways with the key column pinned, turn each row into a labelled card, or show only the most important columns and reveal the rest on demand.',
    'The same HTML `<table>` can do all three with CSS alone: an `overflow-x: auto` wrapper with a `position: sticky` first cell, or `display: block` rows with `content: attr(data-label)` for the card version.',
  ],
  why: 'Squeezing every column to fit gives 50px columns where names break mid-word and totals wrap, so people pinch, zoom and give up. Your bank’s app does this: date, payee and amount, and the rest one tap away.',
  rules: [
    'Never let a column get narrower than its longest word or number.',
    'Scroll when people compare down columns; pin the first column so rows keep their names.',
    'Stack into cards when people read one record at a time.',
    'Pick at most 3 columns for a phone and put the rest one tap away.',
    'If CSS changes a table’s `display`, restore its table roles with ARIA.',
  ],
  related: ['data-tables', 'tabular-numerals', 'progressive-disclosure', 'truncation-line-clamp', 'breakpoints'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .arr { transition: transform .4s var(--ease-out); }
      :host(:hover) .arr, :host(:focus-within) .arr { transform: translateX(4px); }
    </style>
    <g>
      <rect class="fill-accent" x="6" y="18" width="64" height="10" rx="2"/>
      <rect class="fill-surface" x="6" y="31" width="64" height="12" rx="2"/><rect class="fill-surface" x="6" y="46" width="64" height="12" rx="2"/>
      <rect class="fill-surface" x="6" y="61" width="64" height="12" rx="2"/><rect class="fill-surface" x="6" y="76" width="64" height="12" rx="2"/>
      <path class="stroke-muted" d="M22 18 V88 M38 18 V88 M54 18 V88" stroke-width="1.5"/>
    </g>
    <path class="stroke-accent arr" d="M78 53 h12 m-5 -5 l5 5 -5 5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect class="fill-surface" x="100" y="12" width="52" height="36" rx="5"/>
    <rect class="fill-accent" x="105" y="17" width="20" height="5" rx="2"/>
    <rect class="fill-muted" x="105" y="27" width="14" height="4" rx="2"/><rect class="fill-ink" x="125" y="27" width="22" height="4" rx="2"/>
    <rect class="fill-muted" x="105" y="36" width="14" height="4" rx="2"/><rect class="fill-ink" x="125" y="36" width="16" height="4" rx="2"/>
    <rect class="fill-surface" x="100" y="52" width="52" height="36" rx="5"/>
    <rect class="fill-accent" x="105" y="57" width="20" height="5" rx="2"/>
    <rect class="fill-muted" x="105" y="67" width="14" height="4" rx="2"/><rect class="fill-ink" x="125" y="67" width="22" height="4" rx="2"/>
    <rect class="fill-muted" x="105" y="76" width="14" height="4" rx="2"/><rect class="fill-ink" x="125" y="76" width="16" height="4" rx="2"/>
  </svg>`,
  thumbAlt: 'A grid of rows and columns with an arrow pointing to the same rows rebuilt as two stacked cards of label and value pairs',

  controls: {
    mode: choice({ label: 'On a phone', options: { squash: 'Squash', scroll: 'Scroll', stack: 'Stack', priority: 'Prioritise' }, value: 'squash' }),
  },

  spot: {
    scene: 'The orders screen of a shop’s admin app, on a phone',
    broken: { mode: 'squash' },
    fixed: { mode: 'priority' },
    answer: 'Six columns forced into 320px: names break mid-word and totals wrap. Keep the columns people scan for and put the rest one tap away (or scroll sideways, or stack into cards).',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, h4, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); justify-items: center; }
        @container (min-width: 700px) { .wrap { grid-template-columns: auto minmax(220px, 320px); justify-content: center; align-items: center; gap: var(--space-7); } }
        .phone { inline-size: min(100%, 340px); padding: 8px; border-radius: 36px; background: oklch(17% 0.01 275); box-shadow: var(--shadow-3), inset 0 0 0 1px oklch(40% 0.01 275); }
        .screen { position: relative; block-size: 440px; border-radius: 28px; overflow: clip; background: var(--surface); display: grid; grid-template-rows: auto 1fr; }
        .head { display: flex; align-items: baseline; justify-content: space-between; padding: 26px 16px 12px; border-block-end: 1px solid var(--line); }
        .head h3 { font: 700 22px / 1 var(--font-display); }
        .head span { font: var(--text-label); color: var(--ink-muted); }
        .area { position: relative; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }
        .scroller { overflow-x: clip; }
        table { border-collapse: separate; border-spacing: 0; font-size: 13px; line-height: 1.3; }
        th { font: 650 12px / 1.2 var(--font-ui); color: var(--ink-muted); text-align: start; background: var(--surface-2); }
        .sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
        th, td { padding: 10px 8px; border-block-end: 1px solid var(--line); vertical-align: top; }
        .num { text-align: end; font-variant-numeric: tabular-nums; }
        td.c-order { font-weight: 700; }
        .st { display: inline-block; padding: 2px 8px; border-radius: 99px; font: 650 11px / 1.4 var(--font-ui); background: var(--accent-soft); color: var(--accent-ink); }
        .st.Pending { background: color-mix(in oklab, var(--warning) 20%, transparent); color: color-mix(in oklab, var(--warning) 55%, var(--ink)); }
        .st.Delivered { background: color-mix(in oklab, var(--success) 16%, transparent); color: var(--success); }
        .st.Refunded { background: var(--surface-2); color: var(--ink-muted); }
        .c-more, .detail { display: none; }

        /* 1. squash: every column forced to fit */
        .m-squash table { inline-size: 100%; table-layout: fixed; }
        .m-squash th, .m-squash td { padding: 8px 4px; overflow-wrap: anywhere; }
        .m-squash th { font-size: 10px; }
        .m-squash .st { padding: 0; background: none; border-radius: 0; }

        /* 2. scroll: real width, pinned first column, edge fade */
        .m-scroll .scroller { overflow-x: auto; }
        .m-scroll table { inline-size: max-content; }
        .m-scroll th, .m-scroll td { white-space: nowrap; padding-inline: 12px; }
        .m-scroll .c-order { position: sticky; inset-inline-start: 0; z-index: 1; background: var(--surface); box-shadow: 1px 0 0 var(--line), 6px 0 8px -6px oklch(20% 0.02 275 / .25); }
        .m-scroll th.c-order { background: var(--surface-2); }
        .fade { position: absolute; inset-block: 0; inset-inline-end: 0; inline-size: 36px; pointer-events: none; opacity: 0; transition: opacity var(--dur-2);
                background: linear-gradient(to right, transparent, var(--surface)); }
        .m-scroll .fade { opacity: 1; }
        .hint { display: none; padding: 10px 16px; font: 600 12px / 1 var(--font-ui); color: var(--accent-ink); }
        .m-scroll .hint { display: block; }
        @media (pointer: fine) { .m-scroll .hint { display: none; } }

        /* 3. stack: each row is a card, each cell labels itself */
        .m-stack table, .m-stack tbody, .m-stack tr { display: block; }
        .m-stack thead, .m-stack tr.detail { display: none; }
        .m-stack tbody { display: grid; gap: 10px; padding: 12px; }
        .m-stack tr.rec { display: grid; grid-template-columns: auto 1fr; padding: 4px 14px; border-radius: 14px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .m-stack td { display: contents; }
        .m-stack td::before { content: attr(data-label); text-align: start; padding: 7px 0; font: 600 12px / 1.6 var(--font-ui); color: var(--ink-muted); border-block-end: 1px solid var(--line); }
        .m-stack td > span { padding: 7px 0 7px 12px; text-align: end; border-block-end: 1px solid var(--line); }
        .m-stack td:nth-last-child(2) > span, .m-stack td:nth-last-child(2)::before { border-block-end: 0; }
        .m-stack td.c-more { display: none; }

        /* 4. prioritize: three columns, the rest one tap away */
        .m-priority table { inline-size: 100%; }
        .m-priority .lo { display: none; }
        .m-priority td.c-more, .m-priority th.c-more { display: table-cell; inline-size: 44px; padding: 2px 4px 2px 0; vertical-align: middle; }
        .m-priority td:not(.c-more) { vertical-align: middle; padding-block: 12px; }
        .m-priority tr.detail.open { display: table-row; }
        .detail td { padding: 0 12px 12px; background: var(--surface-2); color: var(--ink-muted); font-size: 12.5px; }
        .detail dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; margin: 0; padding-block-start: 10px; }
        .detail dt { font: 600 12px / 1.5 var(--font-ui); }
        .detail dd { margin: 0; color: var(--ink); }
        .more { display: grid; place-items: center; inline-size: 40px; block-size: 40px; border: 0; padding: 0; border-radius: 99px; background: none; color: var(--ink-muted); cursor: pointer; }
        .more:hover { background: var(--surface-2); }
        .more svg { inline-size: 16px; block-size: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: rotate var(--dur-2) var(--ease-out); }
        .more[aria-expanded="true"] svg { rotate: 180deg; }
        tr.rec.open td { background: var(--surface-2); border-block-end-color: transparent; }

        .read { display: grid; gap: var(--space-3); inline-size: min(100%, 320px); }
        .verdict { display: flex; align-items: center; gap: var(--space-2); font: 650 var(--step-2) / 1.15 var(--font-display); letter-spacing: -.01em; }
        .verdict::before { content: '✕'; display: grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 99px; font: 700 14px / 1 var(--font-ui);
                           color: var(--danger); background: color-mix(in oklab, var(--danger) 14%, transparent); }
        .verdict.good::before { content: '✓'; color: var(--success); background: color-mix(in oklab, var(--success) 14%, transparent); }
        .stat { font: 600 var(--step--1) / 1.3 var(--font-mono); color: var(--accent-ink); }
        .note { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; min-block-size: 6em; }
      </style>
      <div class="wrap">
        <div class="phone">
          <div class="screen">
            <div class="head"><h3>Orders</h3><span>This week</span></div>
            <div class="area">
              <p class="hint" aria-hidden="true">Swipe sideways for more →</p>
              <div class="scroller" data-overflow-ok>
                <!-- Explicit roles: the stacked view changes display, which strips the native table semantics. -->
                <table role="table" aria-label="Orders this week">
                  <thead role="rowgroup"><tr role="row">${COLS.map(([k, n, c]) => `<th class="c-${k} ${c}" scope="col" role="columnheader">${n}</th>`).join('')}<th class="c-more" role="columnheader"><span class="sr">Details</span></th></tr></thead>
                  <tbody role="rowgroup">${ROWS.map((r, i) => `
                    <tr class="rec" role="row">${COLS.map(([k, n, c]) => `<td class="c-${k} ${c}" data-label="${n}" role="cell"><span>${k === 'status' ? `<span class="st ${r[k]}">${r[k]}</span>` : r[k]}</span></td>`).join('')}
                      <td class="c-more" role="cell"><button class="more" aria-expanded="false" aria-controls="d${i}" aria-label="Details for order ${r.order}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></td></tr>
                    <tr class="detail" id="d${i}" role="row"><td colspan="4" role="cell"><dl><dt>Customer</dt><dd>${r.customer}</dd><dt>Date</dt><dd>${r.date}</dd><dt>Items</dt><dd>${r.items}</dd></dl></td></tr>`).join('')}
                  </tbody>
                </table>
              </div>
              <span class="fade" aria-hidden="true"></span>
            </div>
          </div>
        </div>
        <div class="read" aria-live="polite">
          <p class="verdict"></p>
          <p class="stat"></p>
          <p class="note"></p>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const screen = $('.screen'), scroller = $('.scroller'), fade = $('.fade');
    const verdict = $('.verdict'), stat = $('.stat'), note = $('.note');
    if (kit.quiz) $('.read').style.display = 'none'; // the verdict panel would name the fault
    stage.querySelectorAll('.more').forEach((b) => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      b.closest('tr').classList.toggle('open', open);
      stage.querySelector(`#${b.getAttribute('aria-controls')}`).classList.toggle('open', open);
    }));
    // Hide the "more →" fade once the reader reaches the end of the scroller.
    scroller.addEventListener('scroll', () => {
      fade.style.opacity = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 4 ? '0' : '';
    });

    return (s) => {
      screen.className = `screen m-${s.mode}`;
      const scrolls = s.mode === 'scroll';
      // A keyboard user must be able to focus the scroller to scroll it; only make it focusable when it scrolls.
      if (scrolls) { scroller.tabIndex = 0; scroller.setAttribute('role', 'region'); scroller.setAttribute('aria-label', 'Orders, scrolls sideways'); }
      else { scroller.removeAttribute('tabindex'); scroller.removeAttribute('role'); scroller.removeAttribute('aria-label'); scroller.scrollLeft = 0; }
      fade.style.opacity = '';
      const m = MODES[s.mode];
      verdict.className = `verdict${m.good ? ' good' : ''}`;
      verdict.textContent = m.head;
      stat.textContent = m.stat;
      note.textContent = m.note;
    };
  },
});
