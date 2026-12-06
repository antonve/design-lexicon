import { term, toggle } from '../kit/term.js';

const STORY = {
  idle: ['Tap ♥, link or save', 'What the tap means', 'What you see and feel', 'What happens next'],
  like: ['Tap the heart', 'Toggle like, count +1', 'Pop, burst, number rolls', 'Stays liked until tapped again'],
  unlike: ['Tap the heart again', 'Toggle off, count −1', 'Heart empties, number rolls back', 'Ready to like again'],
  copy: ['Tap "Copy link"', 'Put the URL on the clipboard', 'Icon turns to ✓ "Copied"', 'Resets after 2 seconds'],
  save: ['Tap the bookmark', 'Add to reading list', 'Bookmark fills with a bounce', 'Stays saved; tap to remove'],
};
const PARTS = ['Trigger', 'Rules', 'Feedback', 'Loops and modes'];

export default term({
  hook: 'One tap, one tiny story: trigger, rules, feedback, loop. Products are made of thousands',
  explain: [
    'A microinteraction is a small, single-purpose moment: liking a post, copying a link, toggling a setting. Each has four parts: a trigger (the tap), rules (what it does), feedback (what you see and feel) and loops or modes (what happens over time, like a "Copied" label resetting).',
    'The function is usually one line of code. The feedback is where the care goes: a heart that pops, a number that rolls, a label that confirms and then gets out of the way.',
  ],
  why: 'People judge a product by how it feels in their hands, and that feeling is mostly made of these tiny moments repeated hundreds of times a day. Without feedback, a tap leaves you unsure whether anything happened, so you tap again. With it, the interface feels alive and trustworthy. Twitter\'s heart burst and Slack\'s emoji reactions became signatures this way.',
  rules: [
    'Give every trigger visible feedback within 100ms.',
    'Keep it short: 150–400ms, then get out of the way.',
    'Make temporary states reset on their own (Copied → Copy link after ~2s).',
    'Delight the frequent action once; never block it with a long animation.',
  ],
  related: ['press-feedback-scale-on-tap', 'haptics', 'optimistic-ui', 'success-states', 'aesthetic-usability-effect'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .h { transform-box: fill-box; transform-origin: center; transition: transform .35s var(--ease-spring); }
      :host(:hover) .h { transform: scale(1.2); }
    </style>
    <g class="stroke-accent" stroke-width="3" stroke-linecap="round">
      <path d="M80 14v-8M104 22l6-6M56 22l-6-6M112 46h8M48 46h-8M104 72l6 6M56 72l-6 6"/>
    </g>
    <path class="h fill-accent" d="M80 80s-26-15-26-34a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 19-26 34-26 34z"/>
    <rect class="fill-ink" x="120" y="82" width="28" height="12" rx="6"/>
    <rect class="fill-muted" x="120" y="68" width="28" height="10" rx="5" opacity=".6"/>
  </svg>`,
  thumbAlt: 'A filled heart with short rays bursting around it, and a small counter beside it sliding up to its next value',

  controls: {
    feedback: toggle({ label: 'Feedback', value: true }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        p, h3, h4, pre { margin: 0; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: minmax(0, 1fr); }
        @container (min-width: 640px) { .wrap { grid-template-columns: minmax(0, 340px) minmax(0, 1fr); align-items: center; } }
        .post { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .who { display: flex; gap: var(--space-3); align-items: center; }
        .who b { font-weight: 650; display: block; font-size: var(--step--1); }
        .who span { font-size: var(--step--2); color: var(--ink-muted); }
        .post p { font-size: var(--step--1); }
        .pic { display: block; aspect-ratio: 16 / 8; border-radius: var(--radius-2); background: linear-gradient(170deg, var(--accent-tint), var(--accent-soft)); }
        .pic svg { block-size: 100%; }
        .acts { display: flex; gap: var(--space-1); align-items: center; }
        .act { position: relative; display: inline-flex; align-items: center; gap: 6px; min-block-size: 40px; padding-inline: 10px; border: 0; border-radius: 99px;
               background: none; color: var(--ink-muted); cursor: pointer; font: 600 var(--step--1)/1 var(--font-ui); font-variant-numeric: tabular-nums; }
        .act:hover { background: var(--surface-2); color: var(--ink); }
        .act svg { inline-size: 20px; block-size: 20px; overflow: visible; }
        .act path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
        .like[aria-pressed="true"] { color: var(--accent-ink); }
        .like[aria-pressed="true"] path, .save[aria-pressed="true"] path { fill: currentColor; }
        .save { margin-inline-start: auto; }
        .save[aria-pressed="true"] { color: var(--accent-ink); }
        .copy.done { color: var(--success); }
        .flat .act[aria-pressed="true"] { color: var(--ink-muted); }
        .flat .act[aria-pressed="true"] path { fill: none; }
        .num { position: relative; display: inline-block; overflow: clip; block-size: 1.2em; line-height: 1.2em; min-inline-size: 3ch; text-align: start; }
        .num span { display: block; }
        .spark { position: absolute; left: 20px; top: 50%; inline-size: 5px; block-size: 5px; margin: -2.5px; border-radius: 99px; background: var(--accent); pointer-events: none; opacity: 0; }
        .anat { display: grid; gap: var(--space-2); }
        .step { display: grid; grid-template-columns: 7.5em 1fr; gap: var(--space-3); align-items: center; padding: var(--space-2) var(--space-3); border-radius: var(--radius-2);
                background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); transition: box-shadow var(--dur-2), background var(--dur-2); }
        .step b { font: var(--text-label); text-transform: uppercase; letter-spacing: .05em; color: var(--ink-muted); }
        .step span { font-size: var(--step--1); }
        .step.lit { background: var(--accent-tint); box-shadow: inset 0 0 0 1.5px var(--accent); }
        .step.lit b { color: var(--accent-ink); }
        .step.dead { opacity: .45; }
        p.cap { text-align: start; }
      </style>
      <div class="wrap">
        <article class="post raised">
          <div class="who"><span class="avatar"></span><div><b>Lena Park</b><span>Ceramicist · 2h</span></div></div>
          <p>First glaze firing of the season came out better than expected.</p>
          <div class="pic" aria-hidden="true"><svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMax meet">
            <path class="fill-muted" d="M0 88H200V100H0Z"/>
            <path class="fill-accent" d="M62 88C40 88 38 58 52 46C58 40 56 30 53 22H77C74 30 72 40 78 46C92 58 90 88 68 88Z"/>
            <path class="fill-ink" opacity=".75" d="M98 66H146C146 80 136 88 122 88S98 80 98 66Z"/>
            <path class="fill-surface" opacity=".8" d="M150 88C142 88 140 72 146 64V54H158V64C164 72 162 88 154 88Z"/>
          </svg></div>
          <div class="acts">
            <button class="act like" type="button" aria-pressed="false" aria-label="Like"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span class="num"><span>124</span></span>${'<i class="spark"></i>'.repeat(6)}</button>
            <button class="act copy" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ic" d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg><span class="lbl">Copy link</span></button>
            <button class="act save" type="button" aria-pressed="false" aria-label="Save"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg></button>
          </div>
        </article>
        <div class="stack">
          <div class="anat">${PARTS.map((p) => `<div class="step"><b>${p}</b><span></span></div>`).join('')}</div>
          <p class="caption cap"></p>
        </div>
      </div>`;
    const q = (s) => stage.querySelector(s);
    const like = q('.like'), copy = q('.copy'), save = q('.save'), num = q('.num'), cap = q('.cap');
    const steps = [...stage.querySelectorAll('.step')];
    let fb = true, count = 124, token = 0, copyToken = 0;
    const calm = () => kit.reducedMotion || !fb;

    const tell = (k) => {
      const my = ++token;
      steps.forEach((st, i) => {
        st.querySelector('span').textContent = STORY[k][i];
        st.classList.remove('lit');
        st.classList.toggle('dead', !fb && i >= 2 && k !== 'idle');
        if (k === 'idle') return;
        if (!fb && i >= 2) return;
        kit.after(i * 140, () => { if (my === token) st.classList.add('lit'); });
      });
      if (!fb && k !== 'idle') steps[2].querySelector('span').textContent = 'Nothing visible. Did it work?';
    };
    const roll = (from, to) => {
      if (calm()) { num.innerHTML = `<span>${to}</span>`; return; }
      const up = to > from;
      num.innerHTML = `<span>${from}</span><span>${to}</span>`;
      const frames = up ? [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }] : [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }];
      if (!up) num.innerHTML = `<span>${to}</span><span>${from}</span>`;
      const kids = [...num.children];
      kids.forEach((k) => k.animate(frames, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }));
      kit.after(280, () => { if (num.children.length === 2) num.innerHTML = `<span>${to}</span>`; });
    };

    like.addEventListener('click', () => {
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', String(on));
      const from = count; count += on ? 1 : -1;
      roll(from, count);
      tell(on ? 'like' : 'unlike');
      if (!on || calm()) return;
      like.querySelector('svg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
      like.querySelectorAll('.spark').forEach((s, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2, d = 20;
        s.animate([{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.4)` }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    });
    copy.addEventListener('click', () => {
      navigator.clipboard?.writeText('lexicon.example/post/2481').catch(() => { /* blocked clipboard: the demo still shows the feedback */ });
      tell('copy');
      if (!fb) return;
      const my = ++copyToken;
      copy.classList.add('done');
      q('.lbl').textContent = 'Copied';
      q('.ic').setAttribute('d', 'M5 12l5 5 9-10');
      kit.announce('Link copied');
      kit.after(2000, () => {
        if (my !== copyToken) return;
        copy.classList.remove('done');
        q('.lbl').textContent = 'Copy link';
        q('.ic').setAttribute('d', 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1');
      });
    });
    save.addEventListener('click', () => {
      const on = save.getAttribute('aria-pressed') !== 'true';
      save.setAttribute('aria-pressed', String(on));
      tell('save');
      if (on && !calm()) save.querySelector('svg').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(1px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    });

    return (s) => {
      fb = s.feedback;
      stage.querySelector('.post').classList.toggle('flat', !fb);
      tell('idle');
      cap.textContent = fb
        ? 'Like, copy and save. The four steps light up for each tiny story: what triggered it, what it did, how it told you, and what happens next.'
        : 'Feedback off: like and copy still work, but nothing tells you. Tap the heart: the number changes and that is all. You tap again just to be sure.';
    };
  },
});
