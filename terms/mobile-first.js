import { term, range, choice } from '../kit/term.js';

// The same page written two ways. Each block is a media query (null = every screen); each line a declaration.
const SHEETS = {
  desktop: [
    { q: null, d: [['page', 'display', 'flex'], ['side', 'width', '280px'], ['grid', 'columns', '3'], ['hero', 'height', '420px'], ['links', 'display', 'flex'], ['menu', 'display', 'none']] },
    { q: ['max', 1023], d: [['page', 'display', 'block'], ['side', 'width', 'auto'], ['grid', 'columns', '2'], ['hero', 'height', '280px'], ['links', 'display', 'none'], ['menu', 'display', 'flex']] },
    { q: ['max', 639], d: [['grid', 'columns', '1'], ['hero', 'height', '180px']] },
  ],
  mobile: [
    { q: null, d: [['hero', 'height', '180px'], ['links', 'display', 'none']] },
    { q: ['min', 640], d: [['grid', 'columns', '2'], ['hero', 'height', '280px']] },
    { q: ['min', 1024], d: [['page', 'display', 'flex'], ['side', 'width', '280px'], ['grid', 'columns', '3'], ['hero', 'height', '420px'], ['links', 'display', 'flex'], ['menu', 'display', 'none']] },
  ],
};
// What the browser does when no line says otherwise.
const DEFAULTS = { 'page.display': 'block', 'side.width': 'auto', 'grid.columns': '1', 'links.display': 'flex', 'menu.display': 'flex' };
const matches = (q, w) => !q || (q[0] === 'min' ? w >= q[1] : w <= q[1]);

const RECIPES = [
  ['Sesame noodles', '15 min'], ['Charred greens', '10 min'], ['Miso soup', '20 min'],
  ['Crispy tofu', '25 min'], ['Herb rice', '18 min'], ['Ginger broth', '30 min'],
];

