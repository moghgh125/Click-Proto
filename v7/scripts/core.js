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

  /* Touch screens: a flick can carry the page across several scenes at once. When the scroll comes to rest
     inside a pinned section, ease to the nearest complete scene, so every stop shows a finished picture. */
  const stops = [];
  const settleTo = (el, points) => stops.push({ el, points });
  settleTo.update = (el, points) => { const s = stops.find(x => x.el === el); if (s) s.points = points; };
  if (motion && matchMedia('(pointer:coarse)').matches) {
    let finger = false, timer = 0, busy = false, from = null;
    const where = () => { for (const { el, points } of stops) { const r = el.getBoundingClientRect(); if (r.top <= 1 && r.bottom >= innerHeight * .5) return { el, p: -r.top / span(el) }; } return null; };
    const settle = () => {
      if (finger || busy) return;
      for (const { el, points } of stops) {
        const r = el.getBoundingClientRect(), s = span(el), p = -r.top / s; if (p <= points[0] + .002 || p >= points[points.length - 1] - .002) continue;
        let best = points.reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a);
        // a deliberate small flick moves one scene in its direction, like a gallery
        if (from && from.el === el) { const start = points.reduce((a, b) => Math.abs(b - from.p) < Math.abs(a - from.p) ? b : a), step = points.length > 1 ? points[1] - points[0] : 1, moved = p - from.p;
          if (best === start && Math.abs(moved) > step * .1) { const i = points.indexOf(start) + Math.sign(moved); if (i >= 0 && i < points.length) best = points[i]; } }
        const dy = (best - p) * s;
        if (Math.abs(dy) > 3) { busy = true; scrollTo({ top: scrollY + dy, behavior: 'smooth' }); setTimeout(() => { busy = false; }, 700); }
        from = null;
        return;
      }
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(settle, 'onscrollend' in window ? 400 : 160); };
    addEventListener('touchstart', () => { finger = true; clearTimeout(timer); if (!busy) from = where(); }, { passive: true });
    addEventListener('touchend', () => { finger = false; later(); }, { passive: true });
    addEventListener('touchcancel', () => { finger = false; later(); }, { passive: true });
    addEventListener('scroll', later, { passive: true });
    if ('onscrollend' in window) addEventListener('scrollend', () => { clearTimeout(timer); settle(); });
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
      art.style.setProperty('--k', Math.max(.6, Math.min(1, W / 315)).toFixed(3)); // phones: labels scale with the picture (styles/01-services.css)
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
    // the frame is measured in pixels, so it is measured again whenever the stage changes size in either direction
    // (on phones its height follows the screen: rotation, or a different toolbar state on load)
    let w0 = 0, h0 = 0; new ResizeObserver(() => { if (art.clientWidth === w0 && art.clientHeight === h0 && G.length) return; w0 = art.clientWidth; h0 = art.clientHeight; measure(); apply(cur, true); }).observe(art);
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
