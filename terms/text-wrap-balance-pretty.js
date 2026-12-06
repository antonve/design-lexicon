import { term, choice, range } from '../kit/term.js';

export default term({
  hook: 'Let the browser break lines like an editor: even headlines, no lonely last words',
  explain: [
    'By default the browser fills each line as full as it can and moves on, which often leaves a headline with one dangling word, or a paragraph ending on a single short word.',
    '`text-wrap: balance` makes all lines of a short block (up to about six lines) roughly equal in length, which is perfect for headings. `text-wrap: pretty` is for paragraphs: it looks at the last few lines and reflows them to avoid a one-word ending.',
  ],
  why: 'A headline that wraps as "The quiet return of the" / "train" looks broken, and the old fix, a hand-placed `<br>`, broke again on the next screen size. One CSS line now fixes it at every width.',
  rules: [
    'Put `text-wrap: balance` on headings, captions and short card titles.',
    'Put `text-wrap: pretty` on body paragraphs.',
    'Don’t balance long text; it only works on short blocks and can be slow.',
    'Delete any manual `<br>` you added to fix a wrap.',
  ],
  related: ['widows-orphans', 'measure-line-length', 'truncation-line-clamp', 'type-scale'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .b { transition: opacity .35s var(--ease-out); }
      :host(:hover) .bad, :host(:focus-within) .bad { opacity: .3; }
    </style>
    <g class="b bad"><rect class="fill-muted" x="8" y="34" width="66" height="11" rx="5.5"/><rect class="fill-muted" x="30" y="51" width="22" height="11" rx="5.5"/></g>
    <path class="stroke-muted" stroke-width="1.5" d="M80 22V78"/>
    <g class="b"><rect class="fill-ink" x="88" y="34" width="62" height="11" rx="5.5"/><rect class="fill-accent" x="92" y="51" width="54" height="11" rx="5.5"/></g>
  </svg>`,
  thumbAlt: 'Two centred two-line headlines side by side: the left one ends on a short stub, the right one has two rows of nearly equal length',

  controls: {
    head: choice({ label: 'Headline', options: { wrap: 'Default', balance: 'Balance' }, value: 'wrap' }),
    width: range({ label: 'Card width', min: 240, max: 560, step: 10, value: 300, unit: 'px' }),
  },

  demo(stage, kit) {
    const PARA = 'Sleeper routes that vanished twenty years ago are coming back, one city pair at a time. Book early: the cheapest couchettes sell out within an hour.';
    stage.innerHTML = `
      <style>
        .card { inline-size: min(100%, var(--cw)); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-3); transition: inline-size var(--dur-3) var(--ease-out); }
        .t { position: relative; margin: 0; isolation: isolate; }
        h3.t { font: 650 26px/1.15 var(--font-display); letter-spacing: -.015em; }
        .hl { position: absolute; z-index: -1; border-radius: 3px; background: color-mix(in oklch, var(--accent) 12%, transparent); }
        .hl.lonely { background: color-mix(in oklch, var(--danger) 30%, transparent); }
        .legend { display: flex; justify-content: center; margin-block: var(--space-3) var(--space-5); font: var(--text-label); }
        .compare { justify-content: center; grid-template-columns: repeat(auto-fit, var(--pw, 230px)); }
        .compare p.t { inline-size: var(--pw, 230px); font: 400 15px/1.6 var(--font-ui); color: var(--ink-muted); }
        .compare .pretty p.t { text-wrap: pretty; }
        .compare .pretty p.t.fallback { text-wrap: wrap; }
        .say { margin: var(--space-4) 0 0; }
      </style>
      <article class="card raised">
        <span class="label">Travel</span>
        <h3 class="t">The quiet return of the European night train</h3>
      </article>
      <div class="legend caption" aria-live="polite"><span class="hs"></span></div>
      <div class="compare">
        <figure class="panel" data-verdict="bad"><figcaption>✕ Default wrap</figcaption><p class="t">${PARA}</p></figure>
        <figure class="panel pretty" data-verdict="good"><figcaption>✓ text-wrap: pretty</figcaption><p class="t">${PARA}</p></figure>
      </div>
      <p class="say caption"></p>`;
    const card = stage.querySelector('.card');
    const head = stage.querySelector('h3.t');
    const hs = stage.querySelector('.hs');
    const compare = stage.querySelector('.compare');
    const [plain, pretty] = stage.querySelectorAll('.compare p.t');
    const say = stage.querySelector('.say');
    const supported = CSS.supports('text-wrap', 'pretty');
    let s = null;

    const rowsOf = (el) => {
      const r = new Range();
      r.selectNodeContents(el.firstChild);
      const rows = [];
      for (const b of r.getClientRects()) {
        const last = rows.at(-1);
        if (last && Math.abs(last.top - b.top) < 4) { last.left = Math.min(last.left, b.left); last.right = Math.max(last.right, b.right); }
        else rows.push({ top: b.top, left: b.left, right: b.right, height: b.height });
      }
      return rows;
    };
    // What `pretty` promises in practice: the last line is never a single stranded word.
    const lastIsOneWord = (el) => {
      const rows = rowsOf(el);
      if (rows.length < 2) return false;
      const r = new Range(), text = el.firstChild, words = el.firstChild.data.split(' ');
      const at = el.firstChild.data.length - words.at(-1).length; // start of the final word
      r.setStart(text, Math.max(0, at - 2)); r.setEnd(text, at);  // the character before it and the space
      return r.getBoundingClientRect().top < rows.at(-1).top - 2;  // previous word sits on an earlier line
    };
    // Tint every rendered headline line so the rag is visible; a one-word last line turns red.
    const tint = (el) => {
      for (const h of el.querySelectorAll('.hl')) h.remove();
      const o = el.getBoundingClientRect();
      const rows = rowsOf(el);
      const lonely = lastIsOneWord(el);
      rows.forEach((x, i) => {
        const h = el.ownerDocument.createElement('i');
        h.className = `hl${lonely && i === rows.length - 1 ? ' lonely' : ''}`;
        Object.assign(h.style, { left: `${x.left - o.left - 3}px`, top: `${x.top - o.top}px`, width: `${x.right - x.left + 6}px`, height: `${x.height}px` });
        el.append(h);
      });
      const widths = rows.map((x) => x.right - x.left);
      return { n: rows.length, lonely, spread: Math.round((1 - Math.min(...widths) / Math.max(...widths)) * 100) };
    };
    // Find a column width where the default wrap really ends on one word, so the comparison never depends on luck.
    const pickWidth = () => {
      for (let w = 180; w <= 280; w += 2) {
        compare.style.setProperty('--pw', `${w}px`);
        if (lastIsOneWord(plain) && (!supported || !lastIsOneWord(pretty))) return;
      }
    };
    const paint = () => {
      if (!s) return;
      for (const h of head.querySelectorAll('.hl')) h.remove();
      const h = tint(head);
      hs.className = h.lonely ? 'bad' : 'good';
      hs.textContent = `${h.lonely ? '✕' : '✓'} Headline: ${h.n} lines${h.lonely ? ', the last is one stranded word' : `, ${h.spread}% length spread`}`;
    };
    const settle = () => {
      pickWidth();
      // Without browser support, show the result `pretty` would give: the last two words held together.
      if (!supported) pretty.innerHTML = PARA.replace(/ (\S+)$/, '&nbsp;$1');
      pretty.classList.toggle('fallback', !supported);
      say.textContent = `Drag the card width: the default wrap strands a word at some widths, balance never does. Below, pretty pulls one more word down so the paragraph does not end on a lonely word${supported ? '' : ' (simulated here: this browser does not support it yet)'}.`;
      paint();
    };
    const ro = new ResizeObserver(paint);
    ro.observe(card);
    kit.signal.addEventListener('abort', () => ro.disconnect());
    kit.after(600, settle); // fonts may still be loading on first paint

    return (next) => {
      s = next;
      card.style.setProperty('--cw', `${s.width}px`);
      head.style.textWrap = s.head;
      if (!say.textContent) settle(); else paint();
    };
  },
});
