/* Scene engine for .sn blocks: same behaviour as 01 Services.
   CM4.scenes(block, () => [{ bg, ink, green }, ...], section) returns { refresh } for blocks whose content changes. */
window.CM4.scenes = (sn, colours, section) => {
  const { $, $$, motion, go, yAt, pinP, seen, onScroll, settleTo } = window.CM4; const stop = { el: sn, points: [] }; let added = false; let cur = -1, art, ly, st, nb, hand, C, mo;
  const set = i => {
    if (i === cur) return; const first = cur < 0; cur = i; const c = C[i];
    sn.dataset.scene = i; mo.apply(i, first); const nv = $('.sv-nav', sn); if (nv) nv.dataset.at = `${i + 1} / ${C.length}`; sn.style.setProperty('--bg', c.bg); sn.style.setProperty('--fg', c.ink === 'light' ? '#fff' : '#272E4A'); sn.style.setProperty('--sub', c.ink === 'light' ? '#C9CEDB' : c.green ? '#272E4A' : '#4A5068'); sn.toggleAttribute('data-green', !!c.green);
    [art, ly, st].forEach(l => l.forEach((x, k) => x.classList.toggle('on', k === i)));
    art.forEach((x, k) => { x.inert = k !== i; }); nb.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (!first) { hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); }
  };
  const refresh = () => {
    C = colours(); cur = -1; art = $$('.sv-list article', sn); ly = $$('.ly', sn); st = $$('.st', sn); nb = $$('.sv-nav button', sn); hand = $('.hand', sn); if (mo) mo.measure(); else mo = window.CM4.morph(sn); sn.style.setProperty('--n', C.length); const pts = C.map((_, i) => (i + .5) / C.length); if (!added) { added = true; settleTo(sn, pts); } else window.CM4.settleTo.update?.(sn, pts);
    nb.forEach((b, i) => b.addEventListener('click', () => { if (motion) go(yAt(sn, (i + .5) / C.length)); else set(i); }));
    set(motion ? Math.min(C.length - 1, Math.floor(pinP(sn) * C.length)) : 0);
  };
  refresh();
  onScroll.push(() => {
    if (!seen(sn)) { if (section.dataset.ink) section.dataset.ink = ''; return; }
    if (motion) set(Math.min(C.length - 1, Math.floor(pinP(sn) * C.length)));
    const b = sn.getBoundingClientRect(), mid = innerHeight / 2; section.dataset.ink = b.top <= mid && b.bottom > mid ? C[cur].ink || '' : '';
  });
  return { refresh };
};
