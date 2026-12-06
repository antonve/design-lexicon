import { term, choice, toggle } from '../kit/term.js';

const GOOD = 'Our orange tent pitched in a green valley below two snowy peaks, just after sunrise';
const ALT = {
  missing: { code: '<img src="IMG_4032.jpg">', says: '“IMG_4032.jpg, image”', label: null,
    note: 'No alt at all, so many screen readers fall back to reading the file name.' },
  vague: { code: '<img alt="photo">', says: '“photo, image”', label: 'photo',
    note: 'Technically present, practically useless. Which photo? Of what?' },
  good: { code: `<img alt="${GOOD}">`, says: `“${GOOD}, image”`, label: GOOD,
    note: 'Says what a friend would say on the phone: what’s in it, and why it’s in this post.' },
  empty: { code: '<img alt="">', says: null, label: '',
    note: 'alt="" means “decorative, skip me”. Right for a background flourish; wrong here, because this photo is the whole story.' },
};

// An illustration standing in for a photo. Photos don't follow the theme, so it uses fixed colours.
const SCENE = `
  <rect width="320" height="180" fill="oklch(88% 0.06 65)"/>
  <circle cx="232" cy="66" r="26" fill="oklch(83% 0.13 75)"/>
  <path d="M0 120 L60 70 L104 104 L170 40 L236 112 L276 86 L320 116 V180 H0Z" fill="oklch(62% 0.05 290)"/>
  <path d="M150 58 L170 40 L190 60 L180 56 L172 64 L162 55Z M44 84 L60 70 L76 83 L66 80 L59 86Z" fill="oklch(98% 0.01 250)"/>
  <path d="M0 148 Q80 118 160 136 T320 128 V180 H0Z" fill="oklch(60% 0.11 150)"/>
  <path d="M0 162 Q100 146 200 158 T320 156 V180 H0Z" fill="oklch(52% 0.11 155)"/>
  <path d="M118 150 L140 120 L162 150Z" fill="oklch(66% 0.19 45)"/>
  <path d="M136 150 L140 134 L144 150Z" fill="oklch(35% 0.08 40)"/>
  <path d="M104 152 H176" stroke="oklch(38% 0.06 150)" stroke-width="2" stroke-linecap="round"/>
  <path d="M84 52 q4 -4 8 0 q4 -4 8 0 M110 40 q3 -3 6 0 q3 -3 6 0" stroke="oklch(40% 0.04 290)" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;

export default term({
  hook: 'Write what you’d say if you were describing the picture over the phone',
  explain: [
    'Alt text is the `alt` attribute on an image: the words a screen reader speaks in its place, and what appears if the image fails to load. It replaces the image, so it should carry what the image is there to say.',
    'Context decides the words. The same photo needs “Orange tent below two peaks” on a hiking blog and “Two-person tent, orange, €189” in a shop. A purely decorative image gets `alt=""`, which tells screen readers to skip it.',
  ],
  why: 'Missing alt text is the web’s second most common accessibility error after low contrast, on more than half of the top million home pages (WebAIM). Without it, a blind reader hears “IMG_4032.jpg” mid-story.',
  rules: [
    'Describe the content and purpose, not the file: what would you lose without it?',
    'Keep it to a sentence or two; around 125 characters is a common target.',
    'Skip “image of” and “photo of”; the screen reader already says “image”.',
    'Use `alt=""` for decoration, and never leave `alt` off entirely.',
  ],
  related: ['aria-roles-labels', 'semantic-html', 'image-aspect-ratios-placeholders', 'screen-reader-announcements', 'microcopy'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .ln { transform-origin: 106px 50px; transition: scale .4s var(--ease-out); }
      :host(:hover) .ln, :host(:focus-within) .ln { scale: 1.06; }
    </style>
    <rect class="fill-surface stroke-muted" x="14" y="20" width="64" height="56" rx="6" stroke-width="1.5"/>
    <circle class="fill-accent-soft" cx="60" cy="36" r="7"/>
    <path class="fill-accent" d="M20 70 L38 44 L50 58 L58 50 L72 70Z"/>
    <path class="stroke-ink" d="M80 48 h10" stroke-width="2" stroke-linecap="round"/>
    <path class="stroke-ink" d="M86 43 l5 5 -5 5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="ln">
      <rect class="fill-accent-soft" x="96" y="20" width="52" height="56" rx="6"/>
      <g class="fill-accent"><rect x="102" y="30" width="40" height="5" rx="2.5"/><rect x="102" y="40" width="34" height="5" rx="2.5"/><rect x="102" y="50" width="40" height="5" rx="2.5"/><rect x="102" y="60" width="22" height="5" rx="2.5"/></g>
    </g>
  </svg>`,
  thumbAlt: 'A small mountain picture with an arrow pointing to the same frame filled with lines of words',

  controls: {
    alt: choice({ label: 'The alt attribute', options: { missing: 'Missing', vague: 'Vague', good: 'Good', empty: 'Empty' }, value: 'missing' }),
    off: toggle({ label: 'Images off', value: false }),
  },

  spot: {
    scene: 'A hiking blog post, read aloud by a screen reader',
    broken: { alt: 'missing', off: false },
    fixed: { alt: 'good', off: false },
    answer: 'The photo has no alt attribute, so the screen reader falls back to the file name. A sentence saying what the photo shows and why it’s there replaces the picture for anyone who can’t see it.',
  },

  demo(stage) {
    stage.innerHTML = `
      <style>
        p, figure, ol { margin: 0; } ol { padding: 0; list-style: none; }
        .wrap { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); align-items: start; }
        .post { padding: var(--space-4); display: grid; gap: var(--space-3); }
        .by { display: flex; align-items: center; gap: var(--space-3); }
        .by b { display: block; font-weight: 650; } .by small { color: var(--ink-muted); font-size: var(--step--1); }
        .frame { position: relative; aspect-ratio: 16 / 9; border-radius: var(--radius-2); overflow: clip; background: var(--surface-2); }
        .frame svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transition: opacity var(--dur-3) var(--ease-out); }
        .alt { position: absolute; inset: 0; display: grid; place-content: center; gap: var(--space-2); padding: var(--space-4); text-align: center;
               border: 1.5px dashed var(--line-strong); border-radius: inherit; opacity: 0; transition: opacity var(--dur-3) var(--ease-out); font-size: var(--step--1); }
        .alt .ic { justify-self: center; inline-size: 28px; block-size: 28px; fill: none; stroke: var(--ink-faint); stroke-width: 1.6; position: static; }
        .alt .fn { font-family: var(--font-mono); color: var(--ink-muted); }
        .off .frame > svg { opacity: 0; } .off .alt { opacity: 1; }
        .off.empty .frame { aspect-ratio: auto; block-size: 0; }
        .post .copy { font-size: var(--step--1); }
        .ear { display: grid; gap: var(--space-3); }
        .code { font: 500 var(--step--1) / 1.5 var(--font-mono); padding: var(--space-2) var(--space-3); border-radius: var(--radius-2);
                background: var(--surface-2); border: 1px solid var(--line); overflow-wrap: anywhere; color: var(--accent-ink); }
        .reads { padding: var(--space-4); border-radius: var(--radius-3); background: var(--ink); color: var(--bg); display: grid; gap: var(--space-2); }
        .reads li { font: 450 var(--step-0) / 1.35 var(--font-display); opacity: .5; }
        .reads li.img { opacity: 1; padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--accent); }
        .reads li.img.skip { font-style: italic; opacity: .6; }
        .h { font: var(--text-label); color: var(--ink-muted); }
        .caption { text-align: start; }
      </style>
      <div class="wrap">
        <article class="post surface">
          <div class="by"><span class="avatar"></span><span><b>Mira</b><small>Day 3 of the Alta Via</small></span></div>
          <figure class="frame">
            <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">${SCENE}</svg>
            <div class="alt" aria-hidden="true"></div>
          </figure>
          <p class="copy">We made it to the pass. Worth every switchback.</p>
        </article>
        <div class="ear">
          <span class="h">In the HTML</span>
          <div class="code"></div>
          <span class="h">What a screen reader says</span>
          <ol class="reads" aria-hidden="true">
            <li>“Mira, Day 3 of the Alta Via”</li>
            <li class="img"></li>
            <li>“We made it to the pass. Worth every switchback.”</li>
          </ol>
          <p class="caption"></p>
        </div>
      </div>`;
    const post = stage.querySelector('.post');
    const pic = stage.querySelector('.frame > svg');
    const altBox = stage.querySelector('.alt');
    const code = stage.querySelector('.code');
    const said = stage.querySelector('.reads .img');
    const caption = stage.querySelector('.caption');
    const BROKEN = '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6M4 4l16 16"/></svg>';

    return (s) => {
      const a = ALT[s.alt];
      // The real accessible name of the picture follows the chosen alt.
      if (a.label) { pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', a.label); } else { pic.removeAttribute('role'); pic.removeAttribute('aria-label'); }
      pic.setAttribute('aria-hidden', String(!a.label));
      code.textContent = a.code;
      said.textContent = a.says ?? '(skipped, as if it weren’t there)';
      said.classList.toggle('skip', !a.says);
      post.classList.toggle('off', s.off);
      post.classList.toggle('empty', s.alt === 'empty');
      altBox.innerHTML = s.alt === 'missing' ? `${BROKEN}<span class="fn">IMG_4032.jpg</span>`
        : s.alt === 'vague' ? `${BROKEN}<span>photo</span>` : s.alt === 'good' ? `<span>${GOOD}</span>` : '';
      caption.textContent = s.off && s.alt === 'good'
        ? 'Images off, and nothing important is lost. That’s the test.'
        : a.note;
    };
  },
});
