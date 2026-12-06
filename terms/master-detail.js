import { term, choice } from '../kit/term.js';

const MAIL = [
  ['Rosa Kim', 'Venue is confirmed', 'Good news: the hall is ours for the 14th. They need the final headcount by Friday, and they asked whether we want the terrace for the drinks.', '9:41'],
  ['Deploy bot', 'Build 1824 passed', 'All 312 checks passed on main. Preview is live and the release notes were generated from 9 merged changes.', '9:12'],
  ['Omar Haddad', 'Draft for Thursday', 'Attached the second draft. I cut the intro by half and moved the numbers up front. Tell me if the ending still lands.', 'Tue'],
  ['Lena Ortiz', 'Quick question', 'Do you remember which supplier quoted the oak tables? I want to compare it against the new quote before we sign.', 'Mon'],
  ['Team calendar', 'Planning moved to 3 pm', 'The weekly planning session moves to 3 pm this week only. Same room, same link.', 'Sun'],
];

export default term({
  hook: 'Pick on the left, read on the right, and never lose your place in the list',
  explain: [
    'Master–detail splits a screen into a list of items (the master) and a pane that shows the selected one in full (the detail). Mail, chat, file browsers and settings screens are all built this way.',
    'On a wide screen both panes sit side by side, so you can scan the list and read without losing your place. On a phone there is only room for one, so the detail slides in on top and a back button returns to the list, scrolled exactly where you left it.',
  ],
  why: 'Mail, chat and support tools turn "open, read, go back, find my place, open the next" into "click the next one", so triage gets several times faster. On phones the same pattern folds into one pane with a back button.',
  rules: [
    'Keep the selected row highlighted so the list and the detail stay visibly linked.',
    'Collapse to one pane below roughly 600px; push the detail with a back button.',
    'Give the list 280–360px on wide screens and the rest to the detail.',
    'Select something by default on wide screens; never show an empty detail pane.',
  ],
  related: ['adaptive-navigation', 'back-behaviour', 'container-queries', 'breakpoints', 'data-tables'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .sel { transition: translate .35s var(--ease-out); }
      :host(:hover) .sel { translate: 0 18px; }
    </style>
    <rect class="fill-surface stroke-muted" x="8" y="10" width="144" height="80" rx="8" stroke-width="1.5"/>
    <path class="stroke-muted" stroke-width="1.5" d="M60 10 V90"/>
    <g class="fill-muted"><rect x="16" y="22" width="36" height="12" rx="3"/><rect x="16" y="58" width="36" height="12" rx="3"/><rect x="16" y="76" width="36" height="8" rx="3"/></g>
    <rect class="fill-accent sel" x="14" y="38" width="40" height="16" rx="4"/>
    <rect class="fill-ink" x="70" y="22" width="56" height="8" rx="3"/>
    <g class="fill-accent-soft"><rect x="70" y="38" width="72" height="6" rx="3"/><rect x="70" y="50" width="72" height="6" rx="3"/>
      <rect x="70" y="62" width="50" height="6" rx="3"/></g>
  </svg>`,
  thumbAlt: 'A window split in two: a narrow column of rows with one highlighted, and a wide pane showing that row in full',

  controls: {
    screen: choice({ label: 'Screen', options: { wide: 'Wide', narrow: 'Phone' }, value: 'wide' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, p, ul { margin: 0; }
        .wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); justify-items: center; }
        .frame { position: relative; display: grid; grid-template-columns: clamp(130px, 38%, 260px) minmax(0, 1fr);
                 inline-size: 100%; max-inline-size: 720px; block-size: 320px; overflow: hidden;
                 border-radius: var(--radius-4); background: var(--surface); border: 1px solid var(--line-strong); box-shadow: var(--shadow-2);
                 transition: max-inline-size var(--dur-4) var(--ease-out), border-radius var(--dur-4); }
        .frame.narrow { max-inline-size: 280px; border-radius: var(--radius-5); grid-template-columns: minmax(0, 1fr); }
        .list, .detail { overflow: hidden auto; min-block-size: 0; background: var(--surface); transition: translate var(--dur-4) var(--ease-out); }
        .list { border-inline-end: 1px solid var(--line); background: var(--surface-2); }
        .detail { padding: var(--space-4); display: grid; align-content: start; gap: var(--space-3); }
        .narrow .list, .narrow .detail { position: absolute; inset: 0; }
        .narrow .list { border: 0; }
        .narrow .detail { translate: 100% 0; box-shadow: var(--shadow-3); }
        .narrow.open .detail { translate: 0 0; }
        .narrow.open .list { translate: -30% 0; }
        .head { padding: var(--space-3) var(--space-3) var(--space-2); font: 650 var(--step-1) / 1 var(--font-display); }
        ul { list-style: none; padding: 0 var(--space-2) var(--space-2); display: grid; gap: 2px; }
        .row { inline-size: 100%; display: grid; grid-template-columns: 1fr auto; gap: 0 var(--space-2); text-align: start; cursor: pointer;
               padding: var(--space-2); border: 0; border-radius: var(--radius-2); background: transparent; }
        .row:hover { background: var(--block); }
        .row b, .row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-inline-size: 0; }
        .row b { font: 600 var(--step--1) / 1.4 var(--font-ui); }
        .row time { font-size: var(--step--2); color: var(--ink-muted); }
        .row span { grid-column: 1 / -1; font-size: var(--step--1); color: var(--ink-muted); }
        .row[aria-current="true"] { background: var(--accent); }
        .row[aria-current="true"] * { color: var(--on-accent); }
        .narrow .row[aria-current="true"] { background: transparent; }
        .narrow .row[aria-current="true"] * { color: inherit; }
        .narrow .row[aria-current="true"] span, .narrow .row[aria-current="true"] time { color: var(--ink-muted); }
        .backbtn { display: none; justify-self: start; min-block-size: 32px; padding-inline: var(--space-2) var(--space-3); border: 0; border-radius: 99px;
                   background: var(--accent-soft); color: var(--accent-ink); font: var(--text-label); cursor: pointer; }
        .narrow .backbtn { display: inline-block; }
        .who { display: flex; align-items: center; gap: var(--space-3); }
        .who p { font-size: var(--step--1); color: var(--ink-muted); }
        .detail h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .body { color: var(--ink-muted); font-size: var(--step--1); line-height: 1.6; max-inline-size: 52ch; }
        .say { margin: 0; max-inline-size: 56ch; }
        /* A two-pane layout on a phone-width stage: give the names room instead of truncating them next to the time. */
        @container (inline-size < 480px) {
          .frame:not(.narrow) .row { grid-template-columns: minmax(0, 1fr); }
          .frame:not(.narrow) .row time { display: none; }
          .frame:not(.narrow) .row b, .frame:not(.narrow) .row span { white-space: normal; overflow-wrap: anywhere; }
        }
        .say b { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="frame" data-overflow-ok>
          <div class="list"><p class="head">Inbox</p><ul></ul></div>
          <article class="detail" aria-live="polite">
            <button class="backbtn" type="button">‹ Inbox</button>
            <div class="who"><span class="avatar"></span><div><b class="from"></b><p class="time"></p></div></div>
            <h3 class="subj"></h3>
            <p class="body"></p>
          </article>
        </div>
        <p class="say caption"></p>
      </div>`;
    const frame = stage.querySelector('.frame');
    const ul = stage.querySelector('ul');
    const detail = stage.querySelector('.detail');
    const say = stage.querySelector('.say');
    let sel = 0;
    let narrow = false;

    const rows = MAIL.map(([from, subj, , time], i) => {
      const li = stage.ownerDocument.createElement('li');
      li.innerHTML = `<button class="row" type="button"><b>${from}</b><time>${time}</time><span>${subj}</span></button>`;
      li.firstChild.addEventListener('click', () => select(i, true));
      ul.append(li);
      return li.firstChild;
    });

    function select(i, byUser) {
      sel = i;
      const [from, subj, body, time] = MAIL[i];
      rows.forEach((r, k) => r.setAttribute('aria-current', String(k === i)));
      detail.querySelector('.from').textContent = from;
      detail.querySelector('.time').textContent = `${time} · to you`;
      detail.querySelector('.subj').textContent = subj;
      detail.querySelector('.body').textContent = body;
      if (narrow && byUser) frame.classList.add('open');
      sync();
    }

    function sync() {
      const open = frame.classList.contains('open');
      detail.inert = narrow && !open;
      stage.querySelector('.list').inert = narrow && open;
      say.innerHTML = !narrow
        ? `<b>Two panes.</b> Click down the list: the detail swaps in place and your place in the list never moves.`
        : open
          ? `<b>One pane.</b> The detail slid in on top; <b>‹ Inbox</b> slides it away with the list exactly as you left it.`
          : `<b>One pane.</b> Only the list fits. Tap a message to push its detail in.`;
    }

    stage.querySelector('.backbtn').addEventListener('click', () => {
      frame.classList.remove('open');
      sync();
      rows[sel].focus();
    });

    return (s) => {
      narrow = s.screen === 'narrow';
      frame.classList.toggle('narrow', narrow);
      frame.classList.remove('open');
      select(sel, false);
    };
  },
});
