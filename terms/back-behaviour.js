import { term, toggle, action } from '../kit/term.js';

const A = ['Ridge', 'Summit', 'Valley', 'Canyon', 'Harbor', 'Prairie', 'Cedar', 'Glacier', 'Meadow', 'Fjord'];
const B = ['2P', 'Dome', 'Ultralight', 'Tunnel'];
const RESULTS = A.flatMap((a, i) => B.map((b, j) => {
  const price = 120 + ((i * 7 + j * 13) % 11) * 31;
  return { name: `${a} ${b}`, price, two: b === '2P' || b === 'Ultralight' };
}));
const FILTERS = { all: 'All', two: '2-person', cheap: 'Under $300' };
const pass = (f, r) => f === 'all' || (f === 'two' ? r.two : r.price < 300);

export default term({
  hook: 'Back should feel like closing a door, not like starting over',
  explain: [
    'Back behaviour is what happens when someone presses the back button or swipes back. The expectation is simple and strong: return to the previous screen exactly as it was. Same scroll position, same filters, same open tab, same item highlighted.',
    'Browsers do this for plain pages. Single-page apps and native apps have to do it on purpose: keep the list mounted or save its state, restore the scroll, and make every real navigation an entry in the history so Back has somewhere sensible to go.',
  ],
  why: 'Browsing is a loop: scan a list, open one, come back, open the next. When Back drops you at the top with your filters cleared, the loop breaks and every item costs a fresh scroll. People feel it instantly; it is one of the most common complaints about infinite feeds and web shops that lose your place after you check a product.',
  rules: [
    'Return to the same scroll position, filters and selection, every time.',
    'Give every real navigation a history entry; tiny tweaks use replaceState.',
    'Let Back close overlays such as sheets and full-screen modals first.',
    'Never hijack Back to show "are you sure?" unless unsaved work would be lost.',
  ],
  related: ['deep-linking', 'master-detail', 'pagination-infinite-scroll', 'breadcrumbs', 'mental-models'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .u { stroke-dasharray: 150; transition: stroke-dashoffset .5s var(--ease-out); }
      :host(:hover) .u { animation: draw .7s var(--ease-out); }
      @keyframes draw { from { stroke-dashoffset: 150; } }
    </style>
    <rect class="fill-surface stroke-muted" x="14" y="8" width="58" height="84" rx="8" stroke-width="1.5"/>
    <g class="fill-muted"><rect x="22" y="18" width="42" height="10" rx="3"/><rect x="22" y="34" width="42" height="10" rx="3"/>
      <rect x="22" y="66" width="42" height="10" rx="3"/></g>
    <rect class="fill-accent" x="20" y="48" width="46" height="14" rx="4"/>
    <rect class="fill-surface stroke-muted" x="100" y="20" width="48" height="62" rx="8" stroke-width="1.5"/>
    <rect class="fill-accent-soft" x="108" y="28" width="32" height="22" rx="3"/>
    <rect class="fill-muted" x="108" y="56" width="32" height="5" rx="2.5"/><rect class="fill-muted" x="108" y="65" width="22" height="5" rx="2.5"/>
    <path class="stroke-accent u" stroke-width="3" stroke-linecap="round" d="M100 51 C92 51 88 66 79 66 C74 66 72 59 72 55"/>
    <path class="fill-accent" d="M66 58 L72 49 L78 58 Z"/>
  </svg>`,
  thumbAlt: 'A curved arrow returns from a detail card to a list, landing on the very row that was highlighted before',

  controls: {
    restore: toggle({ label: 'Restore where I was', value: true }),
    play: action({ label: 'Play it for me' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, ol, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items: center; }
        .phone { position: relative; justify-self: center; inline-size: min(100%, 280px); block-size: 360px; overflow: hidden;
                 border-radius: var(--radius-5); border: 1px solid var(--line-strong); background: var(--surface); box-shadow: var(--shadow-2); }
        .screen { position: absolute; inset: 0; display: grid; grid-template-rows: auto auto 1fr; transition: translate var(--dur-4) var(--ease-out); background: var(--surface); }
        .detail { grid-template-rows: auto 1fr; translate: 100% 0; box-shadow: var(--shadow-3); }
        .open .detail { translate: 0 0; }
        .open .list { translate: -30% 0; }
        .bar { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-3) var(--space-2); font: 650 var(--step-0) / 1.2 var(--font-display); }
        .chips { display: flex; gap: 6px; padding: 0 var(--space-3) var(--space-2); border-block-end: 1px solid var(--line); }
        .chips button { min-block-size: 28px; padding-inline: 10px; border-radius: 99px; border: 1px solid var(--line-strong); background: var(--surface);
                        font: 600 var(--step--2) / 1 var(--font-ui); cursor: pointer; white-space: nowrap; }
        .chips [aria-pressed="true"] { background: var(--ink); color: var(--surface); border-color: var(--ink); }
        .scroller { overflow: auto; overscroll-behavior: contain; padding: var(--space-2); }
        .scroller ol { list-style: none; padding: 0; display: grid; gap: 4px; }
        .res { inline-size: 100%; display: grid; grid-template-columns: 34px 1fr auto; gap: var(--space-2); align-items: center; padding: 6px var(--space-2);
               border: 0; border-radius: var(--radius-2); background: transparent; text-align: start; cursor: pointer; font-size: var(--step--1); }
        .res:hover { background: var(--surface-2); }
        .res i { inline-size: 34px; block-size: 34px; border-radius: var(--radius-2); background: var(--block); }
        .res small { color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .res .n { color: var(--ink-faint); font-size: var(--step--2); margin-inline-end: 4px; font-variant-numeric: tabular-nums; }
        .res.was { animation: was 1.4s var(--ease-out); }
        .backbtn { min-block-size: 32px; padding-inline: 8px 12px; border-radius: 99px; border: 0; background: var(--accent-soft); color: var(--accent-ink);
                   font: var(--text-label); cursor: pointer; }
        .body { padding: var(--space-3); display: grid; align-content: start; gap: var(--space-3); }
        .hero { block-size: 120px; border-radius: var(--radius-3); background: var(--accent-soft); }
        .body h3 { font: 650 var(--step-1) / 1.1 var(--font-display); }
        .body p { font-size: var(--step--1); color: var(--ink-muted); }
        .side { display: grid; gap: var(--space-3); align-content: center; }
        .side h3 { font: var(--text-label); letter-spacing: .04em; text-transform: uppercase; color: var(--ink-muted); }
        .stackv { list-style: none; padding: 0; display: grid; gap: 6px; }
        .stackv li { padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); border: 1px solid var(--line); background: var(--surface);
                     font-size: var(--step--1); display: grid; gap: 2px; animation: in var(--dur-3) var(--ease-out); }
        .stackv li.top { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
        .stackv span { color: var(--ink-muted); font-size: var(--step--2); font-family: var(--font-mono); }
        .stackv span.lost { color: var(--danger); }
        .say { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; }
        .say b { color: var(--ink); font-variant-numeric: tabular-nums; }
        .say b.bad { color: var(--danger); }
        @keyframes was { 0%, 40% { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); } }
        @keyframes in { from { opacity: 0; translate: 0 -4px; } }
      </style>
      <div class="wrap">
        <div class="phone" data-overflow-ok>
          <section class="screen list" aria-label="Search results">
            <p class="bar">Tents</p>
            <div class="chips" role="group" aria-label="Filter">${Object.entries(FILTERS).map(([k, l]) => `<button type="button" data-f="${k}">${l}</button>`).join('')}</div>
            <div class="scroller" tabindex="0" aria-label="Results list"><ol></ol></div>
          </section>
          <section class="screen detail" aria-label="Product">
            <div class="bar"><button class="backbtn" type="button">‹ Back</button></div>
            <div class="body"><div class="hero"></div><h3 class="name"></h3><p class="price"></p></div>
          </section>
        </div>
        <div class="side">
          <h3>History stack</h3>
          <ol class="stackv" reversed></ol>
          <p class="say" aria-live="polite">Scroll, open any tent, then press Back.</p>
        </div>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const phone = $('.phone');
    const scroller = $('.scroller');
    const ol = scroller.querySelector('ol');
    const stackv = $('.stackv');
    const say = $('.say');
    let filter = 'all';
    let restore = true;
    let saved = null; // { filter, scroll, index }

    const fmt = (n) => n.toLocaleString('en-US');
    function list() {
      const rows = RESULTS.map((r, i) => [r, i]).filter(([r]) => pass(filter, r));
      ol.innerHTML = rows.map(([r, i], k) => `<li><button class="res" type="button" data-i="${i}"><i></i><span><span class="n">${k + 1}</span>${r.name}</span><small>$${r.price}</small></button></li>`).join('');
      for (const b of stage.querySelectorAll('.chips button')) b.setAttribute('aria-pressed', String(b.dataset.f === filter));
    }
    function showStack() {
      const entries = [`<li${saved ? '' : ' class="top"'}>Results${saved ? `<span class="${restore ? '' : 'lost'}">${restore ? `filter=${saved.filter} · scrollY=${fmt(saved.scroll)}px · row ${saved.row}` : 'no saved state'}</span>` : `<span>filter=${filter} · you are here</span>`}</li>`];
      if (saved) entries.unshift(`<li class="top">${RESULTS[saved.index].name}<span>you are here</span></li>`);
      stackv.innerHTML = entries.join('');
    }
    const setOpen = (open) => {
      phone.classList.toggle('open', open);
      $('.list').inert = open;
      $('.detail').inert = !open;
    };

    function openItem(i) {
      const b = ol.querySelector(`[data-i="${i}"]`);
      saved = { filter, scroll: Math.round(scroller.scrollTop), index: i, row: [...ol.children].indexOf(b.parentElement) + 1 };
      const r = RESULTS[i];
      $('.name').textContent = r.name;
      $('.price').textContent = `$${r.price} · ${r.two ? 'sleeps 2' : 'sleeps 3–4'} · 4.6 ★`;
      setOpen(true);
      showStack();
      say.innerHTML = restore
        ? `Back stack saved the list: <b>${FILTERS[filter]}</b>, scrolled <b>${fmt(saved.scroll)}px</b>, row <b>${saved.row}</b>. Now press Back.`
        : 'The list was thrown away when you left. Now press Back.';
      $('.backbtn').focus({ preventScroll: true });
    }

    function goBack() {
      if (!saved) return;
      const s = saved;
      setOpen(false);
      if (restore) {
        filter = s.filter;
        list();
        scroller.scrollTop = s.scroll;
        const b = ol.querySelector(`[data-i="${s.index}"]`);
        b?.classList.add('was');
        b?.focus({ preventScroll: true });
        say.innerHTML = `Back where you were: <b>${FILTERS[filter]}</b>, row <b>${s.row}</b>, <b>${fmt(s.scroll)}px</b> down. Open the next one.`;
      } else {
        filter = 'all';
        list();
        scroller.scrollTop = 0;
        say.innerHTML = `You were on row <b>${s.row}</b>${s.filter !== 'all' ? ` filtered to <b>${FILTERS[s.filter]}</b>` : ''}. Now you’re at row 1 of everything: <b class="bad">${fmt(s.scroll)}px</b> of scrolling to redo.`;
      }
      saved = null;
      showStack();
    }

    ol.addEventListener('click', (e) => { const b = e.target.closest('.res'); if (b) openItem(Number(b.dataset.i)); });
    $('.chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { filter = b.dataset.f; list(); scroller.scrollTop = 0; showStack(); } });
    $('.backbtn').addEventListener('click', goBack);

    function play() {
      if (saved) goBack();
      filter = 'cheap';
      list();
      scroller.scrollTop = 0;
      const target = [...ol.querySelectorAll('.res')][13];
      kit.after(300, () => scroller.scrollTo({ top: target.parentElement.offsetTop - scroller.offsetTop - 40, behavior: kit.reducedMotion ? 'auto' : 'smooth' }));
      kit.after(1300, () => openItem(Number(target.dataset.i)));
      kit.after(2900, goBack);
    }

    list();
    return (s, changed) => {
      restore = s.restore;
      showStack();
      if (changed === 'play') play();
    };
  },
});
