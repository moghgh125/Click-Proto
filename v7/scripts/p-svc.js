/* Services pages. The list: each tile's scene wakes when it comes into view, and the cursor taps on hover.
   One service: the frame opens from the cursor's click, the title rises, the scene's labels arrive, and the
   order form below opens on this service. */
(() => {
  const { $, $$, motion } = window.CM4, OUT = 'cubic-bezier(.16,1,.3,1)', main = $('.ps'); if (!main) return;
  const tap = h => { if (!h) return; h.classList.remove('tap'); void h.offsetWidth; h.classList.add('tap'); };
  const wake = (art, wait) => setTimeout(() => { $('.st', art)?.classList.add('on'); tap($('.hand', art)); }, motion ? wait : 0);
  if (main.dataset.form) window.CM4.orderPreset = { service: main.dataset.form };

  /* List */
  const tiles = $$('.svt');
  if (tiles.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); wake($('.sp-art', e.target), 500); }), { threshold: .35 });
    tiles.forEach(t => io.observe(t));
    if (matchMedia('(hover:hover)').matches) tiles.forEach(t => t.addEventListener('pointerenter', () => tap($('.hand', t))));
    return;
  }

  /* One service */
  const art = $('.sp-hero .sp-art'); if (!art) return;
  if (!motion) { $('.st', art)?.classList.add('on'); return; }
  const frame = $('.mf', art), sh = $('.sp-sh', art), hand = $('.hand', art), copy = $$('.sp-copy > :not(h1), .sp-copy h1 .mk > span');
  copy.forEach((e, n) => e.animate(e.matches('.mk > span') ? [{ transform: 'translate3d(0,108%,0)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 120 + n * 70, easing: OUT, fill: 'backwards' }));
  const hx = getComputedStyle(art).getPropertyValue('--hx').trim() || '40%', hy = getComputedStyle(art).getPropertyValue('--hy').trim() || '60%';
  frame.animate([{ clipPath: `circle(0% at ${hx} ${hy})` }, { clipPath: `circle(150% at ${hx} ${hy})` }], { duration: 1200, delay: 420, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
  sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 800, fill: 'backwards' });
  hand.animate([{ opacity: 0, transform: 'translate3d(-60px,60px,0) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 100, easing: OUT, fill: 'backwards' });
  wake(art, 1150); setTimeout(() => tap(hand), 640);
})();
