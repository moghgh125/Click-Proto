/* Detail pages. products/<id>.html, announcements/<id>.html and news/<id>.html arrive with their content already in the HTML.
   item.html draws an item published in the trial panel (one browser only), and forwards old links to the item's own page.
   The opening: the frame opens from the cursor's click, the title rises from its mask, the details follow. */
(() => {
  const { $, $$, motion, io } = window.CM4, cat = window.CM4.cat, OUT = 'cubic-bezier(.16,1,.3,1)';
  const slot = $('.it-slot');
  if (slot) {
    const id = new URLSearchParams(location.search).get('id'), it = id && cat.find(id);
    if (it && !it.trial) { location.replace(cat.url(it) + location.hash); return; }
    if (!it) { $('.it-none').hidden = false; document.title = 'غير موجود | كليك آند مور'; return; }
    slot.outerHTML = window.itemView(it, cat, $('template.cur')?.innerHTML || '');
    document.title = `${it.title} | كليك آند مور`;
    // Mark its section in the navbar, as the static pages do
    $$('.head .nav a, .menu nav a').forEach(a => { if (a.getAttribute('href') === cat.list(cat.kind(it))) a.setAttribute('aria-current', 'page'); });
  }
  const art = $('.it'); if (!art) return;
  const k = art.dataset.type, title = $('.it-title').textContent;
  // The order form below opens on this product (07-end.js reads this; it is loaded after this script)
  if (k === 'product') window.CM4.orderPreset = { item: title };
  $$('.it .rise, .it .steps, .it .chk').forEach(e => io.observe(e));

  /* Share */
  const page = location.href.split('#')[0], toast = $('.toast'); let tt;
  const say = s => { toast.textContent = s; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };
  $('.sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${title}\n${page}`);
  $('.sh-copy').addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title, url: page }); } catch { } return; }
    try { await navigator.clipboard.writeText(page); say('نُسخ الرابط'); } catch { say(page); }
  });

  /* Opening */
  if (!motion) return;
  const pic = $('.it-pic'), sh = $('.it-sh'), hand = $('.it-art .hand'), push = $('.it-art .push'), copy = $$('.it-copy > :not(h1), .it-copy h1 .mk > span');
  // Arriving from a card in a browser with cross-page transitions, the picture glides in; otherwise it opens from the cursor
  const glided = 'onpagereveal' in window && document.referrer && new URL(document.referrer, location.href).origin === location.origin && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  copy.forEach((e, n) => e.animate(e.matches('.mk > span') ? [{ transform: 'translate3d(0,108%,0)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 120 + n * 70, easing: OUT, fill: 'backwards' }));
  if (!glided) {
    pic.animate([{ clipPath: 'circle(0% at 30% 72%)' }, { clipPath: 'circle(150% at 30% 72%)' }], { duration: 1200, delay: 380, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    $('img', pic).animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 1600, delay: 380, easing: OUT, fill: 'backwards' });
    sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 700, fill: 'backwards' });
  }
  hand.animate([{ opacity: 0, transform: 'translate3d(-60px,60px,0) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 100, easing: OUT, fill: 'backwards' });
  setTimeout(() => hand.classList.add('tap'), 640);
  push.animate([{ opacity: 0, transform: 'translate3d(0,24px,0) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 1150, easing: OUT, fill: 'backwards' });
})();
