import { term, range, toggle } from '../kit/term.js';

const MAIL = [
  ['Ana Ruiz', 'Lunch on Friday?', 'Found a new ramen place two streets from the office'],
  ['Ben Okafor', 'Q3 numbers', 'Draft attached, two charts still missing'],
  ['Chloé Martin', 'Design review moved', 'Now Thursday at 14:00, same room'],
  ['Dev Patel', 'Your order shipped', 'Arrives Tuesday between 9 and 12'],
  ['Eun-ji Park', 'Slides for Monday', 'Can you check the last three before I send them?'],
];
const initials = (n) => n.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
const ARCHIVE = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>`;

export default term({
  hook: 'A toast says what just happened, then gets out of your way',
  explain: [
    'A toast (Android calls it a snackbar) is a small, temporary message that confirms an action without stopping you. It slides in at the edge of the screen, waits a few seconds, and leaves on its own.',
    'The best ones carry one action, usually `Undo`. That turns a scary instant action into a safe one, without an "Are you sure?" dialog in the way.',
  ],
  why: 'Gmail\'s "Conversation archived · Undo" is why archiving feels fearless: you act at full speed and still have a way back. Get the timing wrong and the toast vanishes before anyone can read it, taking the only undo with it.',
  rules: [
    'Keep it to one line and at most one action.',
    'Stay at least 4 seconds, longer for longer text; pause while hovered or focused.',
    'Merge repeats ("3 conversations archived") instead of stacking toasts.',
    'Never put the only copy of important information in something that disappears.',
  ],
  related: ['undo-over-confirm', 'screen-reader-announcements', 'success-states', 'microcopy', 'enter-exit-choreography'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .t { transition: transform .5s var(--ease-spring); }
      :host(:hover) .t { transform: translateY(-6px); }
    </style>
    <rect class="fill-surface" x="30" y="6" width="100" height="88" rx="8"/>
    <rect class="fill-muted" x="40" y="16" width="60" height="6" rx="3"/>
    <rect class="fill-muted" x="40" y="28" width="80" height="6" rx="3"/>
    <rect class="fill-muted" x="40" y="40" width="70" height="6" rx="3"/>
    <rect class="fill-muted" x="40" y="52" width="76" height="6" rx="3"/>
    <g class="t">
      <rect class="fill-ink" x="38" y="68" width="84" height="18" rx="4"/>
      <rect class="fill-surface" x="44" y="75" width="40" height="4" rx="2"/>
      <rect class="fill-accent" x="96" y="74" width="20" height="6" rx="3"/>
      <rect class="fill-accent" x="38" y="84" width="52" height="2"/>
    </g>
  </svg>`,
  thumbAlt: 'A dark pill with a short message and a bright action rises from the bottom of a screen, a thin timer draining along its edge',

  controls: {
    secs: range({ label: 'Visible for', min: 2, max: 10, value: 5, unit: ' s' }),
    undo: toggle({ label: 'Undo action', value: true }),
  },

  spot: {
    scene: 'An inbox, right after you archive a conversation by mistake',
    broken: { secs: 2, undo: false },
    answer: 'The confirmation is gone in 2 seconds and offers no way back. A toast should stay 4+ seconds, pause on hover and carry an Undo.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        .app { position: relative; max-inline-size: 520px; margin-inline: auto; overflow: clip; }
        .bar { display: flex; align-items: baseline; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .bar strong { font-size: var(--step-1); font-family: var(--font-display); font-weight: 600; }
        ul { list-style: none; margin: 0; padding: 0; }
        li { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--dur-3) var(--ease-out), opacity var(--dur-2); }
        li.gone { grid-template-rows: 0fr; opacity: 0; }
        li > div { overflow: hidden; min-block-size: 0; }
        .row { display: flex; flex-wrap: nowrap; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-2) var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .avatar { display: grid; place-items: center; font: var(--text-label); color: var(--accent-ink); }
        .txt { flex: 1; min-inline-size: 0; line-height: 1.35; }
        .txt b { font-weight: 600; } .txt span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--step--1); }
        .arch { flex: none; inline-size: 44px; block-size: 44px; display: grid; place-items: center; border: 0; border-radius: 99px;
                background: transparent; color: var(--ink-muted); cursor: pointer; transition: background var(--dur-1), color var(--dur-1); }
        .arch svg { inline-size: 20px; block-size: 20px; }
        .arch:hover { background: var(--accent-soft); color: var(--accent-ink); }
        .empty[hidden] { display: none; }
        .empty { padding: var(--space-6) var(--space-4); text-align: center; display: grid; gap: var(--space-3); justify-items: center; }
        .toast { --act: light-dark(oklch(82% 0.13 var(--h)), oklch(46% 0.15 var(--h)));
                 position: absolute; inset-inline: var(--space-3); inset-block-end: var(--space-3); max-inline-size: 420px; margin-inline: auto;
                 display: flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
                 background: var(--ink); color: var(--surface); border-radius: var(--radius-2); box-shadow: var(--shadow-3); overflow: hidden;
                 translate: 0 calc(100% + var(--space-4)); opacity: 0;
                 transition: translate var(--dur-2) cubic-bezier(.4, 0, 1, 1), opacity var(--dur-2) cubic-bezier(.4, 0, 1, 1); }
        .toast.show { translate: 0 0; opacity: 1; transition: translate var(--dur-3) var(--ease-out), opacity var(--dur-2) var(--ease-out); }
        .msg { flex: 1; font-size: var(--step--1); padding-block: var(--space-3); }
        .undo { min-block-size: 40px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-1); background: none;
                color: var(--act); font-weight: 700; letter-spacing: .03em; cursor: pointer; }
        .undo:hover { background: color-mix(in oklch, var(--act) 16%, transparent); }
        .undo[hidden] { display: none; }
        .timer { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 3px; background: var(--act); transform-origin: left; transition: transform 100ms linear; }
        .caption { margin-block-start: var(--space-4); }
      </style>
      <div class="app surface">
        <div class="bar"><strong>Inbox</strong><span class="count muted"></span></div>
        <ul></ul>
        <div class="empty muted" hidden><span>All caught up.</span><button class="btn secondary refill">Refill inbox</button></div>
        <div class="toast" inert><span class="msg"></span><button class="undo">Undo</button><i class="timer"></i></div>
      </div>
      <p class="caption"></p>`;
    const $ = (s) => stage.querySelector(s);
    const list = $('ul'), toast = $('.toast'), msg = $('.msg'), undoBtn = $('.undo'), timer = $('.timer');
    const count = $('.count'), empty = $('.empty'), caption = $('.caption');

    list.innerHTML = MAIL.map(([who, subj, snip]) => `<li><div><div class="row"><span class="avatar">${initials(who)}</span>
        <span class="txt"><b>${who}</b><span>${subj}</span><span class="muted">${snip}</span></span>
        <button class="arch" aria-label="Archive conversation from ${who}">${ARCHIVE}</button></div></div></li>`).join('');
    const items = [...list.children].map((li, i) => {
      li.querySelector('.arch').addEventListener('click', () => archive(i, true));
      return { li, gone: false };
    });

    let s = { secs: 5, undo: true };
    let pending = [], left = 0, paused = false, engaged = false;

    const render = () => {
      for (const it of items) { it.li.classList.toggle('gone', it.gone); it.li.inert = it.gone; }
      const n = items.filter((it) => !it.gone).length;
      count.textContent = `${n} conversation${n === 1 ? '' : 's'}`;
      empty.hidden = n > 0;
    };
    const say = () => {
      if (!pending.length) {
        caption.textContent = items.some((it) => it.gone) && !s.undo
          ? 'Gone for good. Without undo, the toast was a receipt, not a safety net.'
          : 'Archive a conversation. The toast confirms it without stopping you.';
        return;
      }
      const secs = Math.ceil(left / 1000);
      caption.textContent = paused
        ? 'Paused while you hover or focus it, so nobody gets rushed.'
        : s.secs < 4 ? `${s.secs} s: gone before you can read it${s.undo ? ', and the only Undo goes with it' : ''}.`
        : s.undo ? `Undo available for ${secs} more second${secs === 1 ? '' : 's'}. Hover the toast to hold it.`
          : `Leaving in ${secs} s. No undo: this toast is a receipt, not a safety net.`;
    };
    const hide = () => {
      pending = []; toast.classList.remove('show'); toast.inert = true; say();
    };
    const archive = (i, byUser) => {
      items[i].gone = true;
      pending.push(i);
      left = s.secs * 1000;
      timer.style.transform = 'scaleX(1)';
      const text = pending.length > 1 ? `${pending.length} conversations archived` : 'Conversation archived';
      msg.textContent = text;
      toast.inert = false;
      toast.classList.add('show');
      render(); say();
      if (byUser) {
        kit.announce(`${text}.${s.undo ? ' Undo available.' : ''}`);
        const next = items.slice(i + 1).concat(items.slice(0, i)).find((it) => !it.gone);
        (next ? next.li.querySelector('.arch') : s.undo ? undoBtn : empty.querySelector('button')).focus();
      }
    };

    undoBtn.addEventListener('click', () => {
      const first = pending[0];
      for (const i of pending) items[i].gone = false;
      render(); hide();
      kit.announce('Restored.');
      items[first]?.li.querySelector('.arch').focus();
      caption.textContent = 'Restored. One tap, no confirmation dialog, no regret.';
    });
    $('.refill').addEventListener('click', () => {
      for (const it of items) it.gone = false;
      hide(); render(); items[0].li.querySelector('.arch').focus();
    });
    for (const [type, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) {
      toast.addEventListener(type, () => { paused = v; say(); });
    }

    kit.every(100, () => {
      if (!pending.length || paused || !engaged) return;
      left -= 100;
      timer.style.transform = `scaleX(${Math.max(0, left / (s.secs * 1000))})`;
      if (left <= 0) hide();
      else if (left % 1000 === 0) say();
    });

    // The opening toast waits for the reader to arrive, so nobody scrolls in to an empty stage.
    for (const type of ['pointerenter', 'focusin']) stage.addEventListener(type, () => { engaged = true; });
    render();
    archive(0, false);

    return (state, changed) => {
      s = state;
      undoBtn.hidden = !s.undo;
      if (changed === 'secs' && pending.length) left = Math.min(left, s.secs * 1000);
      say();
    };
  },
});
