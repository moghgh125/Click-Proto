/* 04 New (from V4 02-new.js): notice strip, filter tabs with a sliding pill and the tapping cursor,
   a shelf of cards that rearranges instead of blinking. Cards use V2's look (css/sections.css).
   Data: data/items.js (suggested content, as in V4). Detail pages are not built yet, so card links show a note. */
(() => {
  const { $, $$, motion, tap } = window.CM, nw = $('#new'); if (!nw) return;
  const T = { product: 'منتج', notice: 'إعلان', news: 'خبر' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = d => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? '' : new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }).format(t); };
  const items = [...(window.CM_ITEMS || [])].sort((a, b) => b.date.localeCompare(a.date));
  const AW = '<i class="arrow"></i>';
  const card = it => {
    const k = T[it.type] ? it.type : 'product', name = esc(it.title);
    const acts = k === 'product'
      ? `<a class="btn dk" href="#request" data-item="${name}">اطلب الآن${AW}</a><a class="link" href="#" data-soon="${name}">التفاصيل<span class="sr">: ${name}</span>${AW}</a>`
      : `<a class="link" href="#" data-soon="${name}">${k === 'news' ? 'اقرأ الخبر' : 'اقرأ الإعلان'}<span class="sr">: ${name}</span>${AW}</a>`;
    return `<li class="cd ${k}" data-k="${k}"><a class="cd-pic" href="#" data-soon="${name}" tabindex="-1" aria-hidden="true"><img src="${esc(it.image)}" loading="lazy" alt=""></a><div class="cd-t"><p class="cd-k"><b>${esc(it.category || T[k])}</b><time datetime="${esc(it.date)}">${when(it.date)}</time></p><h3><a href="#" data-soon="${name}">${name}</a></h3><p>${esc(it.summary)}</p><div class="acts">${acts}</div></div></li>`;
  };

  // Notice strip: the newest announcement
  const n = items.find(i => i.type === 'notice'), strip = $('.nw-notice', nw);
  strip.hidden = !n; if (n) { $('a', strip).textContent = n.title; $('a', strip).dataset.soon = n.title; $('time', strip).textContent = when(n.date); }

  const shelf = $('.nw-shelf', nw), tabs = $$('.nw-tabs button', nw), prev = $('.prev', nw), next = $('.next', nw);
  shelf.innerHTML = items.map(card).join('');
  let type = '';
  const match = c => !type || c.dataset.k === type;
  const edge = () => { const x = Math.abs(shelf.scrollLeft), m = shelf.scrollWidth - shelf.clientWidth - 4; prev.disabled = x < 4; next.disabled = x >= m; };
  shelf.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); edge();
  const step = d => shelf.scrollBy({ left: -d * (($('.cd:not([hidden])', shelf) || shelf).offsetWidth + 24), behavior: motion ? 'smooth' : 'auto' });
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));

  /* Filters: the pill slides to the chosen tab, the cursor taps it, the cards rearrange */
  const bar = $('.nw-tabs', nw), hand = $('.hand', bar), OUT = 'cubic-bezier(.16,1,.3,1)'; let run = 0;
  const pill = t => {
    const b = tabs.find(x => x.dataset.t === type), s = bar.style; if (!b) return;
    s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px');
    s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .16 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .7 + 'px');
    if (t) tap(hand);
  };
  const allLink = $('.nw-all-link', nw), ALL = { '': 'كل المنتجات', product: 'كل المنتجات', notice: 'كل الإعلانات', news: 'كل الأخبار' };
  const mark = t => { type = t; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); allLink.firstChild.textContent = ALL[t]; allLink.dataset.soon = ALL[t].replace('كل ', ''); };
  const reveal = (c, i) => {
    c.animate([{ opacity: 0, transform: 'translate3d(-80px,30px,0)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: i * 95, easing: OUT, fill: 'backwards' });
    const p = $('.cd-pic', c); p.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1200, delay: 80 + i * 95, easing: OUT, fill: 'backwards' });
    $('img', p).animate([{ transform: 'scale(1.2)' }, { transform: 'none' }], { duration: 1600, delay: 80 + i * 95, easing: OUT, fill: 'backwards' });
    [...$('.cd-t', c).children].forEach((x, q) => x.animate([{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 260 + i * 95 + q * 60, easing: OUT, fill: 'backwards' }));
  };
  const sift = async t => {
    if (t === type) return; mark(t); pill(true); const id = ++run, cards = $$('.cd', shelf);
    if (!motion || !shelf.classList.contains('in')) { cards.forEach(c => { c.hidden = !match(c); }); edge(); return; }
    cards.forEach(c => c.getAnimations({ subtree: true }).forEach(a => a.cancel()));
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
    leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.9)' }], { duration: 300, delay: i * 35, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
    if (leave.length) await new Promise(r => setTimeout(r, 300 + leave.length * 35));
    if (id !== run) return;
    cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); shelf.scrollTo({ left: 0, behavior: 'instant' }); edge();
    let q = 0; cards.filter(c => !c.hidden).forEach((c, i) => {
      const b = before.get(c); if (!b) return reveal(c, q++);
      const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
      if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 800, delay: i * 40, easing: OUT, fill: 'backwards' });
    });
  };
  tabs.forEach(b => b.addEventListener('click', () => sift(b.dataset.t)));
  pill(); addEventListener('resize', () => pill()); document.fonts?.ready.then(() => pill());

  /* First sight of the shelf */
  new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); shelf.classList.add('in'); if (!motion) return; $$('.cd', shelf).forEach(reveal); setTimeout(() => pill(true), 700); }), { threshold: .12 }).observe(shelf);
})();
