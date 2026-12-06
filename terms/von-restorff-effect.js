import { term, choice } from '../kit/term.js';

const PLANS = [
  ['Starter', '$0', 'For trying it out', ['1 project', 'Community help'], 'New'],
  ['Team', '$12', 'Per person, per month', ['Unlimited projects', 'Shared workspaces', 'Priority help'], 'Most popular'],
  ['Business', '$29', 'Per person, per month', ['Everything in Team', 'SSO and audit log'], 'Best value'],
];

export default term({
  hook: 'One red apple in a bowl of green ones is the only apple anyone remembers',
  explain: [
    'The Von Restorff effect, or isolation effect: when several similar things are shown together, the one that differs is the one people notice first and remember longest.',
    'It only works by contrast. One highlighted plan in a pricing table pulls the eye; three highlighted plans cancel each other out and you are back to a row of equals.',
  ],
  why: 'People skim. Whatever stands out is what gets read, clicked and recalled, so make sure it is the thing that matters most. That is why pricing pages lift one plan and label it, and why a page with a dozen “New!” badges feels like noise.',
  rules: [
    'Make exactly one thing different per view: the action or option that matters most.',
    'Change at least two properties (colour and size, or colour and position) so it reads without colour.',
    'Keep everything around it consistent, or the contrast disappears.',
    'If everything is highlighted, nothing is: remove emphasis before you add it.',
  ],
  related: ['visual-hierarchy', 'accent-colour-60-30-10-rule', 'button-hierarchy', 'chips-badges-tags', 'colour-never-the-only-signal'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .odd { transform-box: fill-box; transform-origin: center; transition: transform .45s var(--ease-spring); }
      :host(:hover) .odd, :host(:focus-within) .odd { transform: rotate(45deg) scale(1.1); }
    </style>
    <g class="fill-muted">
      <circle cx="28" cy="32" r="11"/><circle cx="56" cy="32" r="11"/><circle cx="104" cy="32" r="11"/><circle cx="132" cy="32" r="11"/>
      <circle cx="28" cy="68" r="11"/><circle cx="56" cy="68" r="11"/><circle cx="80" cy="68" r="11"/><circle cx="104" cy="68" r="11"/><circle cx="132" cy="68" r="11"/>
    </g>
    <rect class="fill-accent odd" x="68" y="20" width="24" height="24" rx="4"/>
  </svg>`,
  thumbAlt: 'Two rows of identical grey circles with a single highlighted square among them',

  controls: {
    emphasis: choice({ label: 'Emphasis', options: { none: 'Equal', one: 'One stands out', all: 'All shout' }, value: 'one' }),
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); max-inline-size: 760px; margin-inline: auto; }
        .plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); align-items: center; padding-block-start: var(--space-4); }
        .plan { position: relative; display: grid; gap: var(--space-3); padding: var(--space-5) var(--space-4); border-radius: var(--radius-3);
                background: var(--surface); box-shadow: inset 0 0 0 1px var(--line);
                transition: scale var(--dur-4) var(--ease-out), background var(--dur-3), box-shadow var(--dur-3), color var(--dur-3); }
        .plan h3 { font: var(--text-label); }
        .price { font: 700 var(--step-3) / 1 var(--font-ui); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
        .per { font-size: var(--step--1); color: var(--ink-muted); }
        .feat { display: grid; gap: 4px; font-size: var(--step--1); }
        .feat li::before { content: '✓ '; color: var(--ink-faint); }
        .pick { min-block-size: 40px; border: 0; border-radius: var(--radius-2); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line-strong);
                font-weight: 600; cursor: pointer; transition: background var(--dur-3), color var(--dur-3); }
        .badge { position: absolute; inset-block-start: -12px; inset-inline: 0; margin-inline: auto; inline-size: max-content; padding: 2px 10px; border-radius: 99px;
                 font: var(--text-label); font-size: var(--step--2); background: var(--surface); color: var(--accent-ink); box-shadow: inset 0 0 0 1.5px var(--accent);
                 opacity: 0; translate: 0 6px; transition: opacity var(--dur-3), translate var(--dur-3) var(--ease-out); }
        .plan.loud { background: var(--accent); color: var(--on-accent); box-shadow: var(--shadow-3); scale: 1.06; z-index: 1; }
        .plan.loud .per, .plan.loud .feat li::before { color: inherit; opacity: .8; }
        .plan.loud .pick { background: var(--on-accent); color: var(--accent-ink); box-shadow: none; }
        .plan.loud .badge { opacity: 1; translate: 0 0; }
        .all .plan.loud { scale: 1; }
        .all .plan.loud:nth-child(1) { background: color-mix(in oklch, var(--accent) 80%, var(--danger)); }
        .all .plan.loud:nth-child(3) { background: color-mix(in oklch, var(--accent) 75%, var(--success)); }
        .note { text-align: center; font-size: var(--step--1); color: var(--ink-muted); text-wrap: balance; }
        @container (inline-size < 560px) {
          .plans { grid-template-columns: 1fr; gap: var(--space-2); }
          .plan { grid-template-columns: 1fr auto; align-items: center; gap: 2px var(--space-3); padding: var(--space-3) var(--space-4); }
          .plan .price { grid-row: 1 / span 2; grid-column: 2; font-size: var(--step-2); }
          .feat, .pick { display: none; }
          .badge { inset-inline: auto var(--space-4); inset-block-start: -10px; margin: 0; }
          .plan.loud { scale: 1.03; }
        }
      </style>
      <div class="wrap">
        <ul class="plans">${PLANS.map(([name, price, per, feat, badge]) => `
          <li class="plan"><span class="badge">${badge}</span><h3>${name}</h3><span class="price">${price}</span><span class="per">${per}</span>
            <ul class="feat">${feat.map((f) => `<li>${f}</li>`).join('')}</ul>
            <button class="pick" type="button">Choose ${name}</button></li>`).join('')}</ul>
        <p class="note"></p>
      </div>`;
    const list = stage.querySelector('.plans'), note = stage.querySelector('.note');
    const plans = [...stage.querySelectorAll('.plan')];

    return (s) => {
      list.classList.toggle('all', s.emphasis === 'all');
      plans.forEach((p, i) => p.classList.toggle('loud', s.emphasis === 'all' || (s.emphasis === 'one' && i === 1)));
      note.textContent = {
        none: 'Three equal cards. The eye has nowhere to land, so people compare them line by line, or not at all.',
        one: 'Team is the odd one out, so it is seen first and remembered after the tab is closed.',
        all: 'Three badges, three colours, three shouts. When everything stands out, nothing does.',
      }[s.emphasis];
    };
  },
});
