import { term, range, choice } from '../kit/term.js';

const PAGE = 620, PAD = 16, GAP = 16; // logical page width: wide enough that a viewport query always says "wide"
const VIEWPORT_BP = 600, SLOT_BP = 340;

const card = (slot) => `
  <article class="card">
    <div class="img"><i></i></div>
    <div class="txt">
      <b>Night swim at the lido</b>
      <small>Sat 14 June · 18 going</small>
      <span class="act"><u>RSVP</u><em>Share</em></span>
    </div>
  </article>`;

export default term({
  hook: 'A component should ask how big its box is, not how big the screen is',
  explain: [
    'A media query asks about the viewport. A container query asks about the element the component sits in: mark a parent with `container-type: inline-size`, then write `@container (width >= 340px) { … }` for whatever is inside it.',
    'That makes a component portable. The same card can sit in a wide main column, a narrow sidebar or a modal, and each copy picks the layout that fits its own slot.',
  ],
  why: 'Drop a card into a 220px sidebar and a media query still says “wide screen”, so it crams a side-by-side layout in and the title wraps word by word. Design systems used to ship a “compact” variant; now the card can decide.',
  rules: [
    'Use media queries for the page layout and container queries for components.',
    'Put `container-type: inline-size` on the slot, not on the component itself.',
    'Set each threshold from the component’s own content, e.g. switch layout at 340px.',
    'Size inside with `cqi` units so padding and type follow the container too.',
  ],
  related: ['breakpoints', 'component-variants', 'mobile-first', 'design-tokens', 'fluid-type-and-spacing'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .box { transition: stroke-dashoffset .6s var(--ease-out); }
      :host(:hover) .box, :host(:focus-within) .box { stroke-dashoffset: 14; }
    </style>
    <rect class="stroke-accent box" x="8" y="14" width="88" height="72" rx="6" stroke-width="1.8" stroke-dasharray="5 4"/>
    <rect class="fill-surface" x="16" y="32" width="72" height="36" rx="5"/>
    <rect class="fill-accent" x="20" y="36" width="28" height="28" rx="3"/>
    <rect class="fill-ink" x="53" y="40" width="30" height="5" rx="2"/>
    <rect class="fill-muted" x="53" y="49" width="24" height="4" rx="2"/>
    <rect class="fill-accent-soft" x="53" y="56" width="16" height="6" rx="2"/>
    <rect class="stroke-accent box" x="106" y="14" width="46" height="72" rx="6" stroke-width="1.8" stroke-dasharray="5 4"/>
    <rect class="fill-surface" x="112" y="20" width="34" height="60" rx="5"/>
    <rect class="fill-accent" x="116" y="24" width="26" height="22" rx="3"/>
    <rect class="fill-ink" x="116" y="51" width="24" height="5" rx="2"/>
    <rect class="fill-muted" x="116" y="60" width="18" height="4" rx="2"/>
    <rect class="fill-accent-soft" x="116" y="68" width="16" height="6" rx="2"/>
  </svg>`,
  thumbAlt: 'Two dashed boxes, one wide and one narrow, each holding the same card: side by side in the wide box, stacked in the narrow one',

  controls: {
    asks: choice({ label: 'The card asks', options: { viewport: 'The viewport', container: 'Its own slot' }, value: 'viewport' }),
    side: range({ label: 'Sidebar width', min: 180, max: 420, step: 10, value: 220, unit: 'px' }),
  },

  spot: {
    scene: 'An events site showing the same card in two columns',
    broken: { asks: 'viewport', side: 220 },
    fixed: { asks: 'container', side: 220 },
    answer: 'Both cards ask the screen how wide it is, so the sidebar copy also goes side by side and crushes its title. Asking its own slot (`@container`) lets the narrow copy stack.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, ul, figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .fit { min-inline-size: 0; }
        .win { margin-inline: auto; border-radius: var(--radius-3); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-2); overflow: clip; }
        .vp { position: relative; overflow: clip; }
        /* The screen stands in for the viewport, so a query on it behaves like @media. */
        .screen { container: page / inline-size; position: absolute; inset: 0 auto auto 0; transform-origin: 0 0; inline-size: ${PAGE}px; background: var(--surface-2); font-size: 16px; line-height: 1.35; }

        .s-head { display: flex; align-items: center; gap: 10px; padding: 12px ${PAD}px; background: var(--surface); border-block-end: 1px solid var(--line); font: 700 18px / 1 var(--font-display); }
        .s-head::before { content: ''; inline-size: 16px; block-size: 16px; border-radius: 99px; background: var(--accent); }
        .page { display: grid; gap: ${GAP}px; padding: ${PAD}px; grid-template-columns: minmax(0, 1fr) var(--side); align-items: start; }
        .slot { container: slot / inline-size; display: grid; gap: 12px; position: relative; border-radius: 16px; padding: 0; min-inline-size: 0; }
        .slot::after { content: ''; position: absolute; inset: -6px; border-radius: 18px; border: 2px dashed var(--accent); opacity: 0; transition: opacity var(--dur-2); pointer-events: none; }
        .by-container .slot::after { opacity: .9; }
        .by-viewport .page { outline: 2px dashed var(--accent); outline-offset: -8px; border-radius: 4px; }
        .slot > h4 { margin: 0; font: 650 15px / 1 var(--font-ui); color: var(--ink-muted); }
        .lines { gap: 8px; } .lines > i { block-size: 10px; }

        /* one component, two possible answers to "how much room do I have?" */
        .card { display: grid; gap: 12px; padding: 12px; border-radius: 14px; background: var(--surface); box-shadow: var(--shadow-1); align-items: center; min-inline-size: 0; }
        .img { aspect-ratio: 16 / 9; border-radius: 10px; overflow: clip; position: relative;
               background: linear-gradient(170deg, color-mix(in oklab, var(--accent) 40%, var(--accent-soft)), var(--accent) 70%); }
        .img i { position: absolute; inset: auto 0 0; block-size: 34%; background: repeating-linear-gradient(170deg, color-mix(in oklab, var(--surface) 35%, transparent) 0 3px, transparent 3px 10px); }
        .img::before { content: ''; position: absolute; inline-size: 22%; aspect-ratio: 1; inset: 16% 18% auto auto; border-radius: 99px; background: var(--accent-soft); }
        .txt { display: grid; gap: 6px; min-inline-size: 0; }
        .txt b { font: 650 22px / 1.15 var(--font-display); letter-spacing: -.01em; }
        .txt small { font-size: 15px; color: var(--ink-muted); }
        .act { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 4px; }
        .act u, .act em { text-decoration: none; font-style: normal; padding: 7px 14px; border-radius: 8px; font-size: 15px; font-weight: 650; }
        .act u { background: var(--accent); color: var(--on-accent); }
        .act em { box-shadow: inset 0 0 0 1px var(--line-strong); }
        @container page (width >= ${VIEWPORT_BP}px) {
          .by-viewport .card { grid-template-columns: 40% minmax(0, 1fr); }
          .by-viewport .img { aspect-ratio: 1; }
        }
        @container slot (width >= ${SLOT_BP}px) {
          .by-container .card { grid-template-columns: 40% minmax(0, 1fr); }
          .by-container .img { aspect-ratio: 1; }
        }

        .query { justify-self: start; padding: 4px 12px; border-radius: var(--radius-2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line);
                 font: 600 var(--step--1) / 1.5 var(--font-mono); color: var(--accent-ink); }
        .slots { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
        @container (min-width: 560px) { .slots { grid-template-columns: 1fr 1fr; gap: var(--space-3); } }
        .slots li { display: grid; grid-template-columns: auto 1fr; gap: 2px var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
        .slots .ic { grid-row: span 2; inline-size: 28px; block-size: 28px; border-radius: 99px; display: grid; place-items: center; font: 700 14px / 1 var(--font-ui); }
        .slots .ok .ic { background: color-mix(in oklab, var(--success) 16%, transparent); color: var(--success); }
        .slots .bad .ic { background: color-mix(in oklab, var(--danger) 16%, transparent); color: var(--danger); }
        .slots b { font-weight: 650; font-size: var(--step--1); }
        .slots b span { font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--accent-ink); }
        .slots small { font-size: var(--step--1); color: var(--ink-muted); }
        .note { text-align: start; text-wrap: pretty; min-block-size: 3em; }
      </style>
      <div class="wrap">
        <div class="fit">
          <div class="win">
            <div class="vp" aria-hidden="true" data-overflow-ok>
              <div class="screen">
                <header class="s-head">Weekend club</header>
                <div class="page">
                  <section class="slot main"><h4>This week</h4>${card()}<div class="lines"><i></i><i></i><i style="--w:70%"></i></div></section>
                  <aside class="slot side"><h4>Up next</h4>${card()}</aside>
                </div>
              </div>
            </div>
          </div>
        </div>
        <code class="query"></code>
        <ul class="slots" aria-live="polite"><li class="r-main"></li><li class="r-side"></li></ul>
        <p class="note caption"></p>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const fit = $('.fit'), win = $('.win'), vp = $('.vp'), screen = $('.screen'), page = $('.page');
    const slots = { main: $('.slot.main'), side: $('.slot.side') };
    const rows = { main: $('.r-main'), side: $('.r-side') };
    const query = $('.query'), note = $('.note');
    if (kit.quiz) query.style.display = 'none'; // "@media" vs "@container" would give the answer away

    const layout = () => {
      const s = Math.min(1, fit.clientWidth / PAGE);
      win.style.inlineSize = `${PAGE * s}px`;
      screen.style.scale = String(s);
      vp.style.blockSize = `${screen.offsetHeight * s}px`;
    };
    const ro = new ResizeObserver(layout);
    ro.observe(fit);
    ro.observe(screen);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (s) => {
      const byContainer = s.asks === 'container';
      screen.classList.toggle('by-container', byContainer);
      screen.classList.toggle('by-viewport', !byContainer);
      page.style.setProperty('--side', `${s.side}px`);
      layout();
      query.textContent = byContainer ? `@container (width >= ${SLOT_BP}px)` : `@media (width >= ${VIEWPORT_BP}px)`;
      const verdicts = {};
      for (const [k, name] of [['main', 'Main column'], ['side', 'Sidebar']]) {
        const w = Math.round(slots[k].clientWidth);
        const wide = byContainer ? w >= SLOT_BP : PAGE >= VIEWPORT_BP;
        const ok = !wide || w >= SLOT_BP;
        verdicts[k] = ok;
        rows[k].className = `r-${k} ${ok ? 'ok' : 'bad'}`;
        rows[k].innerHTML = `<span class="ic" aria-hidden="true">${ok ? '✓' : '✕'}</span><b>${name} <span>${w}px</span></b><small>${wide ? 'Side by side' : 'Stacked'}${ok ? '' : ': title crushed to a sliver'}</small>`;
      }
      note.textContent = byContainer
        ? 'Each card measures its own slot. Widen the sidebar past 340px and watch the two cards trade layouts.'
        : `The viewport is ${PAGE}px, so both cards get the same answer: “wide”. ${verdicts.side ? 'It happens to fit here.' : 'The sidebar copy believes it and crams a side-by-side layout into a narrow box.'}`;
    };
  },
});
