/* 05 Work (V4 03-work.js, adapted to the V2 case-study layout).
   Scroll sets a target and the stage glides to it: the projects stand on a turning ring, titles rise from behind a mask,
   each site loads onto its screen, and the next client's colour spreads from the cursor on the road.
   Added for the merge: the first client's colour washes in over V2's dark section as the stage arrives, project names
   under the road, and V2's square pager. */
(() => {
  const { $, $$, motion, clamp, pinP, onScroll, go, yAt, settleTo, tap } = window.CM, wk = $('.wk'); if (!wk) return;
  const sl = $$('.wp', wk), num = $('.wk-n b', wk), fill = $('.wk-fill', wk), curs = $('.wk-cur', wk), road = $('.wk-road', wk), wash = $('.wk-wash', wk), stage = $('.wk-stage', wk), stopsLi = $$('.wk-stops li', wk), n = sl.length, hold = .34, BASE = '#151A2E';
  const C = sl.map(s => s.dataset.c), dark = sl.map(s => s.dataset.ink === 'dark');
  sl.forEach(s => s.style.setProperty('--c', s.dataset.c));
  // project screens load while the visitor is still a few screens away
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { $$('img[loading=lazy]', wk).forEach(i => { i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '250% 0px' }).observe(wk);
  if (!motion) { $('.wk-n', wk).hidden = true; return; }
  num.innerHTML = sl.map((_, i) => `<i>${String(i + 1).padStart(2, '0')}</i>`).join('');
  sl.forEach((s, i) => {
    $$('.wp-s,.wp .h3', s).forEach(e => { e.innerHTML = `<span class="mk"><span>${e.innerHTML}</span></span>`; });
    s.insertAdjacentHTML('afterbegin', `<b class="wk-big" aria-hidden="true">0${i + 1}</b>`);
  });
  const parts = sl.map(s => ({ masks: $$('.mk>span', s), rows: $$('dl>div,.wp-t>.link', s), media: $('.wp-m', s), phone: $('.phone', s), screen: $('.laptop .scr img,.browser .scr img,.poster img', s), pan: $('.pan-s', s), big: $('.wk-big', s) })), digits = num.children;
  let P = 0, E = 0, goal = 0, enter = 0, raf = 0, last = 0, near = -1, ink = -1, settled = -1, W = innerWidth, H = innerHeight, roadW = 1, roadR = 0, roadY = 0;
  const ease = v => v * v * v * (v * (v * 6 - 15) + 10), sm = v => v * v * (3 - 2 * v);
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; const r = road.getBoundingClientRect(), s = stage.getBoundingClientRect(); roadW = r.width || 1; roadR = r.right - s.left; roadY = r.top - s.top; };
  function draw() {
    const u = P * (n - 1), i = Math.min(n - 2, Math.floor(u)), t = i + ease(clamp((u - i - hold / 2) / (1 - hold))), a = Math.floor(t), b = Math.min(n - 1, a + 1), k = t - a, mob = W <= 960;
    const x = roadR - P * roadW, far = Math.hypot(Math.max(x, W - x), Math.max(roadY, H - roadY)) + 20;
    if (t < .001 && E < .999) {
      // arrival: V2's dark room takes the first client's colour, spreading from the start of the road
      wk.style.backgroundColor = BASE; wash.style.backgroundColor = C[0]; wash.style.clipPath = `circle(${(sm(clamp((E - .15) / .8)) * far).toFixed(1)}px at ${x.toFixed(1)}px ${roadY.toFixed(1)}px)`;
    } else {
      const g = clamp((k - .1) / .78);
      wk.style.backgroundColor = C[a]; wash.style.backgroundColor = C[b]; wash.style.clipPath = `circle(${(sm(g) * far).toFixed(1)}px at ${x.toFixed(1)}px ${roadY.toFixed(1)}px)`;
    }
    const R = mob ? W * .55 : Math.min(W * .36, 560);
    parts.forEach((p, j) => {
      let d = j - t; const show = Math.abs(d) < 1.02; sl[j].style.visibility = show ? 'visible' : 'hidden'; if (!show) return;
      if (!j && E < 1 && t < .01) d = (1 - ease(E)) * .6;
      const m = Math.abs(d), s = Math.sign(d) || 1;
      p.masks.forEach((e, q) => { const v = clamp(m * 2.1 + q * .1 * (s > 0 ? 1 : -1) * (m > .001)); e.style.transform = `translate3d(0,${(s * sm(v) * 108).toFixed(2)}%,0)`; });
      p.rows.forEach((e, q) => { const v = clamp(m * 2.2 + (q + 2) * .09 * (s > 0 ? 1 : -1) * (m > .001)); e.style.opacity = (1 - v).toFixed(3); e.style.transform = `translate3d(0,${(s * sm(v) * 46).toFixed(2)}px,0)`; });
      const th = d * (mob ? 34 : 42) * Math.PI / 180, dx = -Math.sin(th) * R, dz = (Math.cos(th) - 1) * R;
      p.media.style.transform = `perspective(1900px) translate3d(${dx.toFixed(1)}px,${(m * 24).toFixed(1)}px,${dz.toFixed(1)}px) rotateY(${(-th * 180 / Math.PI).toFixed(2)}deg) scale(${(1 - m * .12).toFixed(4)})`;
      p.media.style.opacity = (1 - clamp((m - .5) * 2.4)).toFixed(3);
      if (p.phone) p.phone.style.transform = `translate3d(${(-d * (mob ? 30 : 70)).toFixed(1)}px,${(m * 50).toFixed(1)}px,0) rotate(${(d * 6).toFixed(2)}deg)`;
      const ld = d > 0 ? sm(clamp(m * 2.2)) : 0; p.screen.style.clipPath = `inset(0 0 ${(ld * 100).toFixed(2)}% 0)`;
      if (p.pan) p.pan.style.transform = `translate3d(0,${(-38 * clamp(u - j + .12)).toFixed(3)}%,0)`;
      p.big.style.transform = `translate3d(${(-d * 26).toFixed(2)}vw,0,0)`; p.big.style.opacity = (1 - clamp(m * 1.6)).toFixed(3);
    });
    const at = Math.round(t), pos = P * roadW;
    for (let q = 0; q < n; q++) { digits[q].style.transform = `translate3d(0,${((q - t) * 110).toFixed(2)}%,0)`; digits[q].style.opacity = clamp(1.2 - Math.abs(q - t) * 1.4).toFixed(3); }
    fill.style.transform = `scaleX(${P.toFixed(5)})`; curs.style.transform = `translate3d(${(-pos).toFixed(2)}px,0,0)`;
    if (at !== near) { near = at; sl.forEach((y, j) => { y.inert = j !== at; y.style.zIndex = j === at ? 2 : 1; }); stopsLi.forEach((l, j) => l.classList.toggle('on', j === at)); }
    const now = k > .62 ? b : a; if (now !== ink) { ink = now; wk.style.setProperty('--fg', dark[now] ? '#272E4A' : '#fff'); wk.dataset.ink = dark[now] ? '' : 'light'; }
    if (Math.abs(t - at) < .004 && settled !== at) { const first = settled < 0; settled = at; if (!first) tap(curs); }
    else if (Math.abs(t - at) > .06 && settled === at) settled = -2;
  }
  function frame(now) {
    const dt = Math.min(50, now - last || 16); last = now; const k = 1 - Math.exp(-dt / 140);
    P += (goal - P) * k; E += (enter - E) * k;
    const done = Math.abs(goal - P) < .00008 && Math.abs(enter - E) < .0008; if (done) { P = goal; E = enter; }
    draw(); raf = done ? 0 : requestAnimationFrame(frame);
  }
  let was = false;
  onScroll.push(() => {
    const r = wk.getBoundingClientRect(), on = r.bottom > -100 && r.top < innerHeight + 100;
    if (!on) { was = false; return; }
    goal = pinP(wk); enter = clamp(1 - r.top / innerHeight);
    if (!was) { was = true; measure(); P = goal; E = enter; wk.classList.add('live'); draw(); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  addEventListener('resize', () => { measure(); draw(); });
  measure(); draw();
  /* Stops on the road, the pager, and the arrow keys */
  const jump = i => go(yAt(wk, clamp(i, 0, n - 1) / (n - 1)));
  settleTo(wk, sl.map((_, i) => i / (n - 1)));
  $$('.wk-stops button', wk).forEach((b, i) => b.addEventListener('click', () => jump(i)));
  $('.wk-prev', wk).addEventListener('click', () => jump(Math.round(goal * (n - 1)) - 1));
  $('.wk-next', wk).addEventListener('click', () => jump(Math.round(goal * (n - 1)) + 1));
  addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.closest('input,textarea,select,dialog,.nw-shelf')) return;
    const r = wk.getBoundingClientRect(); if (r.top > 2 || r.bottom < innerHeight - 2) return;
    e.preventDefault(); jump(Math.round(goal * (n - 1)) + (e.key === 'ArrowLeft' ? 1 : -1));
  });
})();
