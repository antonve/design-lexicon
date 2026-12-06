import { term, choice, range } from '../kit/term.js';

export default term({
  hook: 'Let the browser break lines like an editor: even headlines, no lonely last words',
  explain: [
    'By default the browser fills each line as full as it can and moves on, which often leaves a headline with one dangling word, or a paragraph ending on a single short word.',
    '`text-wrap: balance` makes all lines of a short block (up to about six lines) roughly equal in length, which is perfect for headings. `text-wrap: pretty` is for paragraphs: it looks at the last few lines and reflows them to avoid a one-word ending.',
  ],
  why: 'A headline that wraps as "The quiet return of the" / "train" looks broken, and designers used to fix it by hand with `<br>`, which then broke on another screen size. One CSS line now fixes it at every width. Both values are progressive enhancement: browsers that don’t support them wrap the old way.',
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
      :host(:hover) .bad, :host(:focus-within) .bad { opacity: .25; }
    </style>
    <g class="b bad"><rect class="fill-muted" x="14" y="12" width="132" height="10" rx="5"/><rect class="fill-muted" x="14" y="27" width="132" height="10" rx="5"/><rect class="fill-muted" x="68" y="42" width="24" height="10" rx="5"/></g>
    <g class="b"><rect class="fill-ink" x="30" y="62" width="100" height="10" rx="5"/><rect class="fill-ink" x="34" y="77" width="92" height="10" rx="5"/><rect class="fill-accent" x="36" y="92" width="88" height="6" rx="3"/></g>
  </svg>`,
  thumbAlt: 'Above, a centred block whose last row is one stub; below, the same block reflowed into rows of nearly equal length',

  controls: {
    head: choice({ label: 'Headline', options: { wrap: 'Default', balance: 'Balance' }, value: 'wrap' }),
    para: choice({ label: 'Paragraph', options: { wrap: 'Default', pretty: 'Pretty' }, value: 'wrap' }),
    width: range({ label: 'Card width', min: 240, max: 560, step: 10, value: 300, unit: 'px' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .card { inline-size: min(100%, var(--cw)); margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-3); transition: inline-size var(--dur-3) var(--ease-out); }
        .t { position: relative; margin: 0; isolation: isolate; }
        h3.t { font: 650 26px/1.15 var(--font-display); letter-spacing: -.015em; }
        p.t { font-size: 16px; line-height: 1.6; color: var(--ink-muted); }
        .hl { position: absolute; z-index: -1; border-radius: 3px; background: color-mix(in oklch, var(--accent) 12%, transparent); transition: opacity var(--dur-2); }
        .hl.lonely { background: color-mix(in oklch, var(--danger) 30%, transparent); }
        .legend { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); justify-content: center; margin-block-start: var(--space-4); font: var(--text-label); }
        .legend .bad { font-weight: 600; }
        .say { margin: var(--space-3) 0 0; }
      </style>
      <article class="card raised">
        <span class="label">Travel</span>
        <h3 class="t">The quiet return of the European night train</h3>
        <p class="t">Sleeper routes that vanished twenty years ago are coming back, one city pair at a time. Book early: the cheapest couchettes sell out within an hour.</p>
      </article>
      <div class="legend" aria-live="polite"><span class="hs"></span><span class="ps"></span></div>
      <p class="say caption"></p>`;
    const card = stage.querySelector('.card');
    const head = stage.querySelector('h3.t');
    const para = stage.querySelector('p.t');
    const hs = stage.querySelector('.hs');
    const ps = stage.querySelector('.ps');
    const say = stage.querySelector('.say');
    let s = null;

    // Tint every rendered line so the rag is visible; a last line under a quarter of the longest is "lonely".
    const lines = (el) => {
      for (const h of el.querySelectorAll('.hl')) h.remove();
      const r = new Range();
      r.selectNodeContents(el.firstChild);
      const o = el.getBoundingClientRect();
      const rows = [];
      for (const b of r.getClientRects()) {
        const last = rows.at(-1);
        if (last && Math.abs(last.top - b.top) < 4) { last.left = Math.min(last.left, b.left); last.right = Math.max(last.right, b.right); }
        else rows.push({ top: b.top, left: b.left, right: b.right, height: b.height });
      }
      const max = Math.max(...rows.map((x) => x.right - x.left));
      const lastW = rows.at(-1).right - rows.at(-1).left;
      const lonely = rows.length > 1 && lastW < max * 0.28;
      rows.forEach((x, i) => {
        const h = el.ownerDocument.createElement('i');
        h.className = `hl${lonely && i === rows.length - 1 ? ' lonely' : ''}`;
        Object.assign(h.style, { left: `${x.left - o.left - 3}px`, top: `${x.top - o.top}px`, width: `${x.right - x.left + 6}px`, height: `${x.height}px` });
        el.append(h);
      });
      return { n: rows.length, lonely, spread: Math.round((1 - Math.min(...rows.map((x) => x.right - x.left)) / max) * 100) };
    };

    const paint = () => {
      if (!s) return;
      const h = lines(head), p = lines(para);
      hs.className = h.lonely ? 'bad' : 'good';
      ps.className = p.lonely ? 'bad' : 'good';
      hs.textContent = `${h.lonely ? '✕' : '✓'} Headline: ${h.n} lines${h.lonely ? ', last one stranded' : `, ${h.spread}% length spread`}`;
      ps.textContent = `${p.lonely ? '✕' : '✓'} Paragraph: ${p.lonely ? 'ends on a lonely word' : 'ends on a full phrase'}`;
      say.textContent = 'Drag the card width: the default wrap strands words at some widths, balance and pretty never do.';
    };
    const ro = new ResizeObserver(paint);
    ro.observe(card);
    kit.signal.addEventListener('abort', () => ro.disconnect());

    return (next) => {
      s = next;
      card.style.setProperty('--cw', `${s.width}px`);
      head.style.textWrap = s.head;
      para.style.textWrap = s.para;
      paint();
    };
  },
});
