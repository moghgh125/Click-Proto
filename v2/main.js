(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement, rtl = root.dir === 'rtl', lang = root.lang;
  let moving = root.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3), inout = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- Scene ---------- */
  const film = $('#film'), stage = $('.stage'), canvas = $('#gl'), side = rtl ? -1 : 1;
  let mob = innerWidth <= 900, vw, vh, G = null;
  if (moving) { try { G = Modules(canvas, { lang, small: mob, ui: TEX['ui_' + lang], photo: TEX.photo }); } catch (e) { console.warn('3D unavailable:', e.message); } if (!G) { moving = false; root.classList.remove('motion'); } }

  // scroll progress -> formation
  const KEY = [[0, 0], [.045, 0], [.2, 1], [.265, 1], [.43, 2], [.515, 2], [.65, 3], [.755, 3], [.885, 4], [1, 4]];
  const toT = p => { for (let i = 1; i < KEY.length; i++) if (p <= KEY[i][0]) return lerp(KEY[i - 1][1], KEY[i][1], seg(p, KEY[i - 1][0], KEY[i][0])); return 4; };
  const WIN = [[-1, .1], [.19, .33], [.425, .575], [.655, .79], [.885, 9]], STOP = [0, .235, .475, .705, .985];
  const BG = ['#EDEFEE', '#E6EBF2', '#DFE4EB', '#EDEBE6', '#E9F0DD'].map(hex);
  // eye, target, fov, shift x, distance on phones, light size
  const CAM = [
    { e: [2.1, 3.0, 9.6], t: [0, 2.08, 0], f: 30, s: .33, m: 1.95 },
    { e: [-3.2, 6.0, 8.9], t: [0, .0, .1], f: 32, s: .40, m: 2.0 },
    { e: [2.6, 2.75, 13.2], t: [0, 2.12, 0], f: 30, s: .39, m: 2.05 },
    null,
    { e: [3.0, 4.2, 13.2], t: [0, 1.5, -1], f: 34, s: .16, sy: -.26, m: 1.5 }
  ];
  const cam = i => {
    if (i !== 3) { const c = CAM[i], k = mob ? c.m : Math.max(1, 1.5 / (vw / vh)); const e = c.e.map((v, a) => c.t[a] + (v - c.t[a]) * k); if (!rtl) { e[0] *= -1; } return { e, t: [...c.t], f: c.f, s: mob ? [0, i === 4 ? .36 : .34] : [(c.s + (rtl || i === 4 || !i ? 0 : i === 1 ? .1 : .05)) * side, c.sy || 0] }; }
    const tan = Math.tan(15 * Math.PI / 180) * 2, d = Math.min(G.wall.h / tan, G.wall.w / (tan * vw / vh)) * .955, fx = mob ? (rtl ? -.62 : .62) : 0;
    return { e: [fx, G.wall.y, d], t: [fx, G.wall.y, 0], f: 30, s: [0, 0] };
  };
  let P = 0, goal = 0, intro = 0, mx = 0, my = 0, px = 0, py = 0, spin = -.5, t0 = performance.now();
  function layout() { vw = root.clientWidth; vh = stage.clientHeight; mob = vw <= 900; if (G) G.resize(); }
  function scene(p, now) {
    let T = toT(p); const i = Math.min(3, Math.floor(T)), fr = T - i, k = inout(fr);
    const A = cam(i), B = cam(i + 1), c = { e: mix(A.e, B.e, k), t: mix(A.t, B.t, k), f: lerp(A.f, B.f, k), s: mix(A.s, B.s, k) };
    // quiet life while a stage is being read
    const drift = Math.sin(now * .00035) * .12 * (T > 2.9 && T < 3.1 ? 0 : 1);
    c.e[0] += drift + mx * .9 * (1 - seg(T, 2.4, 2.9) + seg(T, 3.2, 4)); c.e[1] -= my * .5 * (1 - seg(T, 2.4, 2.9) + seg(T, 3.2, 4));
    if (T >= 1.999 && T <= 2.001) { const h = seg(p, .43, .515); c.e[0] *= lerp(1, .55, smooth(h)); }
    if (T > 2 && T < 3) c.e[0] *= lerp(.55, 1, fr);
    if (T >= 3 && T < 3.02) { const h = seg(p, .65, .755); c.e[2] *= lerp(1, .93, smooth(h)); c.e[0] += side * -.12 * h; c.t[0] += side * -.12 * h; }
    const grow = seg(p, .78, .99); if (T > 3.9) { c.e[1] += grow * .5; c.t[1] += grow * .35; }
    const rad = T < 1 ? lerp(.02, .022, fr) : T < 2 ? lerp(.022, .0035, smooth(fr)) : T < 3 ? .0035 : lerp(.0035, .03, fr);
    const full = seg(T, 2.72, 2.98) * (1 - seg(T, 3.02, 3.2));
    if (intro < 1 && T < 1) T = Math.max(T, (1 - out(intro)) * .5);
    return { t: T, grow, rad, spin, eye: c.e, target: c.t, fov: c.f, shift: c.s, bg: mix(BG[i], BG[i + 1], smooth(fr)), fog: seg(T, 3.2, 3.7), floor: 1 - seg(T, 2.55, 2.9) + seg(T, 3.15, 3.6), full, lightSize: lerp(5.2, 7.4, seg(T, 3, 4)), sun: [.55 * -side, .95, .62], lightAt: [0, 1.2, T > 3 ? -.6 : 0] };
  }

  /* ---------- Story text ---------- */
  const chs = $$('.ch').map(el => ({ el, lines: $$('.ln>span', el), rest: $$('.kick,.lead,ul,.acts', el) })), veil = $('.veil'), rail = $('.rail'), railB = $$('.rail button');
  function words(p) {
    chs.forEach((c, i) => {
      const [a, b] = WIN[i], inn = i ? seg(p, a, a + .045) : out(intro), off = seg(p, b - .04, b), vis = inn > 0 && off < 1;
      c.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
      c.lines.forEach((l, n) => { const q = out(seg(inn, n * .16, n * .16 + .7)), o = smooth(seg(off, n * .12, n * .12 + .7)); l.style.transform = `translateY(${(1 - q) * 112 - o * 112}%)`; });
      c.rest.forEach((r, n) => { const q = out(seg(inn, .3 + n * .1, .8 + n * .06)), o = seg(off, 0, .55); r.style.opacity = q * (1 - o); r.style.transform = `translateY(${(1 - q) * 34 - o * 26}px)`; });
    });
    veil.style.opacity = seg(p, .6, .66) * (1 - seg(p, .77, .81));
    rail.style.setProperty('--p', p.toFixed(4));
    const n = p < .145 ? 0 : p < .38 ? 1 : p < .6 ? 2 : p < .83 ? 3 : 4;
    railB.forEach((b, i) => { b.classList.toggle('on', i === n); b.toggleAttribute('aria-current', i === n); });
  }

  /* ---------- Loop ---------- */
  let seenFilm = true, seenEnd = false, slow = 0, count = 0, last = performance.now(), spinV = 0;
  const endBox = $('.end-box');
  function home(el) { if (canvas.parentNode !== el) { el.append(canvas); G.resize(); } }
  function frame(now) {
    const dt = Math.min(60, now - last); last = now;
    if (seenFilm || seenEnd) {
      if (++count > 40 && (seenFilm || seenEnd)) { slow += dt > 24 ? 1 : -0.4; slow = Math.max(0, slow); if (slow > 26 && G.dpr > .85) { G.dpr = Math.max(.85, G.dpr * .82); G.resize(); slow = 0; } }
      mx += (px - mx) * .05; my += (py - my) * .05; spin = side * (.12 + Math.sin(now * .00042) * .34);
      if (seenFilm) {
        home(stage.firstElementChild);
        if (intro < 1) intro = Math.min(1, (now - t0) / 2600);
        const d = goal - P; P = Math.abs(d) < .00004 ? goal : P + d * (1 - Math.pow(.0016, dt / 1000));
        G.render(scene(P, now)); words(P);
      } else {
        home(endBox);
        const c = cam(0), k = mob ? 1.02 : 1.06; c.e = c.e.map((v, a) => c.t[a] + (v - c.t[a]) * k); c.e[0] += mx * .8; c.e[1] -= my * .4;
        if (mob) c.s = [0, .46];
        G.render({ t: 0, grow: 0, rad: .02, spin, eye: c.e, target: c.t, fov: c.f, shift: c.s, bg: hex('#272E4A'), fog: 0, floor: .9, full: 0, sun: [.55 * -side, .95, .62] });
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Page ---------- */
  const head = $('.head'); let lastY = scrollY;
  const masks = $$('.mask'), cap = $('#cap'), capS = $('.cap-stage'), capL = $$('.cap-copy li'), capP = $('.cap-copy p'), cards = $$('.sc');
  function page() {
    const y = scrollY, h = innerHeight;
    if (Math.abs(y - lastY) > 6) { head.classList.toggle('away', y > h * .4 && y > lastY); lastY = y; }
    head.classList.toggle('solid', y > film.offsetTop + film.offsetHeight - 90 || !moving);
    if (!moving) return;
    const r = film.getBoundingClientRect(); goal = clamp(-r.top / (film.offsetHeight - vh));
    seenFilm = r.bottom > 0; seenEnd = !seenFilm && $('#end').getBoundingClientRect().top < h;
    masks.forEach(m => { const b = m.getBoundingClientRect(); if (b.bottom < -200 || b.top > h + 200) return; m.style.setProperty('--r', smooth(seg(h - b.top, h * .02, h * .48)).toFixed(3)); m.style.setProperty('--q', seg(h - b.top, 0, h + b.height).toFixed(3)); });
    const c = cap.getBoundingClientRect(), q = clamp(-c.top / (cap.offsetHeight - h)), pre = seg(h - c.top, h * .25, h);
    capS.style.setProperty('--m', smooth(clamp(pre * .25 + seg(q, 0, .3) * .75)).toFixed(3)); capS.style.setProperty('--g', seg(q, .12, .34).toFixed(3));
    capL.forEach((l, i) => l.style.setProperty('--o', out(seg(q, .24 + i * .085, .36 + i * .085)).toFixed(3))); capP.style.setProperty('--o', seg(q, .8, .9).toFixed(3));
    const tops = cards.map(x => x.getBoundingClientRect().top), ch = cards[0].offsetHeight;
    cards.forEach((x, i) => { let k = 0; for (let n = i + 1; n < cards.length; n++) k += clamp(1 - (tops[n] - tops[i] - 66) / ch); x.firstChild.style.setProperty('--k', (1 - k * .016).toFixed(4)); });
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise,.ln.rv').forEach(e => io.observe(e));
  $$('#projects img,.sc-art img').forEach(im => im.addEventListener('error', () => { im.style.visibility = 'hidden'; }));
  const menu = $('.menu'); $('.burger').addEventListener('click', () => menu.showModal()); $('.menu-x').addEventListener('click', () => menu.close()); menu.addEventListener('click', e => e.target.closest('a') && menu.close());
  addEventListener('scroll', page, { passive: true });
  layout(); page();
  addEventListener('resize', () => { layout(); page(); });
  if (!moving) return;

  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX / vw - .5; py = e.clientY / vh - .5; });
  if (goal > .02) intro = 1;
  P = goal; requestAnimationFrame(frame);
  const filmY = p => film.offsetTop + p * (film.offsetHeight - vh);
  railB.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: filmY(STOP[i]), behavior: 'smooth' })));
  window.__film = { set: p => scrollTo({ top: filmY(p), behavior: 'instant' }), get P() { return P; }, get dpr() { return G.dpr; } };

  /* ---------- Prototype only: play the whole page ---------- */
  const btn = $('.play'); let run = 0;
  const at = y => scrollTo({ top: y, behavior: 'instant' }), wait = (ms, id) => new Promise(r => setTimeout(() => r(id === run), ms));
  const glide = (y, ms, id) => new Promise(r => { const a = scrollY, s = performance.now(); const f = t => { if (id !== run) return r(false); const p = clamp((t - s) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; at(a + (y - a) * e); p < 1 ? requestAnimationFrame(f) : r(true); }; requestAnimationFrame(f); });
  const topOf = s => $(s).getBoundingClientRect().top + scrollY;
  const stop = () => { run++; btn.classList.remove('on'); btn.textContent = btn.dataset.off; btn.setAttribute('aria-pressed', 'false'); };
  async function tour() {
    const id = ++run; btn.classList.add('on'); btn.textContent = btn.dataset.on; btn.setAttribute('aria-pressed', 'true');
    const S = []; for (const [p, ms, w] of [[.235, 5200, 900], [.475, 5600, 1000], [.705, 5200, 1100], [.985, 6200, 1300]]) S.push(() => glide(filmY(p), ms, id), () => wait(w, id));
    S.push(() => glide(topOf('#projects'), 2200, id), () => wait(900, id), () => glide(topOf('#cap') - innerHeight * .3, 9000, id), () => glide(topOf('#cap') + $('#cap').offsetHeight - innerHeight, 6500, id), () => wait(900, id), () => glide(topOf('#services'), 2000, id), () => wait(500, id));
    S.push(async () => { const ch = cards[0].offsetHeight, pk = parseInt(getComputedStyle($('.deck')).getPropertyValue('--pk')) || 0, y0 = topOf('.deck'); for (let k = 0; k < 5; k++) if (!await glide(y0 - 18 + k * (ch + 40 - pk), k ? 1700 : 600, id) || !await wait(900, id)) return false; return true; });
    S.push(() => glide(topOf('#why') - 30, 1800, id), () => wait(1300, id), () => glide(topOf('#voices') - 120, 1800, id), () => wait(900, id), () => glide(topOf('#end'), 2400, id), () => wait(3000, id));
    for (const s of S) if (!await s()) return; if (id === run) { stop(); window.__tourDone = true; }
  }
  btn.addEventListener('click', async () => { if (btn.classList.contains('on')) return stop(); if (scrollY > 4) { at(0); await new Promise(r => setTimeout(r, 1200)); } tour(); });
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => btn.classList.contains('on') && stop(), { passive: true });
  addEventListener('keydown', e => { if (btn.classList.contains('on') && e.target !== btn && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Escape', 'Home', 'End'].includes(e.key)) stop(); });
  addEventListener('scroll', () => btn.classList.toggle('off', scrollY > vh * .6 && !btn.classList.contains('on')), { passive: true });
  window.__tour = tour;
})();
