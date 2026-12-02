/* Item page: item.html?id=<id>. One template for products, notices and news.
   The opening: the frame opens from the cursor's click, the title rises from its mask, the details follow. */
(() => {
  const { $, $$, motion, io } = window.CM4, { T, PL, esc, when, safe, all, find, url, kind, card } = window.CM4.cat, OUT = 'cubic-bezier(.16,1,.3,1)';
  const id = new URLSearchParams(location.search).get('id'), it = id ? find(id) : null, art = $('.it');
  if (!it) { $('.it-none').hidden = false; document.title = 'غير موجود | كليك آند مور'; return; }
  const k = kind(it), lead = it.body || it.summary;
  art.hidden = false; art.dataset.type = k; document.title = `${it.title} | كليك آند مور`;
  $('.it-type').textContent = PL[k]; $('.it-type').href = 'new.html?t=' + k;
  $('.it-k b').textContent = T[k]; $('.it-k time').textContent = when(it.date, true); $('.it-k time').dateTime = it.date;
  $('.it-title').textContent = it.title; $('.it-sum').textContent = it.summary;
  $('.it-pic img').src = safe(it.image).replace(/&amp;/g, '&');
  $('.it-push').textContent = `${T[k]} جديد`; $('.it-art .push time').textContent = when(it.date);
  $('.it-acts').innerHTML = k === 'product'
    ? `<a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a><a class="link" href="#how">كيف تبدأ</a>`
    : `<a class="btn" href="#request">اسألنا عنه</a>`;
  // The order form below opens on this product
  if (k === 'product') window.CM4.orderPreset = { item: it.title };

  /* Body */
  const steps = [['ترسل طلبك', 'من هذه الصفحة أو عبر واتساب، في دقيقة.'], ['نتواصل معك', 'نفهم احتياجك ونجيب عن أسئلتك.'], ['نرسل العرض', 'مع خطة واضحة وموعد للبدء.']];
  $('.it-body').innerHTML = k === 'product'
    ? `<div class="ib-grid"><div class="ib-about rise"><h2 class="h">عن المنتج</h2><p class="ib-lead">${esc(lead)}</p></div>${(it.points || []).length ? `<div class="ib-inc rise"><h2 class="h">ما يشمله</h2><ul class="chk">${it.points.map(p => `<li><i aria-hidden="true"></i>${esc(p)}</li>`).join('')}</ul></div>` : ''}</div>
       <div class="ib-steps" id="how"><h2 class="h rise">كيف تبدأ</h2><ol class="steps">${steps.map(([a, b], n) => `<li><b aria-hidden="true">${n + 1}</b><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol><div class="acts rise"><a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a></div></div>`
    : `<div class="ib-article rise"><p class="ib-lead">${esc(lead)}</p><p class="ib-note">لديك سؤال عن هذا ${k === 'notice' ? 'التعميم' : 'الخبر'}؟ <a class="link" href="#request">تواصل معنا</a></p></div>`;
  $$('.it-body .rise, .it-body .steps, .it-body .chk').forEach(e => io.observe(e));

  /* More from جديدنا: same kind first, then the newest */
  const others = all().filter(i => i.id !== it.id).sort((a, b) => (b.type === it.type) - (a.type === it.type)).slice(0, 3);
  const more = $('.it-more .nl-grid'); more.innerHTML = others.map(i => card(i)).join(''); if (!others.length) $('.it-more').hidden = true;
  more.classList.add('rise'); io.observe(more);

  /* Share */
  const page = location.href.split('#')[0], toast = $('.toast'); let tt;
  const say = s => { toast.textContent = s; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };
  $('.sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${it.title}\n${page}`);
  $('.sh-copy').addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: it.title, url: page }); return; } catch { return; } }
    try { await navigator.clipboard.writeText(page); say('نُسخ الرابط'); } catch { say(page); }
  });

  /* Opening */
  if (!motion) return;
  const pic = $('.it-pic'), sh = $('.it-sh'), hand = $('.it-art .hand'), push = $('.it-art .push'), copy = $$('.it-copy > :not(h1), .it-copy h1 .mk > span');
  const viaCard = !!document.startViewTransition && performance.getEntriesByType('navigation')[0]?.type === 'navigate' && /new\.html|index\.html|\/$/.test(document.referrer);
  copy.forEach((e, n) => e.animate(e.matches('.mk > span') ? [{ transform: 'translate3d(0,108%,0)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 120 + n * 70, easing: OUT, fill: 'backwards' }));
  if (!viaCard) {
    pic.animate([{ clipPath: 'circle(0% at 30% 72%)' }, { clipPath: 'circle(150% at 30% 72%)' }], { duration: 1200, delay: 380, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    $('img', pic).animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 1600, delay: 380, easing: OUT, fill: 'backwards' });
    sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 700, fill: 'backwards' });
  }
  hand.animate([{ opacity: 0, transform: 'translate3d(-60px,60px,0) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 100, easing: OUT, fill: 'backwards' });
  setTimeout(() => hand.classList.add('tap'), 640);
  push.animate([{ opacity: 0, transform: 'translate3d(0,24px,0) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 1150, easing: OUT, fill: 'backwards' });
})();
