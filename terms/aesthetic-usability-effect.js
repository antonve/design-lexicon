import { term, choice } from '../kit/term.js';

const LEVELS = {
  raw: { name: 'None', note: 'Default fonts, cramped boxes, nothing lines up. It works, but it looks like it might not.' },
  tidy: { name: 'Tidy', note: 'Same fields, same steps. An 8px rhythm and one typeface, and nothing works differently.' },
  polished: { name: 'Polished', note: 'Still the same three choices and one button, now with depth, colour and a photo.' },
};
const ORDER = ['raw', 'tidy', 'polished'];
const TIMES = ['18:30', '19:00', '19:30', '20:00'];

export default term({
  hook: 'Pretty things feel easier to use, even when they work exactly the same',
  explain: [
    'The aesthetic-usability effect: people perceive attractive interfaces as more usable than plain ones, even when both do the same thing in the same number of steps.',
    'Good looks buy patience. Users are more forgiving of small problems in a design they find pleasant, and more suspicious of one that looks neglected. That goodwill is real, but it is a loan, not a fix.',
  ],
  why: 'In 1995, Kurosu and Kashimura showed people 26 cash machine layouts; how easy each looked tracked its beauty more than how it worked. Polish earns trust in a second, and can hide real problems in testing.',
  rules: [
    'Polish the screens people see first; that is where trust is decided.',
    'Get spacing, alignment and one typeface consistent before adding decoration.',
    'In usability tests, watch what people do, not how they rate it.',
    'Never use polish to cover a broken flow; fix the flow.',
  ],
  related: ['visual-hierarchy', '8pt-spacing-scale', 'alignment', 'usability-testing', 'peak-end-rule'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .star { transform-box: fill-box; transform-origin: center; transition: transform .4s var(--ease-spring); }
      :host(:hover) .star, :host(:focus-within) .star { transform: scale(1.25); }
    </style>
    <g transform="rotate(-5 40 62)">
      <rect class="fill-surface stroke-muted" x="14" y="34" width="52" height="56" stroke-width="1.5"/>
      <rect class="fill-muted" x="19" y="40" width="34" height="6"/><rect class="fill-muted" x="22" y="52" width="40" height="8"/>
      <rect class="fill-muted" x="17" y="64" width="30" height="8"/><rect class="stroke-ink" x="20" y="78" width="22" height="8" stroke-width="1.5"/>
    </g>
    <rect class="fill-surface" x="88" y="34" width="56" height="56" rx="10"/>
    <rect class="fill-accent-soft" x="88" y="34" width="56" height="18" rx="10"/><rect class="fill-accent-soft" x="88" y="44" width="56" height="8"/>
    <rect class="fill-muted" x="96" y="58" width="32" height="5" rx="2.5"/><rect class="fill-muted" x="96" y="67" width="22" height="5" rx="2.5"/>
    <rect class="fill-accent" x="96" y="77" width="40" height="7" rx="3.5"/>
    <g class="fill-muted">${[0, 1].map((i) => `<path d="M${30 + i * 12} 14 l2.5 5 5.5 .8 -4 3.9 .9 5.4 -4.9 -2.6 -4.9 2.6 .9 -5.4 -4 -3.9 5.5 -.8z"/>`).join('')}</g>
    <g class="fill-accent star">${[0, 1, 2, 3, 4].map((i) => `<path d="M${92 + i * 12} 14 l2.5 5 5.5 .8 -4 3.9 .9 5.4 -4.9 -2.6 -4.9 2.6 .9 -5.4 -4 -3.9 5.5 -.8z"/>`).join('')}</g>
  </svg>`,
  thumbAlt: 'Two cards with the same contents: a crooked, boxy one under two grey stars and a neat, rounded one under five bright stars',

  controls: {
    polish: choice({ label: 'Polish', options: { raw: 'None', tidy: 'Tidy', polished: 'Polished' }, value: 'raw' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items: center;
                max-inline-size: 720px; margin-inline: auto; }
        .card { display: grid; overflow: clip; max-inline-size: 340px; justify-self: center; inline-size: 100%;
                transition: border-radius var(--dur-4) var(--ease-out), box-shadow var(--dur-4), padding var(--dur-4), gap var(--dur-4), background var(--dur-4); }
        .photo { block-size: 0; transition: block-size var(--dur-4) var(--ease-out); background:
                 radial-gradient(circle at 75% 30%, color-mix(in oklch, var(--warning) 55%, transparent), transparent 40%),
                 linear-gradient(160deg, var(--accent-soft), color-mix(in oklch, var(--accent) 55%, var(--accent-soft))); }
        .body { display: grid; }
        .card h3 { font-size: 1.2rem; }
        .meta { font-size: .85rem; }
        .row2 { display: grid; grid-template-columns: 1fr 1fr; }
        .field { display: grid; }
        .field span { font-size: .8rem; }
        .field select { min-block-size: 28px; }
        .times { display: flex; flex-wrap: wrap; }
        .time { cursor: pointer; }
        .go { cursor: pointer; }

        /* None: browser defaults, ad-hoc gaps, nothing lines up. */
        .raw { font-family: serif; border: 2px solid var(--ink); background: var(--surface); padding: 6px 3px 10px 11px; gap: 3px; }
        .raw .body { gap: 5px; }
        .raw h3 { font-weight: 700; margin-inline-start: 4px; }
        .raw .meta { color: var(--ink); margin-inline-start: 9px; }
        .raw .row2 { gap: 2px 11px; }
        .raw .field:nth-child(2) { padding-block-start: 6px; }
        .raw .field select { font-family: serif; border: 1px solid var(--ink); border-radius: 0; background: var(--surface-2); }
        .raw .times { gap: 2px 7px; margin-inline-start: 2px; }
        .raw .time { font-family: serif; border: 1px solid var(--ink); border-radius: 0; padding: 1px 5px; background: var(--surface-2); }
        .raw .time[aria-pressed="true"] { background: var(--block); font-weight: 700; }
        .raw .go { justify-self: start; margin-inline-start: 13px; font-family: serif; border: 2px outset var(--line-strong); border-radius: 0; padding: 2px 9px; background: var(--block); color: var(--ink); }

        /* Tidy: one typeface, an 8px rhythm, shared edges. */
        .tidy, .polished { font-family: var(--font-ui); }
        .tidy { border: 1px solid var(--line-strong); border-radius: var(--radius-1); background: var(--surface); padding: var(--space-4); }
        .tidy .body, .polished .body { gap: var(--space-3); }
        .tidy .meta, .polished .meta { color: var(--ink-muted); }
        .tidy .row2, .polished .row2 { gap: var(--space-3); }
        .tidy .field, .polished .field { gap: 4px; }
        .tidy .field span, .polished .field span { font-weight: 600; color: var(--ink-muted); }
        .tidy select, .polished select { min-block-size: 36px; border: 1px solid var(--line-strong); border-radius: var(--radius-1); background: var(--surface); padding-inline: var(--space-2); }
        .tidy .times, .polished .times { gap: var(--space-2); }
        .polished .times { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
        .polished .time { padding: 0; }
        .tidy .time { min-block-size: 32px; padding: 0 var(--space-3); border: 1px solid var(--line-strong); border-radius: var(--radius-1); background: var(--surface); font-weight: 500; }
        .tidy .time[aria-pressed="true"] { background: var(--block); border-color: var(--ink-faint); }
        .tidy .go { min-block-size: 40px; border: 0; border-radius: var(--radius-1); background: var(--ink); color: var(--surface); font-weight: 600; }

        /* Polished: hierarchy, depth, colour with a job, generous radius. */
        .polished { border-radius: var(--radius-4); background: var(--surface-raised); box-shadow: var(--shadow-3); }
        .polished .photo { block-size: 96px; }
        .polished .body { padding: var(--space-4) var(--space-5) var(--space-5); }
        .polished h3 { font: 600 var(--step-2) / 1.1 var(--font-display); letter-spacing: -.01em; }
        .polished select { border-radius: var(--radius-2); background: var(--surface-2); border-color: transparent; }
        .polished .time { min-block-size: 36px; padding: 0 var(--space-3); border: 0; border-radius: 99px; background: var(--surface-2); font-weight: 600; font-variant-numeric: tabular-nums;
                          transition: background var(--dur-2), color var(--dur-2); }
        .polished .time[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); }
        .polished .go { min-block-size: 44px; border: 0; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 650; box-shadow: var(--shadow-1); }

        .score { display: grid; gap: var(--space-4); }
        .stat { display: grid; gap: 4px; }
        .stat .label { font-size: var(--step--2); }
        .same { font-weight: 600; }
        .same i { font-style: normal; color: var(--success); }
        .stars { display: flex; align-items: center; gap: 0; }
        .stars button { display: grid; place-items: center; inline-size: 40px; block-size: 40px; padding: 0; border: 0; border-radius: var(--radius-2);
                        background: none; cursor: pointer; }
        .stars button:hover { background: var(--surface-2); }
        .stars svg { inline-size: 28px; block-size: 28px; }
        .stars path { fill: var(--block); transition: fill var(--dur-3); }
        .stars path.on { fill: var(--accent); }
        .note { margin: 0; text-align: start; }
      </style>
      <div class="wrap">
        <article class="card raw" aria-label="Table booking card">
          <div class="photo" aria-hidden="true"></div>
          <div class="body">
            <h3>Osteria Lume</h3>
            <p class="meta">Italian · 0.8 km · open until 23:00</p>
            <div class="row2">
              <label class="field"><span>Date</span><select><option>Fri 14 Mar</option><option>Sat 15 Mar</option></select></label>
              <label class="field"><span>Guests</span><select><option>2 people</option><option>4 people</option></select></label>
            </div>
            <div class="times" role="group" aria-label="Time">${TIMES.map((t, i) => `<button class="time" type="button" aria-pressed="${i === 1}">${t}</button>`).join('')}</div>
            <button class="go" type="button">Reserve</button>
          </div>
        </article>
        <div class="score">
          <div class="stat"><span class="label">What it can do</span><span class="same"><i>✓</i> Identical: 3 choices, 1 button</span></div>
          <div class="stat"><span class="label" id="rate-q">How easy does it look? Rate it before you try it</span><span class="stars" role="group" aria-labelledby="rate-q"></span></div>
          <p class="note caption" aria-live="polite"></p>
        </div>
      </div>`;
    const card = stage.querySelector('.card'), stars = stage.querySelector('.stars'), note = stage.querySelector('.note');
    const times = [...stage.querySelectorAll('.time')];
    times.forEach((b) => b.addEventListener('click', () => times.forEach((t) => t.setAttribute('aria-pressed', String(t === b)))));
    stars.innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" aria-pressed="false" aria-label="${n} star${n > 1 ? 's' : ''}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></button>`).join('');
    const btns = [...stars.querySelectorAll('button')];
    // The stars are the reader's own ratings, one per level. Nothing is invented: the effect shows up in their numbers.
    const ratings = {};
    let level = 'raw';

    const paint = () => {
      const r = ratings[level] ?? 0;
      btns.forEach((b, i) => { b.setAttribute('aria-pressed', String(i + 1 === r)); b.querySelector('path').classList.toggle('on', i < r); });
      const rated = ORDER.filter((k) => ratings[k]);
      const plural = (n) => `${n} star${n > 1 ? 's' : ''}`;
      note.textContent = rated.length >= 2
        ? `You gave the same three choices ${rated.map((k, i) => (i ? `${ratings[k]} (${LEVELS[k].name})` : `${plural(ratings[k])} (${LEVELS[k].name})`)).join(', then ')}. Nothing about how it works changed.`
        : ratings[level]
          ? `${LEVELS[level].note} Now change the polish and rate it again.`
          : `${LEVELS[level].note} How easy does it look?`;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { ratings[level] = i + 1; paint(); }));

    return (s) => {
      level = s.polish;
      card.className = `card ${s.polish}`;
      paint();
    };
  },
});
