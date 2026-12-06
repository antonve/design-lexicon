import { term, choice } from '../kit/term.js';

const DAYS = Array.from({ length: 14 }, (_, i) => 9 + i); // Mon 9 … Sun 22 March
const TODAY = 11;
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const short = (d) => `${NAMES[(d - 9) % 7].slice(0, 3)} ${d}`;

export default term({
  hook: 'A guardrail beats an ambulance: make the mistake impossible, not just reported',
  explain: [
    'Error prevention means designing the interface so a wrong input cannot be made in the first place, instead of letting people make it and then showing a red message.',
    'The tools are simple: disable options that cannot work (past dates, check-out before check-in), offer choices instead of free text, set limits on inputs, and confirm only the rare actions that cannot be undone.',
  ],
  why: 'Every error message is a small failure that costs time and trust, and people often misread or miss it entirely. Preventing the mistake is cheaper for everyone. That is why booking sites grey out past dates and every night before your check-in.',
  rules: [
    'Disable impossible options instead of rejecting them after submit.',
    'Prefer pickers, steppers and lists over free text when the valid set is small.',
    'Constrain inputs with `min`, `max` and `maxlength` right in the field.',
    'Keep confirmations for the 1% of actions that are truly destructive.',
  ],
  related: ['inline-validation', 'error-messages', 'forgiving-formats', 'undo-over-confirm', 'input-masks'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hatch { stroke: var(--line-strong); stroke-width: 2; }
      .dim { transition: opacity .4s; }
      :host(:hover) .dim, :host(:focus-within) .dim { opacity: .2; }
    </style>
    <rect class="fill-surface stroke-muted" x="16" y="10" width="128" height="80" rx="8" stroke-width="2"/>
    <g class="fill-muted">
      ${[0, 1, 2, 3, 4].map((c) => [0, 1, 2].map((r) => `<rect x="${26 + c * 22}" y="${22 + r * 22}" width="18" height="16" rx="3"/>`).join('')).join('')}
    </g>
    <g class="hatch">
      ${[0, 1, 2].map((r) => `<path d="M${26} ${38 + r * 22} l14 -16 M${32} ${38 + r * 22} l12 -14 M${48} ${38 + r * 22} l14 -16 M${54} ${38 + r * 22} l12 -14"/>`).join('')}
    </g>
    <g class="fill-surface dim">${[0, 1, 2].map((r) => `<rect x="${26}" y="${22 + r * 22}" width="40" height="16" rx="3" fill-opacity=".55"/>`).join('')}</g>
    <rect class="fill-accent" x="70" y="44" width="18" height="16" rx="3"/>
    <rect class="fill-accent-soft" x="92" y="44" width="40" height="16" rx="3"/>
  </svg>`,
  thumbAlt: 'A calendar grid whose first two columns are crossed out and dimmed; the first open day is highlighted',

  controls: {
    approach: choice({ label: 'Approach', options: { after: 'Scold after', before: 'Prevent before' }, value: 'after' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 440px; margin-inline: auto; }
        .card { display: grid; gap: var(--space-4); padding: var(--space-4); }
        .top { display: flex; justify-content: space-between; align-items: baseline; }
        .top h3 { font: 600 var(--step-1) / 1.2 var(--font-ui); }
        .cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
        .wd { font: var(--text-label); font-size: var(--step--2); color: var(--ink-faint); text-align: center; padding-block-end: 2px; }
        .day { aspect-ratio: 1; min-block-size: 36px; border: 0; border-radius: var(--radius-2); background: var(--surface-2); cursor: pointer;
               font-weight: 600; font-variant-numeric: tabular-nums; transition: background var(--dur-2), color var(--dur-2); position: relative; }
        .day:hover:not(:disabled) { background: var(--block); }
        .day.past { color: var(--ink-faint); }
        .day.today::after { content: ''; position: absolute; inset-block-end: 5px; inset-inline: 0; margin-inline: auto; inline-size: 4px; block-size: 4px; border-radius: 99px; background: currentColor; }
        .day.span { background: var(--accent-soft); color: var(--accent-ink); border-radius: 0; }
        .day.end { background: var(--accent); color: var(--on-accent); }
        .day.span.bad { background: color-mix(in oklch, var(--danger) 18%, var(--surface)); color: var(--danger); }
        .day.end.bad { background: var(--danger); color: var(--surface); }
        .day:disabled { cursor: not-allowed; color: var(--ink-faint); text-decoration: line-through;
                        background: repeating-linear-gradient(135deg, var(--line) 0 2px, transparent 2px 7px), var(--surface); }
        .sum { display: grid; grid-template-columns: 1fr 1fr auto; gap: var(--space-3); align-items: end; font-variant-numeric: tabular-nums; }
        .sum span { display: grid; font: var(--text-label); color: var(--ink-muted); }
        .sum b { font: 600 var(--step-0) / 1.3 var(--font-ui); color: var(--ink); }
        .sum b.neg { color: var(--danger); }
        .err { display: flex; gap: var(--space-2); align-items: start; padding: var(--space-3); border-radius: var(--radius-2); font-size: var(--step--1);
               background: color-mix(in oklch, var(--danger) 12%, var(--surface)); color: var(--danger); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 35%, transparent); }
        .err.ok { background: color-mix(in oklch, var(--success) 12%, var(--surface)); color: var(--success); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--success) 35%, transparent); }
        .err:empty { display: none; }
        .btn { inline-size: 100%; }
        .btn:disabled { background: var(--block); color: var(--ink-faint); cursor: not-allowed; }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; }
      </style>
      <div class="wrap">
        <div class="card raised">
          <div class="top"><h3>Book a stay</h3><span class="muted">March</span></div>
          <div class="cal" role="group" aria-label="Pick check-in, then check-out">
            ${NAMES.map((n) => `<span class="wd" aria-hidden="true">${n[0]}</span>`).join('')}
            ${DAYS.map((d) => `<button class="day${d === TODAY ? ' today' : ''}" type="button" data-d="${d}" aria-label="${NAMES[(d - 9) % 7]} ${d} March${d === TODAY ? ', today' : ''}">${d}</button>`).join('')}
          </div>
          <div class="sum"><span>Check-in<b class="in"></b></span><span>Check-out<b class="out"></b></span><span>Nights<b class="n"></b></span></div>
          <p class="err" aria-live="polite"></p>
          <button class="btn book" type="button">Book</button>
        </div>
        <p class="note"></p>
      </div>`;
    const days = [...stage.querySelectorAll('.day')];
    const $ = (s) => stage.querySelector(s);
    const err = $('.err'), book = $('.book'), note = $('.note');
    let mode = 'after', ci = null, co = null;

    const problems = () => {
      if (ci == null) return 'Pick a check-in date.';
      if (ci < TODAY) return 'Check-in can’t be in the past.';
      if (co == null) return 'Pick a check-out date.';
      if (co <= ci) return 'Check-out must be after check-in. Please correct the dates and try again.';
      return '';
    };
    const render = () => {
      const lo = Math.min(ci ?? 0, co ?? 0), hi = Math.max(ci ?? 0, co ?? 0);
      const bad = ci != null && co != null && co <= ci;
      for (const b of days) {
        const d = +b.dataset.d;
        b.disabled = mode === 'before' && (d < TODAY || (ci != null && co == null && d < ci));
        const end = d === ci || d === co, span = ci != null && co != null && d > lo && d < hi;
        b.classList.toggle('end', end);
        b.classList.toggle('span', span);
        b.classList.toggle('bad', bad && (end || span));
        b.classList.toggle('past', d < TODAY);
        b.setAttribute('aria-pressed', String(d === ci || d === co));
      }
      $('.in').textContent = ci != null ? short(ci) : '—';
      $('.out').textContent = co != null ? short(co) : '—';
      const n = ci != null && co != null ? co - ci : null;
      $('.n').textContent = n == null ? '—' : String(n).replace('-', '−');
      $('.n').classList.toggle('neg', n != null && n <= 0);
      if (mode === 'before') {
        book.disabled = !!problems();
        book.textContent = problems() ? (ci == null ? 'Pick check-in' : 'Now pick check-out') : `Book ${n} night${n > 1 ? 's' : ''}`;
      } else { book.disabled = false; book.textContent = 'Book'; }
    };
    const submit = () => {
      const p = problems();
      err.className = p ? 'err' : 'err ok';
      err.textContent = p ? `✕ ${p}` : `✓ Booked ${co - ci} nights, ${short(ci)} to ${short(co)}.`;
    };

    days.forEach((b) => b.addEventListener('click', () => {
      const d = +b.dataset.d;
      if (mode === 'before' && co == null && d === ci) return;
      if (ci == null || co != null) { ci = d; co = null; } else co = d;
      err.textContent = '';
      render();
    }));
    book.addEventListener('click', submit);

    return (s) => {
      mode = s.approach;
      err.textContent = '';
      if (mode === 'after') { ci = 17; co = 13; render(); submit(); }
      else { ci = 13; co = null; render(); }
      note.textContent = mode === 'after'
        ? 'The calendar let you pick a stay that ends before it starts, then scolded you for it. Pick any two days and press Book.'
        : 'Past days and every night before check-in are struck out. You can’t make the mistake, so there is nothing to scold.';
    };
  },
});
