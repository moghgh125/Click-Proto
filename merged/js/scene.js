/* Scene engine (V4 motion) driving V2 rows: 03 Services and 07 Why.
   Scroll through the pinned block picks one step; the step's row opens (V2 accordion), the background changes,
   the frame reshapes, its picture and satellites change, and the cursor taps. A click on a row scrolls to its step. */
(() => {
  const { $, $$, motion, go, yAt, pinP, seen, onScroll, settleTo, morph, tap } = window.CM;
  const scene = (sn, colours) => {
    const rows = $$('[data-step]', sn), ly = $$('.ly', sn), st = $$('.st', sn), nb = $$('.sv-nav button', sn), hand = $('.sv-art .hand', sn), n = rows.length;
    sn.style.setProperty('--n', n);
    const mo = morph(sn); let cur = -1;
    const set = i => {
      if (i === cur) return; const first = cur < 0; cur = i; const c = colours[i];
      sn.dataset.scene = i; mo.apply(i, first);
      sn.style.setProperty('--bg', c.bg); sn.dataset.ink = c.ink || ''; sn.toggleAttribute('data-green', !!c.green);
      [rows, ly, st].forEach(l => l.forEach((x, k) => x.classList.toggle('on', k === i)));
      rows.forEach((r, k) => { $('.hdr', r).setAttribute('aria-expanded', k === i); $('.more', r).inert = k !== i; });
      nb.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      if (!first) tap(hand);
    };
    const jump = i => { if (motion) go(yAt(sn, (i + .5) / n)); else set(i); };
    rows.forEach((r, i) => $('.hdr', r).addEventListener('click', () => jump(i)));
    nb.forEach((b, i) => b.addEventListener('click', () => jump(i)));
    settleTo(sn, Array.from({ length: n }, (_, i) => (i + .5) / n));
    set(0);
    if (motion) onScroll.push(() => { if (seen(sn)) set(Math.min(n - 1, Math.floor(pinP(sn) * n))); });
    return { jump };
  };

  const svc = $('.svc-sn');
  if (svc) {
    const s = scene(svc, [{ bg: '#F3F5F9' }, { bg: '#E9EEF5' }, { bg: '#EAF0E1' }, { bg: '#151A2E', ink: 'light' }, { bg: '#EEF0F5' }, { bg: '#8FB955', green: true }, { bg: '#E6EBF3' }]);
    // "تفاصيل القدرة" in 02 Capabilities opens the matching service
    $$('[data-svc-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); s.jump(+a.dataset.svcGo); }));
  }
  const why = $('.why-sn');
  if (why) scene(why, [{ bg: '#FFFFFF' }, { bg: '#151A2E', ink: 'light' }, { bg: '#8FB955', green: true }, { bg: '#F3F5F9' }, { bg: '#EAF0E1' }]);
})();
