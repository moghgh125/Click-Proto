/* 06 Process: a pinned scene (V4 motion) told in V2 type. While you scroll, one window builds a sample project:
   the client's idea, the wireframe and identity, the code, the launch and the growth dashboard.
   The caption and the V2 timeline follow; a click on a timeline step scrolls to it. Styles: css/sections.css. */
(() => {
  const { $, $$, motion, go, yAt, pinP, seen, onScroll, settleTo, tap, clamp } = window.CM;
  const sn = $('.pr-sn'); if (!sn) return;
  const caps = $$('.pc>li', sn), rail = $$('.pr-rail button', sn), hand = $('.pa .hand', sn), n = caps.length;
  let cur = -1;
  const set = i => {
    if (i === cur) return; const first = cur < 0; cur = i; sn.dataset.s = i;
    caps.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); c.setAttribute('aria-hidden', k !== i); });
    rail.forEach((b, k) => { b.parentElement.classList.toggle('on', k <= i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    if (!motion) sn.style.setProperty('--p', i / n);
    if (!first) tap(hand);
  };
  rail.forEach((b, i) => b.addEventListener('click', () => motion ? go(yAt(sn, (i + .5) / n)) : set(i)));
  settleTo(sn, Array.from({ length: n }, (_, i) => (i + .5) / n));
  set(0);
  if (motion) onScroll.push(() => {
    if (!seen(sn)) return; const p = pinP(sn), f = p * n;
    set(Math.min(n - 1, Math.floor(f)));
    sn.style.setProperty('--p', p.toFixed(4)); sn.style.setProperty('--q', clamp(f - cur).toFixed(3));
  });
})();
