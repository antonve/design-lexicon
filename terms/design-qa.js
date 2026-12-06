import { term, choice, toggle } from '../kit/term.js';

const CASES = {
  happy: { label: 'Happy path', short: 'Happy', name: 'Ana Duarte', mail: 'ana@studio.co', ticket: null },
  long: { label: 'Long name', short: 'Long', name: 'Maximiliana Oyelaran-Whitfield de Castellanos', mail: 'maximiliana.oyelaran-whitfield@studio.co',
    ticket: ['QA-14', 'Long names push the Remove button off the card.', 'Wrap the name to a second line; the full name also shows in the member’s detail view.'] },
  nophoto: { label: 'No photo', short: 'No photo', name: 'Kofi Mensah', mail: 'kofi@studio.co', photo: false,
    ticket: ['QA-15', 'Missing photo shows a broken image and its file name.', 'Fall back to initials on a tinted circle.'] },
  error: { label: 'Invite failed', short: 'Error', name: 'Lena Park', mail: 'lena@studio.co',
    ticket: ['QA-16', 'Failed invite shows “Error 500” and no way to retry.', 'Say what happened in plain words and offer Retry.'] },
};
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');

const row = (c, key, fixed) => {
  const broken = key === 'nophoto' && !fixed;
  const av = key === 'nophoto'
    ? (fixed ? `<span class="av ini">${initials(c.name)}</span>` : '<span class="av broken"><i>▱</i><small>kofi_profile_final.jpg</small></span>')
    : `<span class="av" style="--h2:${(c.name.length * 47) % 360}"></span>`;
  const sub = key === 'error'
    ? (fixed ? '<span class="err">Invite not delivered. <u>Retry</u></span>' : '<span class="err raw">Error 500</span>')
    : `<span class="mail">${c.mail}</span>`;
  return `<div class="member test ${key} ${fixed ? 'fixed' : 'bug'}" ${key === 'long' && !fixed ? 'data-overflow-ok' : ''}>
      ${av}<div class="info${broken ? ' shove' : ''}"><b>${c.name}</b>${sub}</div>
      <span class="role">Editor ▾</span><span class="rm">Remove</span></div>`;
};

