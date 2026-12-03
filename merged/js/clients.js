/* 08 Clients (V4 06-clients.js, in V2 dress). A logo opens that client's story: the logo flies into the panel,
   the client's tint washes in from the side of the logo, the words of the quote arrive one by one.
   Testimonials are empty on purpose (as in V4): fill quote and by only after the client approves.
   Names, sectors and services are from clickandmore.sa/portfolio. */
(() => {
  const { $, $$, motion, tap } = window.CM, sec = $('#clients'), wall = $('.cl-wall', sec), box = $('.cl-story', sec); if (!wall) return;
  const C = [
    ['c-rawafd.webp', 'روافد نجد', 'الاستقدام', 'موقع، ERP، لوحة تحكم'], ['c-tafarrod.webp', 'التفرد', 'الاستقدام', 'موقع، ERP، لوحة تحكم'], ['c-basket.webp', 'دار السلال', 'الصناعة', 'موقع، إدخال بيانات'],
    ['logo-alghara.webp', 'مركز الغراء', 'الفروسية', 'موقع، واجهة وتجربة'], ['c-platinum.webp', 'بلاتنيوم الشرقية', 'الاستقدام', 'موقع، ERP، SEO'], ['c-mawten.webp', 'موطن', 'الاستقدام', 'موقع، دفع إلكتروني، SEO'],
    ['logo-alassi.webp', 'العاصي', 'التطوير العقاري', 'موقع، إدارة العقارات'], ['c-saaid.webp', 'ساعد', 'الاستقدام', 'موقع، استخراج بيانات واتساب'], ['c-mutah.webp', 'متاح', 'الاستقدام', 'موقع، لوحة تحكم'],
    ['logo-platinumbros.webp', 'Platinum Brothers', 'الخدمات', 'موقع، لوحة تحكم'], ['c-jeddah.webp', 'جدة السريع', 'الاستقدام', 'موقع، حملات إعلانية'], ['logo-transorient.webp', 'عبر الشرق', 'الاستقدام', 'موقع، دعم فني، تسويق'],
    ['logo-almahera.webp', 'العمالة الماهرة', 'الاستقدام', 'موقع، SEO، مركز اتصال'], ['logo-rawafed.webp', 'روافد الأعمال', 'الخدمات', 'موقع، إدخال بيانات'], ['logo-sahlsaned.webp', 'سهل ساند', 'الاستقدام', 'موقع، تسويق، دعم فني']
  ].map(([img, n, sector, did]) => ({ img, n, sector, did: did.split('، '), quote: '', by: '' }));
  // V2 palette tints (cool greys, sage, mist) instead of V4's warm pastels
  const TINT = ['#F3F5F9', '#EAF0E1', '#E9EEF5', '#EEF0F5', '#E6EBF3', '#F1F4EC', '#EEF0F5', '#E9EEF5', '#F3F5F9', '#EAF0E1', '#E6EBF3', '#EEF0F5', '#F1F4EC', '#E9EEF5', '#ECEAF5'];
  const OUT = 'cubic-bezier(.16,1,.3,1)', HOLD = 6500, inv = c => c.img.includes('sahlsaned') ? ' class="inv"' : '';
  const Q = '<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V20C0 8 7 1 19 0v8c-6 1-9 4-9 10h9v18Zm27 0V20C27 8 34 1 46 0v8c-6 1-9 4-9 10h9v18Z"/></svg>';
  wall.innerHTML = C.map((c, i) => `<li><button${inv(c)} aria-pressed="${!i}" aria-label="${c.n}"><img src="assets/logos/${c.img}" loading="lazy" alt=""></button></li>`).join('') + `<li class="hand" aria-hidden="true"><i class="rip"></i>${window.CM_MARKS.cur}</li>`;
  const b = $$('button', wall), hand = $('.hand', wall), inner = $('.cl-in', box), wash = $('.cl-wash', box), prog = $('.cl-prog i', box), play = $('.cl-play', box);
  let now = -1, auto = motion, inView = false, paused = false, t0 = 0, held = 0;
  const point = i => { const x = b[i].parentNode; hand.style.setProperty('--hx', x.offsetLeft + x.offsetWidth * .12 + 'px'); hand.style.setProperty('--hy', x.offsetTop + x.offsetHeight * .74 + 'px'); };
  const html = c => `<div class="cl-who"><figure${inv(c)}><img src="assets/logos/${c.img}" alt=""></figure><p><strong>${c.n}</strong><span class="label">${c.sector}</span></p></div><blockquote>${Q}<p>${(c.quote || 'هنا كلمات العميل كما قالها: ما الذي كان يحتاجه، وما الذي تغيّر بعد العمل معنا.').split(' ').map(w => `<span>${w}</span>`).join(' ')}</p><footer>${c.by || 'نموذج تصميم. يُنشر رأي العميل واسمه بعد موافقته.'}</footer></blockquote><div class="cl-did"><span>ما بنيناه</span><ul>${c.did.map(d => `<li>${d}</li>`).join('')}</ul><a class="link" href="#" data-soon="${c.n}">صفحة المشروع<span class="sr">: ${c.n}</span><i class="arrow"></i></a></div>`;
  const a = (el, k, o) => el && el.animate(k, { easing: OUT, fill: 'backwards', ...o });
  const fly = (from, to) => {
    const r1 = from.getBoundingClientRect(), r2 = to.getBoundingClientRect(); if (!r1.width || !r2.width) return;
    const f = from.cloneNode(); f.className = 'cl-fly'; f.removeAttribute('loading'); Object.assign(f.style, { left: r1.left + 'px', top: r1.top + 'px', width: r1.width + 'px', height: r1.height + 'px' }); document.body.append(f);
    to.style.opacity = 0; const dx = r2.left - r1.left, dy = r2.top - r1.top, s = r2.width / r1.width;
    f.animate([{ transform: 'none', filter: 'grayscale(1)', opacity: .6 }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(${(1 + s) / 2 * 1.08})`, filter: 'none', opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, filter: 'none', opacity: 1 }], { duration: 820, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => { to.style.opacity = ''; f.remove(); };
  };
  const show = (i, user) => {
    if (i === now) return; const first = now < 0, c = C[i], tile = b[i]; now = i; t0 = performance.now(); held = 0;
    b.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); point(i); tap(hand);
    inner.setAttribute('aria-live', user ? 'polite' : 'off'); inner.innerHTML = html(c);
    if (!motion || first) { box.style.setProperty('--tint', TINT[i]); return; }
    const r = box.getBoundingClientRect(), t = tile.getBoundingClientRect(), x = Math.min(r.width, Math.max(0, t.left + t.width / 2 - r.left)), y = Math.min(r.height, Math.max(0, t.top + t.height / 2 - r.top)), far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 10;
    wash.getAnimations().forEach(z => z.cancel()); wash.style.background = TINT[i];
    wash.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = () => box.style.setProperty('--tint', TINT[i]);
    fly($('img', tile), $('.cl-who img', inner));
    a($('.cl-who figure', inner), [{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 900, delay: 300 });
    a($('.cl-who p', inner), [{ opacity: 0, transform: 'translate3d(-24px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 420 });
    a($('blockquote svg', inner), [{ opacity: 0, transform: 'scale(.3) rotate(-20deg)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 480 });
    $$('blockquote p span', inner).forEach((w, k) => a(w, [{ opacity: 0, transform: 'translate3d(0,.5em,0)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 650, delay: 560 + k * 42 }));
    a($('blockquote footer', inner), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 1100 });
    a($('.cl-did', inner), [{ opacity: 0, transform: 'translate3d(0,20px,0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 760 });
    $$('.cl-did li', inner).forEach((x, k) => a(x, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 900 + k * 90, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
    if (wall.scrollWidth > wall.clientWidth + 4) { const l = tile.parentNode; wall.scrollTo({ left: l.offsetLeft - (wall.clientWidth - l.offsetWidth) / 2, behavior: 'smooth' }); }
  };
  /* Autoplay while on screen; any choice by the visitor stops it */
  const setAuto = on => { auto = on; play.textContent = on ? 'إيقاف العرض' : 'تشغيل العرض'; play.setAttribute('aria-pressed', !on); if (on) t0 = performance.now() - held; prog.style.transform = `scaleX(${on ? held / HOLD : 0})`; };
  play.addEventListener('click', () => setAuto(!auto));
  b.forEach((x, i) => x.addEventListener('click', () => { if (auto) setAuto(false); show(i, true); }));
  box.addEventListener('pointerenter', () => { paused = true; }); box.addEventListener('pointerleave', () => { paused = false; t0 = performance.now() - held; });
  sec.addEventListener('focusin', () => { paused = true; }); sec.addEventListener('focusout', () => { paused = false; t0 = performance.now() - held; });
  const tick = n => {
    if (auto && inView && !paused && !document.hidden) { held = n - t0; if (held >= HOLD) show((now + 1) % C.length); else prog.style.transform = `scaleX(${(held / HOLD).toFixed(4)})`; }
    else if (auto) t0 = n - held;
    requestAnimationFrame(tick);
  };
  show(0); addEventListener('resize', () => point(now)); addEventListener('load', () => point(now));
  if (!motion) return;
  new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; if (!e.isIntersecting || sec.classList.contains('seen-once')) return;
    wall.classList.add('in'); sec.classList.add('seen-once'); point(now);
    const cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length;
    $$('li:not(.hand)', wall).forEach((l, k) => a(l, [{ opacity: 0, transform: 'translate3d(0,30px,0) scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: (k % cols + Math.floor(k / cols)) * 70 }));
    a(hand, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 900 });
    a(box, [{ opacity: 0, clipPath: 'inset(0 0 0 100%)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 1100, delay: 250 });
    $$('.cl-in>*', box).forEach((x, k) => a(x, [{ opacity: 0, transform: 'translate3d(0,26px,0)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 650 + k * 110 }));
    t0 = performance.now(); }), { threshold: .25 }).observe(sec);
  requestAnimationFrame(tick);
})();
