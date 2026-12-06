import { term, choice } from '../kit/term.js';

const ARTICLES = ['Getting paid: an overview', 'Tax forms and thresholds', 'Supported currencies', 'Disputes and chargebacks',
  'What is a statement descriptor?', 'Payout timing by country', 'Verifying your identity', 'Closing your account'];
const SCHEDULE = {
  daily: 'Each day’s sales arrive 2 business days later.',
  weekly: 'Last week’s sales arrive every Monday.',
  monthly: 'Last month’s sales arrive on the 1st.',
};

export default term({
  hook: 'Answer the question where it is asked, not three clicks away in a help centre',
  explain: [
    'Contextual help is guidance placed right next to the thing it explains: a line of helper text under a field, a small (?) that opens a short explanation, an example of the result, a hint inside an empty state.',
    'It answers one question in one or two sentences and then gets out of the way. Longer documentation still exists, but it is linked from the spot where the question comes up, so nobody has to leave their task to find it.',
  ],
  why: 'Every trip to a help centre is a context switch: the form disappears, people search, skim articles, then try to remember what they were doing. Many never come back and the form is abandoned. That is why good checkout and payment forms explain the confusing field right beside it, often with a preview of the result.',
  rules: [
    'Put the help beside the field it explains, in 1–2 plain sentences.',
    'Show an example or a live preview instead of a definition where you can.',
    'Keep it on screen while people type; never hide the answer behind hover alone.',
    'Link to the full article from the hint for the few who need more.',
  ],
  related: ['tooltips', 'helper-text', 'onboarding-ftue', 'progressive-disclosure', 'microcopy'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .tip { transform-origin: 112px 58px; transition: scale .3s var(--ease-spring), opacity .3s; }
      :host(:hover) .tip { scale: 1.06; }
    </style>
    <rect class="fill-muted" x="14" y="30" width="44" height="6" rx="3"/>
    <rect class="fill-surface stroke-muted" x="14" y="42" width="90" height="22" rx="5" stroke-width="1.5"/>
    <rect class="fill-muted" x="22" y="50" width="40" height="6" rx="3"/>
    <circle class="fill-accent" cx="70" cy="33" r="7"/>
    <path d="M67.5 31 a2.5 2.5 0 1 1 3.5 2.3 c-.6.3-1 .8-1 1.5" stroke="var(--on-accent)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <g class="tip">
      <path class="fill-accent-soft" d="M84 14 H148 Q152 14 152 18 V44 Q152 48 148 48 H90 L80 56 L82 48 Q80 48 80 44 V18 Q80 14 84 14 Z"/>
      <rect class="fill-accent" x="88" y="22" width="40" height="5" rx="2.5"/><rect class="fill-accent" x="88" y="32" width="54" height="4" rx="2" opacity=".5"/>
      <rect class="fill-accent" x="88" y="39" width="34" height="4" rx="2" opacity=".5"/>
    </g>
    <rect class="fill-muted" x="14" y="74" width="44" height="6" rx="3"/>
    <rect class="fill-surface stroke-muted" x="14" y="84" width="90" height="12" rx="4" stroke-width="1.5"/>
  </svg>`,
  thumbAlt: 'A form field with a small question-mark badge and a speech bubble opening right next to it',

  controls: {
    where: choice({ label: 'Help lives', options: { centre: 'In a help centre', inline: 'Next to the field' }, value: 'inline' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, h3, h4, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .form { position: relative; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4) var(--space-4) var(--space-5); overflow: hidden;
                border-radius: var(--radius-4); border: 1px solid var(--line-strong); background: var(--surface); box-shadow: var(--shadow-2); min-block-size: 320px; }
        .head { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); }
        .head h3 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .helpctr { border: 0; background: none; padding: var(--space-2); color: var(--accent-ink); font: var(--text-label); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .field { display: grid; gap: 6px; position: relative; max-inline-size: 420px; }
        .lab { display: flex; align-items: center; gap: var(--space-2); font: 600 var(--step--1) / 1.3 var(--font-ui); }
        .q { inline-size: 24px; block-size: 24px; border-radius: 99px; border: 0; padding: 0; background: var(--accent-soft); color: var(--accent-ink);
             font: 700 var(--step--2) / 1 var(--font-ui); cursor: pointer; }
        .q[aria-expanded="true"] { background: var(--accent); color: var(--on-accent); }
        input, select { min-block-size: 40px; padding-inline: var(--space-3); border-radius: var(--radius-2); border: 1px solid var(--line-strong); background: var(--surface); }
        input { font-family: var(--font-mono); text-transform: uppercase; }
        .hint { display: flex; justify-content: space-between; gap: var(--space-3); font-size: var(--step--2); color: var(--ink-muted); }
        .hint .n { font-variant-numeric: tabular-nums; }
        .hint .n.over { color: var(--danger); font-weight: 700; }
        .pop { position: relative; margin-block-start: 4px; inline-size: min(100%, 360px);
               display: grid; gap: var(--space-2); padding: var(--space-3); border-radius: var(--radius-3);
               background: var(--surface-raised); box-shadow: var(--shadow-3), 0 0 0 1px var(--line); font-size: var(--step--1);
               transform-origin: 20px 0; animation: pop var(--dur-3) var(--ease-out); }
        .pop::before { content: ''; position: absolute; inset-block-start: -6px; inset-inline-start: 150px; inline-size: 12px; block-size: 12px; rotate: 45deg;
                       background: var(--surface-raised); box-shadow: -1px -1px 0 var(--line); }
        .pop[hidden] { display: none; }
        @keyframes pop { from { opacity: 0; scale: .96; } }
        .pop p { color: var(--ink-muted); }
        .stmt { display: grid; gap: 4px; padding: var(--space-2) var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); font: 500 var(--step--2) / 1.4 var(--font-mono); }
        .stmt div { display: flex; justify-content: space-between; gap: var(--space-2); color: var(--ink-muted); }
        .stmt .me { color: var(--ink); font-weight: 700; background: var(--accent-soft); margin-inline: -4px; padding-inline: 4px; border-radius: 3px; }
        .stmt .me span:first-child { white-space: pre; overflow: hidden; }
        .centre .hint, .centre .q { display: none; }
        .inline .helpctr { display: none; }
        .kb { position: absolute; inset: 0; z-index: 3; display: grid; grid-template-rows: auto auto 1fr; gap: var(--space-3); padding: var(--space-4);
              background: var(--surface); translate: 0 100%; transition: translate var(--dur-4) var(--ease-out); overflow: auto; }
        .kb.open { translate: 0 0; }
        .kb .top2 { display: flex; justify-content: space-between; align-items: center; }
        .kb h4 { font: 650 var(--step-1) / 1.2 var(--font-display); }
        .kb .x { border: 0; background: var(--surface-2); border-radius: 99px; min-block-size: 32px; padding-inline: var(--space-3); font: var(--text-label); cursor: pointer; }
        .kb .fake { min-block-size: 36px; border-radius: 99px; border: 1px solid var(--line-strong); padding-inline: var(--space-3); display: flex; align-items: center; color: var(--ink-faint); font-size: var(--step--1); }
        .kb ul { list-style: none; padding: 0; display: grid; gap: 2px; align-content: start; }
        .kb li button { inline-size: 100%; text-align: start; border: 0; background: none; padding: 6px var(--space-2); border-radius: var(--radius-1); color: var(--accent-ink); font-size: var(--step--1); cursor: pointer; }
        .kb li button:hover { background: var(--surface-2); }
        .kb .answer { padding: var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); font-size: var(--step--1); color: var(--ink-muted); }
        .say { font-size: var(--step--1); color: var(--ink-muted); text-wrap: pretty; max-inline-size: 64ch; }
        .say b { color: var(--ink); font-variant-numeric: tabular-nums; }
      </style>
      <div class="wrap">
        <form class="form" data-overflow-ok>
          <div class="head"><h3>Set up payouts</h3><button class="helpctr" type="button">Help centre</button></div>
          <div class="field desc">
            <span class="lab"><label for="d">Statement descriptor</label><button class="q" type="button" aria-label="What is a statement descriptor?" aria-expanded="true" aria-controls="pop">?</button></span>
            <input id="d" maxlength="30" value="Field&amp;Co gear">
            <span class="hint"><span>What customers see on their bank statement.</span><span class="n"></span></span>
            <div class="pop" id="pop" role="note">
              <p>The name on your customers’ card statement. If they don’t recognise it, they dispute the charge.</p>
              <div class="stmt" aria-label="Preview of a bank statement">
                <div><span>05 DEC  GROCER 114</span><span>−32.10</span></div>
                <div class="me"><span class="live"></span><span>−48.00</span></div>
                <div><span>04 DEC  METRO RAIL</span><span>−2.75</span></div>
              </div>
            </div>
          </div>
          <div class="field sched">
            <span class="lab"><label for="s">Payout schedule</label></span>
            <select id="s"><option value="daily">Daily</option><option value="weekly" selected>Weekly</option><option value="monthly">Monthly</option></select>
            <span class="hint"><span class="sh"></span></span>
          </div>
          <div class="kb" aria-label="Help centre">
            <div class="top2"><h4>Help centre</h4><button class="x" type="button">Back to form</button></div>
            <div class="fake">Search 214 articles</div>
            <ul>${ARTICLES.map((a) => `<li><button type="button">${a}</button></li>`).join('')}</ul>
          </div>
        </form>
        <p class="say" aria-live="polite"></p>
      </div>`;
    const $ = (q) => stage.querySelector(q);
    const form = $('.form');
    const input = $('#d');
    const q = $('.q');
    const pop = $('.pop');
    const kb = $('.kb');
    const say = $('.say');
    let where = 'inline';
    let trips = 0;

    const MAX = 22;
    function live() {
      const v = input.value.toUpperCase();
      $('.live').textContent = `06 DEC  ${v.slice(0, MAX)}`;
      const n = $('.n');
      n.textContent = `${v.length}/${MAX}`;
      n.classList.toggle('over', v.length > MAX);
      $('.sh').textContent = SCHEDULE[$('#s').value];
      caption();
    }
    function caption() {
      if (where === 'inline') {
        const over = input.value.length > MAX;
        say.innerHTML = over
          ? `<b>${input.value.length - MAX} characters</b> will be cut off, and you can see exactly where, before saving.`
          : '<b>0 clicks</b> to the answer. The hint sits under the field and the (?) previews the real result as you type.';
      } else {
        say.innerHTML = kb.classList.contains('open')
          ? `You left the form to read about it: <b>${trips} click${trips === 1 ? '' : 's'}</b> so far, 214 articles to choose from, and the field is out of sight.`
          : 'No hints. What is a “statement descriptor”? The only answer is behind <b>Help centre</b>.';
      }
    }

    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', String(open));
      pop.hidden = !open;
    });
    input.addEventListener('input', live);
    $('#s').addEventListener('change', live);
    form.addEventListener('submit', (e) => e.preventDefault());
    $('.helpctr').addEventListener('click', () => { trips = 1; kb.classList.add('open'); kb.inert = false; kb.querySelector('.x').focus({ preventScroll: true }); caption(); });
    $('.x').addEventListener('click', () => { kb.classList.remove('open'); kb.inert = true; $('.helpctr').focus({ preventScroll: true }); caption(); });
    kb.querySelector('ul').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      trips++;
      const ul = kb.querySelector('ul');
      ul.querySelector('.answer')?.remove();
      const hit = b.textContent.includes('descriptor');
      b.closest('li').insertAdjacentHTML('beforeend', `<p class="answer">${hit
        ? 'A statement descriptor is the text that appears on your customer’s card statement. It must be 5–22 characters… Now, what was the form asking?'
        : 'Not this one. Try another article.'}</p>`);
      caption();
    });

    return (s) => {
      where = s.where;
      form.classList.toggle('inline', where === 'inline');
      form.classList.toggle('centre', where === 'centre');
      kb.classList.remove('open');
      kb.inert = true;
      trips = 0;
      q.setAttribute('aria-expanded', String(where === 'inline'));
      pop.hidden = where !== 'inline';
      live();
    };
  },
});
