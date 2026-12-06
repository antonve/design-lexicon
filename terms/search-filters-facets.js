import { term, toggle } from '../kit/term.js';

const COLOURS = { Moss: 'oklch(58% 0.1 140)', Rust: 'oklch(60% 0.15 45)', Slate: 'oklch(52% 0.04 250)', Sand: 'oklch(80% 0.06 85)' };
const ITEMS = [
  ['Storm shell', 'Jacket', 'Slate', 240], ['Trail windbreaker', 'Jacket', 'Rust', 95], ['Down puffy', 'Jacket', 'Moss', 210],
  ['Rain jacket', 'Jacket', 'Sand', 130], ['Fleece midlayer', 'Jacket', 'Rust', 75], ['Insulated parka', 'Jacket', 'Slate', 320],
  ['Ridge 2P', 'Tent', 'Moss', 280], ['Dome 3P', 'Tent', 'Sand', 190], ['Ultralight 1P', 'Tent', 'Slate', 410],
  ['Basecamp 6P', 'Tent', 'Moss', 520], ['Bivy shelter', 'Tent', 'Sand', 140],
  ['Daypack 20L', 'Pack', 'Rust', 85], ['Hauler 45L', 'Pack', 'Moss', 180], ['Trek 65L', 'Pack', 'Slate', 260],
  ['Sling bag', 'Pack', 'Sand', 45], ['Hydration pack', 'Pack', 'Rust', 110], ['Roll-top', 'Pack', 'Slate', 150],
].map(([name, type, colour, price]) => ({ name, type, colour, price, band: price < 100 ? 'Under $100' : price <= 250 ? '$100–250' : 'Over $250' }));
const GROUPS = { type: ['Jacket', 'Tent', 'Pack'], colour: Object.keys(COLOURS), band: ['Under $100', '$100–250', 'Over $250'] };
const TITLES = { type: 'Type', colour: 'Colour', band: 'Price' };

