import { term, choice, toggle } from '../kit/term.js';

export default term({
  hook: 'One button gets to shout. The rest speak, whisper or step aside',
  explain: [
    'Button hierarchy means giving each action a visual weight that matches its importance. The one action that moves you forward is primary: filled, coloured, unmissable. Alternatives are secondary: outlined. Minor or escape actions are tertiary: plain text.',
    'Destructive actions get their own treatment, usually red text set apart from the rest, so nobody hits them on the way to the button they meant.',
  ],
  why: 'When every button is loud, none of them is: people slow down, re-read every label and sometimes click the wrong one. That’s why checkout pages have one big “Pay” button and a small “Back to cart” link.',
  rules: [
    'Use at most one primary button per view or dialog.',
    'Rank the rest: secondary outlined, tertiary as text.',
    'Separate destructive actions with space and a danger colour.',
    'Squint at the screen: the primary action should be the last thing you can still see.',
  ],
  related: ['visual-hierarchy', 'component-variants', 'action-led-button-labels', 'squint-test', 'von-restorff-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .p { transform-box: fill-box; transform-origin: center; transition: transform .35s var(--ease-spring); }
      :host(:hover) .p, :host(:focus-within) .p { transform: scale(1.08); }
    </style>
    <rect class="fill-accent p" x="30" y="14" width="100" height="24" rx="8"/>
    <rect class="fill-surface" x="66" y="23.5" width="28" height="5" rx="2.5" opacity=".9"/>
    <rect class="stroke-accent" x="44.75" y="48.75" width="70.5" height="18.5" rx="6.5" stroke-width="1.5"/>
    <rect class="fill-accent" x="68" y="55.5" width="24" height="4" rx="2" opacity=".75"/>
    <rect class="fill-accent" x="66" y="80" width="28" height="3" rx="1.5" opacity=".6"/>
  </svg>`,
  thumbAlt: 'Three stacked pills fading in weight: a big solid one, a medium outlined one, and a thin underline below',

  controls: {
    mode: choice({ label: 'Buttons', options: { flat: 'All equal', ranked: 'Ranked' }, value: 'flat' }),
    squint: toggle({ label: 'Squint', value: false }),
  },

  spot: {
    scene: 'The publish dialog of a blogging tool',
    broken: { mode: 'flat', squint: false },
    fixed: { mode: 'ranked', squint: false },
    answer: 'Four buttons share one loud style, so Publish and Discard look the same. Make Publish the only filled button, rank the rest quieter, and set the red Discard apart.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        h3, h4, p { margin: 0; }
        .dlg { max-inline-size: 520px; margin-inline: auto; padding: var(--space-5); display: grid; gap: var(--space-4); transition: filter var(--dur-4) var(--ease-out); }
        .dlg.blur { filter: blur(5px) saturate(.9); }
        .dlg h3 { font: 650 var(--step-2) / 1.15 var(--font-display); }
        .dlg p { color: var(--ink-muted); }
        .post { display: grid; grid-template-columns: 56px 1fr; gap: var(--space-3); align-items: center; padding: var(--space-3); border-radius: var(--radius-2); background: var(--surface-2); }
        .post .img { aspect-ratio: 1; border-radius: var(--radius-1); background: linear-gradient(135deg, var(--accent-soft), var(--accent)); }
        .acts { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; margin-block-start: var(--space-2); }
        .acts button { min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-2); font-weight: 650; cursor: pointer;
                       transition: background-color var(--dur-3), color var(--dur-3), box-shadow var(--dur-3), padding var(--dur-3); }
        .flat button { background: var(--accent); color: var(--on-accent); }
        .ranked .primary { background: var(--accent); color: var(--on-accent); padding-inline: var(--space-5); box-shadow: 0 4px 12px color-mix(in oklab, var(--accent) 35%, transparent); }
        .ranked .secondary { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--line-strong); }
        .ranked .tertiary { background: transparent; color: var(--accent-ink); padding-inline: var(--space-2); text-decoration: underline; text-underline-offset: 3px; }
        .ranked .danger { background: transparent; color: var(--danger); padding-inline: var(--space-2); }
        .ranked .danger { margin-inline-end: auto; }
        .caption { margin-block-start: var(--space-4); min-block-size: 2.6em; }
        .clicked { margin-block-start: var(--space-2); text-align: center; font: var(--text-label); color: var(--ink-muted); min-block-size: 1.2em; }
      </style>
      <div class="dlg raised flat">
        <h3>Ready to publish?</h3>
        <div class="post"><div class="img" aria-hidden="true"></div><div><b>Ten things we learned shipping v3</b><p>1,240 words · 6 min read</p></div></div>
        <p>Subscribers get an email the moment it goes live.</p>
        <div class="acts">
          <button class="primary">Publish now</button>
          <button class="secondary">Schedule…</button>
          <button class="tertiary">Preview</button>
          <button class="danger">Discard draft</button>
        </div>
      </div>
      <p class="clicked" aria-live="polite"></p>
      <p class="caption"></p>`;
    const dlg = stage.querySelector('.dlg');
    const caption = stage.querySelector('.caption');
    const clicked = stage.querySelector('.clicked');
    let mode = 'flat';
    const acts = stage.querySelector('.acts');
    const [pri, sec, ter, dan] = ['primary', 'secondary', 'tertiary', 'danger'].map((c) => acts.querySelector(`.${c}`));
    stage.querySelectorAll('.acts button').forEach((b) => b.addEventListener('click', () => {
      clicked.textContent = b.classList.contains('danger') && mode === 'flat' ? 'You discarded the draft. Easy to hit when it looks like Publish.' : `You chose “${b.textContent}”.`;
    }));

    return (s) => {
      mode = s.mode;
      dlg.classList.toggle('flat', s.mode === 'flat');
      dlg.classList.toggle('ranked', s.mode === 'ranked');
      dlg.classList.toggle('blur', s.squint);
      // Reorder the DOM (not just the visuals) so Tab order matches what you see: danger far left, primary far right.
      acts.append(...(s.mode === 'ranked' ? [dan, ter, sec, pri] : [pri, sec, ter, dan]));
      clicked.textContent = '';
      caption.textContent = s.mode === 'flat'
        ? (s.squint ? 'Squinting: four identical blobs. Which one publishes? Which one deletes?' : 'Four buttons, all shouting. Which one moves you forward, and which one throws your work away?')
        : (s.squint ? 'Squinting: one bright shape survives. That’s the action this screen exists for.' : 'One primary, one secondary, one quiet link, and the destructive action set apart in red.');
    };
  },
});
