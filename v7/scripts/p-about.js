/* من نحن: the numbers count up when they come into view. (The opening reveal is scripts/05-about.js.) */
(() => {
  // The page's scroll loop made its first pass before the opening registered: draw the opening's first frame now
  dispatchEvent(new Event('scroll'));
  const { $, $$, motion } = window.CM4, list = $('.ab-num'); if (!list || !motion) return;
  const nums = $$('b[data-n]', list); nums.forEach(b => { b.textContent = '0'; });
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect();
    nums.forEach((b, i) => { const to = +b.dataset.n, t0 = performance.now() + i * 120, d = 1400;
      const f = now => { const k = Math.min(1, Math.max(0, (now - t0) / d)), v = 1 - Math.pow(1 - k, 4); b.textContent = Math.round(to * v); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f); });
  }), { threshold: .4 }).observe(list);
})();
