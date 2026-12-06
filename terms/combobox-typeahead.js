import { term, toggle, choice } from '../kit/term.js';

const AIRPORTS = [
  ['Amsterdam', 'AMS', 'Netherlands'], ['Athens', 'ATH', 'Greece'], ['Auckland', 'AKL', 'New Zealand'], ['Bangkok', 'BKK', 'Thailand'],
  ['Barcelona', 'BCN', 'Spain'], ['Berlin', 'BER', 'Germany'], ['Bogotá', 'BOG', 'Colombia'], ['Boston', 'BOS', 'United States'],
  ['Busan', 'PUS', 'South Korea'], ['Cape Town', 'CPT', 'South Africa'], ['Chicago', 'ORD', 'United States'], ['Copenhagen', 'CPH', 'Denmark'],
  ['Dubai', 'DXB', 'United Arab Emirates'], ['Dublin', 'DUB', 'Ireland'], ['Edinburgh', 'EDI', 'United Kingdom'], ['Helsinki', 'HEL', 'Finland'],
  ['Hong Kong', 'HKG', 'China'], ['Istanbul', 'IST', 'Türkiye'], ['Jakarta', 'CGK', 'Indonesia'], ['Kraków', 'KRK', 'Poland'],
  ['Lagos', 'LOS', 'Nigeria'], ['Lima', 'LIM', 'Peru'], ['London', 'LHR', 'United Kingdom'], ['Los Angeles', 'LAX', 'United States'],
  ['Madrid', 'MAD', 'Spain'], ['Marseille', 'MRS', 'France'], ['Medellín', 'MDE', 'Colombia'], ['Mexico City', 'MEX', 'Mexico'],
  ['Milan', 'MXP', 'Italy'], ['Montréal', 'YUL', 'Canada'], ['Mumbai', 'BOM', 'India'], ['Nairobi', 'NBO', 'Kenya'],
  ['New York', 'JFK', 'United States'], ['Osaka', 'KIX', 'Japan'], ['Oslo', 'OSL', 'Norway'], ['Paris', 'CDG', 'France'],
  ['Perth', 'PER', 'Australia'], ['Porto', 'OPO', 'Portugal'], ['Prague', 'PRG', 'Czechia'], ['Reykjavík', 'KEF', 'Iceland'],
  ['Rome', 'FCO', 'Italy'], ['San Diego', 'SAN', 'United States'], ['San Francisco', 'SFO', 'United States'], ['San José', 'SJC', 'United States'],
  ['San Juan', 'SJU', 'Puerto Rico'], ['Santander', 'SDR', 'Spain'], ['Santiago', 'SCL', 'Chile'], ['São Paulo', 'GRU', 'Brazil'],
  ['Sapporo', 'CTS', 'Japan'], ['Seattle', 'SEA', 'United States'], ['Seoul', 'ICN', 'South Korea'], ['Singapore', 'SIN', 'Singapore'],
  ['Stockholm', 'ARN', 'Sweden'], ['Sydney', 'SYD', 'Australia'], ['Taipei', 'TPE', 'Taiwan'], ['Tallinn', 'TLL', 'Estonia'],
  ['Tokyo', 'HND', 'Japan'], ['Toronto', 'YYZ', 'Canada'], ['Vancouver', 'YVR', 'Canada'], ['Vienna', 'VIE', 'Austria'],
  ['Warsaw', 'WAW', 'Poland'], ['Zürich', 'ZRH', 'Switzerland'],
];
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default term({
  hook: 'A text box that narrows a list as you type: 62 options become 6 in three keystrokes',
  explain: [
    'A combobox is a text input fused with a list. Typing filters the options; arrow keys move through what is left; `Enter` picks one. It replaces a long dropdown you would otherwise scroll through.',
    'Typeahead (inline completion) goes one step further: it fills in the rest of the best match as selected text, so `Tab` or `Enter` accepts it and the next letter you type simply replaces it.',
  ],
  why: 'Every airline and address form uses one, because nobody scrolls a dropdown of 200 countries. Details decide clever or broken: forgiving accents ("sao" finds São Paulo), matching codes, and a clear "no match".',
  rules: [
    'Filter on the first keystroke and highlight the part that matched.',
    'Match word starts, codes and accent-free spellings, not only exact prefixes.',
    'Arrow keys move, Enter picks, Esc closes; keep focus in the text box the whole time.',
    'Show around 6–8 results and say how many matched, including zero.',
  ],
  related: ['command-palette', 'forgiving-formats', 'recognition-over-recall', 'aria-roles-labels', 'search-filters-facets'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .c { animation: blink 1s steps(1) infinite; }
      @keyframes blink { 50% { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { .c { animation: none; } }
    </style>
    <rect class="fill-surface" x="20" y="10" width="120" height="22" rx="6"/>
    <rect class="stroke-accent" x="20" y="10" width="120" height="22" rx="6" stroke-width="2"/>
    <rect class="fill-ink" x="30" y="18" width="18" height="6" rx="1.5"/>
    <rect class="fill-accent-soft" x="49" y="16" width="34" height="10" rx="1.5"/>
    <rect class="fill-ink c" x="49" y="15" width="1.5" height="12"/>
    <rect class="fill-surface" x="20" y="36" width="120" height="56" rx="6"/>
    <rect class="fill-accent-soft" x="24" y="40" width="112" height="15" rx="4"/>
    <rect class="fill-accent" x="30" y="45" width="18" height="5" rx="2"/><rect class="fill-ink" x="50" y="45" width="34" height="5" rx="2" opacity=".55"/>
    <rect class="fill-accent" x="30" y="62" width="18" height="5" rx="2" opacity=".65"/><rect class="fill-muted" x="50" y="62" width="26" height="5" rx="2"/>
    <rect class="fill-accent" x="30" y="78" width="18" height="5" rx="2" opacity=".65"/><rect class="fill-muted" x="50" y="78" width="40" height="5" rx="2"/>
  </svg>`,
  thumbAlt: 'A text field with a few typed letters and a pale suggested ending, over a short list whose rows share a highlighted start',

  controls: {
    inline: toggle({ label: 'Inline completion', value: true }),
    match: choice({ label: 'Match', options: { start: 'Word start', any: 'Anywhere' }, value: 'start' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .stage { min-block-size: 460px; }
        .card { max-inline-size: 520px; margin-inline: auto; padding: var(--space-4); display: grid; gap: var(--space-4); }
        .legs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: var(--space-3); }
        .field { display: grid; gap: var(--space-1); position: relative; }
        .field label, .field .label { font: var(--text-label); color: var(--ink-muted); text-transform: none; letter-spacing: 0; }
        .fixed, input { block-size: 48px; padding-inline: var(--space-3); border-radius: var(--radius-2); border: 1px solid var(--line-strong); background: var(--surface); }
        .fixed { display: flex; align-items: center; gap: var(--space-2); white-space: nowrap; overflow: hidden; color: var(--ink-muted); background: var(--surface-2); }
        input { inline-size: 100%; min-inline-size: 0; font-size: var(--step-0); }
        input:focus-visible { outline-offset: 0; border-color: var(--accent); }
        input::selection { background: var(--accent-soft); color: var(--accent-ink); }
        .lb { position: absolute; z-index: 3; inset-block-start: calc(100% + 6px); inset-inline: 0; margin: 0; padding: var(--space-1); list-style: none;
              max-block-size: 184px; overflow: auto; border-radius: var(--radius-3); background: var(--surface-raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); }
        .ghost { position: absolute; inset-block-end: 0; inset-inline: 0; block-size: 48px; display: flex; align-items: center; padding-inline: calc(var(--space-3) + 1px);
                 font-size: var(--step-0); white-space: pre; pointer-events: none; overflow: hidden; }
        .ghost .t { color: transparent; }
        .ghost .r { background: var(--accent-soft); color: var(--accent-ink); }
        .ghost[hidden], input:focus ~ .ghost { display: none; }
        .lb[hidden] { display: none; }
        .lb li { display: flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-3); border-radius: var(--radius-2); cursor: pointer; }
        .lb li span { flex: 1; min-inline-size: 0; line-height: 1.25; }
        .lb li small { display: block; color: var(--ink-muted); font-size: var(--step--2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lb li code { font: 600 var(--step--1)/1 var(--font-mono); color: var(--ink-muted); }
        .lb li[aria-selected=true] { background: var(--accent-soft); }
        .lb li[aria-selected=true] code { color: var(--accent-ink); }
        .lb .empty { cursor: default; color: var(--ink-muted); font-size: var(--step--1); padding-block: var(--space-3); }
        mark { background: none; color: var(--accent-ink); font-weight: 700; }
        .ticket { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--space-3); padding: var(--space-4);
                  border-radius: var(--radius-3); background: var(--accent-tint); box-shadow: inset 0 0 0 1px var(--line); }
        .ticket b { display: block; font: 600 var(--step-3)/1 var(--font-display); letter-spacing: .02em; }
        .ticket small { color: var(--ink-muted); font-size: var(--step--2); }
        .ticket .to { text-align: end; }
        .path { display: flex; align-items: center; gap: var(--space-2); color: var(--accent); }
        .path::before, .path::after { content: ''; flex: 1; border-block-start: 2px dashed var(--line-strong); }
        .path svg { flex: none; inline-size: 22px; block-size: 22px; }
        .unset { color: var(--ink-faint); }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
        @container (inline-size < 440px) { .legs { grid-template-columns: minmax(0, 1fr); } }
      </style>
      <div class="card surface">
        <div class="ticket" aria-live="off">
          <div><b>LIS</b><small>Lisbon</small></div>
          <div class="path"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5v5.5l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5V13z" transform="rotate(90 12 12)"/></svg></div>
          <div class="to"><b class="code unset">???</b><small class="city">Pick a destination</small></div>
        </div>
        <div class="legs">
          <div class="field"><span class="label">From</span><div class="fixed">Lisbon · LIS</div></div>
          <div class="field">
            <label for="to">To</label>
            <input id="to" role="combobox" aria-controls="lb" aria-expanded="false" aria-autocomplete="both" autocomplete="off" spellcheck="false" placeholder="City or airport code">
            <div class="ghost" aria-hidden="true" hidden><span class="t"></span><span class="r"></span></div>
            <ul id="lb" class="lb" role="listbox" aria-label="Airports" hidden></ul>
          </div>
        </div>
        <div class="legs">
          <div class="field"><span class="label">Depart</span><div class="fixed">Fri 14 May</div></div>
          <div class="field"><span class="label">Travellers</span><div class="fixed">1 adult · Economy</div></div>
        </div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const input = $('input'), lb = $('.lb'), caption = $('.caption'), ghost = $('.ghost');
    let s = { inline: true, match: 'start' }, rows = [], active = -1, typed = '';

    const find = (q) => {
      const f = fold(q.replace(/\s*\(.*$/, '').trim()); // "Tokyo (HND" still finds Tokyo
      if (!f) return [];
      const hit = ([city, code]) => {
        const c = fold(city);
        if (c.startsWith(f)) return { at: 0, rank: 0 };
        if (code.toLowerCase().startsWith(f)) return { at: -1, rank: 1 };
        const word = c.split(/[\s-]/).reduce((acc, w, i, all) => (acc >= 0 ? acc : w.startsWith(f) ? all.slice(0, i).join(' ').length + (i ? 1 : 0) : -1), -1);
        if (word >= 0) return { at: word, rank: 2 };
        if (s.match === 'any' && c.includes(f)) return { at: c.indexOf(f), rank: 3 };
        return null;
      };
      return AIRPORTS.map((a) => ({ a, h: hit(a), n: f.length })).filter((r) => r.h).sort((x, y) => x.h.rank - y.h.rank || x.a[0].localeCompare(y.a[0]));
    };
    const label = (r) => {
      const [city, code, country] = r.a;
      const name = r.h.at < 0 ? esc(city) : `${esc(city.slice(0, r.h.at))}<mark>${esc(city.slice(r.h.at, r.h.at + r.n))}</mark>${esc(city.slice(r.h.at + r.n))}`;
      const cd = r.h.at < 0 ? `<mark>${code.slice(0, r.n)}</mark>${code.slice(r.n)}` : code;
      return `<span>${name}<small>${esc(country)}</small></span><code>${cd}</code>`;
    };
    const setOpen = (open) => { lb.hidden = !open; input.setAttribute('aria-expanded', String(open)); };
    const render = () => {
      rows = find(typed);
      active = rows.length ? 0 : -1;
      lb.innerHTML = rows.length
        ? rows.map((r, i) => `<li role="option" id="o${i}" data-i="${i}" aria-selected="${i === active}">${label(r)}</li>`).join('')
        : `<li class="empty" role="presentation">No airport matches “${esc(typed)}”. Try a city name or a 3-letter code.</li>`;
      input.setAttribute('aria-activedescendant', active >= 0 ? `o${active}` : '');
      setOpen(typed.trim().length > 0);
      caption.textContent = !typed.trim() ? 'Type a city or code. Try “san”, “sao” or “jfk”.'
        : rows.length ? `“${typed}” keeps ${rows.length} of ${AIRPORTS.length} airports${s.match === 'start' ? ', matching word starts and codes' : ', matching anywhere in the name'}. ↑ ↓ to move, Enter to pick.`
          : `Zero of ${AIRPORTS.length}. A clear “no match” beats an empty box that looks broken.`;
    };
    const move = (d) => {
      if (!rows.length) return;
      if (lb.hidden) setOpen(true);
      active = (active + d + rows.length) % rows.length;
      lb.querySelectorAll('[role=option]').forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
      input.setAttribute('aria-activedescendant', `o${active}`);
      lb.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
    };
    const pick = (i) => {
      const r = rows[i];
      if (!r) return;
      const [city, code, country] = r.a;
      input.value = `${city} (${code})`; typed = input.value; rows = []; ghost.hidden = true;
      setOpen(false);
      $('.code').textContent = code; $('.code').classList.remove('unset'); $('.city').textContent = `${city}, ${country}`;
      kit.announce(`${city}, ${code} selected`);
      caption.textContent = `${city} picked from ${AIRPORTS.length} airports with a few letters and one key. No scrolling.`;
    };

    input.addEventListener('input', (e) => {
      typed = input.value; ghost.hidden = true;
      render();
      // Typeahead: fill in the rest of the top match as selected text, only while adding characters.
      const best = rows[0];
      if (s.inline && best && e.inputType?.startsWith('insert') && best.h.at === 0 && input.selectionEnd === input.value.length) {
        const city = best.a[0];
        input.value = typed + city.slice(typed.length);
        input.setSelectionRange(typed.length, city.length);
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && !lb.hidden) { e.preventDefault(); pick(active); }
      else if (e.key === 'Tab' && !lb.hidden && input.selectionStart !== input.selectionEnd) { e.preventDefault(); pick(0); }
      else if (e.key === 'Escape') {
        e.preventDefault();
        if (!lb.hidden) setOpen(false); else { input.value = typed = ''; render(); }
      }
    });
    input.addEventListener('focus', () => {
      if (typed.trim() && rows.length) setOpen(true);
      if (!ghost.hidden) kit.after(0, () => input.setSelectionRange(typed.length, input.value.length));
    });
    input.addEventListener('blur', () => setOpen(false));
    lb.addEventListener('pointerdown', (e) => e.preventDefault());
    lb.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) pick(Number(li.dataset.i)); });

    // Seed the default state mid-typeahead: "san" typed, " Diego" offered as selected text (drawn by .ghost while unfocused).
    const seed = () => {
      input.value = typed = 'san';
      render();
      if (!s.inline) { ghost.hidden = true; return; }
      input.value = 'san Diego';
      ghost.querySelector('.t').textContent = 'san'; ghost.querySelector('.r').textContent = ' Diego'; ghost.hidden = false;
    };

    return (state, changed) => {
      s = state;
      input.setAttribute('aria-autocomplete', s.inline ? 'both' : 'list');
      if (changed === null) { seed(); return; }
      if (changed === 'inline') {
        if (!ghost.hidden || input.value === 'san') seed();
        caption.textContent = s.inline ? 'Inline completion on: type “to” and watch the rest of “Tokyo” appear, already selected.'
          : 'Inline completion off: the list still filters, but you finish the word yourself.';
        return;
      }
      if (changed === 'match') {
        if (s.match === 'any') { input.value = typed = 'san'; ghost.hidden = true; }
        render();
        caption.textContent = s.match === 'any'
          ? `Anywhere: “san” now also catches Busan. ${rows.length} matches. More recall, more noise.`
          : `Word start: “san” finds ${rows.length} airports whose name or code begins with it. Tighter, and usually what people mean.`;
      }
    };
  },
});
