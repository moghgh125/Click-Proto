/* Shared helpers (ported from V4 scripts/core.js). No libraries.
   pinned-section maths, smooth jumps, touch "one swipe = one scene", the frame morph, and image warm-up. */
window.CM = (() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  const onScroll = [];
  const topOf = e => e.getBoundingClientRect().top + scrollY;
  // A pinned block scrolls for (its height - its stage height). The stage is measured, not the window,
  // because a phone's address bar changes innerHeight while 100svh stays put.
  const stageOf = e => e.querySelector(':scope>.sv-stage,:scope>.wk-stage');
  const span = e => Math.max(1, e.offsetHeight - (stageOf(e)?.offsetHeight || innerHeight));
  const pinP = e => clamp(-e.getBoundingClientRect().top / span(e));
  const yAt = (e, p) => topOf(e) + p * span(e);
  const seen = e => { const b = e.getBoundingClientRect(); return b.bottom > -100 && b.top < innerHeight + 100; };
  const go = y => scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });

  /* Touch screens: inside a pinned block one swipe moves exactly one scene (V4 behaviour). */
  const stops = [];
  const settleTo = (el, points) => stops.push({ el, points });
  if (motion && matchMedia('(pointer:coarse)').matches) {
    const html = document.documentElement;
    const ys = s => { const t = topOf(s.el), h = span(s.el); return s.points.map(p => Math.round(t + p * h)); };
    const zone = (y, tol = 4) => { for (const s of stops) { const Y = ys(s); if (y >= Y[0] - tol && y <= Y[Y.length - 1] + tol) return Y; } return null; };
    const near = (Y, y) => Y.reduce((b, v, k) => Math.abs(v - y) < Math.abs(Y[b] - y) ? k : b, 0);
    const side = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
    let anim = 0, aim = null, held = false;
    const free = () => { if (held) { held = false; html.style.overflow = ''; } };
    const halt = () => { cancelAnimationFrame(anim); anim = 0; aim = null; free(); };
    const glide = (to, v = 0) => {
      const keep = held; cancelAnimationFrame(anim); held = keep; const from = scrollY, d = to - from; if (Math.abs(d) < 1) { scrollTo(0, to); free(); return; }
      const T = clamp(Math.abs(d) / Math.max(.9, Math.abs(v)) * 2.2, 320, 680), t0 = performance.now(); aim = to;
      const f = now => { const k = clamp((now - t0) / T), e = 1 - Math.pow(1 - k, 3); scrollTo(0, from + d * e); if (k < 1) anim = requestAnimationFrame(f); else { anim = 0; aim = null; free(); } };
      anim = requestAnimationFrame(f);
    };
    let g = null, fling = false, lastY = scrollY, timer = 0, still = 0;
    addEventListener('touchstart', e => {
      fling = false; clearTimeout(timer);
      if (e.touches.length > 1) { if (g?.mode === 'drag' && !anim) glide(g.Y[g.i]); g = null; return; }
      const y = aim ?? scrollY, Y = (visualViewport?.scale || 1) > 1.02 ? null : zone(y), t = e.touches[0]; halt();
      g = { x: t.clientX, y: t.clientY, top: scrollY, Y, i: Y ? near(Y, y) : -1, mode: Y ? 'wait' : 'free', moved: false, track: [[t.clientY, e.timeStamp]] };
    }, { passive: true });
    addEventListener('touchmove', e => {
      if (!g) return; const t = e.touches[0], dy = t.clientY - g.y, dx = t.clientX - g.x;
      if (Math.abs(dy) > 2 || Math.abs(dx) > 2) g.moved = true;
      if (g.mode === 'wait') {
        if (!dy && !dx) return;
        const fwd = dy < 0, last = g.Y.length - 1;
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
        const dir = Math.abs(v) > .25 ? Math.sign(v) : Math.abs(d) > step / 6 ? Math.sign(d) : 0;
        glide(Y[clamp(G.i + dir, 0, Y.length - 1)], v);
      } else if (G.mode === 'wait') { if (Math.abs(scrollY - G.Y[G.i]) > 2) glide(G.Y[G.i]); }
      else if (G.moved) fling = true;
    };
    addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });
    const brake = to => { held = true; html.style.overflow = 'hidden'; glide(to); };
    const settle = () => { if (g || anim) return; const Y = zone(scrollY, 0); if (!Y) return; const i = near(Y, scrollY); if (Math.abs(scrollY - Y[i]) > 3) glide(Y[i]); };
    addEventListener('scroll', () => {
      const y = scrollY;
      if (fling && !anim && !g) for (const s of stops) {
        const Y = ys(s), a = Y[0], b = Y[Y.length - 1];
        if (Math.abs(y - lastY) > innerHeight * 1.6) break;
        if (lastY < a - 2 && y >= a) { fling = false; brake(a); break; }
        if (lastY > b + 2 && y <= b) { fling = false; brake(b); break; }
      }
      lastY = y; clearTimeout(timer); if (!g && !anim) timer = setTimeout(settle, 220);
      clearTimeout(still); still = setTimeout(() => { fling = false; }, 700);
    }, { passive: true });
  }

  /* Frame morph (V4): each scene's box is read from CSS variables (--x --y --w --h --rd --bz --hx --hy) through a hidden probe,
     and applied as a clip-path, a shadow transform and a cursor transform, so a scene change costs no layout. */
  const morph = root => {
    const art = $('.sv-art', root), mf = $('.mf', art), hand = $('.hand', art); let G = [], cur = 0;
    const sh = document.createElement('i'); sh.className = 'mf-sh'; sh.setAttribute('aria-hidden', 'true'); art.prepend(sh);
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
      mf.style.backgroundColor = s.b ? '#10131f' : '#fff';
      sh.style.transform = `translate(${s.x}px,${s.y}px) scale(${sx},${sy})`;
      const [a, b] = corners(s.rd, s.w, s.h).split(' / '); sh.style.borderRadius = a.split(' ').map(t => parseFloat(t) / sx + 'px').join(' ') + ' / ' + b.split(' ').map(t => parseFloat(t) / sy + 'px').join(' ');
      hand.style.transform = `translate(${s.hx}px,${s.hy}px)`;
      if (instant) { void mf.offsetWidth; [mf, sh, hand].forEach(e => { e.style.transition = ''; }); }
    };
    let w0 = 0; new ResizeObserver(() => { if (art.clientWidth === w0 && G.length) return; w0 = art.clientWidth; measure(); apply(cur, true); }).observe(art);
    measure();
    return { measure, apply };
  };

  /* Toast */
  let tt; const toast = t => { const el = $('.toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3400); };
  const tap = el => { el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); };

  /* Cursor marks: every [data-cur] gets the brand cursor */
  $$('[data-cur]').forEach(e => e.insertAdjacentHTML('beforeend', window.CM_MARKS.cur));

  /* Warm-up: after load, fetch the lazy images nearest to the visitor first, three at a time */
  addEventListener('load', () => {
    const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    const queue = $$('img[loading=lazy]').filter(i => !i.complete);
    const dist = i => { const r = (i.getBoundingClientRect().height ? i : i.closest('section') || i).getBoundingClientRect(); return r.top > innerHeight ? r.top - innerHeight : r.bottom < 0 ? -r.bottom : 0; };
    const pick = () => { let b = -1, bd = Infinity; queue.forEach((i, k) => { const d = dist(i); if (d < bd) { bd = d; b = k; } }); return b < 0 ? null : queue.splice(b, 1)[0]; };
    const next = () => { const i = pick(); if (!i) return; if (i.complete) return next(); const done = () => { i.removeEventListener('load', done); i.removeEventListener('error', done); next(); }; i.addEventListener('load', done); i.addEventListener('error', done); i.loading = 'eager'; };
    setTimeout(() => { for (let k = 0; k < 3; k++) next(); }, 300);
  });

  return { $, $$, motion, clamp, lerp, smooth, onScroll, topOf, span, pinP, yAt, seen, go, settleTo, morph, toast, tap };
})();
