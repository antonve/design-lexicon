import { term, toggle, range } from '../kit/term.js';

const LINES = ['On my way!', 'Can you grab oat milk?', 'Running 5 min late', 'Table for 4 at 8?', 'Sounds good 👍'];

export default term({
  hook: 'Show the result now and let the server catch up; apologise in the rare case it fails',
  explain: [
    'Optimistic UI updates the screen the instant the user acts, as if the server had already said yes. The request still goes out in the background; when it confirms, a small status flips to done.',
    'If the request fails, the UI rolls back or marks the item clearly with a way to retry. It works because most requests succeed: you trade a rare, recoverable surprise for no waiting on every single action.',
  ],
  why: 'Latency is invisible; waiting is not. A message stuck in a locked composer for 1.5 seconds feels broken, though the server does the same work either way. Chat apps, likes and to-do checkboxes all update instantly.',
  rules: [
    'Go optimistic for actions that almost always succeed and are easy to undo.',
    'Show a quiet pending state (dimmed, "Sending…") until the server confirms.',
    'On failure, keep the user\'s content and offer a one-tap retry.',
    'Do not fake payments, deletions of others\' data or anything irreversible.',
  ],
  related: ['perceived-performance', 'doherty-threshold', 'undo-over-confirm', 'loading-states-skeleton-screens', 'error-states'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <rect class="fill-muted" x="12" y="14" width="74" height="20" rx="10"/>
    <rect class="fill-accent" x="62" y="44" width="86" height="22" rx="11"/>
    <circle class="fill-surface" cx="133" cy="55" r="6"/>
    <path class="stroke-accent" stroke-width="2" stroke-linecap="round" d="M133 52v3.5l2 1.5"/>
    <path class="stroke-muted" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round" d="M20 84H118"/>
    <circle class="fill-muted" cx="20" cy="84" r="4"/>
    <circle class="stroke-ink" stroke-width="2" cx="130" cy="84" r="8"/>
    <path class="stroke-ink" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M126 84l3 3 5-6"/>
  </svg>`,
  thumbAlt: 'A sent chat bubble already on screen with a small clock; below it a dotted line runs off to a distant tick',

  controls: {
    optimistic: toggle({ label: 'Optimistic', value: true }),
    latency: range({ label: 'Latency', min: 200, max: 3000, step: 100, value: 1500, unit: 'ms' }),
    fail: toggle({ label: 'Request fails', value: false }),
  },

  spot: {
    scene: 'Texting a friend on a slow train connection',
    broken: { optimistic: false },
    answer: 'The composer locks behind a spinner and your own words only appear after the server answers. Show the message at once, mark it "Sending…", and confirm quietly when it lands.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 340px) minmax(0, 1fr); align-items: center; } }
        .chat { display: grid; grid-template-rows: auto 1fr auto; grid-template-columns: minmax(0, 1fr); block-size: 340px; overflow: clip; }
        .head { display: flex; gap: var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .head .avatar { inline-size: 30px; block-size: 30px; }
        .head b { font-weight: 650; }
        .log { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; padding: var(--space-3) var(--space-4); overflow: clip; }
        .msg { max-inline-size: 78%; padding: 7px 12px; border-radius: 16px; font-size: var(--step--1); line-height: 1.35; }
        .them { align-self: flex-start; background: var(--surface-2); border-end-start-radius: 4px; }
        .me { align-self: flex-end; background: var(--accent); color: var(--on-accent); border-end-end-radius: 4px; transition: opacity var(--dur-2); }
        .me.pending { opacity: .62; }
        .me.failed { background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--danger); }
        .status { align-self: flex-end; font: 500 var(--step--2)/1.2 var(--font-ui); color: var(--ink-muted); display: flex; gap: 6px; align-items: center; }
        .status.bad { color: var(--danger); }
        .status button { border: 0; background: none; padding: 2px 4px; color: var(--accent-ink); font-weight: 650; text-decoration: underline; cursor: pointer; }
        .banner { margin-inline: var(--space-4); padding: 6px 10px; border-radius: var(--radius-2); font-size: var(--step--2); color: var(--danger);
                  background: color-mix(in oklch, var(--danger) 10%, transparent); }
        .composer { display: flex; gap: var(--space-2); padding: var(--space-3); border-block-start: 1px solid var(--line); }
        .composer input { flex: 1; min-inline-size: 0; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--line-strong); border-radius: 99px; background: var(--surface); }
        .composer input:disabled { opacity: .6; }
        .send { min-block-size: 40px; min-inline-size: 72px; padding-inline: var(--space-3); border-radius: 99px; display: grid; place-items: center; }
        .send:disabled { opacity: .7; cursor: progress; }
        .spin { inline-size: 16px; block-size: 16px; border-radius: 99px; border: 2px solid currentColor; border-inline-end-color: transparent; animation: spin .7s linear infinite; }
        @keyframes spin { to { rotate: 1turn; } }
        .score { display: grid; gap: var(--space-1); }
        .score b { font: 650 var(--step-4)/1 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .score span { font: var(--text-label); color: var(--ink-muted); }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <div class="chat surface">
          <div class="head"><span class="avatar"></span><b>Sam</b></div>
          <div class="log">
            <div class="msg them">Did you see the flat on Rua Augusta?</div>
            <div class="msg me">Yes! Viewing on Saturday</div>
            <div class="msg them">Dinner at Nonna's tonight?</div>
            <div class="msg them">Leaving the office now</div>
          </div>
          <form class="composer">
            <input aria-label="Message" value="${LINES[0]}">
            <button class="btn send" type="submit">Send</button>
          </form>
        </div>
        <div class="stack">
          <div class="score"><b class="waited">0ms</b><span>you waited before seeing your message</span></div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const log = q('.log'), form = q('.composer'), input = q('input'), send = q('.send'), waited = q('.waited'), cap = q('.cap');
    let s = null, line = 0;

    const add = (html, cls) => {
      log.insertAdjacentHTML('beforeend', `<div class="${cls}">${html}</div>`);
      const el = log.lastElementChild;
      while (log.children.length > 9) log.firstElementChild.remove();
      if (!kit.reducedMotion) el.animate([{ opacity: 0, transform: 'translateY(8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return el;
    };
    const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    // Only the newest message carries "Delivered ✓"; older ones lose it, as in real chat apps.
    const delivered = (el) => { log.querySelectorAll('.status.done').forEach((d) => d !== el && d.remove()); el.className = 'status done'; el.innerHTML = '<span>Delivered ✓</span>'; };
    const nextLine = () => { line = (line + 1) % LINES.length; input.value = LINES[line]; };

    const optimistic = (text) => {
      const bubble = add(esc(text), 'msg me pending');
      const status = add('<span>Sending…</span>', 'status');
      waited.textContent = '0ms';
      nextLine();
      const fail = s.fail;
      kit.after(s.latency, () => {
        if (fail) {
          bubble.className = 'msg me failed';
          status.className = 'status bad';
          status.innerHTML = '<span>Not sent.</span><button type="button">Retry</button>';
          status.querySelector('button').addEventListener('click', () => { bubble.remove(); status.remove(); optimistic(text); });
          kit.announce('Message not sent. Retry available.');
        } else {
          bubble.className = 'msg me';
          delivered(status);
        }
      });
    };
    const pessimistic = (text) => {
      input.disabled = true; send.disabled = true;
      send.innerHTML = '<i class="spin" aria-hidden="true"></i>';
      send.setAttribute('aria-label', 'Sending');
      const fail = s.fail, ms = s.latency;
      kit.after(ms, () => {
        input.disabled = false; send.disabled = false; send.textContent = 'Send'; send.removeAttribute('aria-label');
        if (fail) {
          add('Could not send. Your message is still in the box.', 'banner');
          kit.announce('Could not send.');
        } else {
          add(esc(text), 'msg me');
          delivered(add('', 'status'));
          nextLine();
          waited.textContent = `${ms}ms`;
        }
      });
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || send.disabled) return;
      (s.optimistic ? optimistic : pessimistic)(text);
    });

    return (state, changed) => {
      s = state;
      if (kit.quiz && (changed === null || changed === 'optimistic')) kit.after(700, () => form.requestSubmit()); // send one for the reader
      if (s.optimistic) waited.textContent = '0ms';
      cap.textContent = s.optimistic
        ? (s.fail ? 'Send one. It appears instantly, then the server says no: the bubble keeps your words and offers Retry.'
          : `Press Send a few times. Each message appears instantly and quietly confirms ${s.latency}ms later.`)
        : (s.fail ? `Send one. You stare at a spinner for ${s.latency}ms, and then it fails anyway.`
          : `Press Send. The box locks and you stare at a spinner for ${s.latency}ms before your own words show up.`);
    };
  },
});
