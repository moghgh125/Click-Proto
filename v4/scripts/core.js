/* Shared helpers for the sections after the Hero. No libraries. */
window.CM4 = (() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  const onScroll = [];
  const topOf = e => e.getBoundingClientRect().top + scrollY;
  /* A pinned section scrolls for (its height - its stage height). The stage is 100svh, while innerHeight changes
     when a phone's address bar hides, so the stage is measured rather than the window. */
  const stageOf = e => e.querySelector(':scope>.sv-stage,:scope>.wk-stage,:scope>.ab-stage');
  const span = e => Math.max(1, e.offsetHeight - (stageOf(e)?.offsetHeight || innerHeight));
  const pinP = e => clamp(-e.getBoundingClientRect().top / span(e));
  const yAt = (e, p) => topOf(e) + p * span(e);
  const seen = e => { const b = e.getBoundingClientRect(); return b.bottom > -100 && b.top < innerHeight + 100; };
  const go = y => scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise,.ln.rv,.seen').forEach(e => io.observe(e));

  /* Touch screens: inside a pinned section, one swipe moves exactly one scene, however hard the flick.
     The browser's own scrolling (and its momentum) is held back there: the page follows the finger, and on release
     glides to the next scene, or back to this one after a short, slow swipe. At a section's first or last scene the
     swipe that leaves it is the browser's own again. A fling that runs into a section from outside stops on the
     first scene it meets (or the last, coming up), so no section can be flown past unseen. */
  const stops = [];
  const settleTo = (el, points) => stops.push({ el, points });
  settleTo.update = (el, points) => { const s = stops.find(x => x.el === el); if (s) s.points = points; };
  if (motion && matchMedia('(pointer:coarse)').matches) {
    const html = document.documentElement;
    const ys = s => { const t = topOf(s.el), h = span(s.el); return s.points.map(p => Math.round(t + p * h)); };
    const zone = (y, tol = 4) => { for (const s of stops) { const Y = ys(s); if (y >= Y[0] - tol && y <= Y[Y.length - 1] + tol) return Y; } return null; };
    const near = (Y, y) => Y.reduce((b, v, k) => Math.abs(v - y) < Math.abs(Y[b] - y) ? k : b, 0);
    // An element that scrolls sideways under the finger keeps its own swipe
    const side = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
    // The glide is drawn frame by frame, so the browser's momentum never takes over
    let anim = 0, aim = null, held = false;
    const free = () => { if (held) { held = false; html.style.overflow = ''; } };
    const halt = () => { cancelAnimationFrame(anim); anim = 0; aim = null; free(); };
    const glide = (to, v = 0) => {
      const keep = held; cancelAnimationFrame(anim); held = keep; const from = scrollY, d = to - from; if (Math.abs(d) < 1) { scrollTo(0, to); free(); return; }
      // a faster release makes a shorter glide, so the motion carries on from the finger instead of slowing first
      const T = clamp(Math.abs(d) / Math.max(.9, Math.abs(v)) * 2.2, 320, 680), t0 = performance.now(); aim = to;
      const f = now => { const k = clamp((now - t0) / T), e = 1 - Math.pow(1 - k, 3); scrollTo(0, from + d * e); if (k < 1) anim = requestAnimationFrame(f); else { anim = 0; aim = null; free(); } };
      anim = requestAnimationFrame(f);
    };
    let g = null, fling = false, lastY = scrollY, timer = 0, still = 0;
    addEventListener('touchstart', e => {
      fling = false; clearTimeout(timer);
      if (e.touches.length > 1) { if (g?.mode === 'drag' && !anim) glide(g.Y[g.i]); g = null; return; }
      // pinch-zoomed in: the finger pans the zoomed page, so the browser keeps the gesture
      const y = aim ?? scrollY, Y = (visualViewport?.scale || 1) > 1.02 ? null : zone(y), t = e.touches[0]; halt();
      // a new swipe during a glide counts from the scene the glide was going to
      g = { x: t.clientX, y: t.clientY, top: scrollY, Y, i: Y ? near(Y, y) : -1, mode: Y ? 'wait' : 'free', moved: false, track: [[t.clientY, e.timeStamp]] };
    }, { passive: true });
    addEventListener('touchmove', e => {
      if (!g) return; const t = e.touches[0], dy = t.clientY - g.y, dx = t.clientX - g.x;
      if (Math.abs(dy) > 2 || Math.abs(dx) > 2) g.moved = true;
      if (g.mode === 'wait') {
        if (!dy && !dx) return;
        const fwd = dy < 0, last = g.Y.length - 1;
        // leaving the section from its first or last scene, or swiping inside a sideways list: the browser's own scroll
        if ((Math.abs(dx) > Math.abs(dy) && side(e.target)) || (fwd && g.i === last && g.top >= g.Y[last] - 4) || (!fwd && g.i === 0 && g.top <= g.Y[0] + 4)) { g.mode = 'free'; return; }
        g.mode = 'drag';
      }
      if (g.mode !== 'drag') return;
      e.preventDefault();
      const lo = g.Y[Math.max(0, g.i - 1)], hi = g.Y[Math.min(g.Y.length - 1, g.i + 1)];
      scrollTo(0, clamp(g.top - dy, lo, hi));
      g.track.push([t.clientY, e.timeStamp]); while (g.track.length > 2 && e.timeStamp - g.track[0][1] > 110) g.track.shift();
    }, { passive: false });
    const end = () => {
      if (!g) return; const G = g; g = null;
      if (G.mode === 'drag') {
        const Y = G.Y, d = scrollY - Y[G.i], a = G.track[0], b = G.track[G.track.length - 1];
        const v = b[1] > a[1] ? -(b[0] - a[0]) / (b[1] - a[1]) : 0, step = Math.abs(Y[Math.min(Y.length - 1, G.i + 1)] - Y[Math.max(0, G.i - 1)]) / 2 || innerHeight / 2;
        // a quick flick goes the way it was flicked; a slow drag goes on once it has passed a sixth of the way
        const dir = Math.abs(v) > .25 ? Math.sign(v) : Math.abs(d) > step / 6 ? Math.sign(d) : 0;
        glide(Y[clamp(G.i + dir, 0, Y.length - 1)], v);
      } else if (G.mode === 'wait') { if (Math.abs(scrollY - G.Y[G.i]) > 2) glide(G.Y[G.i]); }
      else if (G.moved) fling = true;
    };
    addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });
    // Momentum from a swipe outside the sections: stop it on the first scene of the section it runs into
    // the browser's scrolling stays paused until the page rests on the scene, or the momentum would carry on afterwards
    const brake = to => { held = true; html.style.overflow = 'hidden'; glide(to); };
    // Anything else that leaves the page between two scenes (a resize, a stopped glide) finishes on the nearest one
    const settle = () => { if (g || anim) return; const Y = zone(scrollY, 0); if (!Y) return; const i = near(Y, scrollY); if (Math.abs(scrollY - Y[i]) > 3) glide(Y[i]); };
    addEventListener('scroll', () => {
      const y = scrollY;
      if (fling && !anim && !g) for (const s of stops) {
        const Y = ys(s), a = Y[0], b = Y[Y.length - 1];
        if (Math.abs(y - lastY) > innerHeight * 1.6) break; // a jump (a link, a refresh), not momentum
        if (lastY < a - 2 && y >= a) { fling = false; brake(a); break; }
        if (lastY > b + 2 && y <= b) { fling = false; brake(b); break; }
      }
      lastY = y; clearTimeout(timer); if (!g && !anim) timer = setTimeout(settle, 220);
      // momentum is watched until the page has been still for a while: a busy phone can pause a frame for a moment
      clearTimeout(still); still = setTimeout(() => { fling = false; }, 700);
    }, { passive: true });
  }
  /* Frame morph for a scene stage. Each scene's box is read from the CSS variables (--x --y --w --h --rd --bz --hx --hy)
     through an invisible probe, turned into pixels, and applied as a clip-path, a shadow transform and a cursor transform. */
  const morph = root => {
    const art = $('.sv-art', root), mf = $('.mf', art), hand = $('.hand', art); let G = [], cur = 0;
    let sh = $('.mf-sh', art); if (!sh) { sh = document.createElement('i'); sh.className = 'mf-sh'; sh.setAttribute('aria-hidden', 'true'); art.prepend(sh); }
    const probe = document.createElement('i'); probe.hidden = true; probe.className = root.className; root.append(probe);
    const px = (v, s) => /%$/.test(v.trim()) ? parseFloat(v) / 100 * s : parseFloat(v) || 0;
    const corners = (rd, w, h, cut = 0) => { const [a, b] = rd.split('/'), H = a.trim().split(/\s+/), V = (b || a).trim().split(/\s+/), f = (t, s) => Math.max(0, px(t, s) - cut).toFixed(1) + 'px'; return H.map(t => f(t, w)).join(' ') + ' / ' + V.map(t => f(t, h)).join(' '); };
    const measure = () => {
      const W = art.clientWidth, H = art.clientHeight, ly = $$('.ly', mf);
      G = ly.map((_, i) => { probe.dataset.scene = i; const cs = getComputedStyle(probe), g = n => cs.getPropertyValue(n).trim() || '0';
        return { x: px(g('--x'), W), y: px(g('--y'), H), w: px(g('--w'), W), h: px(g('--h'), H), b: parseFloat((g('--bz').match(/0 0 0 ([\d.]+)px/) || [])[1] || 0), rd: g('--rd'), hx: px(g('--hx'), W), hy: px(g('--hy'), H) }; });
      ly.forEach((l, i) => { const s = G[i]; Object.assign(l.style, { inset: 'auto', left: s.x + s.b + 'px', top: s.y + s.b + 'px', width: s.w - 2 * s.b + 'px', height: s.h - 2 * s.b + 'px', borderRadius: corners(s.rd, s.w, s.h, s.b) }); });
    };
    const apply = (i, instant) => {
      cur = i; const s = G[i]; if (!s) return; const W = art.clientWidth || 1, H = art.clientHeight || 1, sx = s.w / W, sy = s.h / H;
      if (instant) [mf, sh, hand].forEach(e => { e.style.transition = 'none'; });
      mf.style.clipPath = `inset(${s.y}px ${W - s.x - s.w}px ${H - s.y - s.h}px ${s.x}px round ${corners(s.rd, s.w, s.h)})`;
      mf.style.backgroundColor = s.b ? '#151a2b' : '#fff';
      sh.style.transform = `translate(${s.x}px,${s.y}px) scale(${sx},${sy})`;
      const [a, b] = corners(s.rd, s.w, s.h).split(' / '); sh.style.borderRadius = a.split(' ').map(t => parseFloat(t) / sx + 'px').join(' ') + ' / ' + b.split(' ').map(t => parseFloat(t) / sy + 'px').join(' ');
      hand.style.transform = `translate(${s.hx}px,${s.hy}px)`;
      if (instant) { void mf.offsetWidth; [mf, sh, hand].forEach(e => { e.style.transition = ''; }); }
    };
    let w0 = 0; new ResizeObserver(() => { if (art.clientWidth === w0 && G.length) return; w0 = art.clientWidth; measure(); apply(cur, true); }).observe(art);
    measure();
    return { measure, apply };
  };
  /* Warm-up: once the page (and the Hero) has loaded, fetch every section's images in page order, three at a time,
     so they are already there when the visitor scrolls to them. Skipped when the visitor asked to save data. */
  addEventListener('load', () => {
    const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    const queue = $$('img[loading=lazy]').filter(i => !i.complete);
    // always the image nearest to where the visitor is now, so a fast scroll is served first
    const dist = i => { const r = (i.getBoundingClientRect().height ? i : i.closest('section') || i).getBoundingClientRect(); return r.top > innerHeight ? r.top - innerHeight : r.bottom < 0 ? -r.bottom : 0; };
    const pick = () => { let b = -1, bd = Infinity; queue.forEach((i, k) => { const d = dist(i); if (d < bd) { bd = d; b = k; } }); return b < 0 ? null : queue.splice(b, 1)[0]; };
    const next = () => { const i = pick(); if (!i) return; if (i.complete) return next(); const done = () => { i.removeEventListener('load', done); i.removeEventListener('error', done); next(); }; i.addEventListener('load', done); i.addEventListener('error', done); i.loading = 'eager'; };
    setTimeout(() => { for (let k = 0; k < 3; k++) next(); }, 300);
  });
  /* Footer: on phones the link groups fold, so the contact buttons and details are not pushed far down; on wider screens they stay open */
  const narrow = matchMedia('(max-width:900px)');
  const fold = () => $$('.f-g').forEach(d => { d.open = !narrow.matches; });
  fold(); narrow.addEventListener('change', fold);
  $$('.f-g summary').forEach(x => x.addEventListener('click', e => { if (!narrow.matches) e.preventDefault(); }));
  $$('.f-up').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); }));
  return { $, $$, motion, clamp, lerp, smooth, onScroll, topOf, span, pinP, yAt, seen, go, io, settleTo, morph };
})();
