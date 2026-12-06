import { term } from '../kit/term.js';

// 28 days of logged hours: weekdays busy, weekends light. Every view below is built from exactly these numbers.
const DAYS = [6, 7, 5, 8, 4, 1, 0, 7, 8, 6, 7, 5, 2, 0, 5, 6, 8, 7, 6, 0, 1, 8, 7, 7, 6, 3, 1, 0];
const TOTAL = DAYS.reduce((a, b) => a + b, 0);
const VIEWS = {
  daily: { label: 'Daily', bars: DAYS, tick: (i) => (i % 7 === 0 ? `W${i / 7 + 1}` : '') },
  weekly: { label: 'Weekly', bars: [0, 1, 2, 3].map((w) => DAYS.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0)), tick: (i) => `Week ${i + 1}` },
  running: { label: 'Cumulative', bars: DAYS.map((_, i) => DAYS.slice(0, i + 1).reduce((a, b) => a + b, 0)), tick: (i) => (i % 7 === 0 ? `W${i / 7 + 1}` : '') },
};
const TABS = ['Overview', 'Activity', 'Settings'];

export default term({
  hook: 'Segments change how you see it; tabs change what you see',
  explain: [
    'Both show a row of options with exactly one selected. The difference is what they switch. A segmented control changes the view of the same content: daily or weekly, list or grid, map or satellite. Tabs swap in entirely different content that happens to share a space.',
    'So the content under a segmented control keeps its identity (the same numbers, regrouped), while each tab is its own page. Tabs sit above their panel like folder tabs; segmented controls look like one pill split into buttons.',
  ],
  why: 'Maps apps put Map and Satellite in a segmented control (same place, new lens); settings put General and Billing in tabs (different places). Mix them up and people wonder whether their data changed.',
  rules: [
    'Use 2–5 segments with short, equal-weight labels; past that, use a dropdown.',
    'A segmented control must never change what the data is, only how it is shown.',
    'Use tabs for peer sections; give the selected one a clear indicator, not only colour.',
    'Support the arrow keys inside both; Tab moves on to the content.',
  ],
  related: ['component-variants', 'tab-bar-sidebar-top-nav', 'progressive-disclosure', 'keyboard-navigation-tab-order', 'aria-roles-labels'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .seg { transition: transform .45s var(--ease-spring); }
      :host(:hover) .seg { transform: translateX(42px); }
    </style>
    <rect class="fill-muted" x="18" y="16" width="28" height="6" rx="3"/>
    <rect class="fill-ink" x="58" y="16" width="34" height="6" rx="3"/>
    <rect class="fill-muted" x="104" y="16" width="28" height="6" rx="3"/>
    <rect class="fill-muted" x="12" y="31" width="136" height="2" rx="1"/>
    <rect class="fill-accent" x="56" y="30" width="38" height="4" rx="2"/>
    <rect class="fill-muted" x="16" y="56" width="128" height="30" rx="15"/>
    <rect class="fill-surface seg" x="20" y="60" width="40" height="22" rx="11"/>
    <rect class="fill-ink" x="30" y="68.5" width="20" height="5" rx="2.5" opacity=".75"/>
    <rect class="fill-ink" x="72" y="68.5" width="16" height="5" rx="2.5" opacity=".3"/>
    <rect class="fill-ink" x="112" y="68.5" width="20" height="5" rx="2.5" opacity=".3"/>
  </svg>`,
  thumbAlt: 'Above, a row of labels with an underline beneath one; below, a pill track split in three with a raised thumb on the first part',

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 600px; margin-inline: auto; overflow: clip; }
        .tabs { position: relative; display: flex; gap: var(--space-1); padding-inline: var(--space-3); border-block-end: 1px solid var(--line); }
        [role=tab] { min-block-size: 48px; padding-inline: var(--space-3); border: 0; background: none; cursor: pointer; color: var(--ink-muted); font-weight: 500; }
        [role=tab][aria-selected=true] { color: var(--ink); font-weight: 650; }
        [role=tab]:hover { color: var(--ink); }
        .ink { position: absolute; inset-block-end: -1px; block-size: 3px; border-radius: 3px 3px 0 0; background: var(--accent);
               transition: translate var(--dur-3) var(--ease-out), inline-size var(--dur-3) var(--ease-out); }
        [role=tabpanel] { padding: var(--space-4); min-block-size: 250px; }
        [role=tabpanel][hidden] { display: none; }
        .head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }
        .total b { display: block; font: 600 var(--step-3)/1 var(--font-display); font-variant-numeric: tabular-nums; }
        .seg { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 3px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
        .seg button { position: relative; z-index: 1; min-block-size: 38px; padding-inline: var(--space-3); border: 0; border-radius: 99px; background: none; cursor: pointer;
                      color: var(--ink-muted); font-weight: 600; font-size: var(--step--1); transition: color var(--dur-2); }
        .seg button[aria-checked=true] { color: var(--ink); }
        .thumb { position: absolute; inset-block: 3px; inset-inline-start: 3px; inline-size: calc((100% - 6px) / 3); border-radius: 99px; background: var(--surface-raised);
                 box-shadow: var(--shadow-1), 0 0 0 1px var(--line); transition: translate var(--dur-3) var(--ease-out); }
        .chart { display: flex; align-items: end; gap: 3px; block-size: 140px; margin-block: var(--space-5) 20px; position: relative; border-block-end: 1px solid var(--line); }
        .chart i { position: relative; flex: 1; border-radius: 3px 3px 0 0; background: var(--accent); block-size: var(--v); transform-origin: bottom;
                   animation: grow var(--dur-4) var(--ease-out) backwards; animation-delay: calc(var(--n) * 12ms); }
        .chart.wide { gap: var(--space-3); }
        .chart i span { position: absolute; inset-block-start: calc(100% + 4px); inset-inline-start: 0; font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); white-space: nowrap; }
        .chart i b { position: absolute; inset-block-end: calc(100% + 4px); inset-inline: 0; text-align: center; font: 600 var(--step--1)/1 var(--font-ui); color: var(--ink); font-variant-numeric: tabular-nums; }
        .feed .who { inline-size: 32px; block-size: 32px; display: grid; place-items: center; font: var(--text-label); color: var(--accent-ink); }
        .feed p { margin: 0; flex: 1; font-size: var(--step--1); }
        .feed small { display: block; color: var(--ink-muted); }
        @keyframes grow { from { transform: scaleY(0); } }
        .feed { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }
        .feed li { display: flex; gap: var(--space-3); align-items: center; }
        .feed .lines { flex: 1; }
        .set { display: grid; gap: var(--space-2); }
        .set div { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); }
        .sw { inline-size: 36px; block-size: 20px; border-radius: 99px; background: var(--accent); position: relative; flex: none; }
        .sw::after { content: ''; position: absolute; inset: 2px 2px 2px auto; inline-size: 16px; border-radius: 99px; background: var(--surface); }
        .sw.off { background: var(--line-strong); } .sw.off::after { inset: 2px auto 2px 2px; }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
        .caption b { color: var(--accent-ink); }
      </style>
      <div class="card surface">
        <div class="tabs" role="tablist" aria-label="Project">
          ${TABS.map((t, i) => `<button role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}
          <i class="ink"></i>
        </div>
        <div role="tabpanel" id="panel-0" aria-labelledby="tab-0">
          <div class="head">
            <div class="total"><span class="label">Hours, last 28 days</span><b>${TOTAL} h</b></div>
            <div class="seg" role="radiogroup" aria-label="Group hours">
              <i class="thumb"></i>
              ${Object.entries(VIEWS).map(([k, v], i) => `<button role="radio" data-v="${k}" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${v.label}</button>`).join('')}
            </div>
          </div>
          <div class="chart" aria-hidden="true"></div>
        </div>
        <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden>
          <ul class="feed">${[['MK', 'Mina logged 6 h on Checkout redesign', 'Today, 17:40'], ['TO', 'Tom closed “Invoice totals round wrong”', 'Today, 11:02'], ['YO', 'You invited Sam to this project', 'Yesterday']].map(([a, t, w]) => `<li><span class="avatar who">${a}</span><p>${t}<small>${w}</small></p></li>`).join('')}</ul>
        </div>
        <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>
          <div class="set">${[['Email digests', ''], ['Weekly report', ''], ['Public link', 'off'], ['Track weekends', 'off']].map(([n, o]) => `<div><span>${n}</span><i class="sw ${o}"></i></div>`).join('')}</div>
        </div>
      </div>
      <p class="caption">Two rows of options, two different jobs. Try both.</p>`;
    const $$ = (s) => [...stage.querySelectorAll(s)];
    const tabs = $$('[role=tab]'), panels = $$('[role=tabpanel]'), segs = $$('.seg button');
    const ink = stage.querySelector('.ink'), thumb = stage.querySelector('.thumb'), chart = stage.querySelector('.chart'), caption = stage.querySelector('.caption');

    const placeInk = (i) => { const t = tabs[i]; ink.style.translate = `${t.offsetLeft}px 0`; ink.style.inlineSize = `${t.offsetWidth}px`; };
    const drawChart = (key) => {
      const { bars, tick } = VIEWS[key], max = Math.max(...bars);
      chart.classList.toggle('wide', bars.length < 10);
      const wide = bars.length < 10;
      chart.innerHTML = bars.map((v, i) => `<i style="--v:${Math.max(2, (v / max) * 100)}%;--n:${i}">${wide ? `<b>${v} h</b>` : ''}${tick(i) ? `<span>${tick(i)}</span>` : ''}</i>`).join('');
    };
    const pickTab = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
      placeInk(i);
      if (focus) tabs[i].focus();
      caption.innerHTML = i === 0 ? 'Back on Overview. The tab brought a whole page back, not a new view of the last one.'
        : `<b>Tab:</b> ${TABS[i]} is a different page. Nothing on it relates to the chart you just left.`;
    };
    const pickSeg = (i, focus) => {
      segs.forEach((b, k) => { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      thumb.style.translate = `${i * 100}% 0`;
      const key = segs[i].dataset.v;
      drawChart(key);
      if (focus) segs[i].focus();
      caption.innerHTML = `<b>Segment:</b> the same ${TOTAL} hours, ${key === 'daily' ? 'one bar per day' : key === 'weekly' ? 'regrouped into 4 weeks' : 'added up day by day'}. Different lens, identical data.`;
    };
    const arrows = (list, pick) => (e) => {
      const at = list.indexOf(e.target);
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (at < 0 || !d) return;
      e.preventDefault(); pick((at + d + list.length) % list.length, true);
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => pickTab(i, false)));
    segs.forEach((b, i) => b.addEventListener('click', () => pickSeg(i, false)));
    stage.querySelector('.tabs').addEventListener('keydown', arrows(tabs, pickTab));
    stage.querySelector('.seg').addEventListener('keydown', arrows(segs, pickSeg));

    drawChart('daily');
    placeInk(0);
    const ro = new ResizeObserver(() => placeInk(tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
    ro.observe(stage.querySelector('.tabs'));
    kit.signal.addEventListener('abort', () => ro.disconnect());
  },
});
