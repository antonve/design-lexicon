import { term, choice } from '../kit/term.js';

const NOTES = {
  none: 'Four things here work, but nothing says so. Try finding them: you end up poking at text.',
  lying: 'The working controls look like text, and two plain labels look like controls. Clicking them does nothing.',
  honest: 'A border says "type here", a track says "slide me", an underline says "go there", a fill says "press me".',
};

export default term({
  hook: 'An affordance is what a thing can do; a signifier is the clue that tells you so',
  explain: [
    'An affordance is a possible action: a button can be pressed, a field can be typed into, a switch can be flipped. On screen, affordances are invisible; pixels do not feel pressable.',
    'Signifiers are the visible hints that reveal them: the fill and shape of a button, the border of a field, the underline on a link, the knob on a switch, a pointer cursor, a grip of dots on a draggable row.',
  ],
  why: 'A door with a flat metal plate never gets pulled, and an underlined word gets clicked. When people cannot see what is interactive they hunt and miss features; when text only looks clickable, they lose trust.',
  rules: [
    'Give every control at least 2 cues (shape, colour, border, underline, icon).',
    'Never style static text like a control: no underlines or button shapes on plain labels.',
    'Keep one look per kind of control across the whole product.',
    'Add hover and pressed states; they confirm what the resting state promised.',
  ],
  related: ['jakobs-law', 'interaction-states-hover-focus-active-disabled', 'button-hierarchy', 'drag-and-drop-affordances', 'mental-models'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .cap { transition: transform .25s var(--ease-out); }
      :host(:hover) .cap, :host(:focus-within) .cap { transform: translateY(5px); }
      .hand { transition: transform .25s var(--ease-out); }
      :host(:hover) .hand, :host(:focus-within) .hand { transform: translateY(5px); }
    </style>
    <rect class="fill-accent-soft" x="28" y="40" width="104" height="34" rx="12"/>
    <rect class="fill-accent cap" x="28" y="30" width="104" height="34" rx="12"/>
    <rect class="fill-surface cap" x="50" y="44" width="60" height="6" rx="3" opacity=".85"/>
    <path class="fill-surface stroke-ink hand" stroke-width="2.4" stroke-linejoin="round" d="M98 58 L98 84 L104.5 78.5 L109 89 L114 87 L109.6 76.6 L118 76 Z"/>
  </svg>`,
  thumbAlt: 'A thick, raised pill with a shadow beneath it and a mouse pointer about to press it down',

  controls: {
    mode: choice({ label: 'Visual cues', options: { none: 'None', lying: 'Misleading', honest: 'Honest' }, value: 'none' }),
  },

  spot: {
    scene: 'A profile settings card; four things on it work',
    broken: { mode: 'none' },
    fixed: { mode: 'honest' },
    answer: 'The field, switch, link and Save button look like plain text, so nothing says it can be used. A border, a track, an underline and a fill each signal the action.',
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        h3, p, ul { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); justify-items: center; }
        .card { inline-size: min(100%, 440px); padding: var(--space-5); display: grid; gap: var(--space-4); }
        h3 { font: 650 var(--step-1) / 1.2 var(--font-ui); }
        .row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
        .lbl { font-size: var(--step--1); color: var(--ink-muted); }
        .sub { font-size: var(--step--1); color: var(--ink-muted); }
        .ctl, .decoy { font: inherit; color: var(--ink); background: none; border: 0; padding: 0; margin: 0; cursor: default;
                       transition: background-color var(--dur-2), box-shadow var(--dur-2), color var(--dur-2), padding var(--dur-2); }
        input.ctl { inline-size: 100%; min-block-size: 40px; border-radius: var(--radius-2); }
        .switch { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 32px; }
        .switch .track { inline-size: 0; block-size: 24px; border-radius: 99px; position: relative; overflow: hidden;
                         background: var(--line-strong); transition: inline-size var(--dur-2), background-color var(--dur-2); }
        .switch .track::after { content: ''; position: absolute; inset: 3px auto 3px 3px; aspect-ratio: 1; border-radius: 99px;
                                background: var(--surface); box-shadow: var(--shadow-1); transition: translate var(--dur-2) var(--ease-out); }
        .switch[aria-checked="true"] .track { background: var(--accent); }
        .switch[aria-checked="true"] .track::after { translate: 16px 0; }
        a.ctl { text-decoration: none; }
        .save { min-block-size: 40px; border-radius: var(--radius-2); }
        .decoy { display: inline-block; }

        /* Honest: every control wears its cues. */
        .honest .ctl { cursor: pointer; }
        .honest input.ctl { cursor: text; padding-inline: var(--space-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong), inset 0 1px 2px oklch(20% 0.02 var(--hue) / .08); }
        .honest .switch .track { inline-size: 40px; }
        .honest .switch .state { display: none; }
        .honest a.ctl { color: var(--accent-ink); text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1.5px; }
        .honest .save { padding-inline: var(--space-5); background: var(--accent); color: var(--on-accent); font-weight: 600; box-shadow: var(--shadow-1); }
        .honest .ctl:hover:not(input) { filter: brightness(1.08); }

        /* Misleading: real controls go flat, static text dresses up. */
        .lying .d1 { color: var(--accent-ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
        .lying .d2 { padding: 4px 12px; border-radius: var(--radius-2); background: var(--accent); color: var(--on-accent); font-weight: 600; box-shadow: var(--shadow-1); cursor: pointer; }

        .tally { display: flex; flex-wrap: wrap; gap: var(--space-2); justify-content: center; list-style: none; padding: 0; }
        .tally li { font: var(--text-label); padding: 4px 10px; border-radius: 99px; color: var(--ink-faint); box-shadow: inset 0 0 0 1px var(--line); }
        .tally li.hit { color: var(--success); box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--success) 45%, transparent); }
        .tally li.hit::before { content: '✓ '; }
        .tally .clock { color: var(--ink-muted); font-variant-numeric: tabular-nums; box-shadow: none; }
        .note { max-inline-size: 52ch; margin: 0; min-block-size: 2.6em; }
      </style>
      <div class="wrap none">
        <section class="card raised" aria-label="Profile settings">
          <div class="row"><h3>Profile</h3><span class="decoy d2 sub" data-decoy>Pro plan</span></div>
          <label class="lbl" style="display:grid;gap:4px">Display name<input class="ctl" data-k="field" value="Ana Ruiz"></label>
          <div class="row">
            <span><span style="display:block">Weekly summary email</span><span class="sub">Every Monday at 9:00</span></span>
            <button class="ctl switch" data-k="switch" type="button" role="switch" aria-checked="true" aria-label="Weekly summary email">
              <span class="track"></span><span class="state sub">On</span></button>
          </div>
          <p class="sub">Signed in on <span class="decoy d1" data-decoy>3 devices</span>. <a class="ctl" data-k="link" href="#sessions">Review sessions</a></p>
          <div class="row" style="justify-content:flex-end"><button class="ctl save" data-k="button" type="button">Save changes</button></div>
        </section>
        <ul class="tally" aria-label="Controls found">
          <li data-k="field">Text field</li><li data-k="switch">Switch</li><li data-k="link">Link</li><li data-k="button">Button</li>
          <li class="clock">0.0 s</li>
        </ul>
        <p class="note caption" aria-live="polite"></p>
      </div>`;
    const wrap = stage.querySelector('.wrap');
    const note = stage.querySelector('.note');
    const sw = stage.querySelector('.switch');
    const clock = stage.querySelector('.clock');
    const found = new Set();
    let base = '';
    let done = false;
    let mode = 'none';
    let t0 = performance.now();
    const secs = () => ((performance.now() - t0) / 1000).toFixed(1);
    kit.every(100, () => { if (found.size < 4) clock.textContent = `${secs()} s`; });

    const mark = (k) => {
      found.add(k);
      stage.querySelector(`.tally [data-k="${k}"]`).classList.add('hit');
      if (found.size < 4) { note.textContent = `Found ${found.size} of 4 controls. ${base}`; return; }
      if (done) return;
      done = true;
      clock.textContent = `${secs()} s`;
      note.textContent = mode === 'honest'
        ? `Four of four at a glance, in ${secs()} s. That is what the cues bought.`
        : `Found all four in ${secs()} s. Now switch to Honest and time it again.`;
    };
    for (const el of stage.querySelectorAll('.ctl')) {
      el.addEventListener('click', (e) => { if (el.tagName === 'A') e.preventDefault(); mark(el.dataset.k); });
      el.addEventListener('focus', () => mark(el.dataset.k));
    }
    sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(on));
      sw.querySelector('.state').textContent = on ? 'On' : 'Off';
    });
    for (const d of stage.querySelectorAll('[data-decoy]')) {
      d.addEventListener('click', () => { note.textContent = 'Nothing happened: that was plain text dressed as a control.'; });
    }

    return (s) => {
      wrap.className = `wrap ${s.mode}`;
      mode = s.mode;
      done = false;
      t0 = performance.now();
      found.clear();
      for (const li of stage.querySelectorAll('.tally li')) li.classList.remove('hit');
      base = NOTES[s.mode];
      note.textContent = base;
    };
  },
});
