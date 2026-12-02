/* Shared helpers for the sections after the Hero. No libraries. */
window.CM4 = (() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  const onScroll = [];
  const topOf = e => e.getBoundingClientRect().top + scrollY;
  const pinP = e => clamp(-e.getBoundingClientRect().top / (e.offsetHeight - innerHeight));
  const seen = e => { const b = e.getBoundingClientRect(); return b.bottom > -100 && b.top < innerHeight + 100; };
  const go = y => scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise,.ln.rv,.seen').forEach(e => io.observe(e));
  return { $, $$, motion, clamp, lerp, smooth, onScroll, topOf, pinP, seen, go, io };
})();