export default term({
  hook: 'Pack the carry-on first; add the suitcase only when there is room for it',
  explain: [
    'Mobile-first means you design and code the smallest screen first, then add layout as space appears. In CSS the base styles are the phone layout, and `@media (min-width: …)` blocks layer on columns, sidebars and bigger type.',
    'Desktop-first runs the other way: you build the wide layout, then write `max-width` queries that undo it piece by piece as the screen shrinks.',
  ],
  why: 'Starting small forces the real question: what matters when there is room for one thing? Desktop-first buries that answer under max-width queries that only undo, and every new desktop rule needs another undo.',
  rules: [
    'Write base styles for a 320px-wide screen, with no media query at all.',
    'Add layout with `min-width` queries; avoid `max-width` overrides that undo work.',
    'Decide the content order for one column before you design any grid.',
    'Load heavy extras (big images, maps, video) only from the larger breakpoints.',
  ],
  related: ['breakpoints', 'progressive-disclosure', 'container-queries', 'thumb-zone', 'grid-systems'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ghost { stroke: var(--line-strong); fill: none; stroke-width: 2; stroke-dasharray: 4 4; transition: stroke .35s var(--ease-out); }
      .ghost.two { transition-delay: .1s; }
      :host(:hover) .ghost, :host(:focus-within) .ghost { stroke: var(--accent); }
    </style>
    <rect class="ghost two" x="14" y="6" width="132" height="80" rx="6"/>
    <path class="ghost two" d="M64 86 v8 M54 95 h52" stroke-linecap="round"/>
    <rect class="ghost" x="20" y="24" width="64" height="66" rx="6"/>
    <rect class="fill-accent" x="26" y="44" width="28" height="42" rx="5"/>
    <rect class="fill-surface" x="30" y="51" width="20" height="4" rx="1.5"/>
    <rect class="fill-surface" x="30" y="59" width="20" height="10" rx="1.5"/>
    <rect class="fill-surface" x="30" y="72" width="14" height="3" rx="1.5"/>
  </svg>`,
  thumbAlt: 'A small solid phone in the corner of a dashed tablet outline, which sits inside a dashed monitor outline',

  controls: {
    approach: choice({ label: 'Approach', options: { desktop: 'Desktop-first', mobile: 'Mobile-first' }, value: 'desktop' }),
    width: range({ label: 'Screen width', min: 320, max: 1280, step: 5, value: 375, unit: 'px' }),
  },

  spot: {
    scene: 'A recipe site’s stylesheet, open on a phone',
    broken: { approach: 'desktop', width: 375 },
    fixed: { approach: 'mobile', width: 375 },
    answer: 'The CSS builds the desktop page, then 8 max-width lines take it apart again for small screens. Writing the phone layout first and adding layout with min-width queries leaves nothing to undo.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, ul, ol, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); }
        @container (min-width: 760px) { .wrap { grid-template-columns: minmax(0, 1.45fr) minmax(260px, 1fr); align-items: start; } }

        /* the resizable browser window: logical width W, scaled down only when it can't fit */
        .fit { min-inline-size: 0; }
        .win { margin-inline: auto; border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: clip;
               transition: inline-size var(--dur-2) var(--ease-out); }
        .bar { display: flex; align-items: center; gap: 5px; padding: 8px 10px; background: var(--surface-2); border-block-end: 1px solid var(--line); }
        .bar i { inline-size: 7px; block-size: 7px; border-radius: 99px; background: var(--line-strong); flex: none; }
        .url { flex: 1; min-inline-size: 0; margin-inline-start: 6px; padding: 1px 10px; border-radius: 99px; background: var(--surface); color: var(--ink-muted);
               font: 500 var(--step--2) / 1.7 var(--font-mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .px { font: 650 var(--step--2) / 1 var(--font-mono); color: var(--accent-ink); font-variant-numeric: tabular-nums; flex: none; }
        .vp { position: relative; block-size: clamp(240px, 34cqi, 340px); overflow: clip; }
        .screen { position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; background: var(--surface); font-size: 16px; line-height: 1.4; overflow: clip;
                  transition: inline-size var(--dur-2) var(--ease-out), block-size var(--dur-2) var(--ease-out), scale var(--dur-2) var(--ease-out); }

        /* the page inside the window (logical px) */
        .p-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; border-block-end: 1px solid var(--line); }
        .logo { display: flex; align-items: center; gap: 8px; font: 700 21px / 1 var(--font-display); letter-spacing: -.01em; }
        .logo::before { content: ''; inline-size: 18px; block-size: 18px; border-radius: 6px 6px 6px 50%; background: var(--accent); }
        .links { gap: 22px; font-size: 15px; font-weight: 550; color: var(--ink-muted); }
        .links b { color: var(--ink); }
        .menu { display: flex; flex-direction: column; justify-content: center; gap: 5px; inline-size: 40px; block-size: 40px; padding: 10px; border-radius: 10px; background: var(--surface-2); }
        .menu i { block-size: 2px; border-radius: 2px; background: var(--ink); }
        .hero { display: flex; align-items: flex-end; padding: 22px; color: var(--on-accent); overflow: clip;
                background: linear-gradient(140deg, var(--accent), color-mix(in oklab, var(--accent) 55%, var(--ink))); }
        .hero h3 { font: 650 30px / 1.05 var(--font-display); letter-spacing: -.02em; max-inline-size: 14ch; }
        .p-body { gap: 24px; padding: 20px; }
        .main { flex: 1; min-inline-size: 0; }
        .grid { column-gap: 16px; }
        .card { break-inside: avoid; margin-block-end: 16px; display: grid; gap: 6px; }
        .card i { aspect-ratio: 4 / 3; border-radius: 10px; background: radial-gradient(circle at 50% 58%, var(--surface) 0 24%, transparent 25%), var(--accent-soft); }
        .card:nth-child(3n+2) i { background: radial-gradient(circle at 50% 58%, var(--surface) 0 24%, transparent 25%), var(--block); }
        .card b { font-size: 16px; font-weight: 650; }
        .card small { font-size: 13px; color: var(--ink-muted); }
        .side { flex: none; align-self: flex-start; display: grid; gap: 10px; padding: 18px; border-radius: 14px; background: var(--surface-2); }
        .side b { font-size: 15px; }
        .side span { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--ink-muted); }
        .side span::before { content: ''; inline-size: 14px; block-size: 14px; border-radius: 4px; border: 1.5px solid var(--line-strong); }

        /* the stylesheet */
        .css { display: grid; align-content: start; border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line); overflow: clip; }
        .tally { display: grid; grid-template-columns: 1fr 1fr; border-block-end: 1px solid var(--line); }
        .tally div { display: grid; gap: 2px; padding: var(--space-3) var(--space-4); }
        .tally div + div { border-inline-start: 1px solid var(--line); }
        .tally strong { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.02em; transition: color var(--dur-2); }
        .tally span { font-size: var(--step--1); color: var(--ink-muted); }
        .tally .zero { color: var(--success); } .tally .some { color: var(--danger); }
        .css > .note { padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); text-align: start; min-block-size: 0; }
        .code { padding: var(--space-3) var(--space-4); font: 500 12px / 1.7 var(--font-mono); }
        .code div { white-space: pre; border-radius: 4px; padding-inline: 4px; margin-inline: -4px; transition: opacity var(--dur-2), color var(--dur-2), background-color var(--dur-2); }
        .code .q { color: var(--ink-muted); }
        .code .q.hit { color: var(--accent-ink); font-weight: 650; }
        .code .d.on { color: var(--ink); }
        .code .d.on .v { color: var(--accent-ink); font-weight: 650; }
        /* Struck through: set earlier, replaced at this width. Red bar: a line whose only job is to undo another. */
        .code .d.over { color: var(--ink-faint); text-decoration: line-through 1.5px; }
        .code .d.undo { background: color-mix(in oklab, var(--danger) 9%, transparent); box-shadow: inset 3px 0 0 var(--danger); }
        .code .off { opacity: .3; }
        .note { text-wrap: pretty; min-block-size: 3em; }
      </style>
      <div class="wrap">
        <div class="fit">
          <div class="win">
            <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span class="url">pantry.recipes</span><span class="px"></span></div>
            <div class="vp" aria-hidden="true" data-overflow-ok>
              <div class="screen">
                <header class="p-head"><span class="logo">Pantry</span>
                  <nav class="links"><b>Recipes</b><span>Plans</span><span>Saved</span><span>Shop</span></nav>
                  <span class="menu"><i></i><i></i><i></i></span></header>
                <section class="hero"><h3>Weeknight noodles in fifteen minutes</h3></section>
                <div class="p-body">
                  <div class="main"><div class="grid">${RECIPES.map(([n, t]) => `<div class="card"><i></i><b>${n}</b><small>${t}</small></div>`).join('')}</div></div>
                  <aside class="side"><b>Shopping list</b><span>Rice noodles</span><span>Spring onions</span><span>Tahini</span><span>Chilli crisp</span></aside>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="css">
          <div class="tally" aria-live="polite">
            <div><strong class="read"></strong><span>lines to write and maintain</span></div>
            <div><strong class="undone"></strong><span>lines that only undo other lines</span></div>
          </div>
          <p class="note caption"></p>
          <div class="code" aria-hidden="true"></div>
        </div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const fit = $('.fit'), win = $('.win'), vp = $('.vp'), screen = $('.screen'), code = $('.code');
    const els = { page: $('.p-body'), side: $('.side'), grid: $('.grid'), hero: $('.hero'), links: $('.links'), menu: $('.menu') };
    const px = $('.px'), read = $('.read'), undone = $('.undone'), note = $('.note');

    let W = 375;
    const layout = () => {
      const s = Math.min(1, fit.clientWidth / W);
      win.style.inlineSize = `${W * s}px`;
      screen.style.inlineSize = `${W}px`;
      screen.style.blockSize = `${vp.clientHeight / s}px`;
      screen.style.scale = String(s);
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    let shown = '';
    return (s) => {
      W = s.width;
      const sheet = SHEETS[s.approach];
      if (shown !== s.approach) {
        shown = s.approach;
        code.innerHTML = sheet.map((b, bi) => {
          const lines = b.d.map(([sel, p, v], di) => `<div class="d" data-k="${bi}-${di}">${b.q ? '  ' : ''}${`.${sel}`.padEnd(6)} { ${p}: <span class="v">${v}</span> }</div>`).join('');
          return b.q ? `<div class="q" data-b="${bi}">@media (${b.q[0]}-width: ${b.q[1]}px) {</div>${lines}<div class="q" data-b="${bi}">}</div>` : lines;
        }).join('');
      }
      // Cascade: later matching declarations win; earlier ones for the same property were applied and then overridden.
      const winner = new Map();
      let applied = 0;
      sheet.forEach((b, bi) => { if (matches(b.q, W)) b.d.forEach(([sel, p], di) => { applied++; winner.set(`${sel}.${p}`, `${bi}-${di}`); }); });
      const over = applied - winner.size;
      // The maintenance cost doesn't depend on the screen: every max-width line exists only to take back a base line.
      const total = sheet.reduce((n, b) => n + b.d.length, 0);
      const undo = sheet.reduce((n, b) => n + (b.q?.[0] === 'max' ? b.d.length : 0), 0);
      sheet.forEach((b, bi) => {
        const hit = matches(b.q, W);
        code.querySelectorAll(`.q[data-b="${bi}"]`).forEach((q) => { q.classList.toggle('hit', hit); q.classList.toggle('off', !hit); });
        b.d.forEach(([sel, p], di) => {
          const line = code.querySelector(`[data-k="${bi}-${di}"]`);
          const on = hit && winner.get(`${sel}.${p}`) === `${bi}-${di}`;
          line.classList.toggle('on', on);
          line.classList.toggle('over', hit && !on);
          line.classList.toggle('off', !hit);
          line.classList.toggle('undo', b.q?.[0] === 'max');
        });
      });
      // Paint the preview from the winning values, so the page really is the stylesheet above.
      const val = (k) => {
        const id = winner.get(k);
        if (!id) return DEFAULTS[k];
        const [bi, di] = id.split('-').map(Number);
        return sheet[bi].d[di][2];
      };
      els.page.style.display = val('page.display');
      els.side.style.inlineSize = val('side.width');
      els.grid.style.columns = val('grid.columns');
      els.hero.style.blockSize = val('hero.height');
      els.links.style.display = val('links.display');
      els.menu.style.display = val('menu.display');
      layout();

      px.textContent = `${W}px`;
      read.textContent = total;
      undone.textContent = undo;
      undone.className = `undone ${undo ? 'some' : 'zero'}`;
      note.textContent = s.approach === 'desktop'
        ? over
          ? `At ${W}px, ${over} lines are crossed out: the base builds a desktop page and the max-width queries take it apart again. ${undo} of ${total} lines exist only to undo.`
          : `At ${W}px the undo queries sit idle, but you still wrote all ${undo}, and every new desktop rule needs a matching undo.`
        : W < 640
          ? `At ${W}px the ${applied} base lines are the whole phone layout. Each query below only adds for bigger screens; none takes anything back.`
          : `At ${W}px the min-width queries add columns${W >= 1024 ? ', a sidebar' : ''} and a taller hero on top of the phone styles. ${total} lines, none written only to undo.`;
    };
  },
});