export default term({
  hook: 'Search takes words, filters take fields, facets show what each click will leave',
  explain: [
    'Search matches what people type. Filters narrow results by structured fields: type, colour, price. Facets are filters that show a live count beside every option, recomputed from the current results.',
    'Within one group, options usually combine with OR (Moss or Slate). Across groups they combine with AND (a tent and under $250). Counts let people see the shape of the catalogue before they click, so an option that would leave nothing can be dimmed instead of becoming a dead end.',
  ],
  why: 'Travel sites and job boards show "(12)" next to every option. The most frustrating screen in a shop is "0 results" after three careful clicks, with no clue which choice to undo.',
  rules: [
    'Show a count next to every option and update it on every change.',
    'Dim options that would return 0; never let a click land on an empty page.',
    'Show active filters as removable chips above the results, plus "Clear all".',
    'Put the result count where the eye lands first, and update it instantly.',
  ],
  related: ['information-scent', 'empty-states', 'chips-badges-tags', 'deep-linking', 'combobox-typeahead'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .drop { transition: translate .5s var(--ease-out); }
      :host(:hover) .drop { translate: 0 6px; }
    </style>
    <g class="fill-muted"><circle cx="40" cy="14" r="5"/><circle cx="56" cy="12" r="5"/><circle cx="72" cy="16" r="5"/><circle cx="88" cy="12" r="5"/>
      <circle cx="104" cy="15" r="5"/><circle cx="120" cy="12" r="5"/><circle cx="48" cy="26" r="5"/><circle cx="64" cy="28" r="5"/>
      <circle cx="96" cy="27" r="5"/><circle cx="112" cy="26" r="5"/></g>
    <circle class="fill-accent" cx="80" cy="27" r="5"/>
    <path class="fill-accent-soft" d="M28 36 H132 L92 66 V86 L68 94 V66 Z"/>
    <path class="stroke-accent" stroke-width="2" stroke-linejoin="round" d="M28 36 H132 L92 66 V86 L68 94 V66 Z"/>
    <g class="drop"><circle class="fill-accent" cx="80" cy="74" r="5"/><circle class="fill-accent" cx="80" cy="86" r="4"/></g>
  </svg>`,
  thumbAlt: 'Many dots pour into a funnel and only two highlighted dots come out of the narrow end',

  controls: {
    counts: toggle({ label: 'Show counts (facets)', value: true }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, h3, fieldset, legend, ul { margin: 0; }
        .shop { container-type: inline-size; display: grid; gap: var(--space-3); }
        .search { display: flex; align-items: center; gap: var(--space-2); padding-inline: var(--space-3); min-block-size: 44px; border-radius: 99px;
                  border: 1px solid var(--line-strong); background: var(--surface); }
        .search:focus-within { border-color: var(--accent); }
        .search svg { inline-size: 18px; block-size: 18px; flex: none; fill: none; stroke: var(--ink-muted); stroke-width: 2; stroke-linecap: round; }
        .search input { flex: 1; min-inline-size: 0; border: 0; background: none; padding-block: var(--space-2); }
        .search input:focus-visible { outline-offset: 4px; }
        .body { display: grid; gap: var(--space-4); }
        @container (inline-size > 600px) { .body { grid-template-columns: 180px 1fr; } .facets { flex-direction: column; } }
        .facets { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-5); align-content: start; }
        fieldset { border: 0; padding: 0; display: grid; gap: 2px; min-inline-size: 0; }
        legend { font: var(--text-label); color: var(--ink-muted); padding: 0 0 var(--space-1); }
        .opt { display: flex; align-items: center; gap: var(--space-2); padding: 3px 0; font-size: var(--step--1); cursor: pointer; transition: opacity var(--dur-2); }
        .opt input { inline-size: 16px; block-size: 16px; margin: 0; accent-color: var(--accent); }
        .opt .dot { inline-size: 10px; block-size: 10px; border-radius: 99px; flex: none; }
        .opt .count { margin-inline-start: auto; padding-inline-start: var(--space-2); color: var(--ink-faint); font-variant-numeric: tabular-nums; font-size: var(--step--2); }
        .opt.zero { opacity: .4; cursor: not-allowed; }
        .nocounts .count { display: none; }
        .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2) var(--space-3); }
        .total { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .total.none { color: var(--danger); }
        .total small { font: var(--text-label); color: var(--ink-muted); margin-inline-start: 6px; }
        .active { display: flex; flex-wrap: wrap; gap: 6px; }
        .active button { display: inline-flex; align-items: center; gap: 6px; min-block-size: 28px; padding-inline: 10px 8px; border-radius: 99px; border: 0;
                         background: var(--accent-soft); color: var(--accent-ink); font: 600 var(--step--2) / 1 var(--font-ui); cursor: pointer; }
        .active .clear { background: transparent; color: var(--ink-muted); text-decoration: underline; text-underline-offset: 3px; }
        .results { list-style: none; padding: 0; display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr)); }
        .card { display: grid; grid-template-columns: auto 1fr; gap: 0 var(--space-2); padding: var(--space-2); border-radius: var(--radius-2);
                background: var(--surface); border: 1px solid var(--line); font-size: var(--step--1); animation: in var(--dur-3) var(--ease-out) both; }
        .card i { grid-row: span 2; inline-size: 32px; block-size: 32px; border-radius: var(--radius-1); }
        .card b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .card span { color: var(--ink-muted); font-size: var(--step--2); font-variant-numeric: tabular-nums; }
        .empty { grid-column: 1 / -1; padding: var(--space-5) var(--space-4); border-radius: var(--radius-3); border: 1px dashed var(--line-strong);
                 text-align: center; color: var(--ink-muted); font-size: var(--step--1); }
        .empty b { display: block; color: var(--ink); font: 650 var(--step-1) / 1.3 var(--font-display); }
        .say { margin: 0; text-align: start; }
        .say b { color: var(--ink); }
        @keyframes in { from { opacity: 0; scale: .97; } }
      </style>
      <div class="shop">
        <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16 16l5 5"/></svg>
          <input type="search" aria-label="Search products" placeholder="Search gear, e.g. “dome”"></label>
        <div class="body">
          <div class="facets">${Object.entries(GROUPS).map(([g, opts]) => `<fieldset><legend>${TITLES[g]}</legend>${opts.map((o) =>
            `<label class="opt"><input type="checkbox" data-g="${g}" value="${o}">${g === 'colour' ? `<span class="dot" style="background:${COLOURS[o]}"></span>` : ''}${o}<span class="count"></span></label>`).join('')}</fieldset>`).join('')}</div>
          <div class="stack">
            <div class="head"><p class="total" aria-live="polite"></p><div class="active"></div></div>
            <ul class="results"></ul>
            <p class="say caption"></p>
          </div>
        </div>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const boxes = [...stage.querySelectorAll('.opt input')];
    const sel = { type: new Set(['Tent']), colour: new Set(), band: new Set() };
    let query = '';
    let counts = true;

    const match = (it, skip) => it.name.toLowerCase().includes(query)
      && Object.entries(sel).every(([g, set]) => g === skip || set.size === 0 || set.has(it[g]));

    // Facets mode explains an empty page: either the words match nothing, or they match items the filters exclude.
    function clash(active) {
      const words = ITEMS.filter((it) => it.name.toLowerCase().includes(query));
      if (!words.length) return `Nothing in the shop is called “${query}”. Try another word.`;
      const names = active.map(([, v]) => v).join(' + ');
      return `“${query}” matches ${words.length} item${words.length > 1 ? 's' : ''}, but none ${words.length > 1 ? 'are' : 'is'} ${names}. Remove a filter to see ${words.length > 1 ? 'them' : 'it'}.`;
    }

    function render() {
      const hits = ITEMS.filter((it) => match(it));
      for (const box of boxes) {
        const g = box.dataset.g;
        // A facet count answers: "if I also tick this, how many will I see?" (OR within a group, AND across groups)
        const n = ITEMS.filter((it) => match(it, g) && it[g] === box.value).length;
        box.checked = sel[g].has(box.value);
        box.closest('.opt').querySelector('.count').textContent = String(n);
        const zero = counts && n === 0 && !box.checked;
        box.disabled = zero;
        box.closest('.opt').classList.toggle('zero', zero);
      }
      $('.facets').classList.toggle('nocounts', !counts);
      const total = $('.total');
      total.className = `total${hits.length ? '' : ' none'}`;
      total.innerHTML = `${hits.length}<small>result${hits.length === 1 ? '' : 's'}</small>`;
      const active = Object.entries(sel).flatMap(([g, set]) => [...set].map((v) => [g, v]));
      $('.active').innerHTML = active.map(([g, v]) => `<button type="button" data-g="${g}" data-v="${v}" aria-label="Remove ${v}">${v} <span aria-hidden="true">✕</span></button>`).join('')
        + (active.length > 1 ? '<button type="button" class="clear">Clear all</button>' : '');
      $('.results').innerHTML = hits.length
        ? hits.map((it, i) => `<li class="card" style="animation-delay:${i * 25}ms"><i style="background:${COLOURS[it.colour]}"></i><b>${it.name}</b><span>${it.colour} ${it.type.toLowerCase()} · $${it.price}</span></li>`).join('')
        : `<li class="empty"><b>No results</b>${counts ? clash(active) : 'Which of your choices caused this? Nothing here says.'}</li>`;
      const dimmed = boxes.filter((b) => b.disabled).length;
      $('.say').innerHTML = counts
        ? !hits.length ? 'Typed words can still clash with a filter. Facets name the clash, so you know exactly what to undo.'
          : dimmed ? `Every option shows what it would leave. <b>${dimmed} option${dimmed > 1 ? 's' : ''}</b> would give 0, so ${dimmed > 1 ? 'they are' : 'it is'} dimmed: no dead ends.` : 'Every option shows what it would leave, so you can steer before you click.'
        : hits.length ? 'Plain filters: no counts, nothing dimmed. Every click is a guess. Try Tent + Rust.' : 'Plain filters let you walk straight into a dead end.';
    }

    $('.facets').addEventListener('change', (e) => {
      const box = e.target;
      sel[box.dataset.g][box.checked ? 'add' : 'delete'](box.value);
      render();
    });
    $('.active').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('clear')) Object.values(sel).forEach((s) => s.clear());
      else sel[b.dataset.g].delete(b.dataset.v);
      render();
    });
    $('.search input').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });

    return (s) => { counts = s.counts; render(); };
  },
});
