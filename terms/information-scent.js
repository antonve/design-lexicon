import { term, choice, toggle } from '../kit/term.js';

// [label, trigger words under it, scent 0..100, is the right door]
const MENUS = {
  vague: [
    ['Solutions', '', 22], ['Resources', '', 24], ['Hub', '', 18], ['Explore', '', 16], ['More', '', 20, true],
  ],
  specific: [
    ['Product tour', 'Features, pricing, demos', 8], ['Account and billing', 'Plan, invoices, cancel', 94, true],
    ['Help centre', 'Guides, contact support', 36], ['Team', 'Members, roles, invites', 6], ['Blog', 'News and stories', 3],
  ],
};

export default term({
  hook: 'People follow links like a nose follows a smell: no scent, no click',
  explain: [
    'Information scent is how strongly a link, label or menu item promises the thing someone is looking for. People do not explore your site; they scan for the option that smells most like their goal and follow it.',
    'Strong scent comes from specific words that match the user’s vocabulary, plus a few trigger words underneath (“Plan, invoices, cancel”). Weak scent comes from clever or generic labels like Solutions, Hub or More, which all smell the same.',
  ],
  why: 'Good help centres say “Reset your password”, not “Account resources”. When the trail goes cold, people guess, hit dead ends and give up, often deciding the feature does not exist.',
  rules: [
    'Label links with the words users would type into search.',
    'Add 2–4 trigger words under broad categories.',
    'Avoid labels that could hide anything: More, Hub, Solutions, Resources.',
    'Confirm the scent on arrival: the page heading should echo the link.',
  ],
  related: ['information-architecture', 'microcopy', 'front-loading', 'wayfinding', 'action-led-button-labels'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .waft { transition: transform .5s var(--ease-out), opacity .5s; opacity: .8; }
      :host(:hover) .waft, :host(:focus-within) .waft { transform: translateY(-5px); opacity: 1; }
    </style>
    <rect class="fill-muted" x="14" y="62" width="28" height="24" rx="4"/>
    <rect class="fill-muted" x="50" y="62" width="28" height="24" rx="4"/>
    <rect class="fill-accent" x="86" y="62" width="28" height="24" rx="4"/>
    <rect class="fill-muted" x="122" y="62" width="28" height="24" rx="4"/>
    <g class="waft stroke-accent" stroke-width="3" stroke-linecap="round">
      <path d="M92 52 q -6 -8 0 -16 t 0 -16"/><path d="M100 54 q -6 -9 0 -18 t 0 -20"/><path d="M108 52 q -6 -8 0 -16 t 0 -16"/>
    </g>
  </svg>`,
  thumbAlt: 'Four menu tiles in a row; wavy lines rise from one of them, like a smell drifting up',

  controls: {
    labels: choice({ label: 'Menu labels', options: { vague: 'Vague', specific: 'Specific' }, value: 'vague' }),
    scent: toggle({ label: 'Show the scent', value: true }),
  },

  spot: {
    scene: 'A software site’s menu; you want to cancel your subscription',
    broken: { labels: 'vague', scent: false },
    fixed: { labels: 'specific', scent: true },
    answer: 'Solutions, Resources, Hub, Explore, More: every label smells the same, so people guess. Specific labels with trigger words (“Plan, invoices, cancel”) point straight to the goal.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h2,h3,p,ul,figure { margin: 0; } ul { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-4); max-inline-size: 520px; margin-inline: auto; }
        .goal { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-3);
                background: var(--accent-soft); color: var(--accent-ink); }
        .goal svg { inline-size: 20px; block-size: 20px; flex: none; }
        .goal b { color: var(--ink); }
        .site { overflow: clip; }
        .bar { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--line); }
        .logo { inline-size: 18px; block-size: 18px; border-radius: 6px; background: var(--ink); }
        .bar b { font-weight: 700; letter-spacing: -.01em; }
        .bar .muted { margin-inline-start: auto; font-size: var(--step--2); transition: opacity var(--dur-3); }
        .site:not(.scent) .legend { opacity: 0; }
        .link { inline-size: 100%; display: grid; grid-template-columns: 1fr minmax(64px, 30%); align-items: center; gap: var(--space-3);
                padding: var(--space-3) var(--space-4); border: 0; border-block-end: 1px solid var(--line); background: none; text-align: start; cursor: pointer;
                transition: background var(--dur-2); }
        li:last-child .link { border-block-end: 0; }
        .link:hover { background: var(--surface-2); }
        .name { display: grid; font-weight: 600; }
        .name small { font-weight: 400; font-size: var(--step--1); color: var(--ink-muted); }
        .name small:empty { display: none; }
        .meter { block-size: 8px; border-radius: 99px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); overflow: clip; transition: opacity var(--dur-3); }
        .meter i { display: block; block-size: 100%; inline-size: var(--s); border-radius: inherit; background: var(--line-strong);
                   transition: inline-size var(--dur-4) var(--ease-out), background var(--dur-3); }
        .link.hot .meter i { background: var(--accent); }
        .site:not(.scent) .meter { opacity: 0; }
        .link.dead .name { color: var(--ink-faint); text-decoration: line-through; text-decoration-thickness: 1.5px; }
        .link.found { background: color-mix(in oklch, var(--success) 14%, transparent); }
        .result { min-block-size: 1.6em; font: var(--text-label); text-align: center; }
        .result.ok { color: var(--success); } .result.no { color: var(--danger); }
        .note { margin: 0; }
      </style>
      <div class="wrap">
        <p class="goal"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="3.5" fill="currentColor"/></svg>
          <span>Your goal: <b>cancel your subscription</b>. Click where you’d look.</span></p>
        <nav class="site surface" aria-label="Example site menu">
          <div class="bar"><span class="logo" aria-hidden="true"></span><b>Larkspur</b><span class="muted legend" aria-hidden="true">Match to your goal</span></div>
          <ul></ul>
        </nav>
        <p class="result" aria-live="polite"></p>
        <p class="note caption"></p>
      </div>`;
    const site = stage.querySelector('.site'), list = stage.querySelector('ul');
    const result = stage.querySelector('.result'), note = stage.querySelector('.note');
    let clicks = 0;

    list.innerHTML = '<li><button class="link" type="button"><span class="name"><span></span><small></small></span><span class="meter" aria-hidden="true"><i></i></span></button></li>'.repeat(5);
    const links = [...list.querySelectorAll('.link')];
    links.forEach((btn) => btn.addEventListener('click', () => {
      if (btn.classList.contains('found') || btn.classList.contains('dead')) return;
      clicks++;
      if (btn.dataset.right) {
        btn.classList.add('found');
        result.className = 'result ok';
        result.textContent = `Found “Cancel subscription” in ${clicks} click${clicks > 1 ? 's' : ''}.`;
      } else {
        btn.classList.add('dead');
        result.className = 'result no';
        result.textContent = `Dead end: “${btn.querySelector('.name span').textContent}” had nothing about cancelling. Back you go.`;
      }
    }));

    return (s) => {
      site.classList.toggle('scent', s.scent);
      clicks = 0;
      result.className = 'result';
      result.textContent = '';
      MENUS[s.labels].forEach(([name, sub, scent, right], i) => {
        const b = links[i];
        b.className = scent > 50 ? 'link hot' : 'link';
        b.querySelector('.name span').textContent = name;
        b.querySelector('small').textContent = sub;
        b.style.setProperty('--s', `${scent}%`);
        if (right) b.dataset.right = '1'; else delete b.dataset.right;
      });
      note.textContent = s.labels === 'vague'
        ? 'Every label smells the same, so people guess: about 3 clicks on average, if they don’t give up first.'
        : '“cancel” sits right under Account and billing. The trail is obvious: 1 click.';
    };
  },
});