export default term({
  hook: 'Before it ships, try to break it: long names, no photo, failed requests',
  explain: [
    'Design QA is the review where the designer checks the real, built feature before release: not only "does it match the mock" but "does it hold up" across every state, edge case, theme and screen size the mock never showed.',
    'The mock has the happy path: a short name, a nice photo, a fast network. Real data has 45-character names, missing photos, failed requests and empty lists. A QA pass feeds those in on purpose and files a ticket for each break, with what was expected.',
  ],
  why: 'Users meet the edge cases on day one, and those moments make a product feel flimsy. A one-hour QA pass with a checklist catches the overflowing name or raw “Error 500” while it’s still a two-line fix.',
  rules: [
    'Test every component with long, short, missing and localised content.',
    'Check loading, empty, error and success states, not only the happy path.',
    'Review at 360px and full width, in light and dark, and with keyboard only.',
    'File each issue with a screenshot, the expected result and the token or spec it breaks.',
  ],
  related: ['overflow-long-content-states', 'error-states', 'empty-states', 'reference-matching', 'visual-regression-testing'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .chk { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .4s var(--ease-out); }
      :host(:hover) .chk { stroke-dashoffset: 0; }
    </style>
    <rect class="fill-surface stroke-muted" x="14" y="16" width="86" height="68" rx="8" stroke-width="1.5"/>
    <circle class="fill-accent-soft" cx="30" cy="34" r="8"/><rect class="fill-ink" x="44" y="30" width="44" height="6" rx="2"/>
    <circle class="fill-accent-soft" cx="30" cy="56" r="8"/><rect class="fill-ink" x="44" y="52" width="80" height="6" rx="2"/>
    <rect class="fill-accent" x="88" y="49" width="40" height="12" rx="3" opacity=".9"/>
    <path class="stroke-ink" d="M98 70 l-6 -8 M108 72 l2 -10" stroke-width="2" stroke-linecap="round"/>
    <rect class="fill-surface stroke-ink" x="112" y="16" width="38" height="44" rx="5" stroke-width="2"/>
    <path class="stroke-accent" d="M120 28 h22 M120 38 h22 M120 48 h14" stroke-width="3" stroke-linecap="round"/>
    <path class="stroke-accent chk" d="M118 74 l8 8 l16 -16" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  thumbAlt: 'A list card where one too-long row bursts out of its edge, next to a clipboard checklist and a big tick',

  controls: {
    case: choice({ label: 'Test case', options: Object.fromEntries(Object.entries(CASES).map(([k, c]) => [k, c.short])), value: 'long' }),
    fixed: toggle({ label: 'Ship the fixes', value: false }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, ul, h4 { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); align-items: start; }
        .team { background: var(--surface); border-radius: var(--radius-3); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; }
        .team header { display: flex; justify-content: space-between; padding: var(--space-3) var(--space-4); font: var(--text-label); border-block-end: 1px solid var(--line); }
        .member { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); font-size: var(--step--1); border-block-end: 1px solid var(--line); }
        .member:last-child { border: 0; }
        .member.test { box-shadow: inset 3px 0 0 var(--accent); background: var(--accent-tint); }
        .av { inline-size: 36px; block-size: 36px; border-radius: 50%; flex: none; display: grid; place-items: center; font: 700 12px / 1 var(--font-ui);
              background: radial-gradient(circle at 50% 38%, oklch(85% 0.06 var(--h2, 60)) 0 26%, transparent 27%),
                          radial-gradient(circle at 50% 110%, oklch(85% 0.06 var(--h2, 60)) 0 48%, oklch(62% 0.1 var(--h2, 60)) 49%); }
        .av.ini { background: var(--accent-soft); color: var(--accent-ink); }
        .av.broken { inline-size: auto; border-radius: 2px; background: none; box-shadow: inset 0 0 0 1px var(--line-strong); padding: 2px 4px; display: flex; gap: 2px;
                     font: 400 10px / 1.2 var(--font-mono); color: var(--ink-muted); max-inline-size: 120px; }
        .av.broken i { font-style: normal; }
        .info { flex: 1 1 auto; display: grid; min-inline-size: 0; }
        .info b { font-weight: 600; }
        .info b, .mail { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .long.bug .info b, .long.bug .mail { overflow: visible; }
        .long.bug .info { flex: none; white-space: nowrap; }
        .long.fixed .info b { white-space: normal; overflow-wrap: anywhere; }
        .mail { color: var(--ink-muted); }
        .err { color: var(--danger); }
        .err u { font-weight: 600; text-underline-offset: 2px; }
        .err.raw { font-family: var(--font-mono); font-size: var(--step--2); }
        .error.bug .role { margin-block-start: 14px; }
        .role { padding: 4px 8px; border-radius: var(--radius-1); box-shadow: inset 0 0 0 1px var(--line-strong); white-space: nowrap; flex: none; }
        .rm { color: var(--danger); font-weight: 600; white-space: nowrap; flex: none; }
        .side { display: grid; gap: var(--space-4); }
        .ticket { display: grid; gap: var(--space-2); padding: var(--space-4); border-radius: var(--radius-3); background: var(--surface);
                  box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--danger) 40%, transparent), var(--shadow-1); font-size: var(--step--1); }
        .ticket.ok { box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--success) 40%, transparent), var(--shadow-1); }
        .ticket h4 { font: var(--text-label); display: flex; gap: var(--space-2); align-items: center; }
        .ticket .id { font-family: var(--font-mono); color: var(--danger); }
        .ticket.ok .id { color: var(--success); }
        .ticket .exp { color: var(--ink-muted); }
        .ticket .exp b { color: var(--ink); font-weight: 600; }
        .checks { list-style: none; padding: 0; display: grid; gap: 6px; font-size: var(--step--1); }
        .checks li { display: flex; gap: var(--space-2); align-items: center; padding: 6px 10px; border-radius: var(--radius-2); }
        .checks li.cur { background: var(--surface-2); font-weight: 600; }
        .checks b { inline-size: 1.2em; text-align: center; }
        .checks .y b { color: var(--success); } .checks .n b { color: var(--danger); }
        .score { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
      </style>
      <div class="wrap">
        <div class="team" aria-label="Team members preview" role="group">
          <header><span>Team</span><span class="muted">4 members</span></header>
          <div class="member"><span class="av" style="--h2: 30"></span><div class="info"><b>Sam Okafor</b><span class="mail">sam@studio.co</span></div><span class="role">Owner ▾</span><span class="rm" style="visibility: hidden">Remove</span></div>
          <div class="slot"></div>
          <div class="member"><span class="av" style="--h2: 200"></span><div class="info"><b>Jo Lin</b><span class="mail">jo@studio.co</span></div><span class="role">Viewer ▾</span><span class="rm">Remove</span></div>
        </div>
        <div class="side">
          <div class="ticket" aria-live="polite"></div>
          <div class="row" style="align-items: baseline; gap: var(--space-2)"><span class="score"></span><span class="muted">cases pass</span></div>
          <ul class="checks">${Object.entries(CASES).map(([k, c]) => `<li data-k="${k}"><b></b>${c.label}</li>`).join('')}</ul>
        </div>
      </div>`;
    const slot = stage.querySelector('.slot');
    const ticket = stage.querySelector('.ticket');
    const score = stage.querySelector('.score');
    const checks = [...stage.querySelectorAll('.checks li')];

    return (s) => {
      const c = CASES[s.case];
      slot.innerHTML = row(c, s.case, s.fixed);
      const t = c.ticket;
      ticket.classList.toggle('ok', !t || s.fixed);
      ticket.innerHTML = !t
        ? '<h4><span class="id">PASS</span>Happy path</h4><p>Short name, real photo, no errors. It matches the mock, which is exactly why it proves little. Try the other cases.</p>'
        : s.fixed
          ? `<h4><span class="id">${t[0]} ✓</span>Verified</h4><p class="exp"><b>Now:</b> ${t[2]}</p>`
          : `<h4><span class="id">${t[0]}</span>Bug</h4><p>${t[1]}</p><p class="exp"><b>Expected:</b> ${t[2]}</p>`;
      let pass = 0;
      for (const li of checks) {
        const ok = s.fixed || !CASES[li.dataset.k].ticket;
        pass += ok;
        li.className = `${ok ? 'y' : 'n'}${li.dataset.k === s.case ? ' cur' : ''}`;
        li.querySelector('b').textContent = ok ? '✓' : '✕';
      }
      score.textContent = `${pass}/4`;
      score.style.color = pass === 4 ? 'var(--success)' : 'var(--danger)';
    };
  },
});
