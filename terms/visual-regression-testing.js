import { term, choice, range, action } from '../kit/term.js';

const W = 320;
const H = 200;
// Each "commit" is a screenshot of the same checkout card with a different change applied.
const COMMITS = {
  none: { short: 'Refactor', label: 'Refactor only', note: 'A pure code refactor. Not one pixel moved, so the check passes untouched.' },
  noise: { short: 'Hinting', label: 'Font hinting', note: 'A browser update shifted one price by a pixel. Only a few glyph edges changed, and a small tolerance absorbs it.' },
  bug: { short: 'Bug', label: 'Padding bug', note: 'A CSS change meant for another page made this button 4px taller. Nobody looked at checkout, but the screenshot did.' },
  redesign: { short: 'Redesign', label: 'New button', note: 'An intended redesign of the button. It fails until someone reviews the diff and approves it as the new baseline.' },
};

function draw(ctx, k) {
  const c = (l, ch, h) => `oklch(${l}% ${ch} ${h})`;
  const dx = k === 'noise' ? 1 : 0; // one glyph run nudged by 1px stands in for rendering noise
  const pad = 0;
  const grow = k === 'bug' ? 2 : 0; // the bug: 2px more padding above and below the button, 4px in all
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = c(97, 0.005, 275); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = c(100, 0, 0); ctx.strokeStyle = c(88, 0.01, 275); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(16.5, 14.5, 287, 171, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c(80, 0.1, 120); ctx.beginPath(); ctx.arc(48, 50 + pad, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c(22, 0.02, 275); ctx.font = '600 17px sans-serif'; ctx.fillText('Checkout', 74, 48 + pad);
  ctx.fillStyle = c(55, 0.02, 275); ctx.font = '13px sans-serif'; ctx.fillText('2 items · ships Thursday', 74, 66 + pad);
  ctx.fillStyle = c(90, 0.008, 275); ctx.fillRect(32, 86 + pad, 256, 1);
  ctx.fillStyle = c(22, 0.02, 275); ctx.font = '600 15px sans-serif'; ctx.fillText('Total', 32, 112 + pad);
  ctx.textAlign = 'right'; ctx.fillText('$88.00', 288 + dx, 112 + pad); ctx.textAlign = 'left';
  const r = k === 'redesign' ? 20 : 8;
  ctx.fillStyle = k === 'redesign' ? c(25, 0.03, 275) : c(55, 0.17, 120);
  ctx.beginPath(); ctx.roundRect(32, 128 + pad - grow, 256, 40 + grow * 2, r); ctx.fill();
  ctx.fillStyle = c(99, 0.01, 120); ctx.font = '600 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(k === 'redesign' ? 'Pay $88.00' : 'Pay now', 160, 153 + pad); ctx.textAlign = 'left';
}

export default term({
  hook: 'Screenshot every screen, every commit. A robot spots the 4px nobody looked at',
  explain: [
    'Visual regression testing takes screenshots of your components or pages in a fixed browser and compares them pixel by pixel with approved "baseline" screenshots. Any difference above a tolerance fails the build and shows a diff image with the changed pixels highlighted.',
    'Intended changes fail too, on purpose: a person reviews the diff and approves it, and the new screenshot becomes the baseline. Unintended changes, like a CSS edit leaking into another page, get caught before users see them.',
  ],
  why: 'CSS is global and changes leak: unit tests pass while a button slides off a page nobody opened. Teams run screenshot diffs in CI (Playwright, Storybook services, Percy-style tools) so each pull request shows which screens changed.',
  rules: [
    'Freeze everything that varies: fonts, data, dates, animations, viewport size.',
    'Set a small tolerance (around 0.1–1% of pixels) to ignore anti-aliasing noise.',
    'Approve intended diffs explicitly in review; never auto-update baselines.',
    'Cover key states (empty, error, dark mode, 360px), not only the default.',
  ],
  related: ['design-qa', 'reference-matching', 'component-variants', 'dark-mode-parity'],

  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true">
    <style>
      .hot { fill: oklch(64% 0.26 345); transition: opacity .4s var(--ease-out); }
      :host(:hover) .hot { opacity: .5; }
    </style>
    <rect class="fill-surface stroke-muted" x="10" y="18" width="40" height="64" rx="4" stroke-width="1.5"/>
    <rect class="fill-muted" x="16" y="26" width="28" height="6" rx="2"/><rect class="fill-accent" x="16" y="62" width="28" height="10" rx="2"/>
    <rect class="fill-surface stroke-muted" x="60" y="18" width="40" height="64" rx="4" stroke-width="1.5"/>
    <rect class="fill-muted" x="66" y="26" width="28" height="6" rx="2"/><rect class="fill-accent" x="66" y="68" width="28" height="10" rx="2"/>
    <rect class="stroke-muted" x="110" y="18" width="40" height="64" rx="4" stroke-width="1.5" style="fill: oklch(22% 0.02 275)"/>
    <g class="hot"><rect x="116" y="62" width="28" height="4"/><rect x="116" y="72" width="28" height="6"/></g>
    <path class="stroke-muted" d="M52 50 h6 M102 50 h6" stroke-width="2"/>
  </svg>`,
  thumbAlt: 'Three panels in a row: two near-identical screenshots and a black panel where only the moved button glows',

  controls: {
    commit: choice({ label: 'This commit', options: Object.fromEntries(Object.entries(COMMITS).map(([k, v]) => [k, v.short])), value: 'bug' }),
    tol: range({ label: 'Tolerance', min: 0, max: 3, step: 0.1, value: 1, unit: '%' }),
    approve: action({ label: 'Approve as baseline' }),
  },

  demo(stage, kit) {
    stage.innerHTML = `
      <style>
        figure, p { margin: 0; }
        .wrap { display: grid; gap: var(--space-4); }
        .shots { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); }
        figure { display: grid; gap: 6px; }
        figcaption { font: var(--text-label); color: var(--ink-muted); display: flex; justify-content: space-between; gap: var(--space-2); }
        canvas { display: block; inline-size: 100%; aspect-ratio: ${W} / ${H}; border-radius: var(--radius-2); box-shadow: 0 0 0 1px var(--line-strong); }
        .ci { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); padding: var(--space-3) var(--space-4);
              border-radius: var(--radius-3); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font-family: var(--font-mono); font-size: var(--step--1); }
        .badge { font: 700 var(--step--1) / 1 var(--font-ui); padding: 6px 10px; border-radius: 99px; color: var(--surface); background: var(--danger); }
        .ci.pass .badge { background: var(--success); }
        .pct { font: 650 var(--step-3) / 1 var(--font-display); font-variant-numeric: tabular-nums; }
        .ci .muted { flex: 1 1 200px; }
        .cap { color: var(--ink-muted); max-inline-size: 66ch; min-block-size: 2lh; text-align: start; font-size: var(--step-0); }
        /* Narrow: two shots on top, the diff full width underneath, so no hole beside it. */
        @container (inline-size < 520px) {
          .shots { grid-template-columns: 1fr 1fr; }
          .shots figure:last-child { grid-column: 1 / -1; }
        }
        .cap strong { color: var(--ink); }
      </style>
      <div class="wrap">
        <div class="shots">
          <figure><figcaption><span>Baseline</span><span class="base-name"></span></figcaption><canvas class="a" width="${W}" height="${H}" role="img" aria-label="Approved baseline screenshot of a checkout card"></canvas></figure>
          <figure><figcaption><span>This commit</span></figcaption><canvas class="b" width="${W}" height="${H}" role="img" aria-label="New screenshot of the checkout card"></canvas></figure>
          <figure><figcaption><span>Diff</span><span class="px"></span></figcaption><canvas class="d" width="${W}" height="${H}" role="img" aria-label="Diff image with changed pixels in magenta"></canvas></figure>
        </div>
        <div class="ci"><span class="badge"></span><span class="pct"></span><span class="muted"></span></div>
        <p class="cap caption"></p>
      </div>`;
    const [a, b, d] = ['.a', '.b', '.d'].map((s) => stage.querySelector(s).getContext('2d', { willReadFrequently: true }));
    const ci = stage.querySelector('.ci');
    const cap = stage.querySelector('.cap');
    const baseName = stage.querySelector('.base-name');
    const px = stage.querySelector('.px');
    let baseline = 'none';
    let last = null;
    let wasPass = null;

    const compare = (s) => {
      draw(a, baseline);
      draw(b, s.commit);
      const A = a.getImageData(0, 0, W, H).data;
      const B = b.getImageData(0, 0, W, H).data;
      const out = d.createImageData(W, H);
      let n = 0;
      for (let i = 0; i < A.length; i += 4) {
        const delta = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
        if (delta > 24) {
          n++;
          out.data.set([236, 40, 160, 255], i);
        } else {
          const g = 0.3 * A[i] + 0.59 * A[i + 1] + 0.11 * A[i + 2];
          const v = 255 - (255 - g) * 0.2;
          out.data.set([v, v, v, 255], i);
        }
      }
      d.putImageData(out, 0, 0);
      return (n / (W * H)) * 100;
    };

    return (s, changed) => {
      if (changed === 'approve') { baseline = s.commit; kit.announce('New baseline approved'); }
      const pct = compare(s);
      const pass = pct <= s.tol;
      ci.classList.toggle('pass', pass);
      // Speak only when the verdict flips, not on every slider tick.
      if (wasPass !== null && pass !== wasPass) kit.announce(pass ? `Check passes: ${pct.toFixed(2)}% differ` : `Check fails: ${pct.toFixed(2)}% differ`);
      wasPass = pass;
      ci.querySelector('.badge').textContent = pass ? 'PASS' : 'FAIL';
      ci.querySelector('.pct').textContent = `${pct.toFixed(2)}%`;
      ci.querySelector('.muted').textContent = `of pixels differ · tolerance ${s.tol.toFixed(1)}%`;
      baseName.textContent = baseline === 'none' ? 'main' : 'approved';
      px.textContent = `${Math.round((pct / 100) * W * H)} px`;
      const approved = changed === 'approve' || (last === 'approve' && changed === 'tol');
      cap.innerHTML = approved
        ? `<strong>Approved.</strong> This screenshot is now the baseline, so the same commit passes. ${s.commit === 'bug' ? 'You just blessed a bug: approve only changes you meant to make.' : 'Future commits are compared with it.'}`
        : baseline !== 'none'
          ? `<strong>Compared with the screenshot you approved.</strong> ${pass ? 'It matches within tolerance.' : 'Everything that differs from it lights up, even if it matched the old main.'}`
          : s.commit === 'bug' && pass
            ? `<strong>Loose tolerance just waved a bug through.</strong> ${pct.toFixed(1)}% of pixels changed, under the ${s.tol.toFixed(1)}% allowance. Keep tolerance near anti-aliasing noise.`
            : `<strong>${COMMITS[s.commit].label}.</strong> ${COMMITS[s.commit].note}`;
      if (changed) last = changed;
    };
  },
});
