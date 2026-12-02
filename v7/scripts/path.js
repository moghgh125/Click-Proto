/* Chapter path and the single scroll loop. Loaded last. */
(() => {
  const { $, $$, onScroll } = window.CM4, path = $('.path'), pl = $$('a', path), secs = pl.map(a => $(a.hash)), end = $('#end'); let here = -1;
  onScroll.push(() => {
    const mid = innerHeight * .5, past = end && end.getBoundingClientRect().top < mid; let n = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) n = i; });
    path.classList.toggle('on', n >= 0 && !past);
    if (n !== here) { here = n; pl.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    path.classList.toggle('dark', !!secs[n] && secs[n].dataset.ink === 'light');
  });
  let tick = false;
  const run = () => { tick = false; onScroll.forEach(f => f()); }, queue = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); run();
})();
