import { term, choice } from '../kit/term.js';

const TOTAL = 120, PER = 10;
const ADJ = ['Brass', 'Oak', 'Linen', 'Matte', 'Ceramic', 'Walnut', 'Smoked', 'Paper', 'Rattan', 'Concrete', 'Opal', 'Copper'];
const NOUN = ['desk lamp', 'floor lamp', 'pendant', 'wall light', 'table lamp', 'reading light', 'clip lamp'];
const item = (i) => ({ name: `${ADJ[(i * 7) % ADJ.length]} ${NOUN[(i * 3) % NOUN.length]}`, price: 29 + ((i * 37) % 180), hue: (i * 47) % 360 });
const NOTES = {
  pages: 'Pages give you a place: “page 3 of 12” is a bookmark you can come back to, share, or tell a friend. The footer is always one scroll away.',
  more: 'A middle path: content keeps flowing, but only when you ask, so the footer stays reachable between clicks.',
  infinite: 'Momentum, no friction, no sense of place. Try reaching the footer: every time you get close, it runs away.',
};

export default term({
  hook: 'Pages give you a bookmark; infinite scroll gives you momentum',
  explain: [
    'Long lists have to arrive in pieces. Pagination splits them into numbered pages you click between. Infinite scroll quietly loads the next batch as you near the bottom. "Load more" sits between them: the list grows, but only when you press the button.',
    'Each trades place for flow. Numbered pages tell you where you are and how much is left. Infinite scroll removes every stop, which suits feeds you browse, but loses your position, breaks the back button and makes the footer unreachable.',
  ],
  why: 'Social feeds scroll forever because the goal is to keep you browsing; Google and online shops use pages or "Load more" because people compare, return to and share results. Finding needs a place; browsing needs flow.',
  rules: [
    'Use pages or "Load more" for search results and anything people compare or come back to.',
    'Reserve infinite scroll for feeds, and never put important links in a footer below one.',
    'Show where the reader is ("Showing 31–40 of 120") and keep that position when they come back.',
    'Load the next batch before the reader hits the bottom, with skeleton rows while it arrives.',
  ],
  related: ['loading-states-skeleton-screens', 'back-behaviour', 'deep-linking', 'wayfinding', 'perceived-performance'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .flow { transition: transform .8s var(--ease-in-out); }
      :host(:hover) .flow { transform: translateY(-14px); }
    </style>
    <rect class="fill-muted" x="12" y="62" width="14" height="14" rx="3"/>
    <rect class="fill-accent" x="30" y="62" width="14" height="14" rx="3"/>
    <rect class="fill-muted" x="48" y="62" width="14" height="14" rx="3"/>
    <circle class="fill-muted" cx="68" cy="69" r="1.6"/><circle class="fill-muted" cx="74" cy="69" r="1.6"/>
    <rect class="fill-surface" x="12" y="14" width="64" height="40" rx="4"/>
    <rect class="fill-muted" x="18" y="21" width="44" height="5" rx="2.5"/><rect class="fill-muted" x="18" y="31" width="36" height="5" rx="2.5"/><rect class="fill-muted" x="18" y="41" width="48" height="5" rx="2.5"/>
    <rect class="fill-muted" x="91" y="0" width="1.5" height="100"/>
    <g class="flow">
      <rect class="fill-surface" x="100" y="6" width="48" height="20" rx="4"/>
      <rect class="fill-surface" x="100" y="30" width="48" height="20" rx="4"/>
      <rect class="fill-surface" x="100" y="54" width="48" height="20" rx="4" opacity=".75"/>
      <rect class="fill-surface" x="100" y="78" width="48" height="20" rx="4" opacity=".45"/>
      <rect class="fill-surface" x="100" y="102" width="48" height="20" rx="4" opacity=".25"/>
    </g>
    <path class="stroke-accent" d="M124 84v12m-5-5 5 5 5-5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'Left: a short list above numbered squares, one highlighted. Right: an endless column of cards fading downward past an arrow',

  controls: {
    mode: choice({ label: 'Loading', options: { pages: 'Pages', more: 'Load more', infinite: 'Infinite scroll' }, value: 'infinite' }),
  },

  spot: {
    scene: 'Lamp search results; you are scrolling down to the Returns link',
    broken: { mode: 'infinite' },
    fixed: { mode: 'pages' },
    answer: 'Every time you near the bottom, more lamps load and the footer runs away, and nothing says where you are. Pages (or "Load more") give a place you can return to and a footer you can reach.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .card { max-inline-size: 560px; margin-inline: auto; overflow: clip; }
        .bar { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .bar b { font: 600 var(--step-1)/1.2 var(--font-display); }
        .where { font-size: var(--step--1); color: var(--ink-muted); font-variant-numeric: tabular-nums; }
        .scroll { block-size: 300px; overflow: auto; overscroll-behavior: contain; }
        ul { list-style: none; margin: 0; padding: var(--space-2) var(--space-3); display: grid; gap: 2px; }
        li { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: var(--space-3); padding: var(--space-2); border-radius: var(--radius-2); }
        li .pic { block-size: 40px; border-radius: var(--radius-2); background: light-dark(oklch(90% 0.05 var(--ph)), oklch(36% 0.025 var(--ph))); }
        li b { font-weight: 550; font-size: var(--step--1); } li small { display: block; color: var(--ink-faint); font-size: var(--step--2); font-variant-numeric: tabular-nums; }
        li .price { font-weight: 600; font-variant-numeric: tabular-nums; font-size: var(--step--1); }
        li.new { animation: in var(--dur-3) var(--ease-out); }
        @keyframes in { from { opacity: 0; translate: 0 8px; } }
        li.sk .pic, li.sk b, li.sk .price { background: var(--block); color: transparent; border-radius: var(--radius-1); animation: pulse 1s ease-in-out infinite alternate; }
        @keyframes pulse { to { opacity: .45; } }
        .nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; padding: var(--space-3); }
        .nav button { min-inline-size: 40px; block-size: 40px; padding-inline: var(--space-2); border-radius: var(--radius-2); border: 1px solid var(--line); background: var(--surface); cursor: pointer; font-variant-numeric: tabular-nums; }
        .nav button:hover:not([disabled]) { border-color: var(--line-strong); }
        .nav button[aria-current=page] { background: var(--accent); color: var(--on-accent); border-color: var(--accent); font-weight: 700; }
        .nav button[disabled] { opacity: .4; cursor: default; }
        .nav .gap { align-self: center; color: var(--ink-faint); padding-inline: 4px; }
        .nav .more { padding-inline: var(--space-4); font-weight: 600; }
        .end { text-align: center; color: var(--ink-muted); font-size: var(--step--1); padding: var(--space-3); }
        footer { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-4); padding: var(--space-5) var(--space-4); background: var(--surface-2); border-block-start: 1px solid var(--line); font-size: var(--step--1); }
        footer a { color: var(--ink-muted); }
        .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2); max-inline-size: 560px; margin: var(--space-4) auto 0; }
        .stats div { padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .stats dt { font: var(--text-label); font-size: var(--step--2); color: var(--ink-muted); }
        .stats dd { margin: 2px 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
        .stats .run { color: var(--danger); } .stats .ok { color: var(--success); }
        .caption { margin: var(--space-3) auto 0; max-inline-size: 62ch; }
      </style>
      <div class="card surface">
        <div class="bar"><b>Lamps</b><span class="where" aria-live="off"></span></div>
        <div class="scroll" tabindex="0" role="region" aria-label="Search results, scrollable">
          <ul></ul>
          <div class="nav"></div>
          <footer><a href="#about">About</a><a href="#help">Help</a><a href="#returns">Returns</a><a href="#contact">Contact</a></footer>
        </div>
      </div>
      <dl class="stats"><div><dt>Loaded</dt><dd class="s-loaded"></dd></div><div><dt>Place</dt><dd class="s-place"></dd></div><div><dt>Footer</dt><dd class="s-foot"></dd></div></dl>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const scroll = $('.scroll'), list = $('ul'), nav = $('.nav'), foot = $('footer'), where = $('.where'), caption = $('.caption');
    let mode = 'infinite', page = 0, count = PER, loading = false, escapes = 0, gen = 0;

    const row = (i, fresh) => { const it = item(i); return `<li class="${fresh ? 'new' : ''}" style="--ph:${it.hue}"><span class="pic"></span><span><b>${it.name}</b><small>No. ${String(i + 1).padStart(3, '0')}</small></span><span class="price">$${it.price}</span></li>`; };
    const skeleton = '<li class="sk"><span class="pic"></span><span><b>Loading lamp name</b></span><span class="price">$00</span></li>'.repeat(3);
    const pages = Math.ceil(TOTAL / PER);

    const footerSeen = () => scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - foot.offsetHeight * 0.5;
    const stats = () => {
      const shown = mode === 'pages' ? PER : count;
      $('.s-loaded').textContent = `${shown}/${TOTAL}`;
      if (mode === 'pages') $('.s-place').textContent = `Page ${page + 1} of ${pages}`;
      else {
        const rowH = list.firstElementChild?.offsetHeight || 56;
        const at = Math.min(count, Math.floor(scroll.scrollTop / (rowH + 2)) + 1);
        $('.s-place').textContent = `Row ${at}`;
      }
      const seen = footerSeen();
      const f = $('.s-foot');
      f.textContent = seen ? 'Reached' : mode === 'infinite' && escapes ? `Escaped ${escapes}×` : 'Below';
      f.className = `s-foot ${seen ? 'ok' : mode === 'infinite' && escapes ? 'run' : ''}`;
      where.textContent = mode === 'pages' ? `Showing ${page * PER + 1}–${page * PER + PER} of ${TOTAL}` : `${count} of ${TOTAL} loaded`;
    };
    const drawNav = () => {
      if (mode === 'pages') {
        const nums = [...new Set([0, 1, page - 1, page, page + 1, pages - 2, pages - 1])].filter((n) => n >= 0 && n < pages).sort((a, b) => a - b);
        let html = `<button data-p="${page - 1}" aria-label="Previous page" ${page === 0 ? 'disabled' : ''}>‹</button>`;
        nums.forEach((n, k) => {
          if (k && n - nums[k - 1] > 1) html += '<span class="gap" aria-hidden="true">…</span>';
          html += `<button data-p="${n}" aria-label="Page ${n + 1}" ${n === page ? 'aria-current="page"' : ''}>${n + 1}</button>`;
        });
        nav.innerHTML = `${html}<button data-p="${page + 1}" aria-label="Next page" ${page === pages - 1 ? 'disabled' : ''}>›</button>`;
      } else if (mode === 'more') {
        nav.innerHTML = count < TOTAL ? `<button class="more">Show ${PER} more</button>` : '<p class="end">That\'s all 120 lamps.</p>';
      } else nav.innerHTML = count < TOTAL ? '' : '<p class="end">That\'s all 120 lamps.</p>';
    };
    const draw = () => {
      if (mode === 'pages') list.innerHTML = Array.from({ length: PER }, (_, k) => row(page * PER + k)).join('');
      else list.innerHTML = Array.from({ length: count }, (_, k) => row(k)).join('');
      drawNav(); stats();
    };
    const append = () => {
      if (loading || count >= TOTAL) return;
      loading = true;
      const g = gen;
      list.insertAdjacentHTML('beforeend', skeleton);
      kit.after(650, () => {
        if (g !== gen) return;
        list.querySelectorAll('.sk').forEach((el) => el.remove());
        const from = count; count = Math.min(TOTAL, count + PER);
        list.insertAdjacentHTML('beforeend', Array.from({ length: count - from }, (_, k) => row(from + k, true)).join(''));
        loading = false;
        if (mode === 'infinite') { escapes++; caption.textContent = `${count} lamps and counting. The footer just slipped away again (${escapes}×). Where were you, row 14 or row 41?`; }
        drawNav(); stats();
      });
    };

    foot.addEventListener('click', (e) => e.preventDefault());
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('more')) { append(); return; }
      page = Number(b.dataset.p);
      scroll.scrollTop = 0;
      draw();
      nav.querySelector('[aria-current=page]')?.focus();
      kit.announce(`Page ${page + 1} of ${pages}`);
      caption.textContent = `Page ${page + 1} of ${pages}. Leave and come back, and “page ${page + 1}” is still exactly here.`;
    });
    scroll.addEventListener('scroll', () => {
      if (mode === 'infinite' && scroll.scrollTop + scroll.clientHeight > scroll.scrollHeight - foot.offsetHeight - 140) append();
      stats();
    }, { passive: true });

    // Spot the problem: nobody scrolls for you there, so head for the footer three times on our own.
    const seek = () => scroll.scrollTo({ top: scroll.scrollHeight, behavior: kit.reducedMotion ? 'auto' : 'smooth' });

    return (s) => {
      mode = s.mode; gen++; loading = false; page = 0; count = PER * 2; escapes = 0;
      scroll.scrollTop = 0;
      draw();
      caption.textContent = NOTES[mode];
      if (kit.quiz) { const g = gen; [700, 2000, 3300].forEach((ms) => kit.after(ms, () => { if (g === gen) seek(); })); }
    };
  },
});
