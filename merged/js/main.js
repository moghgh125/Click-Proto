/* V2 behaviours (header, hero entrance, reveals, counters, parallax, capabilities accordion),
   the chapter path, and the single scroll loop. Loaded last. */
(() => {
  const { $, $$, motion, clamp, lerp, smooth, onScroll, go, toast } = window.CM;
  const reduce = !motion, root = document.documentElement;
  const pad = n => String(n).padStart(2, '0');

  /* Header: solid after the top, current section marked; burger menu on narrow screens */
  const nav = $('#nav'), links = $$('.nav ul a'), secs = links.map(a => $(a.hash));
  onScroll.push(() => {
    nav.classList.toggle('s', scrollY > 80);
    const mid = innerHeight * .4; let k = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) k = i; });
    links.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  });
  const menu = $('.menu'); $('.burger').addEventListener('click', () => menu.showModal()); $('.menu-x').addEventListener('click', () => menu.close());
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.close(); });

  /* Hero entrance (V2) */
  setTimeout(() => $('.hero').classList.add('in'), 60);

  /* Reveals (V2): a .rv block gets .in when it comes into view; its counters run once */
  const count = el => {
    const to = +el.dataset.count; if (reduce) { el.textContent = pad(to); return; }
    const t0 = performance.now(), d = 1100; (function f(t) { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = pad(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); })(t0);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); $$('[data-count]', e.target).forEach(count); io.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv').forEach(e => io.observe(e));

  /* Parallax (V2). Pictures are mirrored for RTL, so the flip is kept in the transform */
  const par = $$('[data-par]');
  if (motion) onScroll.push(() => par.forEach(b => { const r = b.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const off = (r.top + r.height / 2 - innerHeight / 2) * -(+b.dataset.par); b.style.transform = `translate3d(0,${off.toFixed(1)}px,0) scaleX(-1)`; }));

  /* 02 Capabilities accordion (V2) */
  $$('[data-pan]').forEach(p => { const open = () => $$('[data-pan]').forEach(x => x.classList.toggle('on', x === p)); p.addEventListener('click', open); p.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches && innerWidth > 960) open(); }); });

  /* 01 About (V2): the wipe reveal is CSS; here a light parallax. The big photo drifts inside its frame,
     the small one moves against it. The CSS translate property is used so it adds to the wipe's own scale. */
  const ip = $$('[data-ip]');
  if (motion) onScroll.push(() => ip.forEach(f => { const r = f.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const off = (r.top + r.height / 2 - innerHeight / 2) * +f.dataset.ip; (f.classList.contains('a') ? f.firstElementChild : f).style.translate = `0 ${off.toFixed(1)}px`; }));

  /* Chapter path (V4 rail, V2 numbers): shows after the hero, turns light over dark rooms */
  const path = $('.path'), pl = $$('a', path), ps = pl.map(a => $(a.hash)), foot = $('.foot');
  const darkAt = y => $$('.dark,.band,.wk,.sn,.foot').some(z => { const b = z.getBoundingClientRect(); if (b.top > y || b.bottom < y) return false; return z.matches('.sn,.wk') ? z.dataset.ink === 'light' : true; });
  let here = -1;
  onScroll.push(() => {
    const mid = innerHeight * .5; let k = -1; ps.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) k = i; });
    path.classList.toggle('on', k >= 0 && foot.getBoundingClientRect().top > mid);
    if (k !== here) { here = k; pl.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    path.classList.toggle('lt', darkAt(mid));
  });

  /* Inner pages are the next phase: their links say so instead of opening a missing page */
  document.addEventListener('click', e => { const a = e.target.closest('[data-soon]'); if (!a) return; e.preventDefault(); toast(`صفحة «${a.dataset.soon}» تأتي في المرحلة القادمة — هذا النموذج للصفحة الرئيسية فقط.`); });
  $('.up').addEventListener('click', e => { e.preventDefault(); go(0); });

  /* The single scroll loop */
  let tick = false;
  const run = () => { tick = false; onScroll.forEach(f => f()); }, queue = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); run();
})();
