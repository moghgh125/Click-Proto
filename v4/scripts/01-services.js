/* 01 Services: scroll (or the index) sets one scene; CSS does the morph */
(() => {
  const { $, $$, motion, go, topOf, pinP, seen, onScroll } = window.CM4, sv = $('#services'); if (!sv) return;
  const n = 7, art = $$('.sv-list article', sv), ly = $$('.ly', sv), st = $$('.st', sv), nb = $$('.sv-nav button', sv), hand = $('.hand', sv); let cur = 0;
  const set = i => {
    if (i === cur) return; cur = i; sv.dataset.scene = i; sv.dataset.ink = i === 3 ? 'light' : '';
    [art, ly, st].forEach(l => l.forEach((x, k) => x.classList.toggle('on', k === i)));
    art.forEach((x, k) => { x.inert = k !== i; }); nb.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap');
  };
  art.forEach((x, k) => { x.inert = k > 0; });
  nb.forEach((b, i) => b.addEventListener('click', () => { if (motion) go(topOf(sv) + (i + .5) / n * (sv.offsetHeight - innerHeight)); else set(i); }));
  if (motion) onScroll.push(() => { if (seen(sv)) set(Math.min(n - 1, Math.floor(pinP(sv) * n))); });
})();
